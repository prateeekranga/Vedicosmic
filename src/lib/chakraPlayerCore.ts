/**
 * Chakra Frequency Player: everything that is plain data or plain arithmetic.
 *
 * No Web Audio, no React and no browser globals are needed here, so this file is cheap to load
 * on every page (the presets and the docked player read it) and every rule in it can be
 * unit-tested (tests/chakra-player.test.ts). The audio graph lives in chakraPlayerEngine.ts,
 * which is only downloaded when a tone is first played.
 */

export type PresetId = 'root' | 'sacral' | 'solar' | 'heart' | 'throat' | 'third-eye' | 'crown' | 'sleep';

export const PRESET_IDS: readonly PresetId[] = ['root', 'sacral', 'solar', 'heart', 'throat', 'third-eye', 'crown', 'sleep'];

export const PRESET_FREQUENCIES: Record<PresetId, number> = {
  root: 396, sacral: 417, solar: 528, heart: 639, throat: 741,
  'third-eye': 852, crown: 963, sleep: 174,
};

export interface PlayerOptions {
  binauralOn: boolean;
  beatHz: number;
  isochronicOn: boolean;
  pulseHz: number;
}

/**
 * The few facts the docked player, the lock screen and the announcements need, so the full chakra text
 * (src/data/chakras.ts) is not part of the code every page loads. tests/chakra-player.test.ts keeps it in
 * step with that file.
 */
export const PRESET_BRIEF: Record<PresetId, { name: string; color: string }> = {
  root: { name: 'Root', color: '#F87171' },
  sacral: { name: 'Sacral', color: '#FB923C' },
  solar: { name: 'Solar Plexus', color: '#FBBF24' },
  heart: { name: 'Heart', color: '#34D399' },
  throat: { name: 'Throat', color: '#22D3EE' },
  'third-eye': { name: 'Third Eye', color: '#818CF8' },
  crown: { name: 'Crown', color: '#C084FC' },
  sleep: { name: 'Sleep Mix', color: '#94A3B8' },
};

export const DEFAULT_OPTIONS: PlayerOptions = {
  binauralOn: false, beatHz: 6, isochronicOn: false, pulseHz: 5,
};

/**
 * Whether single chakra tones carry two very quiet overtones (2x and 3x the frequency). Set to false for
 * plain sine tones. The overtone sentence in src/content/toolContent/chakra-frequency-player.ts (method
 * section and the Track Information note) goes with it.
 */
export const OVERTONES_ON = true;
/** Overtone levels relative to the fundamental: about -28 dB and -36 dB. */
export const OVERTONE_LEVELS = { second: 0.04, third: 0.015 } as const;

export interface Overtone { mult: number; level: number; pan: number; rate: number }

/** The overtones a single chakra tone carries: none when `on` is false (plain sine), otherwise the 2x and 3x pair. */
export function overtonePlan(on: boolean = OVERTONES_ON): Overtone[] {
  return on
    ? [
        { mult: 2, level: OVERTONE_LEVELS.second, pan: -0.35, rate: 0.05 },
        { mult: 3, level: OVERTONE_LEVELS.third, pan: 0.35, rate: 0.037 },
      ]
    : [];
}

/** Crossfade between tones, in seconds ("under two seconds" in the copy). */
export const PRESET_XFADE_SEC = 1.8;
/** Depth of the isochronic gate: the volume swings between 1 - depth and full ("about a fifth" in the copy). */
export const ISOCHRONIC_DEPTH = 0.8;
/** Longest recording, in seconds ("ten minutes" in the copy). */
export const RECORD_MAX_SECONDS = 600;

export const BEAT_MIN = 1;
export const BEAT_MAX = 12;
export const DEFAULT_VOLUME = 0.7;

export type SleepMinutes = 15 | 30 | 45 | 60 | null;
export const SLEEP_CHOICES: readonly (15 | 30 | 45 | 60)[] = [15, 30, 45, 60];

export function isPresetId(v: unknown): v is PresetId {
  return typeof v === 'string' && (PRESET_IDS as readonly string[]).includes(v);
}

export function optsEqual(a: PlayerOptions, b: PlayerOptions): boolean {
  return a.binauralOn === b.binauralOn && a.beatHz === b.beatHz
    && a.isochronicOn === b.isochronicOn && a.pulseHz === b.pulseHz;
}

// ---------------------------------------------------------------------------------------------
// Loudness
// ---------------------------------------------------------------------------------------------

