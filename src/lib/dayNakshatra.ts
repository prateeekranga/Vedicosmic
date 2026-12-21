/**
 * The Moon's nakshatra over one civil day, for a birth date whose time is not known.
 *
 * The Moon takes about a day to cross a nakshatra (13°20′ at 11° to 15° a day), so a calendar day
 * holds one star or two, never more. This reads the day from its first instant to the instant the
 * next day begins, in the chosen zone, with the panchang engine's own spans, so the answer at either
 * end of the day is the answer the exact-time path gives for that moment. Nothing is guessed: when
 * the star changes, both are returned with the time of the change. Pure: no UI imports.
 */
import { addDays, elementSpans } from '@/engine/panchang';
import { localToUtc, timeInZone, utcFromOffset } from '@/engine/time';

/** The zone the day is taken in when no place is given. */
export const DEFAULT_DAY_ZONE = 'Asia/Kolkata';

export interface DayClock {
  /** IANA zone whose rules decide where the day begins and ends. */
  zone: string;
  /** Minutes east of UTC that replace the zone's rules (a fixed offset), or none. */
  offsetMinutes?: number | null;
}

export interface DayStar {
  /** 0 = Ashwini … 26 = Revati. */
  nakshatra: number;
  /** UTC ms at which the Moon is first in this star on the day (the day's start for the first one). */
  from: number;
  /** UTC ms at which it leaves the star, or the day's end for the last one. */
  to: number;
  /** "HH:mm" on the clock of the zone. */
  fromClock: string;
  toClock: string;
}

export interface DayStars {
  /** The first instant of the day and the first instant of the next. */
  start: number;
  end: number;
  /** One entry when the Moon stays in a star all day, two when it changes. */
  stars: DayStar[];
}

/** Clock time "HH:mm" of an instant: by the fixed offset when there is one, otherwise the zone. */
export function dayClockTime(utcMs: number, clock: DayClock): string {
  if (clock.offsetMinutes != null) {
    const d = new Date(utcMs + clock.offsetMinutes * 60000);
    return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
  }
  return timeInZone(utcMs, clock.zone);
}

const dayStart = (date: string, clock: DayClock): number =>
  clock.offsetMinutes != null ? utcFromOffset(date, '00:00', clock.offsetMinutes) : localToUtc(date, '00:00', clock.zone);

/** The nakshatras the Moon is in between the start of `date` and the start of the next day ("YYYY-MM-DD"). */
export function nakshatrasOfDay(date: string, clock: DayClock): DayStars {
  const start = dayStart(date, clock);
  const end = dayStart(addDays(date, 1), clock);
  const stars: DayStar[] = [];
  let from = start;
  for (const span of elementSpans('nakshatra', start, end)) {
    const to = Math.min(span.ends, end);
    // A span that ends the instant the day begins belongs to the day before.
    if (to > from) {
      stars.push({ nakshatra: span.index, from, to, fromClock: dayClockTime(from, clock), toClock: dayClockTime(to, clock) });
      from = to;
    }
    if (span.ends >= end) break;
  }
  return { start, end, stars };
}
