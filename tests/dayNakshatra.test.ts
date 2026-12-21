/**
 * The Moon's nakshatra over a civil day (src/lib/dayNakshatra.ts): the helper behind the Nakshatra
 * tool's "I don't know the time" choice. Its answer at both ends of the day must be the answer the
 * exact-time path gives for those moments.
 */
import { describe, expect, it } from 'vitest';
import { addDays } from '@/engine/panchang';
import { zodiacPosition } from '@/engine/core';
import { siderealLongitude } from '@/engine/sky';
import { localToUtc } from '@/engine/time';
import { DEFAULT_DAY_ZONE, nakshatrasOfDay } from '@/lib/dayNakshatra';

const IST = { zone: DEFAULT_DAY_ZONE };
/** What the tool's exact-time path says the Moon's star is at an instant. */
const exactStar = (ms: number): number => zodiacPosition(siderealLongitude('moon', ms)).nakshatra;

const days = Array.from({ length: 400 }, (_, i) => addDays('2027-01-01', i));
const results = days.map((d) => ({ date: d, day: nakshatrasOfDay(d, IST) }));
const stays = results.find((r) => r.day.stars.length === 1)!;
const changes = results.find((r) => r.day.stars.length === 2)!;
const threeStars = results.find((r) => r.day.stars.length === 3)!;

describe('nakshatrasOfDay', () => {
  it('finds days of one, two and three stars: a nakshatra lasts a little over or under a day', () => {
    expect(stays).toBeDefined();
    expect(changes).toBeDefined();
    expect(threeStars).toBeDefined();
    for (const r of results) expect([1, 2, 3]).toContain(r.day.stars.length);
    // Two stars is the usual day; one star is the exception.
    expect(results.filter((r) => r.day.stars.length === 2).length).toBeGreaterThan(results.length * 0.8);
    expect(results.filter((r) => r.day.stars.length === 1).length).toBeLessThan(results.length * 0.15);
  });

  it('a day with three stars gives the whole middle star, and each star follows the one before', () => {
    const [a, b, c] = threeStars.day.stars;
    expect(a.to).toBe(b.from);
    expect(b.to).toBe(c.from);
    expect(b.to - b.from).toBeLessThan(24 * 3600000);
    expect([b.nakshatra, c.nakshatra]).toEqual([(a.nakshatra + 1) % 27, (a.nakshatra + 2) % 27]);
  });

  it('a day that stays in one star runs from its start to the start of the next day', () => {
    const { day } = stays;
    expect(day.stars[0].from).toBe(day.start);
    expect(day.stars[0].to).toBe(day.end);
    expect(day.stars[0].fromClock).toBe('00:00');
    expect(day.end - day.start).toBe(24 * 3600000);
  });

  it('a day that changes names both stars, in order, joined at the change', () => {
    const [a, b] = changes.day.stars;
    expect(a.from).toBe(changes.day.start);
    expect(a.to).toBe(b.from);
    expect(b.to).toBe(changes.day.end);
    expect(b.nakshatra).toBe((a.nakshatra + 1) % 27);
    expect(a.to).toBeGreaterThan(a.from);
    expect(b.to).toBeGreaterThan(b.from);
    expect(a.toClock).toBe(b.fromClock);
  });

  it('agrees with the exact-time path at both ends of every day', () => {
    for (const { day } of results) {
      const first = day.stars[0];
      const last = day.stars[day.stars.length - 1];
      expect(exactStar(day.start + 1000), 'start').toBe(first.nakshatra);
      expect(exactStar(day.end - 1000), 'end').toBe(last.nakshatra);
      // Just before and just after the change.
      day.stars.slice(0, -1).forEach((s, i) => {
        expect(exactStar(s.to - 60000), 'before change').toBe(s.nakshatra);
        expect(exactStar(s.to + 60000), 'after change').toBe(day.stars[i + 1].nakshatra);
      });
    }
  });

  it('takes the day in the zone given: the same date is a different stretch of time elsewhere', () => {
    const ist = nakshatrasOfDay('2027-01-10', IST);
    const ny = nakshatrasOfDay('2027-01-10', { zone: 'America/New_York' });
    expect(ny.start).toBe(localToUtc('2027-01-10', '00:00', 'America/New_York'));
    expect(ny.start - ist.start).toBe(10.5 * 3600000);
    expect(ny.stars[0].fromClock).toBe('00:00');
  });

  it('takes a clock-change day at its real length', () => {
    // New York clocks go forward on 14 March 2027: that day is 23 hours long.
    const short = nakshatrasOfDay('2027-03-14', { zone: 'America/New_York' });
    expect(short.end - short.start).toBe(23 * 3600000);
    const long = nakshatrasOfDay('2027-11-07', { zone: 'America/New_York' });
    expect(long.end - long.start).toBe(25 * 3600000);
    for (const d of [short, long]) {
      expect(d.stars.length).toBeLessThanOrEqual(3);
      expect(exactStar(d.end - 1000)).toBe(d.stars[d.stars.length - 1].nakshatra);
    }
  });

  it('uses a fixed offset in place of the zone when one is given', () => {
    const local = nakshatrasOfDay('2027-01-10', { zone: 'Asia/Kolkata', offsetMinutes: 353 });
    expect(local.start).toBe(localToUtc('2027-01-10', '00:00', 'Asia/Kolkata') + (330 - 353) * 60000);
    expect(local.stars[0].fromClock).toBe('00:00');
  });
});
