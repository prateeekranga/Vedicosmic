import { describe, expect, it } from 'vitest';
import content from '@/content/toolContent/chakra-frequency-player';
import { CHAKRAS } from '@/data/chakras';
import { PRESETS, formatMmSs as formatFromPresets } from '@/data/chakraPresets';
import {
  DEFAULT_OPTIONS, DEFAULT_PREFS, OVERTONES_ON, OVERTONE_LEVELS, overtonePlan, ListenClock, PRESET_BRIEF, PRESET_FREQUENCIES, PRESET_IDS, REFERENCE_GAIN, SleepTimer,
  equalLoudnessSpl, extensionForMime, formatMmSs, isPresetId, keyAction, loudnessGain, parsePrefs, parseToneHash,
  pickRecordMime, recordingFileName, samePrefs, serializePrefs, timerSeconds, toneHash, volumeToGain, type StoredPrefs,
} from '@/lib/chakraPlayerCore';

describe('chakra player presets', () => {
  it('has the seven chakra tones in order, plus the Sleep Mix at 174 Hz', () => {
    expect(PRESET_IDS).toEqual(['root', 'sacral', 'solar', 'heart', 'throat', 'third-eye', 'crown', 'sleep']);
    expect(PRESET_IDS.map((id) => PRESET_FREQUENCIES[id])).toEqual([396, 417, 528, 639, 741, 852, 963, 174]);
    expect(PRESETS.map((p) => p.id)).toEqual([...PRESET_IDS]);
    PRESETS.forEach((p) => expect(p.freq).toBe(PRESET_FREQUENCIES[p.id]));
  });

  it('keeps the small brief used by the docked player in step with the chakra data', () => {
    CHAKRAS.forEach((c) => {
      expect(PRESET_BRIEF[c.id as keyof typeof PRESET_BRIEF]).toEqual({ name: c.name, color: c.color });
    });
    expect(PRESET_BRIEF.sleep.name).toBe('Sleep Mix');
    expect(PRESETS.find((p) => p.id === 'sleep')!.color).toBe(PRESET_BRIEF.sleep.color);
  });

  it('starts with every option off and the documented rates', () => {
    expect(DEFAULT_OPTIONS).toEqual({ binauralOn: false, beatHz: 6, isochronicOn: false, pulseHz: 5 });
  });

  it('formats times as m:ss, and h:mm:ss past an hour', () => {
    expect(formatMmSs(0)).toBe('0:00');
    expect(formatMmSs(59_400)).toBe('0:59');
    expect(formatMmSs(61_000)).toBe('1:01');
    expect(formatMmSs(3_600_000)).toBe('1:00:00');
    expect(formatMmSs(-5)).toBe('0:00');
    expect(formatFromPresets).toBe(formatMmSs);
  });
});

describe('the page copy', () => {
  it('lists every preset in its table, with the same name, Sanskrit name, seed syllable and Hz as the player shows', () => {
    const t = content.table!;
    expect(t.head).toEqual(['Chakra', 'Sanskrit', 'Seed syllable', 'Frequency']);
    expect(t.rows).toHaveLength(PRESETS.length);
    t.rows.forEach((row, i) => {
      const p = PRESETS[i];
      expect(row, p.id).toEqual([p.name, p.sanskrit, p.bija === '—' ? 'none' : p.bija, `${p.freq} Hz`]);
    });
  });

  it('says the frequency pairing is a modern convention, and promises no outcome', () => {
    const all = JSON.stringify(content);
    expect(all).toMatch(/modern/i);
    expect(content.table!.note).toMatch(/modern Solfeggio convention, not a classical teaching/);
    expect(content.lastReviewed).toBe('2026-12-20');
    expect(all).not.toContain('\u2014');
  });
});

