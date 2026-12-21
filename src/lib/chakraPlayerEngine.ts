/**
 * Chakra Frequency & Sleep Meditation Player: a self-contained Web Audio engine.
 *
 * Every tone is synthesised live (a sine tone per chakra, plus a soft multi-oscillator pad for
 * the Sleep Mix), so there are no audio files to host or license. One instance is one exclusive
 * playback session, kept for the whole visit by ChakraPlayerContext.
 *
 * Signal chain:  voices -> voice trim (equal loudness) -> crossfade fader -> master volume
 *                -> soft limiter -> sleep fader -> transport fader -> analyser / recorder taps
 *                -> speakers (or, where chosen, a media element so the phone treats it as media).
 *
 * The data and arithmetic (presets, loudness, timers, preferences) are in chakraPlayerCore.ts. This
 * file is loaded only when a tone is first played.
 */
import {
  DEFAULT_OPTIONS, DEFAULT_VOLUME, ISOCHRONIC_DEPTH, ListenClock, OVERTONE_LEVELS, PRESET_FREQUENCIES,
  PRESET_XFADE_SEC, RECORD_MAX_SECONDS, SLEEP_FADEOUT_SEC, SleepTimer,
  loudnessGain, optsEqual, overtonePlan, pickRecordMime, timerSeconds, volumeToGain,
  type PlayerOptions, type PresetId,
} from '@/lib/chakraPlayerCore';

export { DEFAULT_OPTIONS, PRESET_FREQUENCIES, OVERTONE_LEVELS };
export type { PlayerOptions, PresetId };

const OPTION_XFADE_SEC = 0.7;
const PLAY_FADE_SEC = 0.6;
const PAUSE_FADE_SEC = 0.5;
const VOLUME_RAMP_SEC = 0.15;
/** A paused player keeps its audio device for this long, then lets go of it (battery). */
const IDLE_RELEASE_MS = 10 * 60 * 1000;

/** Sleep Mix pad level: its peak reaches about 0.7 at full volume, the same headroom as the chakra tones. */
export const SLEEP_PAD_LEVEL = 2.2;

interface VoiceNodes {
  sources: AudioScheduledSourceNode[];
  extras: AudioNode[];
  voiceOut: GainNode;
}

type ParamWithHold = AudioParam & { cancelAndHoldAtTime?: (t: number) => AudioParam };

/**
 * Moves a parameter to `to` over `dur` seconds, starting from wherever it is now, on the audio clock.
 * cancelAndHoldAtTime freezes a ramp that is in progress at its current value (Chrome, Safari). Where
 * it is missing (Firefox) the fallback cancels and restarts from the value the parameter reports.
 */
export function rampParam(param: AudioParam, to: number, dur: number, now: number): void {
  const p = param as ParamWithHold;
  let held = false;
  if (typeof p.cancelAndHoldAtTime === 'function') {
    try { p.cancelAndHoldAtTime(now); held = true; } catch { /* fall back */ }
  }
  if (!held) {
    const cur = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(cur, now);
  }
  if (dur <= 0) param.setValueAtTime(to, now);
  else param.linearRampToValueAtTime(to, now + dur);
}

function softLimiterCurve(): Float32Array<ArrayBuffer> {
  // Straight (1:1) up to 0.7, then a smooth knee that levels off at 0.95. Normal playback never reaches the knee.
  const n = 4096;
  const curve = new Float32Array(new ArrayBuffer(n * 4));
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    const a = Math.abs(x);
    const y = a <= 0.7 ? a : 0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25);
    curve[i] = Math.sign(x) * y;
  }
  return curve;
}

export interface OutputChain {
  master: GainNode;
  limiter: WaveShaperNode;
  sleepGain: GainNode;
  transport: GainNode;
}

/** The part of the graph after the voices. Shared by the live engine and by the offline measurements. */
export function buildOutputChain(ctx: BaseAudioContext): OutputChain {
  const master = ctx.createGain();
  const limiter = ctx.createWaveShaper();
  limiter.curve = softLimiterCurve();
  limiter.oversample = '2x';
  const sleepGain = ctx.createGain();
  const transport = ctx.createGain();
  master.connect(limiter); limiter.connect(sleepGain); sleepGain.connect(transport);
  return { master, limiter, sleepGain, transport };
}

