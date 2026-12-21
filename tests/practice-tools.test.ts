import { describe, expect, it } from 'vitest';
import { MANTRAS } from '@/data/mantras';
import { YANTRAS } from '@/data/yantras';
import { CRYSTALS } from '@/data/crystals';
import { TAROT_DECK } from '@/data/tarot';
import { DEITIES } from '@/data/deities';
import { CHAKRAS, chakraScores } from '@/data/chakras';
import { cardForDay } from '@/tools/TarotTool';
import { calendarDaysAlive } from '@/tools/BiorhythmTool';
import { phaseAtElapsed } from '@/tools/PranayamaTool';
import { daysBetween, normaliseStore, phaseAtElapsed as sosStepAt } from '@/tools/UrdhvaTool';
import { DIRS, ROOMS } from '@/tools/VastuTool';
import { addCount, cleanOwn, clearCount, normaliseSitting, roundOf, OWN_ID, OWN_MAX, TARGETS } from '@/tools/MantraTimerTool';
import { stepBack, withAnswer } from '@/tools/ChakraAssessmentTool';

describe('what the practice tools offer', () => {
  it('has the counts the pages quote', () => {
    expect(MANTRAS).toHaveLength(8);
    expect(YANTRAS).toHaveLength(14);
    expect(CRYSTALS).toHaveLength(12);
    expect(TAROT_DECK).toHaveLength(22);
    expect(DEITIES).toHaveLength(7);
    expect(CHAKRAS).toHaveLength(7);
  });

  it('keeps ids unique and tarot ids equal to their position', () => {
    for (const list of [MANTRAS, YANTRAS, CRYSTALS, DEITIES]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    }
    TAROT_DECK.forEach((c, i) => expect(c.id).toBe(i));
  });
});

describe('daily card', () => {
  it('is the same card all day and changes from one day to the next', () => {
    expect(cardForDay('2026-12-06').id).toBe(cardForDay('2026-12-06').id);
    const ids = new Set(Array.from({ length: 60 }, (_, i) => cardForDay(`2026-11-${String((i % 30) + 1).padStart(2, '0')}`).id));
    expect(ids.size).toBeGreaterThan(8);
  });
});

describe('biorhythm day count', () => {
  const dob = '2000-01-01';
  it('does not depend on the time of day', () => {
    const early = calendarDaysAlive(dob, new Date(2026, 11, 6, 0, 5));
    const late = calendarDaysAlive(dob, new Date(2026, 11, 6, 23, 55));
    expect(early).toBe(late);
    expect(calendarDaysAlive(dob, new Date(2026, 11, 7, 0, 5))).toBe(early + 1);
  });
  it('counts calendar days across a leap day and a clock change', () => {
    expect(calendarDaysAlive('2000-01-01', new Date(2000, 0, 2, 12))).toBe(1);
    expect(calendarDaysAlive('2000-02-28', new Date(2000, 2, 1, 12))).toBe(2);
    expect(calendarDaysAlive('2026-03-01', new Date(2026, 3, 1, 12))).toBe(31);
    expect(calendarDaysAlive('2026-10-01', new Date(2026, 10, 1, 12))).toBe(31);
  });
  it('is zero on the birthday', () => {
    expect(calendarDaysAlive('2026-12-06', new Date(2026, 11, 6, 15))).toBe(0);
  });
});

describe('timed sessions read from the clock', () => {
  const phases = [{ secs: 4 }, { secs: 7 }, { secs: 8 }];
  it('finds the running phase and the seconds left', () => {
    expect(phaseAtElapsed(phases, 0)).toEqual({ idx: 0, left: 4, done: false });
    expect(phaseAtElapsed(phases, 3.2)).toEqual({ idx: 0, left: 1, done: false });
    expect(phaseAtElapsed(phases, 4)).toEqual({ idx: 1, left: 7, done: false });
    expect(phaseAtElapsed(phases, 18.9)).toEqual({ idx: 2, left: 1, done: false });
  });
  it('is done once the total has passed, and catches up after a long gap', () => {
    expect(phaseAtElapsed(phases, 19).done).toBe(true);
    expect(phaseAtElapsed(phases, 600).done).toBe(true);
    expect(phaseAtElapsed(phases, 12)).toEqual({ idx: 2, left: 7, done: false });   // a tab that slept 12 s lands in the right phase
  });
  it('is the same logic for the urge-SOS steps', () => {
    expect(sosStepAt(phases, 5).idx).toBe(1);
  });
});