describe('overtones', () => {
  it('are two very quiet ones when on, and none when off (plain sine tones)', () => {
    const on = overtonePlan(true);
    expect(on.map((o) => o.mult)).toEqual([2, 3]);
    on.forEach((o) => { expect(o.level).toBeLessThan(0.05); expect(Math.abs(o.pan)).toBeLessThanOrEqual(0.5); });
    expect(20 * Math.log10(OVERTONE_LEVELS.second)).toBeLessThan(-25);
    expect(20 * Math.log10(OVERTONE_LEVELS.third)).toBeLessThan(-35);
    expect(overtonePlan(false)).toEqual([]);
  });

  it('follow the single switch by default, and the copy mentions them only while it is on', () => {
    expect(overtonePlan()).toEqual(overtonePlan(OVERTONES_ON));
    const copy = JSON.stringify(content.method.paragraphs);
    expect(/overtones/.test(copy)).toBe(OVERTONES_ON);
    expect(copy).toMatch(OVERTONES_ON ? /twice and three times/ : /no added overtones/);
  });
});

describe('equal-loudness compensation', () => {
  it('reads the 40-phon contour: low tones need more level, and 1 kHz is the 40 dB anchor', () => {
    expect(equalLoudnessSpl(1000)).toBeCloseTo(40, 0);
    expect(equalLoudnessSpl(174)).toBeGreaterThan(equalLoudnessSpl(396));
    expect(equalLoudnessSpl(396)).toBeGreaterThan(equalLoudnessSpl(963));
    expect(equalLoudnessSpl(10)).toBe(equalLoudnessSpl(100));
    expect(equalLoudnessSpl(20000)).toBe(equalLoudnessSpl(4000));
  });

  it('matches the 40-phon contour at the tone frequencies to within half a decibel', () => {
    for (const [hz, spl] of [[396, 45.1], [528, 42.6], [639, 41.3], [963, 40.0]] as const) expect(Math.abs(equalLoudnessSpl(hz) - spl), `${hz} Hz`).toBeLessThan(0.5);
    for (const [hz, gain] of [[396, 0.7], [528, 0.575], [639, 0.51], [963, 0.46]] as const) expect(loudnessGain(hz)).toBeCloseTo(gain, 1);
  });

  it('gives the Root tone the reference gain and every higher chakra tone a little less, never more', () => {
    const tones = PRESET_IDS.filter((id) => id !== 'sleep').map((id) => PRESET_FREQUENCIES[id]);
    expect(loudnessGain(396)).toBeCloseTo(REFERENCE_GAIN, 6);
    for (let i = 1; i < tones.length; i++) expect(loudnessGain(tones[i]), `${tones[i]} Hz`).toBeLessThan(loudnessGain(tones[i - 1]) + 1e-9);
    tones.forEach((hz) => { expect(loudnessGain(hz)).toBeGreaterThan(0.3); expect(loudnessGain(hz)).toBeLessThanOrEqual(0.7); });
    // The top tone is about 3.5 dB below the Root tone (70 per cent of the 5 dB the ear gains).
    expect(20 * Math.log10(loudnessGain(963) / loudnessGain(396))).toBeGreaterThan(-4.5);
    expect(20 * Math.log10(loudnessGain(963) / loudnessGain(396))).toBeLessThan(-2.5);
  });

  it('never returns a gain that could clip, even for a very low frequency', () => {
    expect(loudnessGain(40)).toBeLessThanOrEqual(0.9);
    expect(loudnessGain(174)).toBeLessThanOrEqual(0.9);
  });

  it('turns the volume slider into a gain on a curve, clamped to 0..1', () => {
    expect(volumeToGain(0)).toBe(0);
    expect(volumeToGain(1)).toBe(1);
    expect(volumeToGain(0.5)).toBeLessThan(0.5);
    expect(volumeToGain(-3)).toBe(0);
    expect(volumeToGain(9)).toBe(1);
    expect(volumeToGain(Number.NaN)).toBe(0);
  });
});