/**
 * The sound level (dB SPL) a pure tone needs to sound as loud as 1 kHz at 40 dB, from the
 * 40-phon equal-loudness contour of ISO 226:2003 (the lower the number, the more sensitive the
 * ear). Values above 1 kHz are rounded; only 100 Hz to 1 kHz matters for the eight tones, the rest
 * is used to weigh the soft overtones in the measurement script.
 */
const ISO226_40_PHON: readonly (readonly [number, number])[] = [
  [100, 64.4], [125, 60.6], [160, 56.7], [200, 53.4], [250, 50.4], [315, 47.6], [400, 45.0],
  [500, 43.1], [630, 41.3], [800, 40.1], [1000, 40.0], [1250, 38.2], [1600, 35.9], [2000, 33.0],
  [2500, 30.7], [3150, 28.8], [4000, 28.7],
];

/** Level needed for equal loudness at `hz`, interpolated on a log-frequency axis and held flat outside the table. */
export function equalLoudnessSpl(hz: number): number {
  const t = ISO226_40_PHON;
  if (hz <= t[0][0]) return t[0][1];
  if (hz >= t[t.length - 1][0]) return t[t.length - 1][1];
  for (let i = 1; i < t.length; i++) {
    if (hz <= t[i][0]) {
      const [f0, l0] = t[i - 1];
      const [f1, l1] = t[i];
      const k = Math.log(hz / f0) / Math.log(f1 / f0);
      return l0 + (l1 - l0) * k;
    }
  }
  return t[t.length - 1][1];
}

/**
 * How much of the equal-loudness difference is applied. The full difference is measured at a quiet
 * 40 phon; the contours flatten as the level rises (at about 60 phon the gap between 400 Hz and
 * 1 kHz is roughly 70 per cent of the 40-phon gap), and a phone speaker is weak at the low end anyway.
 */
export const LOUDNESS_STRENGTH = 0.7;
/** The tones are levelled against the Root tone, the lowest chakra tone, which keeps this gain (peak 0.7, clear of the limiter's knee). */
export const REFERENCE_GAIN = 0.7;
export const LOUDNESS_REF_HZ = 396;
const MAX_TONE_GAIN = 0.9;

/**
 * Linear gain that evens out the perceived loudness of a sine at `hz`: the Root tone (396 Hz) gets
 * REFERENCE_GAIN, and each higher tone is turned down by 70 per cent of how much more sensitive the ear
 * is there. 963 Hz comes out at about 0.47, so the top tone no longer jumps out. Never above 0.9.
 */
export function loudnessGain(hz: number): number {
  const dB = -LOUDNESS_STRENGTH * (equalLoudnessSpl(LOUDNESS_REF_HZ) - equalLoudnessSpl(hz));
  return Math.min(MAX_TONE_GAIN, REFERENCE_GAIN * Math.pow(10, dB / 20));
}

/** Slider position (0 to 1) to a gain: a 1.5-power curve, because loudness is heard on a log scale. */
export function volumeToGain(v: number): number {
  const c = Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
  return Math.pow(c, 1.5);
}

// ---------------------------------------------------------------------------------------------
// Timers and the listening clock (all times in seconds on whichever clock the caller passes in)
// ---------------------------------------------------------------------------------------------

export const SLEEP_FADEOUT_SEC = 6;

/** Test hook: window.__vcChakraTimerScale = 0.005 makes a "15 minute" timer last 4.5 seconds. */
export function timerSeconds(minutes: number, scale = 1): number {
  const s = Number.isFinite(scale) && scale > 0 ? scale : 1;
  return minutes * 60 * s;
}

/**
 * A sleep timer that counts listening time. It is driven by the caller's clock (the audio clock in the
 * engine), so it does not drift when the page's own timers are throttled in a background tab, and it
 * stands still while the audio clock stands still (paused, or the context suspended).
 */
export class SleepTimer {
  /** Total length in seconds, or null when no timer is armed. */
  totalSec: number | null = null;
  private deadline: number | null = null;
  private frozenRemaining: number | null = null;

  arm(totalSec: number | null): void {
    this.totalSec = totalSec;
    this.deadline = null;
    this.frozenRemaining = totalSec;
  }

  get armed(): boolean { return this.totalSec != null; }
  get running(): boolean { return this.deadline != null; }

  /** Starts (or resumes) the countdown at clock time `now`. No-op when not armed or already running. */
  start(now: number): void {
    if (this.totalSec == null || this.deadline != null) return;
    this.deadline = now + (this.frozenRemaining ?? this.totalSec);
    this.frozenRemaining = null;
  }

  /** Freezes the countdown at `now`. */
  pause(now: number): void {
    if (this.deadline == null) return;
    this.frozenRemaining = Math.max(0, this.deadline - now);
    this.deadline = null;
  }

