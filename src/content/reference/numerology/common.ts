/**
 * Shared pieces of the numerology reference pages: their addresses, the breadcrumb they hang
 * from, and small helpers for writing numbers, planets and lists as plain English.
 */
import { DIGITS, PLANET_OF, digitSum, loShu, rootOf, type Digit, type YMD } from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import type { BlogSource } from '@/types/blog.types';
import type { RefLink } from '@/types/reference.types';

/** The day this family's data and wording were last checked against the calculators. */
export const REVIEWED = '2026-12-06';

/**
 * The one printed work the Chaldean readings come from. The address is the scan the blog's Chaldean
 * article already cites, so it has been checked; the scan's text is partly garbled, which is why the
 * note claims only the compound numbers and not the whole letter table.
 */
export const CHEIRO_SOURCE: BlogSource = {
  title: 'Cheiro’s Book of Numbers',
  by: 'Cheiro (Count Louis Hamon), Herbert Jenkins, London, 1926; a scan on the Internet Archive',
  note: 'Describes the compound numbers up to 52. The readings on this site restate them in plain words.',
  url: 'https://archive.org/stream/in.ernet.dli.2015.70770/2015.70770.Cheiros-Book-Of-Numbers_djvu.txt',
};

export const NUM_BASE = '/numerology';
export const HOME_CRUMB = { name: 'Home', path: '/' };
export const HUB_CRUMB = { name: 'Numerology numbers', path: NUM_BASE };

/** First and last compound number Cheiro gives a reading for. */
export const COMPOUND_FROM = 10;
export const COMPOUND_TO = 52;
export const COMPOUNDS: readonly number[] = Array.from({ length: COMPOUND_TO - COMPOUND_FROM + 1 }, (_, i) => COMPOUND_FROM + i);

export const PATHS = {
  hub: NUM_BASE,
  missing: (n: number) => `${NUM_BASE}/missing-number-${n}`,
  repeated: (n: number) => `${NUM_BASE}/repeated-number-${n}`,
  mulank: (n: number) => `${NUM_BASE}/mulank-${n}`,
  bhagyank: (n: number) => `${NUM_BASE}/bhagyank-${n}`,
  pair: (m: number, b: number) => `${NUM_BASE}/mulank-${m}-bhagyank-${b}`,
  compoundChart: `${NUM_BASE}/chaldean-compound-numbers`,
  nameNumber: (n: number) => `${NUM_BASE}/name-number-${n}`,
  mobilePairs: `${NUM_BASE}/mobile-number-pair-chart`,
  compatibility: `${NUM_BASE}/number-compatibility-chart`,
  personalYear: `${NUM_BASE}/personal-year-2027`,
  kua: `${NUM_BASE}/kua-number`,
  planes: `${NUM_BASE}/lo-shu-grid-planes`,
  yogs: `${NUM_BASE}/lo-shu-grid-raj-yogs`,
} as const;

/** The calculators these pages point to. */
export const TOOL = {
  loshu: '/tools/numerology', // the Numerology Calculator draws the Lo Shu grid
  numerology: '/tools/numerology',
  chaldean: '/tools/chaldean',
  mobile: '/tools/mobile-numerology',
  lifePath: '/tools/life-path',
} as const;

/** "the Sun", "the Moon", "Jupiter": a planet's name as it reads inside a sentence. */
export const thePlanet = (n: Digit): string => {
  const p = PLANET_OF[n];
  return p === 'Sun' || p === 'Moon' ? `the ${p}` : p;
};
export const ThePlanet = (n: Digit): string => {
  const p = thePlanet(n);
  return p.charAt(0).toUpperCase() + p.slice(1);
};
/** "the Sun’s", "Jupiter’s". */
export const planets = (n: Digit): string => `${thePlanet(n)}’s`;

/** "1, 2 and 3"; "1 or 2". */
export function listOf(items: readonly (string | number)[], word: 'and' | 'or' = 'and'): string {
  const xs = items.map(String);
  if (xs.length === 0) return '';
  if (xs.length === 1) return xs[0];
  if (xs.length === 2) return `${xs[0]} ${word} ${xs[1]}`;
  return `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}`;
}