function makePanner(ctx: BaseAudioContext, pan: number): StereoPannerNode | null {
  if (typeof ctx.createStereoPanner !== 'function') return null;
  const p = ctx.createStereoPanner(); p.pan.value = pan; return p;
}

/** Builds one preset's oscillator graph, silent (fader at 0) until the caller fades it in. */
export function buildVoice(ctx: BaseAudioContext, preset: PresetId, opts: PlayerOptions): VoiceNodes {
  const sources: AudioScheduledSourceNode[] = [];
  const extras: AudioNode[] = [];
  const freq = PRESET_FREQUENCIES[preset];

  const voiceOut = ctx.createGain(); voiceOut.gain.value = 1;       // the crossfade fader
  // Equal-loudness compensation. The Sleep Mix is a soft pad with its own level (SLEEP_PAD_LEVEL).
  const trim = ctx.createGain(); trim.gain.value = preset === 'sleep' ? 1 : loudnessGain(freq);
  trim.connect(voiceOut);
  extras.push(trim);

  // Isochronic gate: a slow sine on the gain, so the pulse swells and falls with no edge to click.
  const voiceAM = ctx.createGain();
  voiceAM.gain.value = opts.isochronicOn ? 1 - ISOCHRONIC_DEPTH / 2 : 1;
  voiceAM.connect(trim);
  extras.push(voiceAM);
  if (opts.isochronicOn) {
    const lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = opts.pulseHz;
    const depthGain = ctx.createGain(); depthGain.gain.value = ISOCHRONIC_DEPTH / 2;
    lfo.connect(depthGain); depthGain.connect(voiceAM.gain);
    lfo.start();
    sources.push(lfo); extras.push(depthGain);
  }

  const slowLfo = (rate: number, depth: number, target: AudioParam) => {
    const l = ctx.createOscillator(); l.type = 'sine'; l.frequency.value = rate;
    const g = ctx.createGain(); g.gain.value = depth;
    l.connect(g); g.connect(target); l.start();
    sources.push(l); extras.push(g);
  };

  if (preset === 'sleep') {
    // A soft, slow-breathing pad: two triangle voices a hair apart and a sine an octave below, through a
    // lowpass that slowly opens and closes. No binaural pair here: the pad is not a single clean carrier.
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 500;
    filter.connect(voiceAM);
    extras.push(filter);
    ([[1, 'triangle', 0.09], [1.003, 'triangle', 0.09], [0.5, 'sine', 0.18]] as const).forEach(([ratio, type, gain]) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq * ratio;
      const g = ctx.createGain(); g.gain.value = gain * SLEEP_PAD_LEVEL;
      o.connect(g); g.connect(filter); o.start();
      sources.push(o); extras.push(g);
    });
    slowLfo(0.03, 220, filter.frequency);
  } else if (opts.binauralOn) {
    // True binaural: the left ear gets the chakra tone, the right ear the same tone plus the beat rate.
    // Kept to clean sines so the only difference between the ears is the beat. Needs headphones.
    ([[freq, -1], [freq + opts.beatHz, 1]] as const).forEach(([f, pan]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const panner = makePanner(ctx, pan);
      if (panner) { o.connect(panner); panner.connect(voiceAM); extras.push(panner); } else { o.connect(voiceAM); }
      o.start();
      sources.push(o);
    });
  } else {
    // The chakra tone: a sine at exactly the stated frequency, with two very quiet overtones that
    // breathe slowly and sit a little to either side, so a long listen is less flat and tiring.
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
    o.connect(voiceAM); o.start();
    sources.push(o);
    overtonePlan().forEach(({ mult, level, pan, rate }) => {
      const h = ctx.createOscillator(); h.type = 'sine'; h.frequency.value = freq * mult;
      const g = ctx.createGain(); g.gain.value = level;
      h.connect(g);
      const panner = makePanner(ctx, pan);
      if (panner) { g.connect(panner); panner.connect(voiceAM); extras.push(panner); } else { g.connect(voiceAM); }
      h.start();
      slowLfo(rate, level * 0.5, g.gain);
      sources.push(h); extras.push(g);
    });
  }

  return { sources, extras, voiceOut };
}