  /** Seconds left, or null when no timer is armed. */
  remaining(now: number): number | null {
    if (this.totalSec == null) return null;
    if (this.deadline != null) return Math.max(0, this.deadline - now);
    return this.frozenRemaining;
  }

  /** The clock time the sound ends at, while running. */
  get endsAt(): number | null { return this.deadline; }

  /**
   * When the fade-out should begin, and how long it lasts. A timer shorter than the fade fades the whole
   * way. Null when the timer is not running.
   */
  fadeWindow(now: number, fadeSec = SLEEP_FADEOUT_SEC): { start: number; end: number } | null {
    if (this.deadline == null) return null;
    const end = this.deadline;
    return { start: Math.max(now, end - fadeSec), end };
  }

  clear(): void { this.arm(null); }
}

/** Time spent listening: counts while running, holds while paused, never goes backwards. */
export class ListenClock {
  private base = 0;
  private startedAt: number | null = null;

  get running(): boolean { return this.startedAt != null; }

  start(now: number): void { if (this.startedAt == null) this.startedAt = now; }

  pause(now: number): void {
    if (this.startedAt == null) return;
    this.base += Math.max(0, now - this.startedAt);
    this.startedAt = null;
  }

  elapsed(now: number): number {
    return this.base + (this.startedAt != null ? Math.max(0, now - this.startedAt) : 0);
  }

  reset(): void { this.base = 0; this.startedAt = null; }
}

export function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return h > 0
    ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    : `${m}:${s.toString().padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------------------------
// Deep links: /tools/chakra-frequency-player#heart, #528hz, #sleep ...
// ---------------------------------------------------------------------------------------------

const HASH_NAMES: Record<string, PresetId> = {
  root: 'root', muladhara: 'root', mooladhara: 'root', base: 'root',
  sacral: 'sacral', svadhisthana: 'sacral', swadhisthana: 'sacral',
  solar: 'solar', 'solar-plexus': 'solar', solarplexus: 'solar', manipura: 'solar',
  heart: 'heart', anahata: 'heart',
  throat: 'throat', vishuddha: 'throat', vishuddhi: 'throat',
  'third-eye': 'third-eye', thirdeye: 'third-eye', third_eye: 'third-eye', ajna: 'third-eye', brow: 'third-eye',
  crown: 'crown', sahasrara: 'crown',
  sleep: 'sleep', 'sleep-mix': 'sleep', sleepmix: 'sleep', nidra: 'sleep',
};

/** The tone a link fragment points at: a name ("#heart", "#solar-plexus") or a frequency ("#528hz", "#528"). Null if none. */
export function parseToneHash(hash: string | null | undefined): PresetId | null {
  if (typeof hash !== 'string') return null;
  let h = hash.trim();
  if (h.startsWith('#')) h = h.slice(1);
  try { h = decodeURIComponent(h); } catch { return null; }
  h = h.trim().toLowerCase().replace(/\s+/g, '-');
  if (!h || h.length > 40) return null;
  if (Object.prototype.hasOwnProperty.call(HASH_NAMES, h)) return HASH_NAMES[h];
  const m = /^(\d{3})(?:-?hz)?$/.exec(h);
  if (m) {
    const hz = Number(m[1]);
    const hit = PRESET_IDS.find((id) => PRESET_FREQUENCIES[id] === hz);
    return hit ?? null;
  }
  return null;
}

/** The fragment written when a tone is picked: the plain name, which reads well in a shared link. */
export function toneHash(id: PresetId): string {
  return `#${id}`;
}

// ---------------------------------------------------------------------------------------------
// Remembered settings
// ---------------------------------------------------------------------------------------------

export interface StoredPrefs {
  preset: PresetId;
  volume: number;
  options: PlayerOptions;
  keepAwake: boolean;
  /** null means "the device's default"; true or false once the visitor chose. */
  mediaRoute: boolean | null;
}