/** "5 (Mercury)". */
export const withPlanet = (n: Digit): string => `${n} (${PLANET_OF[n]})`;
export const withPlanets = (ns: readonly Digit[]): string[] => ns.map(withPlanet);

export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  const last = n % 10;
  return `${n}${last === 1 ? 'st' : last === 2 ? 'nd' : last === 3 ? 'rd' : 'th'}`;
}

/** The days of a month that add down to a Mulank: for 1, the 1st, 10th, 19th and 28th. */
export const daysOf = (mulank: Digit): number[] => Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => rootOf(d) === mulank);
export const dayList = (mulank: Digit, word: 'and' | 'or' = 'or'): string => listOf(daysOf(mulank).map(ordinal), word);

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const longDate = ({ y, m, d }: YMD): string => `${d} ${MONTHS[m - 1]} ${y}`;

/** Lower-case first letter, for dropping a label into the middle of a sentence. */
export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** The digits of a date written out as a sum: "1 + 5 + 0 + 8 + 1 + 9 + 9 + 0". */
export function digitsOf({ y, m, d }: YMD): number[] {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(d)}${two(m)}${y}`.split('').map(Number);
}

/** How a number is added down to one digit, shown step by step: "29 → 2 + 9 = 11 → 1 + 1 = 2". */
export function reduceSteps(n: number): string {
  const parts = [String(n)];
  let v = n;
  while (v > 9) {
    const digits = String(v).split('');
    v = digitSum(v);
    parts.push(`${digits.join(' + ')} = ${v}`);
  }
  return parts.join(' → ');
}

/** The Bhagyank working for a date: every digit added, then added down. */
export function bhagyankWorking(date: YMD): string {
  const digits = digitsOf(date);
  const total = digits.reduce((a, b) => a + b, 0);
  return `${digits.join(' + ')} = ${reduceSteps(total)}`;
}

/** The Mulank working for a day of the month. */
export const mulankWorking = (day: number): string => (day > 9 ? `${String(day).split('').join(' + ')} = ${reduceSteps(digitSum(day))}` : `${day}`);

/**
 * Dates of birth that give a Mulank and Bhagyank, found by the calculator itself so an example can
 * never disagree with it. Spread over the days of the Mulank and over the years.
 */
export function exampleDates(mulank: Digit, bhagyank: Digit, limit = 3): YMD[] {
  const out: YMD[] = [];
  const days = daysOf(mulank);
  // One example for each day of the Mulank in turn, each from a later stretch of years.
  for (let i = 0; out.length < limit && i < 12; i++) {
    const day = days[i % days.length];
    const startYear = 1985 + i * 7;
    search: for (let y = startYear; y < startYear + 12; y++) {
      for (let m = 1 + ((i * 5) % 12), n = 0; n < 12; n++, m = (m % 12) + 1) {
        if (day > 28 && (m === 2 || (day === 31 && [4, 6, 9, 11].includes(m)))) continue;
        const date = { y, m, d: day };
        const r = loShu(date, null);
        if (r.driver === mulank && r.conductor === bhagyank) {
          if (!out.some((o) => o.y === y && o.m === m && o.d === day)) out.push(date);
          break search;
        }
      }
    }
  }
  return out;
}

/** Links to the nine pages of one kind, as chips. */
export const nineLinks = (to: (n: number) => string, label: (n: Digit) => string, note?: (n: Digit) => string): RefLink[] =>
  DIGITS.map((n) => ({ to: to(n), label: label(n), ...(note ? { note: note(n) } : {}) }));

/** The colour chip a number wears everywhere on the site. */
export const badgeOf = (n: Digit, text = String(n)) => ({ text, fill: NUMBERS[n].colour.fill, ink: NUMBERS[n].colour.ink });

/** The weekday teachers give a number; Rahu and Ketu borrow one. */
export const NODE_WEEKDAY: Readonly<Partial<Record<Digit, string>>> = { 4: 'Saturday', 7: 'Tuesday' };
export const weekdayOf = (n: Digit): string =>
  NUMBERS[n].day ?? `${NODE_WEEKDAY[n]} (${PLANET_OF[n]} has no weekday of its own; teachers give it this one)`;