export interface RecordingHandle { stop: () => Promise<{ blob: Blob; mime: string }> }

export class ChakraPlayerEngine {
  private ctx: AudioContext | null = null;
  private chain: OutputChain | null = null;
  private currentVoice: VoiceNodes | null = null;
  private currentPreset: PresetId | null = null;
  private currentOpts: PlayerOptions = DEFAULT_OPTIONS;
  private volume = DEFAULT_VOLUME;
  private liveVoices = new Set<VoiceNodes>();

  /** True from play() until pause(), stop() or the timer ending: what the visitor asked for. */
  private intent = false;
  private readonly timer = new SleepTimer();
  private readonly clock = new ListenClock();
  private sleepToken = 0;
  private sleepOsc: OscillatorNode | null = null;
  private sleepSilencer: GainNode | null = null;
  private sleepFallbackId: number | null = null;

  private suspendTimerId: number | null = null;
  private idleTimerId: number | null = null;
  private onVisible: (() => void) | null = null;

  private mediaRoute = false;
  private mediaDest: MediaStreamAudioDestinationNode | null = null;
  private mediaEl: HTMLAudioElement | null = null;
  private routedToMedia = false;

  private recorderTap: GainNode | null = null;
  private recorderDest: MediaStreamAudioDestinationNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private analyser: AnalyserNode | null = null;

  /** The sleep timer ran out and the sound has faded away. */
  onSleepComplete: (() => void) | null = null;
  /** The audio actually stopped or started without the visitor asking (a phone call, a locked screen). */
  onAudibleChange: ((audible: boolean) => void) | null = null;

  get isSupported(): boolean {
    return typeof window !== 'undefined'
      && !!(window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);
  }

  private now(): number { return this.ctx ? this.ctx.currentTime : 0; }

  /** Seconds the timer was armed for, in milliseconds, or null. */
  get sleepTotalMs(): number | null { return this.timer.totalSec == null ? null : this.timer.totalSec * 1000; }

  /** Counted on the audio clock, so a throttled background tab cannot make it drift. */
  get sleepRemainingMs(): number | null {
    const r = this.timer.remaining(this.now());
    return r == null ? null : r * 1000;
  }

  /** Time listened this session: counts across tone changes, holds while paused. Null before the first play. */
  get elapsedMs(): number | null {
    if (!this.ctx && !this.clock.running && this.clock.elapsed(0) === 0) return null;
    return this.clock.elapsed(this.now()) * 1000;
  }

  get audioState(): string { return this.ctx ? this.ctx.state : 'closed'; }

  /**
   * A shared AnalyserNode tapped off the transport fader, so it shows the true audible signal. Read-only
   * (it has no output). Time-domain reads only: a sine in a spectrum view would light a single bin and
   * overstate how many frequencies there are.
   */
  getAnalyser(): AnalyserNode | null {
    if (!this.ctx || !this.chain) return null;
    if (!this.analyser) {
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = 0;
      this.chain.transport.connect(this.analyser);
    }
    return this.analyser;
  }

  /** Created only from play(), which the player calls straight from a click or key press (autoplay policy). */
  private ensureContext(): AudioContext | null {
    try {
      if (this.ctx && this.ctx.state === 'closed') this.dropContext();
      if (!this.ctx) {
        const AC = window.AudioContext
          || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        let ctx: AudioContext;
        try { ctx = new AC({ latencyHint: 'playback' }); } catch { ctx = new AC(); }
        this.ctx = ctx;
        const chain = buildOutputChain(ctx);
        chain.master.gain.value = volumeToGain(this.volume);
        chain.transport.gain.value = 0;
        chain.transport.connect(ctx.destination);
        this.chain = chain;
        this.routedToMedia = false;
        ctx.onstatechange = () => this.handleState(ctx);
        this.onVisible = () => {
          if (document.visibilityState !== 'visible' || !this.ctx || !this.intent) return;
          const st = this.ctx.state as string;
          if (st === 'suspended' || st === 'interrupted') void this.ctx.resume().catch(() => { /* needs a gesture */ });
          this.checkSleepDue();
        };
        document.addEventListener('visibilitychange', this.onVisible);
      }
      return this.ctx;
    } catch { return null; }
  }