describe('Urdhva saved streak', () => {
  const today = '2026-12-06';
  it('rescues an old record that has no sealed list instead of crashing', () => {
    const s = normaliseStore({ start: '2026-11-20' }, today);
    expect(s).toEqual({ start: '2026-11-20', best: 0, vow: '', sealed: [] });
    expect(() => s.sealed.includes(today)).not.toThrow();
  });
  it('falls back field by field on damaged data', () => {
    expect(normaliseStore(null, today)).toEqual({ start: '', best: 0, vow: '', sealed: [] });
    expect(normaliseStore('nonsense', today).start).toBe('');
    const s = normaliseStore({ start: 12345, best: 'x', vow: 7, sealed: ['2026-12-01', 3, 'soon'] }, today);
    expect(s).toEqual({ start: '', best: 0, vow: '', sealed: ['2026-12-01'] });
  });
  it('never starts a streak in the future', () => {
    expect(normaliseStore({ start: '2027-01-01' }, today).start).toBe(today);
  });
  it('does not start a count by itself: a first visit has no start date and shows day 0 on any later day', () => {
    const first = normaliseStore(null, '2026-12-06');
    expect(first.start).toBe('');
    // opened again a week later with nothing saved: still not started, so still 0 and not "started today"
    expect(normaliseStore(null, '2026-12-13').start).toBe('');
    expect(daysBetween(first.start, '2026-12-13')).toBe(0);
  });
  it('keeps the day the visitor pressed Start, so the count grows from then', () => {
    const saved = normaliseStore({ start: '2026-12-06' }, '2026-12-13');
    expect(saved.start).toBe('2026-12-06');
    expect(daysBetween(saved.start, '2026-12-13')).toBe(7);
  });
  it('counts whole days between two calendar days', () => {
    expect(daysBetween('2026-11-06', '2026-12-06')).toBe(30);
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(daysBetween('2026-12-06', '2026-12-01')).toBe(0);
  });
});

