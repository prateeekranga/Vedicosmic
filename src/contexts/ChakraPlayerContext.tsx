import {
  createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode,
} from 'react';
import {
  DEFAULT_OPTIONS, DEFAULT_PREFS, PRESET_BRIEF, PRESET_FREQUENCIES, PRESET_IDS, RECORD_MAX_SECONDS, parsePrefs, pickRecordMime, recordingFileName,
  samePrefs, serializePrefs, type PlayerOptions, type PresetId, type SleepMinutes, type StoredPrefs,
} from '@/lib/chakraPlayerCore';
import type { ChakraPlayerEngine } from '@/lib/chakraPlayerEngine';
import { useSound } from '@/contexts/SoundContext';
import { useWakeLock } from '@/hooks/useWakeLock';
import { trackEvent } from '@/lib/analytics';

export type { SleepMinutes };

/** Where the remembered tone, volume and options live on this device (see src/lib/deviceKeys.ts). */
export const CHAKRA_PREFS_KEY = 'vc.chakra.v1';

export interface UseChakraPlayerReturn {
  supported: boolean;
  /** True once the remembered settings have been read (they are read after the page first renders). */
  prefsReady: boolean;
  isPlaying: boolean;
  /** The tone of this listening session, null until one has been played. Drives the docked player. */
  activePreset: PresetId | null;
  /** The tone shown and ready to play: the last one chosen, or the one a link points at. */
  selectedPreset: PresetId;
  masterVolume: number;
  binauralOn: boolean;
  beatHz: number;
  isochronicOn: boolean;
  pulseHz: number;
  sleepTimerMinutes: SleepMinutes;
  play: (preset: PresetId) => void;
  pause: () => void;
  togglePlay: () => void;
  /** Chooses a tone. Plays it at once if a session is running, otherwise leaves it ready. */
  selectPreset: (preset: PresetId) => void;
  next: () => void;
  previous: () => void;
  shuffle: () => void;
  /** Full teardown: releases the AudioContext entirely. Hides the mini player bar. */
  stop: () => void;
  /** No-op unless currently playing. Keeps the chakra player from colliding with the other
   *  self-managed-audio tools when the visitor opens one of their pages while it is playing. */
  pauseIfPlaying: () => void;
  setMasterVolume: (v: number) => void;
  nudgeVolume: (delta: number) => void;
  setBinauralOn: (on: boolean) => void;
  setBeatHz: (hz: number) => void;
  setIsochronicOn: (on: boolean) => void;
  setPulseHz: (hz: number) => void;
  setSleepTimer: (m: SleepMinutes) => void;
  keepAwake: boolean;
  setKeepAwake: (on: boolean) => void;
  wakeLockSupported: boolean;
  mediaRoute: boolean;
  setMediaRoute: (on: boolean) => void;
  mediaRouteSupported: boolean;
  recordingSupported: boolean;
  isRecording: boolean;
  startRecording: () => void;
  stopRecording: () => void;
  /** For the real-time waveform. Returns null until the engine has a live AudioContext. */
  getAnalyserNode: () => AnalyserNode | null;
  /** Text for a polite live region: the tone now playing, timer events. */
  announcement: string;
}

export interface ChakraClock {
  elapsedMs: number | null;
  remainingMs: number | null;
  /** The length the sleep timer was set to, in milliseconds. */
  totalMs: number | null;
}

const EMPTY_CLOCK: ChakraClock = { elapsedMs: null, remainingMs: null, totalMs: null };

/**
 * The listening clock ticks every second while playing. It lives in its own store, read with
 * useChakraClock(), so the app-wide player state does not change every second and only the few
 * components that show a time re-render.
 */
class ClockStore {
  private snap: ChakraClock = EMPTY_CLOCK;
  private listeners = new Set<() => void>();
  subscribe = (l: () => void) => { this.listeners.add(l); return () => { this.listeners.delete(l); }; };
  getSnapshot = () => this.snap;
  set(next: ChakraClock) {
    const s = this.snap;
    if (s.elapsedMs === next.elapsedMs && s.remainingMs === next.remainingMs && s.totalMs === next.totalMs) return;
    this.snap = next;
    this.listeners.forEach((l) => l());
  }
}