  private handleState(ctx: AudioContext) {
    if (ctx !== this.ctx || !this.intent) return;
    const st = ctx.state as string;
    if (st === 'running') this.onAudibleChange?.(true);
    else if (st === 'suspended' || st === 'interrupted') {
      this.onAudibleChange?.(false);
      if (document.visibilityState === 'visible') void ctx.resume().catch(() => { /* needs a gesture */ });
    }
  }

  /** Call straight from a user gesture. Resolves once the context is running. */
  async play(preset: PresetId, opts: PlayerOptions, volume = this.volume): Promise<void> {
    this.volume = volume;
    const ctx = this.ensureContext();
    if (!ctx || !this.chain) throw new Error('Web Audio API unavailable');
    this.clearSuspendTimer();
    this.clearIdleTimer();
    this.intent = true;
    const st = ctx.state as string;
    if (st === 'suspended' || st === 'interrupted') await ctx.resume();
    if (!this.intent || ctx !== this.ctx || !this.chain) return; // paused or stopped while resuming
    const chain = this.chain;

    rampParam(chain.master.gain, volumeToGain(volume), 0, ctx.currentTime);
    // After a timer has run out the sleep fader sits at silence; a new session starts it open again.
    if (!this.timer.armed) rampParam(chain.sleepGain.gain, 1, 0, ctx.currentTime);
    const samePreset = preset === this.currentPreset;
    const sameOpts = optsEqual(opts, this.currentOpts);
    if (!this.currentVoice || !samePreset || !sameOpts) {
      this.switchVoice(preset, opts, this.currentVoice ? PRESET_XFADE_SEC : 0);
    }
    this.currentOpts = opts;
    await this.applyRoute();
    rampParam(chain.transport.gain, 1, PLAY_FADE_SEC, ctx.currentTime);

    this.clock.start(ctx.currentTime);
    this.startSleepCountdown();
  }

  /** Fades to silence and suspends the context, keeping the graph ready for an instant resume. */
  pause(): void {
    this.intent = false;
    const ctx = this.ctx;
    if (!ctx || !this.chain) return;
    const now = ctx.currentTime;
    rampParam(this.chain.transport.gain, 0, PAUSE_FADE_SEC, now);
    this.clock.pause(now);
    this.freezeSleepCountdown(now);
    this.scheduleSuspend(ctx, PAUSE_FADE_SEC * 1000 + 50);
  }

  private clearSuspendTimer() {
    if (this.suspendTimerId != null) { window.clearTimeout(this.suspendTimerId); this.suspendTimerId = null; }
  }
  private clearIdleTimer() {
    if (this.idleTimerId != null) { window.clearTimeout(this.idleTimerId); this.idleTimerId = null; }
  }

  private scheduleSuspend(ctx: AudioContext, ms: number) {
    this.clearSuspendTimer();
    this.suspendTimerId = window.setTimeout(() => {
      this.suspendTimerId = null;
      if (this.intent || ctx !== this.ctx) return;
      try { this.mediaEl?.pause(); } catch { /* */ }
      try { void ctx.suspend(); } catch { /* */ }
      // Nothing has played for a while: let go of the audio device too (the player rebuilds on the next play).
      this.clearIdleTimer();
      this.idleTimerId = window.setTimeout(() => { this.idleTimerId = null; if (!this.intent) this.releaseContext(); }, IDLE_RELEASE_MS);
    }, ms);
  }

  /** Closes the context and drops the graph, keeping the clock, the timer and the settings. */
  private releaseContext() {
    this.stopRecordingInternal();
    this.cancelSleepSchedule();
    this.dropContext();
  }

  private dropContext() {
    this.clearSuspendTimer(); this.clearIdleTimer();
    if (this.onVisible) { document.removeEventListener('visibilitychange', this.onVisible); this.onVisible = null; }
    const ctx = this.ctx;
    const voices = [...this.liveVoices];
    const chain = this.chain;
    const analyser = this.analyser;
    const mediaEl = this.mediaEl;
    if (ctx) ctx.onstatechange = null;
    this.liveVoices.clear();
    this.currentVoice = null; this.currentPreset = null;
    this.chain = null; this.analyser = null; this.ctx = null;
    this.mediaDest = null; this.mediaEl = null; this.routedToMedia = false;
    if (mediaEl) { try { mediaEl.pause(); mediaEl.srcObject = null; } catch { /* */ } }
    voices.forEach((v) => this.teardownVoice(v));
    try { analyser?.disconnect(); } catch { /* */ }
    if (chain) Object.values(chain).forEach((n) => { try { (n as AudioNode).disconnect(); } catch { /* */ } });
    if (ctx) { try { void ctx.close(); } catch { /* */ } }
  }