describe('Vastu chart agrees with itself', () => {
  const dir = (id: string) => DIRS.find((d) => d.id === id)!;
  const WORDS: Record<string, RegExp> = {
    entrance: /entrance/i, kitchen: /kitchen/i, master: /master bedroom|^bedrooms?\b/i, pooja: /temple|prayer|pooja|meditation/i,
    living: /living/i, children: /children/i, guest: /guest/i, dining: /dining/i, bath: /toilet|bathroom/i,
    study: /study/i, store: /stor(e|age)|provision|grocery/i, stairs: /stair/i, water: /water tank/i,
  };

  it('has a keyword for every room, so nothing is skipped', () => {
    for (const r of ROOMS) expect(WORDS[r.id], r.id).toBeDefined();
  });

  it('never calls a direction good for a room that the same direction says to avoid', () => {
    for (const r of ROOMS) {
      for (const id of [r.best, ...r.also]) {
        const avoided = dir(id).avoid.filter((a) => WORDS[r.id].test(a));
        // an overhead tank is fine where an underground one is not
        const real = r.id === 'water' ? avoided.filter((a) => !/underground/i.test(a)) : avoided;
        expect(real, `${r.name} in ${id}`).toEqual([]);
      }
    }
  });

  it('lists each room among the uses of its ideal direction', () => {
    for (const r of ROOMS) {
      expect(dir(r.best).recommended.some((x) => WORDS[r.id].test(x)), `${r.name} in ${r.best}`).toBe(true);
    }
  });

  it('says the same thing in both tables, for every room and every direction', () => {
    const roomsFor = (item: string) => ROOMS.filter((r) => WORDS[r.id].test(item));
    for (const d of DIRS) {
      // every room a direction panel lists as suitable lists that direction as ideal or acceptable
      for (const item of d.recommended) {
        for (const r of roomsFor(item)) expect([r.best, ...r.also], `${d.id} panel lists "${item}" but ${r.name} does not offer ${d.id}`).toContain(d.id);
      }
      // and the reverse: every direction a room offers lists that room among its uses
      for (const r of ROOMS) {
        if (![r.best, ...r.also].includes(d.id)) continue;
        expect(d.recommended.some((x) => WORDS[r.id].test(x)), `${r.name} offers ${d.id} but the ${d.id} panel does not list it`).toBe(true);
      }
      // avoid: nothing a panel says to avoid is a room that offers the direction
      for (const item of d.avoid) {
        for (const r of roomsFor(item)) {
          if (r.id === 'water' && /underground/i.test(item)) continue;
          expect([r.best, ...r.also], `${d.id} avoids "${item}" but ${r.name} offers it`).not.toContain(d.id);
        }
      }
    }
  });

  it('only names directions that exist', () => {
    const ids = new Set(DIRS.map((d) => d.id));
    for (const r of ROOMS) for (const id of [r.best, ...r.also]) expect(ids.has(id), id).toBe(true);
    expect(DIRS).toHaveLength(9);
    expect(ROOMS).toHaveLength(13);
  });
});