describe('sleep timer arithmetic', () => {
  it('counts down only while running, on whatever clock it is given', () => {
    const t = new SleepTimer();
    expect(t.remaining(0)).toBeNull();
    t.arm(900);
    expect(t.remaining(5)).toBe(900); // armed, not started: full length
    t.start(10);
    expect(t.remaining(10)).toBe(900);
    expect(t.remaining(310)).toBe(600);
    t.pause(310);
    expect(t.remaining(5000)).toBe(600); // frozen
    t.start(5000);
    expect(t.endsAt).toBe(5600);
    expect(t.remaining(5100)).toBe(500);
    expect(t.remaining(99999)).toBe(0);
  });

  it('puts the fade-out in the last six seconds, or from now if the timer is shorter', () => {
    const t = new SleepTimer();
    t.arm(900); t.start(100);
    expect(t.fadeWindow(100)).toEqual({ start: 994, end: 1000 });
    expect(t.fadeWindow(997)).toEqual({ start: 997, end: 1000 });
    const short = new SleepTimer();
    short.arm(2.7); short.start(0);
    expect(short.fadeWindow(0)).toEqual({ start: 0, end: 2.7 });
    expect(new SleepTimer().fadeWindow(0)).toBeNull();
  });

  it('keeps a pause that falls inside the fade: resuming continues from what is left', () => {
    const t = new SleepTimer();
    t.arm(60); t.start(0); t.pause(57);
    t.start(200);
    expect(t.endsAt).toBeCloseTo(203);
    expect(t.fadeWindow(200)).toEqual({ start: 200, end: 203 });
  });

  it('ignores a second start, clears, and re-arms to the full length', () => {
    const t = new SleepTimer();
    t.arm(100); t.start(0); t.start(50);
    expect(t.endsAt).toBe(100);
    t.arm(30);
    expect(t.running).toBe(false);
    expect(t.remaining(0)).toBe(30);
    t.clear();
    expect(t.armed).toBe(false);
    expect(t.remaining(0)).toBeNull();
  });

  it('scales the length for tests, and ignores a nonsense scale', () => {
    expect(timerSeconds(15)).toBe(900);
    expect(timerSeconds(15, 0.01)).toBeCloseTo(9);
    expect(timerSeconds(15, -1)).toBe(900);
    expect(timerSeconds(15, Number.NaN)).toBe(900);
    expect(timerSeconds(15, 0)).toBe(900);
  });
});

describe('listening clock', () => {
  it('counts across a pause without counting the pause, and never runs backwards', () => {
    const c = new ListenClock();
    expect(c.elapsed(0)).toBe(0);
    c.start(10);
    expect(c.elapsed(25)).toBe(15);
    c.pause(25);
    expect(c.elapsed(1000)).toBe(15);
    c.start(1000);
    expect(c.elapsed(1005)).toBe(20);
    expect(c.elapsed(900)).toBe(15); // a clock that was reset to an earlier time cannot reduce it
    c.reset();
    expect(c.elapsed(5)).toBe(0);
  });
});

describe('deep links', () => {
  it('reads tone names, Sanskrit names and frequencies', () => {
    expect(parseToneHash('#heart')).toBe('heart');
    expect(parseToneHash('heart')).toBe('heart');
    expect(parseToneHash('#HEART')).toBe('heart');
    expect(parseToneHash('#Anahata')).toBe('heart');
    expect(parseToneHash('#solar-plexus')).toBe('solar');
    expect(parseToneHash('#third%20eye')).toBe('third-eye');
    expect(parseToneHash('#third-eye')).toBe('third-eye');
    expect(parseToneHash('#sleep')).toBe('sleep');
    expect(parseToneHash('#528hz')).toBe('solar');
    expect(parseToneHash('#528Hz')).toBe('solar');
    expect(parseToneHash('#528-hz')).toBe('solar');
    expect(parseToneHash('#528')).toBe('solar');
    expect(parseToneHash('#174hz')).toBe('sleep');
  });

  it('maps every frequency and every id', () => {
    PRESET_IDS.forEach((id) => {
      expect(parseToneHash(`#${PRESET_FREQUENCIES[id]}hz`)).toBe(id);
      expect(parseToneHash(toneHash(id))).toBe(id);
    });
  });

  it('ignores anything else, including other fragments on the page and bad escapes', () => {
    for (const bad of ['', '#', '#faq', '#432hz', '#528khz', '#1000hz', '#%E0%A4%A', '#heart;drop', '#__proto__', '#constructor', '#toString', '#' + 'a'.repeat(200)]) {
      expect(parseToneHash(bad), bad).toBeNull();
    }
    expect(parseToneHash(null)).toBeNull();
    expect(parseToneHash(undefined)).toBeNull();
  });
});