  /** Full teardown: fades out, then stops every node and closes the context. Call on unmount only. */
  stop(): void {
    this.intent = false;
    this.cancelSleepTimer();
    this.stopRecordingInternal();
    this.clock.reset();
    const ctx = this.ctx;
    if (ctx && this.chain) rampParam(this.chain.transport.gain, 0, 0.15, ctx.currentTime);
    this.clearSuspendTimer(); this.clearIdleTimer();
    if (this.onVisible) { document.removeEventListener('visibilitychange', this.onVisible); this.onVisible = null; }
    if (ctx) {
      window.setTimeout(() => { if (this.intent) return; if (this.ctx === ctx) this.dropContext(); else { try { void ctx.close(); } catch { /* */ } } }, 200);
    }
  }

  dispose(): void { this.stop(); }

  setMasterVolume(v: number): void {
    this.volume = v;
    if (!this.ctx || !this.chain) return;
    rampParam(this.chain.master.gain, volumeToGain(v), VOLUME_RAMP_SEC, this.ctx.currentTime);
  }

  /** Rebuilds the active voice in place with a short crossfade, for toggling binaural or isochronic while playing. */
  updateOptions(opts: PlayerOptions): void {
    if (!this.ctx || !this.currentPreset || !this.intent) { this.currentOpts = opts; return; }
    if (optsEqual(opts, this.currentOpts)) return;
    this.switchVoice(this.currentPreset, opts, OPTION_XFADE_SEC);
    this.currentOpts = opts;
  }

  // -- sleep timer -------------------------------------------------------------------------

  armSleepTimer(minutes: number | null): void {
    this.cancelSleepSchedule();
    if (minutes == null) { this.timer.clear(); } else {
      const scale = typeof window !== 'undefined' ? (window as unknown as { __vcChakraTimerScale?: number }).__vcChakraTimerScale : undefined;
      this.timer.arm(timerSeconds(minutes, scale));
    }
    if (this.ctx && this.chain) rampParam(this.chain.sleepGain.gain, 1, 0, this.ctx.currentTime);
    if (this.intent) this.startSleepCountdown();
  }

  cancelSleepTimer(): void {
    this.cancelSleepSchedule();
    this.timer.clear();
    if (this.ctx && this.chain) rampParam(this.chain.sleepGain.gain, 1, 0, this.ctx.currentTime);
  }

  /** Starts counting down and puts the fade-out and the end-of-timer signal on the audio clock. */
  private startSleepCountdown() {
    const ctx = this.ctx; const chain = this.chain;
    if (!ctx || !chain || !this.timer.armed) return;
    this.cancelSleepSchedule();
    const now = ctx.currentTime;
    this.timer.start(now);
    const win = this.timer.fadeWindow(now, SLEEP_FADEOUT_SEC);
    if (!win) return;
    const g = chain.sleepGain.gain;
    if (win.start > now + 0.02) {
      const p = g as ParamWithHold;
      if (typeof p.cancelAndHoldAtTime === 'function') { try { p.cancelAndHoldAtTime(now); } catch { g.cancelScheduledValues(now); } } else g.cancelScheduledValues(now);
      g.setValueAtTime(1, win.start);
      g.linearRampToValueAtTime(0, win.end);
    } else {
      rampParam(g, 0, Math.max(0.05, win.end - now), now);
    }
    // The end of the timer is signalled by a silent oscillator that ends on the audio clock, which is
    // not throttled in a background tab the way setTimeout is.
    const token = ++this.sleepToken;
    const osc = ctx.createOscillator();
    const silencer = ctx.createGain(); silencer.gain.value = 0;
    osc.connect(silencer); silencer.connect(chain.master);
    osc.onended = () => { if (token === this.sleepToken) this.finishSleep(); };
    osc.start(now);
    osc.stop(win.end + 0.05);
    this.sleepOsc = osc; this.sleepSilencer = silencer;
    // Belt and braces: a timer that re-checks the audio clock rather than trusting itself.
    this.sleepFallbackId = window.setTimeout(() => this.checkSleepDue(), (win.end - now) * 1000 + 1500);
  }

