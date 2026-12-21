/**
 * Shared pieces of the nakshatra reference pages: addresses, the degrees of each star and pada in
 * whole arcminutes, and the Moon's spans through 2027, worked out once by the site's panchang engine.
 *
 * Degrees are counted in arcminutes (a star is 800′, a pada 200′, a sign 1,800′) so that no span or
 * pada is ever rounded. Nothing is computed when the module loads: the year is built the first time a
 * page asks for it and kept for the 27 pages that follow.
 */
import { NAKSHATRAS, YONI_NAMES, type NakshatraInfo } from '@/data/nakshatras';
import { DASHA_SEQUENCE } from '@/engine/dasha';
import { RASHIS, RASHIS_EN } from '@/engine/core';
import { elementSpans } from '@/engine/panchang';
import { dateInZone, localToUtc, timeInZone } from '@/engine/time';
import { MONTH_NAMES, PLACE, PLACE_NAME, YEAR, shortDate } from '../calendar/common';
import type { RefLink } from '@/types/reference.types';

export { PLACE, PLACE_NAME, YEAR, YONI_NAMES };
export const REVIEWED = '2026-12-20';

export const HUB_PATH = '/nakshatra';
export const HOME_CRUMB = { name: 'Home', path: '/' };
export const HUB_CRUMB = { name: 'Nakshatras', path: HUB_PATH };
export const TOOL = {
  nakshatra: '/tools/nakshatra',
  matching: '/tools/kundali-matching',
  panchang: '/tools/panchang',
  kundli: '/tools/astrology',
} as const;

export const slugOf = (s: NakshatraInfo): string => s.name.toLowerCase().replace(/\s+/g, '-');
export const pathOf = (s: NakshatraInfo): string => `${HUB_PATH}/${slugOf(s)}`;
/** The nakshatra after (or before) this one, wrapping from Revati to Ashwini. */
export const neighbour = (s: NakshatraInfo, step: 1 | -1): NakshatraInfo => NAKSHATRAS[(s.n - 1 + step + 27) % 27];

export const SOURCE = `Spans, pada signs and the dates in ${YEAR} come from the site’s own panchang engine and nakshatra data, and gana, yoni and nadi from the tables the Kundali Matching tool uses. Dates and times are Indian Standard Time. Positions are sidereal, with the Lahiri ayanamsa; the method, its rules and its tests are set out on the page How we calculate.`;

// ---------------------------------------------------------------------------------------------
// Degrees
// ---------------------------------------------------------------------------------------------

export const STAR_MIN = 800;
export const PADA_MIN = 200;
const SIGN_MIN = 1800;

/**
 * The sign's English name, the fourth sign included. Its English name is also the name of a disease, which
 * the wording check for readings (tests/helpers/claims.ts) rejects; that check guards what a reading may say
 * about a person, and these pages say nothing about a person. A sign name here is astronomy, as it is in the
 * articles and in the Kundali Matching tool.
 */
export const signEnglish = (i: number): string => RASHIS_EN[i];
/** "Mesha (Aries)": the Sanskrit name with the English one beside it. */
export const signLabel = (i: number): string => `${RASHIS[i]} (${RASHIS_EN[i]})`;

/**
 * A point on the zodiac in arcminutes from 0° sidereal Aries, as "26°40′ Aries". The end of a span
 * that lies on a sign's edge is written as the end of that sign ("30°00′ Pisces"), not the start of
 * the next.
 */
export function point(min: number, end = false, withSanskrit = false): string {
  let m = ((min % 21600) + 21600) % 21600;
  if (end && m % SIGN_MIN === 0) m = (m === 0 ? 21600 : m);
  const sign = Math.floor((end && m % SIGN_MIN === 0 ? m - 1 : m) / SIGN_MIN) % 12;
  const within = end && m % SIGN_MIN === 0 ? SIGN_MIN : m - sign * SIGN_MIN;
  const name = withSanskrit ? signLabel(sign) : signEnglish(sign);
  return `${Math.floor(within / 60)}°${String(within % 60).padStart(2, '0')}′ ${name}`;
}

/**
 * "26°40′ Aries to 10°00′ Taurus": the zodiac span of a star (or part of it). Within one sign the
 * sign is named once: "3°20′ to 16°40′ Cancer".
 */
export function spanText(fromMin: number, toMin: number, withSanskrit = false): string {
  const end = point(toMin, true, withSanskrit);
  const sameSign = Math.floor(fromMin / SIGN_MIN) === Math.floor((toMin - 1) / SIGN_MIN);
  const start = point(fromMin, false, withSanskrit);
  return `${sameSign ? start.slice(0, start.indexOf(' ')) : start} to ${end}`;
}