describe('remembered settings', () => {
  it('returns the defaults for nothing, garbage, or the wrong kind of value', () => {
    for (const raw of [null, undefined, '', 'not json', '[]', '7', 'null', 42, [], true]) {
      expect(parsePrefs(raw), String(raw)).toEqual(DEFAULT_PREFS);
    }
  });

  it('round-trips valid settings', () => {
    const p = { preset: 'crown' as const, volume: 0.35, options: { binauralOn: true, beatHz: 8.5, isochronicOn: true, pulseHz: 3 }, keepAwake: true, mediaRoute: false };
    expect(parsePrefs(serializePrefs(p))).toEqual(p);
  });

  it('repairs each bad field on its own and keeps the good ones', () => {
    const got = parsePrefs({ preset: 'bogus', volume: 7, options: { binauralOn: 'yes', beatHz: 99, isochronicOn: true, pulseHz: -4 }, keepAwake: 'true', mediaRoute: 'x' });
    expect(got.preset).toBe('root');
    expect(got.volume).toBe(1);
    expect(got.options).toEqual({ binauralOn: false, beatHz: 12, isochronicOn: true, pulseHz: 1 });
    expect(got.keepAwake).toBe(false);
    expect(got.mediaRoute).toBeNull();
    expect(parsePrefs({ volume: 'loud', options: { beatHz: Number.NaN } }).volume).toBe(DEFAULT_PREFS.volume);
    expect(parsePrefs({ options: { beatHz: 5.3 } }).options.beatHz).toBe(5.5); // snaps to the slider's half-hertz step
    expect(parsePrefs({ options: 'x' }).options).toEqual(DEFAULT_OPTIONS);
  });

  it('tells settings that match from settings that differ in any one field', () => {
    const base = parsePrefs(null);
    // What a first visit holds matches the defaults, so nothing is written for it.
    expect(samePrefs(base, DEFAULT_PREFS)).toBe(true);
    expect(samePrefs(parsePrefs(serializePrefs(base)), base)).toBe(true);
    // The order the fields were written in does not matter.
    expect(samePrefs(parsePrefs('{"mediaRoute":null,"keepAwake":false,"options":{"pulseHz":5,"isochronicOn":false,"beatHz":6,"binauralOn":false},"volume":0.7,"preset":"root"}'), base)).toBe(true);
    const changes: StoredPrefs[] = [
      { ...base, preset: 'heart' },
      { ...base, volume: 0.65 },
      { ...base, keepAwake: true },
      { ...base, mediaRoute: false },
      { ...base, mediaRoute: true },
      { ...base, options: { ...base.options, binauralOn: true } },
      { ...base, options: { ...base.options, beatHz: 6.5 } },
      { ...base, options: { ...base.options, isochronicOn: true } },
      { ...base, options: { ...base.options, pulseHz: 4.5 } },
    ];
    for (const changed of changes) {
      expect(samePrefs(changed, base), JSON.stringify(changed)).toBe(false);
      expect(samePrefs(base, changed), JSON.stringify(changed)).toBe(false);
      expect(samePrefs(changed, { ...changed, options: { ...changed.options } })).toBe(true);
    }
  });

  it('does not share the default options object between calls', () => {
    const a = parsePrefs(null); a.options.beatHz = 9;
    expect(parsePrefs(null).options.beatHz).toBe(6);
    expect(DEFAULT_OPTIONS.beatHz).toBe(6);
  });

  it('knows a preset id when it sees one', () => {
    expect(isPresetId('heart')).toBe(true);
    expect(isPresetId('Heart')).toBe(false);
    expect(isPresetId(3)).toBe(false);
  });
});