  private checkSleepDue() {
    this.sleepFallbackId = null;
    if (!this.intent || !this.timer.running) return;
    const left = this.timer.remaining(this.now());
    if (left != null && left <= 0.05) { this.finishSleep(); return; }
    if (left != null) this.sleepFallbackId = window.setTimeout(() => this.checkSleepDue(), left * 1000 + 1500);
  }

  private freezeSleepCountdown(now: number) {
    this.timer.pause(now);
    this.cancelSleepSchedule();
    if (this.chain) {
      const p = this.chain.sleepGain.gain as ParamWithHold;
      if (typeof p.cancelAndHoldAtTime === 'function') { try { p.cancelAndHoldAtTime(now); } catch { /* */ } }
    }
  }

  private cancelSleepSchedule() {
    this.sleepToken++;
    if (this.sleepFallbackId != null) { window.clearTimeout(this.sleepFallbackId); this.sleepFallbackId = null; }
    if (this.sleepOsc) { this.sleepOsc.onended = null; try { this.sleepOsc.stop(); } catch { /* */ } try { this.sleepOsc.disconnect(); } catch { /* */ } this.sleepOsc = null; }
    if (this.sleepSilencer) { try { this.sleepSilencer.disconnect(); } catch { /* */ } this.sleepSilencer = null; }
  }

  private finishSleep() {
    if (!this.intent) return;
    this.intent = false;
    const ctx = this.ctx;
    this.cancelSleepSchedule();
    this.timer.clear();
    if (!ctx || !this.chain) { this.onSleepComplete?.(); return; }
    const now = ctx.currentTime;
    // The sleep fader has already reached silence; this closes the transport as well, then suspends.
    rampParam(this.chain.transport.gain, 0, 0.05, now);
    this.clock.pause(now);
    this.scheduleSuspend(ctx, 150);
    this.onSleepComplete?.();
  }

  // -- voices ------------------------------------------------------------------------------

  private switchVoice(preset: PresetId, opts: PlayerOptions, xfadeSec: number) {
    const ctx = this.ctx;
    if (!ctx || !this.chain) return;
    const now = ctx.currentTime;
    const prevVoice = this.currentVoice;
    const nextVoice = buildVoice(ctx, preset, opts);
    nextVoice.voiceOut.gain.value = 0;
    nextVoice.voiceOut.connect(this.chain.master);
    rampParam(nextVoice.voiceOut.gain, 1, xfadeSec, now);
    if (prevVoice) rampParam(prevVoice.voiceOut.gain, 0, xfadeSec, now);
    this.liveVoices.add(nextVoice);
    this.currentVoice = nextVoice;
    this.currentPreset = preset;
    if (prevVoice) window.setTimeout(() => { this.liveVoices.delete(prevVoice); this.teardownVoice(prevVoice); }, xfadeSec * 1000 + 200);
  }

  private teardownVoice(voice: VoiceNodes | null) {
    if (!voice) return;
    voice.sources.forEach((o) => { try { o.stop(); } catch { /* */ } });
    [...voice.sources, ...voice.extras, voice.voiceOut].forEach((n) => { try { n.disconnect(); } catch { /* */ } });
  }

  // -- media route -------------------------------------------------------------------------