describe('japa counter keeps a count for each mantra', () => {
  const ids = MANTRAS.map((m) => m.id);
  it('adds to one mantra without touching another', () => {
    let t = addCount({}, ids[0]);
    t = addCount(addCount(t, ids[0]), ids[1]);
    expect(t[ids[0]].count).toBe(2);
    expect(t[ids[1]].count).toBe(1);
  });
  it('clears only the mantra that was started again', () => {
    const t = clearCount(addCount(addCount({}, ids[0]), ids[1]), ids[0]);
    expect(t[ids[0]]).toBeUndefined();
    expect(t[ids[1]].count).toBe(1);
  });
  it('restores what was saved, and repairs damaged data', () => {
    const saved = { idx: 2, tallies: { [ids[2]]: { count: 130, logged: 108 } }, target: 108, own: '' };
    expect(normaliseSitting(JSON.parse(JSON.stringify(saved)), ids)).toEqual(saved);
    expect(normaliseSitting(null, ids)).toEqual({ idx: 0, tallies: {}, target: 108, own: '' });
    const bad = normaliseSitting({ idx: 99, tallies: { [ids[0]]: { count: 5, logged: 50 }, ghost: { count: 9 }, [ids[1]]: { count: 'x' } } }, ids);
    expect(bad).toEqual({ idx: 0, tallies: { [ids[0]]: { count: 5, logged: 5 } }, target: 108, own: '' });
  });
  it('counts rounds for each target, and 108 gives the numbers it always did', () => {
    expect([...TARGETS]).toEqual([27, 54, 108, 1008]);
    for (const t of TARGETS) {
      expect(roundOf(t - 1, t)).toEqual({ rounds: 0, inRound: t - 1 });
      expect(roundOf(t, t)).toEqual({ rounds: 1, inRound: 0 });
      expect(roundOf(2 * t + 5, t)).toEqual({ rounds: 2, inRound: 5 });
    }
    expect(roundOf(130, 108)).toEqual({ rounds: 1, inRound: 22 });
  });
  it('reads a count saved before the target existed as rounds of 108, and repairs a bad target', () => {
    const old = { idx: 1, tallies: { [ids[1]]: { count: 216, logged: 108 } } };
    const n = normaliseSitting(old, ids);
    expect(n.target).toBe(108);
    expect(n.own).toBe('');
    expect(n.tallies[ids[1]]).toEqual({ count: 216, logged: 108 });
    expect(roundOf(n.tallies[ids[1]].count, n.target).rounds).toBe(2);
    expect(normaliseSitting({ target: 100 }, ids).target).toBe(108);
    expect(normaliseSitting({ target: '27' }, ids).target).toBe(108);
    expect(normaliseSitting({ target: 27 }, ids).target).toBe(27);
  });
  it('keeps an own mantra as plain text of limited length, with its own count', () => {
    const ids9 = [...ids, OWN_ID];
    const s = normaliseSitting({ idx: ids.length, own: 'Radha\nRadha', tallies: { [OWN_ID]: { count: 54, logged: 0 } }, target: 54 }, ids9);
    expect(s.idx).toBe(ids.length);
    expect(s.own).toBe('Radha Radha');
    expect(s.tallies[OWN_ID].count).toBe(54);
    expect(roundOf(54, s.target)).toEqual({ rounds: 1, inRound: 0 });
    expect(cleanOwn('x'.repeat(100))).toHaveLength(OWN_MAX);
    expect(cleanOwn(42)).toBe('');
    // A character written as two code units is kept whole or left out whole, and half of one is dropped.
    expect(cleanOwn('x'.repeat(OWN_MAX - 1) + '\u{1F64F}')).toBe('x'.repeat(OWN_MAX - 1));
    expect(cleanOwn('\u{1F64F}'.repeat(30))).toBe('\u{1F64F}'.repeat(OWN_MAX / 2));
    expect(cleanOwn('Ram\uD83D')).toBe('Ram');
    expect(cleanOwn('राधे राधे')).toBe('राधे राधे');
    expect(normaliseSitting({ idx: ids.length }, ids).idx).toBe(0);   // own is unknown when its id is not offered
  });
  it('logs a finished mala once: only the repetitions since the last log are pending', () => {
    let t = {};
    for (let i = 0; i < 108; i++) t = addCount(t, ids[0]);
    const tally = (t as Record<string, { count: number; logged: number }>)[ids[0]];
    expect(tally.count - tally.logged).toBe(108);          // logged now ...
    const after = { ...tally, logged: tally.count };
    expect(after.count - after.logged).toBe(0);            // ... and nothing left to log twice
    const more = addCount({ [ids[0]]: after }, ids[0])[ids[0]];
    expect(more.count - more.logged).toBe(1);
  });
});

describe('chakra test: going back', () => {
  const full = (v: number) => Object.fromEntries(Array.from({ length: 21 }, (_, i) => [i, v])) as Record<number, number>;
  const toList = (a: Record<number, number>) => Array.from({ length: 21 }, (_, i) => a[i] ?? 0);
  it('never goes before the first question', () => {
    expect(stepBack(0)).toBe(0);
    expect(stepBack(5)).toBe(4);
  });
  it('changing an earlier answer replaces it, and every chakra stays between 3 and 12', () => {
    let a = full(1);
    a = withAnswer(a, 4, 4);          // went back to question 5 and chose again
    a = withAnswer(a, 4, 2);          // and again
    expect(a[4]).toBe(2);
    expect(Object.keys(a)).toHaveLength(21);
    for (const t of chakraScores(toList(a))) { expect(t.raw).toBeGreaterThanOrEqual(3); expect(t.raw).toBeLessThanOrEqual(12); }
    expect(chakraScores(toList(a))[1].raw).toBe(1 + 2 + 1);
  });
  it('bounds the totals at the extremes', () => {
    for (const v of [1, 4]) for (const t of chakraScores(toList(full(v)))) expect(t.raw).toBe(v * 3);
  });
});

describe('chakra test links each chakra to its tone in the player', () => {
  it('uses the fragments the player understands, in chakra order', () => {
    expect(CHAKRAS.map((c) => c.id)).toEqual(['root', 'sacral', 'solar', 'heart', 'throat', 'third-eye', 'crown']);
  });
});