describe('recording', () => {
  it('picks the first format the browser can record, in order of preference', () => {
    expect(pickRecordMime(() => true)).toBe('audio/webm;codecs=opus');
    expect(pickRecordMime((m) => m.startsWith('audio/mp4'))).toBe('audio/mp4;codecs=mp4a.40.2');
    expect(pickRecordMime((m) => m === 'audio/mp4')).toBe('audio/mp4');
    expect(pickRecordMime(() => false)).toBeNull();
    expect(pickRecordMime(() => { throw new Error('boom'); })).toBeNull();
  });

  it('names the file after the tone, the frequency and the local time, with the right extension', () => {
    const d = new Date(2026, 11, 20, 7, 5);
    expect(recordingFileName('heart', 639, d, 'audio/webm;codecs=opus')).toBe('vedicosmic-heart-639hz-20261220-0705.webm');
    expect(recordingFileName('sleep', 174, d, 'audio/mp4')).toBe('vedicosmic-sleep-174hz-20261220-0705.m4a');
    expect(recordingFileName(null, null, d, 'audio/ogg;codecs=opus')).toBe('vedicosmic-chakra-20261220-0705.ogg');
    expect(extensionForMime('audio/webm')).toBe('webm');
  });
});

describe('keyboard shortcuts', () => {
  const body = { tag: 'DIV', editable: false };
  const button = { tag: 'BUTTON', editable: false };
  const slider = { tag: 'INPUT', editable: false, type: 'range' };
  const text = { tag: 'INPUT', editable: false, type: 'text' };

  it('maps the keys when focus is on the player itself', () => {
    expect(keyAction(' ', body)).toBe('toggle');
    expect(keyAction('k', body)).toBe('toggle');
    expect(keyAction('K', body)).toBe('toggle');
    expect(keyAction('ArrowLeft', body)).toBe('previous');
    expect(keyAction('ArrowRight', body)).toBe('next');
    expect(keyAction('ArrowUp', body)).toBe('volume-up');
    expect(keyAction('ArrowDown', body)).toBe('volume-down');
    expect(keyAction('a', body)).toBeNull();
  });

  it('leaves Space to a focused button (it already presses it) but still takes K and arrows', () => {
    expect(keyAction(' ', button)).toBeNull();
    expect(keyAction('k', button)).toBe('toggle');
    expect(keyAction('ArrowRight', button)).toBe('next');
    expect(keyAction(' ', { tag: 'DIV', editable: false, role: 'switch' })).toBeNull();
  });

  it('leaves a focused slider its own arrows and Space', () => {
    ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].forEach((k) => expect(keyAction(k, slider), k).toBeNull());
  });

  it('never acts while typing, in a select, or with a modifier held', () => {
    ['k', ' ', 'ArrowLeft'].forEach((k) => {
      expect(keyAction(k, text)).toBeNull();
      expect(keyAction(k, { tag: 'TEXTAREA', editable: false })).toBeNull();
      expect(keyAction(k, { tag: 'SELECT', editable: false })).toBeNull();
      expect(keyAction(k, { tag: 'DIV', editable: true })).toBeNull();
      expect(keyAction(k, body, { ctrl: true })).toBeNull();
      expect(keyAction(k, body, { meta: true })).toBeNull();
      expect(keyAction(k, body, { alt: true })).toBeNull();
    });
  });
});

describe('the provider and the pages under it', () => {
  // The provider wraps every page. A plain state update from its mount effect lands while a
  // pre-rendered page is still being hydrated and can make React discard and re-render the page
  // (React error 421, seen on /blog on 21 December 2026). The update must be a transition.
  it('restores the remembered settings inside a transition', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('../src/contexts/ChakraPlayerContext.tsx', import.meta.url), 'utf8');
    const effect = src.slice(src.indexOf('// Capabilities and remembered settings'));
    const body = effect.slice(0, effect.indexOf('}, []);'));
    const inTransition = body.slice(body.indexOf('startTransition(() => {'));
    expect(body).toContain('startTransition(() => {');
    for (const setter of body.match(/\bset[A-Z]\w*\(/g) ?? []) expect(inTransition, setter).toContain(setter);
    expect(inTransition).toContain('setPrefsReady(true)');
  });
});
