/**
 * The pieces behind the panchang pages and tools: the day-over notice on a page saved as plain data,
 * and the one line of what is running now at the top of today's Panchang.
 */
import { describe, expect, it } from 'vitest';
import { dayOverview, activeAt } from '@/engine/day';
import { addDays } from '@/engine/panchang';
import { localToUtc } from '@/engine/time';
import { pageDayIsOver } from '@/lib/pageDay';
import { runningNowLine } from '@/lib/panchangNow';
import { clockLabelOn } from '@/lib/format';
import { cityBySlug, cityPlace } from '@/content/reference/panchang/cities';

describe('pageDayIsOver', () => {
  const dated = { date: '2026-12-21', zone: 'Asia/Kolkata' };
  it('is false at any moment of the page’s own day, in the page’s zone', () => {
    expect(pageDayIsOver(dated, localToUtc('2026-12-21', '00:00', dated.zone))).toBe(false);
    expect(pageDayIsOver(dated, localToUtc('2026-12-21', '23:59', dated.zone))).toBe(false);
  });
  it('is true from midnight of the next day', () => {
    expect(pageDayIsOver(dated, localToUtc('2026-12-22', '00:00', dated.zone))).toBe(true);
    expect(pageDayIsOver(dated, localToUtc('2026-12-30', '12:00', dated.zone))).toBe(true);
  });
  it('reads the day in the page’s zone, not the visitor’s', () => {
    // 20 Dec 19:00 UTC is already 21 Dec 00:30 in India but still 20 Dec in New York.
    const instant = Date.UTC(2026, 11, 20, 19, 0);
    expect(pageDayIsOver(dated, instant)).toBe(false);
    expect(pageDayIsOver({ date: '2026-12-20', zone: 'Asia/Kolkata' }, instant)).toBe(true);
    expect(pageDayIsOver({ date: '2026-12-20', zone: 'America/New_York' }, instant)).toBe(false);
  });
});

describe('the line of what is running now', () => {
  const city = cityBySlug('delhi')!;
  const place = cityPlace(city);
  const date = '2026-12-21';
  const day = dayOverview(date, place)!;
  const before = dayOverview(addDays(date, -1), place);
  const after = dayOverview(addDays(date, 1), place);
  const at = (ms: number) => clockLabelOn(ms, place.zone, date);

  it('names the Choghadiya part running, its class and its end, and Rahu Kaal when it runs', () => {
    const now = day.rahuKaal.start + 60000;
    const part = activeAt(day.choghadiya, now)!;
    const line = runningNowLine(day, before, after, now, place.zone)!;
    expect(line.startsWith(`Running now: ${part.name} Choghadiya (`)).toBe(true);
    expect(line).toContain(`until ${at(part.end)}.`);
    expect(line).toContain(`Rahu Kaal is running until ${at(day.rahuKaal.end)}.`);
  });

  it('says Rahu Kaal is not running outside it, and names the next good part after now', () => {
    const now = day.rahuKaal.end + 60000;
    const line = runningNowLine(day, before, after, now, place.zone)!;
    expect(line).toContain('Rahu Kaal is not running.');
    const next = day.choghadiya.find((c) => c.start > now && ['Amrit', 'Shubh', 'Labh'].includes(c.name))!;
    expect(line).toContain(`Next good window: ${next.name} from ${at(next.start)}.`);
  });

  it('before sunrise reads last night’s parts, and after the last good part today looks to tomorrow', () => {
    const early = runningNowLine(day, before, after, day.panchang.sunrise - 30 * 60000, place.zone)!;
    const last = before!.choghadiya[15];
    expect(early.startsWith(`Running now: ${last.name} Choghadiya`)).toBe(true);
    expect(early).toContain('Rahu Kaal is not running.');
    const lateNight = day.choghadiya[15].start + 60000;
    const line = runningNowLine(day, before, after, lateNight, place.zone)!;
    const tomorrow = after!.choghadiya.find((c) => ['Amrit', 'Shubh', 'Labh'].includes(c.name))!;
    expect(line).toContain(`Next good window: ${tomorrow.name} from ${at(tomorrow.start)}.`);
  });

  it('gives nothing when the moment is outside every part it was given', () => {
    expect(runningNowLine(day, null, null, day.panchang.sunrise - 3600000, place.zone)).toBeNull();
  });
});