  /** Whether this browser can hand the output to a media element (needed for lock-screen playback on phones). */
  static get mediaRouteSupported(): boolean {
    return typeof window !== 'undefined' && typeof HTMLMediaElement !== 'undefined'
      && 'srcObject' in HTMLMediaElement.prototype
      && typeof (window.AudioContext ?? (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext) !== 'undefined'
      && typeof AudioContext !== 'undefined' && typeof AudioContext.prototype.createMediaStreamDestination === 'function';
  }

  /** Chooses whether the output goes through a media element. Takes effect now if a session is live. */
  setMediaRoute(on: boolean): Promise<void> {
    this.mediaRoute = on;
    return this.ctx && this.chain ? this.applyRoute() : Promise.resolve();
  }

  private async applyRoute(): Promise<void> {
    const ctx = this.ctx; const chain = this.chain;
    if (!ctx || !chain) return;
    const want = this.mediaRoute && ChakraPlayerEngine.mediaRouteSupported;
    if (want === this.routedToMedia) {
      if (want && this.mediaEl && this.mediaEl.paused) await this.mediaEl.play().catch(() => this.fallBackToDirect());
      return;
    }
    if (want) {
      try {
        this.mediaDest ??= ctx.createMediaStreamDestination();
        const el = this.mediaEl ?? new Audio();
        el.setAttribute('playsinline', '');
        el.srcObject = this.mediaDest.stream;
        this.mediaEl = el;
        // Output goes to the element only, never to both, so the sound is not doubled.
        chain.transport.connect(this.mediaDest);
        try { chain.transport.disconnect(ctx.destination); } catch { /* */ }
        this.routedToMedia = true;
        await el.play();
      } catch { this.fallBackToDirect(); }
    } else {
      this.fallBackToDirect();
    }
  }

  private fallBackToDirect() {
    const ctx = this.ctx; const chain = this.chain;
    if (!ctx || !chain) return;
    if (this.mediaDest) { try { chain.transport.disconnect(this.mediaDest); } catch { /* */ } }
    try { chain.transport.disconnect(ctx.destination); } catch { /* */ }
    chain.transport.connect(ctx.destination);
    if (this.mediaEl) { try { this.mediaEl.pause(); this.mediaEl.srcObject = null; } catch { /* */ } }
    this.routedToMedia = false;
  }

  get routedThroughMediaElement(): boolean { return this.routedToMedia; }

  // -- recording ---------------------------------------------------------------------------

  /** Records the live output to a blob. Null if the browser cannot record any format we can name. */
  startRecording(maxSeconds = RECORD_MAX_SECONDS, onAutoStop?: (r: { blob: Blob; mime: string }) => void): RecordingHandle | null {
    if (!this.ctx || !this.chain) return null;
    if (typeof MediaRecorder === 'undefined') return null;
    const mime = pickRecordMime((m) => MediaRecorder.isTypeSupported?.(m) ?? false);
    if (!mime) return null;
    try {
      this.recorderTap = this.ctx.createGain();
      this.chain.transport.connect(this.recorderTap);
      this.recorderDest = this.ctx.createMediaStreamDestination();
      this.recorderTap.connect(this.recorderDest);
      const recorder = new MediaRecorder(this.recorderDest.stream, { mimeType: mime });
      this.mediaRecorder = recorder;
      const chunks: Blob[] = [];
      let finished = false;
      let capTimer = 0;
      recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      const done = new Promise<{ blob: Blob; mime: string }>((resolve) => {
        recorder.onstop = () => {
          finished = true;
          window.clearTimeout(capTimer);
          resolve({ blob: new Blob(chunks, { type: mime.split(';')[0] }), mime });
        };
      });
      recorder.start(1000); // a chunk a second, so nothing large sits in the recorder
      capTimer = window.setTimeout(() => {
        try { recorder.stop(); } catch { /* */ }
        void done.then((r) => { this.cleanupRecorder(); onAutoStop?.(r); });
      }, maxSeconds * 1000);
      return {
        stop: async () => {
          window.clearTimeout(capTimer);
          if (!finished) { try { recorder.stop(); } catch { /* */ } }
          const r = await done;
          this.cleanupRecorder();
          return r;
        },
      };
    } catch { this.cleanupRecorder(); return null; }
  }

  private stopRecordingInternal() {
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') { try { this.mediaRecorder.stop(); } catch { /* */ } }
    this.cleanupRecorder();
  }

  private cleanupRecorder() {
    try { this.recorderTap?.disconnect(); } catch { /* */ }
    this.recorderTap = null;
    this.recorderDest = null;
    this.mediaRecorder = null;
  }
}

export function createChakraPlayerEngine(): ChakraPlayerEngine {
  return new ChakraPlayerEngine();
}