export const DEFAULT_PREFS: StoredPrefs = {
  preset: 'root', volume: DEFAULT_VOLUME, options: DEFAULT_OPTIONS, keepAwake: false, mediaRoute: null,
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function num(v: unknown, fallback: number, lo: number, hi: number, step?: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  const c = clamp(v, lo, hi);
  return step ? Math.round(c / step) * step : c;
}

/** Turns whatever was saved (text, parsed JSON, garbage) into valid settings. Never throws. */
export function parsePrefs(raw: unknown): StoredPrefs {
  let v: unknown = raw;
  if (typeof raw === 'string') { try { v = JSON.parse(raw); } catch { return { ...DEFAULT_PREFS, options: { ...DEFAULT_OPTIONS } }; } }
  if (!v || typeof v !== 'object' || Array.isArray(v)) return { ...DEFAULT_PREFS, options: { ...DEFAULT_OPTIONS } };
  const o = v as Record<string, unknown>;
  const opt = (o.options && typeof o.options === 'object' ? o.options : {}) as Record<string, unknown>;
  return {
    preset: isPresetId(o.preset) ? o.preset : DEFAULT_PREFS.preset,
    volume: num(o.volume, DEFAULT_VOLUME, 0, 1),
    options: {
      binauralOn: opt.binauralOn === true,
      beatHz: num(opt.beatHz, DEFAULT_OPTIONS.beatHz, BEAT_MIN, BEAT_MAX, 0.5),
      isochronicOn: opt.isochronicOn === true,
      pulseHz: num(opt.pulseHz, DEFAULT_OPTIONS.pulseHz, BEAT_MIN, BEAT_MAX, 0.5),
    },
    keepAwake: o.keepAwake === true,
    mediaRoute: typeof o.mediaRoute === 'boolean' ? o.mediaRoute : null,
  };
}

export function serializePrefs(p: StoredPrefs): string {
  return JSON.stringify(p);
}

/** True when two sets of settings say the same thing, field by field. */
export function samePrefs(a: StoredPrefs, b: StoredPrefs): boolean {
  return a.preset === b.preset && a.volume === b.volume && a.keepAwake === b.keepAwake && a.mediaRoute === b.mediaRoute
    && a.options.binauralOn === b.options.binauralOn && a.options.beatHz === b.options.beatHz
    && a.options.isochronicOn === b.options.isochronicOn && a.options.pulseHz === b.options.pulseHz;
}

// ---------------------------------------------------------------------------------------------
// Recording
// ---------------------------------------------------------------------------------------------

export const RECORD_MIME_CANDIDATES: readonly string[] = [
  'audio/webm;codecs=opus', 'audio/webm', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus',
];

/** The first candidate the browser can record, or null. */
export function pickRecordMime(isSupported: (mime: string) => boolean): string | null {
  for (const m of RECORD_MIME_CANDIDATES) {
    try { if (isSupported(m)) return m; } catch { /* try the next */ }
  }
  return null;
}

export function extensionForMime(mime: string): string {
  const m = mime.toLowerCase();
  if (m.startsWith('audio/mp4')) return 'm4a';
  if (m.startsWith('audio/ogg')) return 'ogg';
  return 'webm';
}

/** vedicosmic-heart-639hz-20261220-1530.webm */
export function recordingFileName(preset: PresetId | null, hz: number | null, date: Date, mime: string): string {
  const p = (n: number) => String(n).padStart(2, '0');
  const stamp = `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}`;
  return `vedicosmic-${preset ?? 'chakra'}${hz ? `-${hz}hz` : ''}-${stamp}.${extensionForMime(mime)}`;
}

// ---------------------------------------------------------------------------------------------
// Keyboard
// ---------------------------------------------------------------------------------------------

export type PlayerKeyAction = 'toggle' | 'previous' | 'next' | 'volume-up' | 'volume-down' | null;

export interface KeyTarget { tag: string; editable: boolean; role?: string | null; type?: string | null }

/**
 * What a key press means inside the player. Typing fields are never touched; a focused button
 * keeps Space and Enter for itself; a focused slider or select keeps its own arrow keys.
 */
export function keyAction(key: string, target: KeyTarget, mods: { ctrl?: boolean; alt?: boolean; meta?: boolean } = {}): PlayerKeyAction {
  if (mods.ctrl || mods.alt || mods.meta) return null;
  const tag = target.tag.toLowerCase();
  const typing = target.editable || tag === 'textarea' || tag === 'select'
    || (tag === 'input' && !['range', 'checkbox', 'radio', 'button'].includes((target.type ?? 'text').toLowerCase()));
  if (typing) return null;
  const onSlider = (tag === 'input' && target.type === 'range') || target.role === 'slider';
  const onButtonLike = tag === 'button' || tag === 'a' || tag === 'summary' || target.role === 'button' || target.role === 'switch'
    || (tag === 'input' && ['checkbox', 'radio', 'button'].includes(target.type ?? ''));
  switch (key) {
    case 'k': case 'K': return 'toggle';
    case ' ': return onButtonLike || onSlider ? null : 'toggle';
    case 'ArrowLeft': return onSlider ? null : 'previous';
    case 'ArrowRight': return onSlider ? null : 'next';
    case 'ArrowUp': return onSlider ? null : 'volume-up';
    case 'ArrowDown': return onSlider ? null : 'volume-down';
    default: return null;
  }
}