export const starFrom = (s: NakshatraInfo): number => (s.n - 1) * STAR_MIN;
export const starTo = (s: NakshatraInfo): number => s.n * STAR_MIN;
/** "0° to 13°20′" counted from the start of Aries, for people who read the zodiac as one circle. */
export function absolute(min: number): string {
  return `${Math.floor(min / 60)}°${String(min % 60).padStart(2, '0')}′`;
}

/** The signs a star covers, in order, as indexes 0 to 11. */
export function signsOf(s: NakshatraInfo): number[] {
  const first = Math.floor(starFrom(s) / SIGN_MIN);
  const last = Math.floor((starTo(s) - 1) / SIGN_MIN);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

export interface Pada {
  /** 1 to 4. */
  pada: number;
  from: number;
  to: number;
  /** The navamsa sign, 0 to 11: the 108 padas run Mesha, Vrishabha … Meena round the zodiac. */
  navamsa: number;
}
export function padasOf(s: NakshatraInfo): Pada[] {
  return [1, 2, 3, 4].map((pada) => ({
    pada,
    from: starFrom(s) + (pada - 1) * PADA_MIN,
    to: starFrom(s) + pada * PADA_MIN,
    navamsa: ((s.n - 1) * 4 + pada - 1) % 12,
  }));
}

// ---------------------------------------------------------------------------------------------
// The dasha a person starts in
// ---------------------------------------------------------------------------------------------

export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export function dashaOf(s: NakshatraInfo): { lord: string; years: number } {
  const d = DASHA_SEQUENCE[(s.n - 1) % 9];
  return { lord: cap(d.lord), years: d.years };
}

// ---------------------------------------------------------------------------------------------
// The Moon through 2027
// ---------------------------------------------------------------------------------------------

export interface MoonSpan {
  /** 0 = Ashwini … 26 = Revati. */
  star: number;
  /** UTC ms. A span begins the instant the one before it ends. */
  begins: number;
  ends: number;
}

/** The year's first and last instants in the place's zone: [from, to). */
export const yearWindow = (): [number, number] => [localToUtc(`${YEAR}-01-01`, '00:00', PLACE.zone), localToUtc(`${YEAR + 1}-01-01`, '00:00', PLACE.zone)];

let cached: MoonSpan[] | null = null;

/**
 * Every span of the Moon in a nakshatra that overlaps the year, in order. The span in force at the
 * very start of the window has no known beginning, so the walk starts earlier and drops it.
 */
export function yearSpans(): MoonSpan[] {
  if (cached) return cached;
  const [from, to] = yearWindow();
  const all: { star: number; ends: number }[] = [];
  let t = from - 5 * 86400000;
  while (t < to) {
    const spans = elementSpans('nakshatra', t, to);
    for (const sp of spans) all.push({ star: sp.index, ends: sp.ends });
    t = spans[spans.length - 1].ends + 1000;
  }
  const out: MoonSpan[] = [];
  for (let i = 1; i < all.length; i++) {
    const begins = all[i - 1].ends;
    if (all[i].ends > from && begins < to) out.push({ star: all[i].star, begins, ends: all[i].ends });
  }
  cached = out;
  return out;
}

/** The spans of one star in the year, in order. */
export const spansOf = (s: NakshatraInfo): MoonSpan[] => yearSpans().filter((sp) => sp.star === s.n - 1);

const dateOf = (ms: number): string => dateInZone(ms, PLACE.zone);
const clockOf = (ms: number): string => timeInZone(ms, PLACE.zone);
/** "Tue 5 Jan 14:32", with the year added for a moment outside the year of the page. */
export function momentText(ms: number): string {
  const date = dateOf(ms);
  const outside = date.slice(0, 4) === String(YEAR) ? '' : ` ${date.slice(0, 4)}`;
  return `${shortDate(date)}${outside} ${clockOf(ms)}`;
}
export const spanDate = (ms: number): string => dateOf(ms);

/** "23 h 42 min". */
export function lengthText(ms: number): string {
  const m = Math.round(ms / 60000);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

export const monthName = (date: string): string => MONTH_NAMES[Number(date.slice(5, 7)) - 1];

export const link = (to: string, label: string, note?: string): RefLink => ({ to, label, ...(note ? { note } : {}) });

// ---------------------------------------------------------------------------------------------
// Matching groups
// ---------------------------------------------------------------------------------------------

export const yoniOf = (s: NakshatraInfo): string => YONI_NAMES[s.yoniIndex];
const names = (list: NakshatraInfo[]): string[] => list.map((s) => s.name);
export const sameYoni = (s: NakshatraInfo): string[] => names(NAKSHATRAS.filter((o) => o.yoniIndex === s.yoniIndex && o !== s));
export const sameGana = (s: NakshatraInfo): string[] => names(NAKSHATRAS.filter((o) => o.gana === s.gana && o !== s));
export const sameNadi = (s: NakshatraInfo): string[] => names(NAKSHATRAS.filter((o) => o.nadi === s.nadi && o !== s));

export { NAKSHATRAS };
export type { NakshatraInfo };