const sec = (ms: number | null) => (ms == null ? null : Math.round(ms / 1000) * 1000);

const ChakraPlayerCtx = createContext<UseChakraPlayerReturn | null>(null);
const ClockCtx = createContext<ClockStore | null>(null);
const PauseCtx = createContext<(() => void) | null>(null);

type EngineModule = typeof import('@/lib/chakraPlayerEngine');
let engineModule: EngineModule | null = null;
let engineLoading: Promise<EngineModule> | null = null;

/**
 * Downloads the audio engine. It is not in the code every page loads: the player page asks for it as
 * soon as it opens, so by the time a visitor presses play it is already here and the AudioContext is
 * created inside the click, as browsers require.
 */
export function preloadChakraEngine(): Promise<EngineModule> {
  if (engineModule) return Promise.resolve(engineModule);
  engineLoading ??= import('@/lib/chakraPlayerEngine').then((m) => { engineModule = m; return m; }).catch((e) => { engineLoading = null; throw e; });
  return engineLoading;
}

function isAppleTouch(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function supportsMediaRoute(): boolean {
  return typeof window !== 'undefined' && typeof HTMLMediaElement !== 'undefined' && 'srcObject' in HTMLMediaElement.prototype
    && typeof AudioContext !== 'undefined' && typeof AudioContext.prototype.createMediaStreamDestination === 'function';
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  // Revoked later: some browsers (Safari) start the download after the click returns.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Mounted once at the app root (see src/App.tsx) so the engine and its state survive route
 * navigation: the whole point of the sitewide persistent player. The audio engine itself is created
 * on first play.
 */
export function ChakraPlayerProvider({ children }: { children: ReactNode }) {
  const engineRef = useRef<ChakraPlayerEngine | null>(null);
  const clockRef = useRef<ClockStore | null>(null);
  if (!clockRef.current) clockRef.current = new ClockStore();
  const clock = clockRef.current;
  const { beginTratak, endTratak } = useSound();
  const soundRef = useRef({ beginTratak, endTratak });
  soundRef.current = { beginTratak, endTratak };

  const [supported, setSupported] = useState(true);
  const [prefsReady, setPrefsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePreset, setActivePreset] = useState<PresetId | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<PresetId>(DEFAULT_PREFS.preset);
  const [masterVolume, setMasterVolumeState] = useState(DEFAULT_PREFS.volume);
  const [options, setOptions] = useState<PlayerOptions>(DEFAULT_OPTIONS);
  const [sleepTimerMinutes, setSleepTimerMinutesState] = useState<SleepMinutes>(null);
  const [keepAwake, setKeepAwakeState] = useState(false);
  const [mediaRoute, setMediaRouteState] = useState(false);
  const [mediaRouteChosen, setMediaRouteChosen] = useState<boolean | null>(null);
  const [wakeLockSupported, setWakeLockSupported] = useState(false);
  const [mediaRouteSupported, setMediaRouteSupported] = useState(false);
  const [recordingSupported, setRecordingSupported] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const recordingRef = useRef<{ stop: () => Promise<{ blob: Blob; mime: string }> } | null>(null);
  // Counts play requests and whatever cancels one (pause, close), so a start that had to wait for the
  // engine's code to download does nothing if the visitor has changed their mind in the meantime.
  const playSeq = useRef(0);
  // The settings as this browser holds them (the defaults when it holds none), so that only a change is written.
  const storedPrefs = useRef<StoredPrefs>(DEFAULT_PREFS);

  // The latest values, for callbacks that must keep one identity.
  const live = useRef({ isPlaying, activePreset, selectedPreset, masterVolume, options, sleepTimerMinutes, mediaRoute });
  live.current = { isPlaying, activePreset, selectedPreset, masterVolume, options, sleepTimerMinutes, mediaRoute };


  const refreshClock = useCallback(() => {
    const e = engineRef.current;
    if (!e) { clock.set(EMPTY_CLOCK); return; }
    clock.set({ elapsedMs: sec(e.elapsedMs), remainingMs: sec(e.sleepRemainingMs), totalMs: e.sleepTotalMs });
  }, [clock]);

  // Capabilities and remembered settings, read once the page is running in the browser.
  //
  // This provider sits above every page, and a pre-rendered page is still being taken over by React
  // when this effect runs. An ordinary update to the context at that moment forces React to finish
  // the page's hydration at once; if any lazy part of the page is not loaded yet it gives up, throws
  // away the pre-rendered page and renders it again (React error 421, seen on /blog about one load in
  // six). A transition waits for hydration instead, so these values arrive a moment later and the
  // page is never re-rendered for them.
  useEffect(() => {
    const supportedNow = !!(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);
    const wakeLock = 'wakeLock' in navigator;
    const route = supportsMediaRoute();
    const recording = typeof MediaRecorder !== 'undefined' && pickRecordMime((m) => MediaRecorder.isTypeSupported?.(m) ?? false) !== null;
    let raw: string | null = null;
    try { raw = localStorage.getItem(CHAKRA_PREFS_KEY); } catch { /* storage unavailable */ }
    const prefs = parsePrefs(raw);
    storedPrefs.current = prefs;
    startTransition(() => {
      setSupported(supportedNow);
      setWakeLockSupported(wakeLock);
      setMediaRouteSupported(route);
      setRecordingSupported(recording);
      setSelectedPreset(prefs.preset);
      setMasterVolumeState(prefs.volume);
      setOptions(prefs.options);
      setKeepAwakeState(prefs.keepAwake);
      setMediaRouteChosen(prefs.mediaRoute);
      // Phones get lock-screen playback by default except Apple devices, where it is offered but not assumed.
      setMediaRouteState(route && (prefs.mediaRoute ?? !isAppleTouch()));
      setPrefsReady(true);
    });
  }, []);

  // Saved only when a setting differs from what this browser already holds. This provider runs on every
  // page, so writing the settings as soon as they are read would leave the defaults in the browser of a
  // visitor who never opened the player, and put them back after "Delete everything on this device".
  useEffect(() => {
    if (!prefsReady) return;
    const now: StoredPrefs = { preset: selectedPreset, volume: masterVolume, options, keepAwake, mediaRoute: mediaRouteChosen };
    if (samePrefs(now, storedPrefs.current)) return;
    storedPrefs.current = now;
    try { localStorage.setItem(CHAKRA_PREFS_KEY, serializePrefs(now)); } catch { /* storage unavailable */ }
  }, [prefsReady, selectedPreset, masterVolume, options, keepAwake, mediaRouteChosen]);

  useWakeLock(keepAwake && isPlaying);

  // Wires the engine's own signals to the interface. Runs once, when the engine is first made.
  const wireEngine = useCallback((engine: ChakraPlayerEngine) => {
    engine.onSleepComplete = () => {
      setIsPlaying(false);
      setSleepTimerMinutesState(null);
      soundRef.current.endTratak();
      setAnnouncement('Sleep timer finished. The sound has faded out.');
      refreshClock();
    };
    engine.onAudibleChange = (audible) => {
      if (live.current.isPlaying === audible) return;
      setIsPlaying(audible);
      if (audible) soundRef.current.beginTratak(false); else soundRef.current.endTratak();
      setAnnouncement(audible ? 'Playback resumed.' : 'Playback was interrupted. Press play to continue.');
      refreshClock();
    };
  }, [refreshClock]);

  useEffect(() => () => {
    engineRef.current?.dispose();
    soundRef.current.endTratak();
  }, []);

  // Tick the clock while playing. The value is read from the audio clock, never accumulated, so a
  // background tab whose timers are throttled shows the right time as soon as it ticks again.
  useEffect(() => {
    refreshClock();
    if (!isPlaying) return;
    const id = window.setInterval(refreshClock, 500);
    const onVisible = () => { if (document.visibilityState === 'visible') refreshClock(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { window.clearInterval(id); document.removeEventListener('visibilitychange', onVisible); };
  }, [isPlaying, sleepTimerMinutes, refreshClock]);

  const startEngine = useCallback((mod: EngineModule, preset: PresetId) => {
    let engine = engineRef.current;
    if (!engine) { engine = mod.createChakraPlayerEngine(); engineRef.current = engine; wireEngine(engine); }
    const l = live.current;
    void engine.setMediaRoute(l.mediaRoute);
    if (l.sleepTimerMinutes != null && engine.sleepTotalMs == null) engine.armSleepTimer(l.sleepTimerMinutes);
    engine.play(preset, l.options, l.masterVolume).then(refreshClock).catch(() => {
      setIsPlaying(false); soundRef.current.endTratak();
    });
  }, [wireEngine, refreshClock]);

  const play = useCallback((preset: PresetId) => {
    if (typeof window === 'undefined') return;
    soundRef.current.beginTratak(false); // duck the site's background hum while a tone plays, from any page
    setIsPlaying(true);
    setActivePreset(preset);
    setSelectedPreset(preset);
    setAnnouncement(`Playing ${PRESET_BRIEF[preset].name}, ${PRESET_FREQUENCIES[preset]} hertz.`);
    // With the engine already downloaded (the player page does that on open) this runs inside the click.
    const seq = ++playSeq.current;
    if (engineModule) startEngine(engineModule, preset);
    else {
      preloadChakraEngine()
        .then((m) => { if (playSeq.current === seq) startEngine(m, preset); })
        .catch(() => { if (playSeq.current === seq) { setIsPlaying(false); soundRef.current.endTratak(); } });
    }
    trackEvent('player_play', { preset });
  }, [startEngine]);

  const pause = useCallback(() => {
    playSeq.current++;
    engineRef.current?.pause();
    soundRef.current.endTratak();
    setIsPlaying(false);
    setAnnouncement('Paused.');
    refreshClock();
    trackEvent('player_pause', { preset: live.current.activePreset });
  }, [refreshClock]);

  const pauseIfPlaying = useCallback(() => { if (live.current.isPlaying) pause(); }, [pause]);

  /** Downloads a finished clip, named after the tone it was recorded on. */
  const saveClip = useCallback((r: { blob: Blob; mime: string }, p: PresetId | null = live.current.activePreset) => {
    downloadBlob(r.blob, recordingFileName(p, p ? PRESET_FREQUENCIES[p] : null, new Date(), r.mime));
    trackEvent('player_record_download', { preset: p });
  }, []);

  const stop = useCallback(() => {
    playSeq.current++;
    const was = live.current.activePreset;
    // Closing the player while a clip is being recorded keeps the clip: it is finished and saved first.
    const recording = recordingRef.current;
    recordingRef.current = null;
    if (recording) recording.stop().then((r) => saveClip(r, was)).catch(() => { /* nothing recorded */ });
    engineRef.current?.stop();
    soundRef.current.endTratak();
    setIsPlaying(false);
    setActivePreset(null);
    setSleepTimerMinutesState(null);
    setIsRecording(false);
    setAnnouncement(recording ? 'Player closed. Your recording was saved.' : 'Player closed.');
    clock.set(EMPTY_CLOCK);
    trackEvent('player_stop', { preset: was });
  }, [clock, saveClip]);

  // The tone on show is the tone Play starts. `play` sets both, so the two differ only after a tone was
  // chosen without playing it (a link such as #throat while another tone is paused).
  const togglePlay = useCallback(() => {
    const l = live.current;
    if (l.isPlaying) pause(); else play(l.selectedPreset);
  }, [pause, play]);

  // Choosing a tone: while one is sounding it switches to the new one, as the list does. While paused it
  // replaces the paused tone, so Play, the docked player and the lock screen all name the tone on show.
  const selectPreset = useCallback((preset: PresetId) => {
    if (live.current.isPlaying) { play(preset); return; }
    setSelectedPreset(preset);
    if (live.current.activePreset != null) setActivePreset(preset);
  }, [play]);

  const stepBy = useCallback((d: number) => {
    const cur = PRESET_IDS.indexOf(live.current.selectedPreset);
    play(PRESET_IDS[(cur + d + PRESET_IDS.length) % PRESET_IDS.length]);
  }, [play]);
  const next = useCallback(() => stepBy(1), [stepBy]);
  const previous = useCallback(() => stepBy(-1), [stepBy]);
  const shuffle = useCallback(() => {
    const cur = PRESET_IDS.indexOf(live.current.selectedPreset);
    let n = cur;
    while (n === cur) n = Math.floor(Math.random() * PRESET_IDS.length);
    play(PRESET_IDS[n]);
  }, [play]);

  const setMasterVolume = useCallback((v: number) => {
    const c = Math.min(1, Math.max(0, v));
    setMasterVolumeState(c);
    engineRef.current?.setMasterVolume(c);
  }, []);
  const nudgeVolume = useCallback((d: number) => setMasterVolume(Math.round((live.current.masterVolume + d) * 100) / 100), [setMasterVolume]);

  const applyOptions = useCallback((patch: Partial<PlayerOptions>) => {
    const merged = { ...live.current.options, ...patch };
    live.current.options = merged;
    setOptions(merged);
    if (live.current.isPlaying) engineRef.current?.updateOptions(merged);
  }, []);
  const setBinauralOn = useCallback((on: boolean) => applyOptions({ binauralOn: on }), [applyOptions]);
  const setBeatHz = useCallback((hz: number) => applyOptions({ beatHz: hz }), [applyOptions]);
  const setIsochronicOn = useCallback((on: boolean) => applyOptions({ isochronicOn: on }), [applyOptions]);
  const setPulseHz = useCallback((hz: number) => applyOptions({ pulseHz: hz }), [applyOptions]);

  const setSleepTimer = useCallback((m: SleepMinutes) => {
    setSleepTimerMinutesState(m);
    live.current.sleepTimerMinutes = m;
    engineRef.current?.armSleepTimer(m);
    setAnnouncement(m == null ? 'Sleep timer off.' : `Sleep timer set for ${m} minutes.`);
    refreshClock();
    trackEvent('player_timer_set', { minutes: m });
  }, [refreshClock]);

  const setKeepAwake = useCallback((on: boolean) => setKeepAwakeState(on), []);
  const setMediaRoute = useCallback((on: boolean) => {
    setMediaRouteChosen(on);
    setMediaRouteState(on);
    live.current.mediaRoute = on;
    void engineRef.current?.setMediaRoute(on);
  }, []);

  const startRecording = useCallback(() => {
    const handle = engineRef.current?.startRecording(RECORD_MAX_SECONDS, (r) => {
      recordingRef.current = null; setIsRecording(false); setAnnouncement('Ten minute limit reached. Your clip is downloading.'); saveClip(r);
    });
    if (!handle) { setAnnouncement('Recording is not available in this browser.'); return; }
    recordingRef.current = handle;
    setIsRecording(true);
    setAnnouncement('Recording started.');
  }, [saveClip]);

  const stopRecording = useCallback(() => {
    const handle = recordingRef.current;
    if (!handle) return;
    recordingRef.current = null;
    setIsRecording(false);
    handle.stop().then((r) => { saveClip(r); setAnnouncement('Recording saved.'); }).catch(() => { /* nothing recorded */ });
  }, [saveClip]);

  const getAnalyserNode = useCallback(() => engineRef.current?.getAnalyser() ?? null, []);

  // Lock screen, headset buttons and the browser's media popup (where the browser offers them).
  const actions = useRef({ play, pause, next, previous, stop });
  actions.current = { play, pause, next, previous, stop };
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || typeof MediaMetadata === 'undefined') return;
    const ms = navigator.mediaSession;
    if (!activePreset) { ms.metadata = null; ms.playbackState = 'none'; return; }
    ms.metadata = new MediaMetadata({
      title: `${PRESET_BRIEF[activePreset].name} · ${PRESET_FREQUENCIES[activePreset]} Hz`,
      artist: 'VediCosmic',
      album: 'Chakra Frequency Player',
      artwork: [
        { src: '/icon-180.png', sizes: '180x180', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    });
    ms.playbackState = isPlaying ? 'playing' : 'paused';
  }, [activePreset, isPlaying]);
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    const set = (a: MediaSessionAction, fn: MediaSessionActionHandler | null) => { try { ms.setActionHandler(a, fn); } catch { /* unsupported action */ } };
    if (activePreset == null) { (['play', 'pause', 'previoustrack', 'nexttrack', 'stop'] as const).forEach((a) => set(a, null)); return; }
    set('play', () => actions.current.play(live.current.selectedPreset));
    set('pause', () => actions.current.pause());
    set('previoustrack', () => actions.current.previous());
    set('nexttrack', () => actions.current.next());
    set('stop', () => actions.current.stop());
    return () => { (['play', 'pause', 'previoustrack', 'nexttrack', 'stop'] as const).forEach((a) => set(a, null)); };
  }, [activePreset]);

  const value = useMemo<UseChakraPlayerReturn>(() => ({
    supported, prefsReady, isPlaying, activePreset, selectedPreset, masterVolume,
    binauralOn: options.binauralOn, beatHz: options.beatHz, isochronicOn: options.isochronicOn, pulseHz: options.pulseHz,
    sleepTimerMinutes,
    play, pause, togglePlay, selectPreset, next, previous, shuffle, stop, pauseIfPlaying, setMasterVolume, nudgeVolume,
    setBinauralOn, setBeatHz, setIsochronicOn, setPulseHz, setSleepTimer,
    keepAwake, setKeepAwake, wakeLockSupported, mediaRoute, setMediaRoute, mediaRouteSupported,
    recordingSupported, isRecording, startRecording, stopRecording, getAnalyserNode, announcement,
  }), [
    supported, prefsReady, isPlaying, activePreset, selectedPreset, masterVolume, options, sleepTimerMinutes,
    play, pause, togglePlay, selectPreset, next, previous, shuffle, stop, pauseIfPlaying, setMasterVolume, nudgeVolume,
    setBinauralOn, setBeatHz, setIsochronicOn, setPulseHz, setSleepTimer,
    keepAwake, setKeepAwake, wakeLockSupported, mediaRoute, setMediaRoute, mediaRouteSupported,
    recordingSupported, isRecording, startRecording, stopRecording, getAnalyserNode, announcement,
  ]);

  return (
    <ClockCtx.Provider value={clock}>
      <PauseCtx.Provider value={pauseIfPlaying}>
        <ChakraPlayerCtx.Provider value={value}>{children}</ChakraPlayerCtx.Provider>
      </PauseCtx.Provider>
    </ClockCtx.Provider>
  );
}

export function useChakraPlayerContext(): UseChakraPlayerReturn {
  const ctx = useContext(ChakraPlayerCtx);
  if (!ctx) throw new Error('useChakraPlayer must be used inside ChakraPlayerProvider');
  return ctx;
}

/** The elapsed and remaining time. Re-renders its component about once a second while playing. */
export function useChakraClock(): ChakraClock {
  const store = useContext(ClockCtx);
  if (!store) throw new Error('useChakraClock must be used inside ChakraPlayerProvider');
  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => EMPTY_CLOCK);
}

/**
 * Returns pauseIfPlaying and nothing else. The function never changes, and the caller does not
 * re-render when the player's state does, so pages that only need to quieten the tone (a tool with its own
 * sound) should use this rather than useChakraPlayer().
 */
export function usePauseChakraIfPlaying(): () => void {
  const fn = useContext(PauseCtx);
  if (!fn) throw new Error('usePauseChakraIfPlaying must be used inside ChakraPlayerProvider');
  return fn;
}
