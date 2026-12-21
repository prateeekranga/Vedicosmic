/**
 * How often each number is missing from, or repeated in, a Lo Shu grid, counted over every date of
 * birth in a range. The grid is the one the Numerology Calculator builds from a date alone: the digits
 * of the date plus the Driver and the Conductor (the Kua number needs a gender, so it is left out).
 *
 * The figures below are written out so a page does not have to count 27,759 grids in the visitor's
 * browser; tests/reference.test.ts counts them again and fails if the calculator's rules change.
 */
import { DIGITS, LOSHU_LINES, digitSum, loShu, rootOf, type Digit, type LineId, type YMD } from '@/engine/numerology';

export interface GridStat {
  /** Dates counted. */
  dates: number;
  /** Dates whose grid holds the number 0, 1, 2, 3 and 4-or-more times. */
  counts: [number, number, number, number, number];
}

export const STATS_RANGES = {
  all: { from: 1950, to: 2025, label: '1950 to 2025' },
  before2000: { from: 1950, to: 1999, label: '1950 to 1999' },
  from2000: { from: 2000, to: 2025, label: '2000 to 2025' },
} as const;
export type StatsRange = keyof typeof STATS_RANGES;

const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** Counts every date in a range of years. Used by the test, not by pages. */
export function countGrids(from: number, to: number): Record<Digit, GridStat> {
  const out = Object.fromEntries(DIGITS.map((d) => [d, { dates: 0, counts: [0, 0, 0, 0, 0] }])) as Record<Digit, GridStat>;
  for (let y = from; y <= to; y++) {
    for (let m = 1; m <= 12; m++) {
      const days = m === 2 && leap(y) ? 29 : DAYS_IN[m - 1];
      for (let d = 1; d <= days; d++) {
        const grid = loShu({ y, m, d }, null).full.counts;
        for (const n of DIGITS) {
          out[n].dates++;
          out[n].counts[Math.min(grid[n], 4)]++;
        }
      }
    }
  }
  return out;
}

export const GRID_STATS: Readonly<Record<StatsRange, Readonly<Record<Digit, GridStat>>>> = {
  all: {
    1: { dates: 27759, counts: [1671, 8679, 9741, 5489, 2179] },
    2: { dates: 27759, counts: [7039, 10244, 6877, 2754, 845] },
    3: { dates: 27759, counts: [15919, 9585, 2065, 183, 7] },
    4: { dates: 27759, counts: [16520, 9255, 1830, 149, 5] },
    5: { dates: 27759, counts: [14644, 10066, 2661, 369, 19] },
    6: { dates: 27759, counts: [14943, 9887, 2562, 345, 22] },
    7: { dates: 27759, counts: [14900, 9896, 2607, 330, 26] },
    8: { dates: 27759, counts: [14902, 9884, 2620, 329, 24] },
    9: { dates: 27759, counts: [5997, 11925, 7439, 2082, 316] },
  },
  before2000: {
    1: { dates: 18262, counts: [0, 5372, 6987, 4178, 1725] },
    2: { dates: 18262, counts: [7039, 7428, 3124, 614, 57] },
    3: { dates: 18262, counts: [10539, 6259, 1344, 119, 1] },
    4: { dates: 18262, counts: [10943, 6015, 1223, 76, 5] },
    5: { dates: 18262, counts: [8935, 6943, 2059, 306, 19] },
    6: { dates: 18262, counts: [8962, 6936, 2041, 301, 22] },
    7: { dates: 18262, counts: [8934, 6949, 2057, 298, 24] },
    8: { dates: 18262, counts: [8934, 6946, 2058, 303, 21] },
    9: { dates: 18262, counts: [0, 8992, 6913, 2041, 316] },
  },
  from2000: {
    1: { dates: 9497, counts: [1671, 3307, 2754, 1311, 454] },
    2: { dates: 9497, counts: [0, 2816, 3753, 2140, 788] },
    3: { dates: 9497, counts: [5380, 3326, 721, 64, 6] },
    4: { dates: 9497, counts: [5577, 3240, 607, 73, 0] },
    5: { dates: 9497, counts: [5709, 3123, 602, 63, 0] },
    6: { dates: 9497, counts: [5981, 2951, 521, 44, 0] },
    7: { dates: 9497, counts: [5966, 2947, 550, 32, 2] },
    8: { dates: 9497, counts: [5968, 2938, 562, 26, 3] },
    9: { dates: 9497, counts: [5997, 2933, 526, 41, 0] },
  },
};

/** A share of the dates as a whole-number percentage, with "under 1" and "over 99" kept honest. */
export function percent(part: number, whole: number): string {
  if (part === 0) return '0%';
  if (part === whole) return '100%';
  const p = (part / whole) * 100;
  if (p < 1) return 'under 1%';
  if (p > 99) return 'over 99%';
  return `${Math.round(p)}%`;
}

// ---------------------------------------------------------------------------------------------
// Mulank and Bhagyank pairs
// ---------------------------------------------------------------------------------------------

export interface PairStat {
  /** Dates in STATS_RANGES.all whose Mulank and Bhagyank are this pair. */
  count: number;
  /** 1 for the pair that comes up most often; pairs with the same count share a rank. */
  rank: number;
  /** True when another pair has the same count. */
  tied: boolean;
  /** How many of those dates fall before 2000 and from 2000 on (the year's digits change the Bhagyank). */
  before2000: number;
  from2000: number;
  /** The earliest, the middle and the latest of those dates, fewer when there are fewer. */
  examples: { which: 'earliest' | 'middle' | 'latest'; date: YMD }[];
}

export interface PairStats {
  /** Dates counted: the same ones as GRID_STATS.all. */
  dates: number;
  /** How many of them fall before 2000 and from 2000 on. */
  datesBefore2000: number;
  datesFrom2000: number;
  byPair: ReadonlyMap<string, PairStat>;
}

export const pairKey = (m: number, b: number): string => `${m}${b}`;

let pairCache: PairStats | null = null;

/**
 * How many dates of birth in STATS_RANGES.all give each of the 81 pairs. The Mulank is the root of
 * the day and the Bhagyank the root of every digit of the date, the two rules loShu() uses;
 * tests/reference-pairs.test.ts checks them against loShu() on every one of these dates. Counted the
 * first time a page asks and kept, so a page build does not walk the calendar 81 times.
 */
export function pairStats(): PairStats {
  if (pairCache) return pairCache;
  const { from, to } = STATS_RANGES.all;
  const lists = new Map<string, YMD[]>();
  let dates = 0;
  let datesBefore2000 = 0;
  for (let y = from; y <= to; y++) {
    for (let m = 1; m <= 12; m++) {
      const days = m === 2 && leap(y) ? 29 : DAYS_IN[m - 1];
      for (let d = 1; d <= days; d++) {
        dates++;
        if (y < 2000) datesBefore2000++;
        const key = pairKey(rootOf(d), rootOf(digitSum(d) + digitSum(m) + digitSum(y)));
        const list = lists.get(key);
        if (list) list.push({ y, m, d }); else lists.set(key, [{ y, m, d }]);
      }
    }
  }
  const counts = DIGITS.flatMap((a) => DIGITS.map((b) => lists.get(pairKey(a, b))?.length ?? 0));
  const byPair = new Map<string, PairStat>();
  for (const a of DIGITS) {
    for (const b of DIGITS) {
      const list = lists.get(pairKey(a, b)) ?? [];
      const count = list.length;
      const examples: PairStat['examples'] = [];
      if (count > 0) examples.push({ which: 'earliest', date: list[0] });
      if (count > 2) examples.push({ which: 'middle', date: list[Math.floor((count - 1) / 2)] });
      if (count > 1) examples.push({ which: 'latest', date: list[count - 1] });
      byPair.set(pairKey(a, b), {
        count,
        rank: 1 + counts.filter((c) => c > count).length,
        tied: counts.filter((c) => c === count).length > 1,
        before2000: list.filter((x) => x.y < 2000).length,
        from2000: list.filter((x) => x.y >= 2000).length,
        examples,
      });
    }
  }
  pairCache = { dates, datesBefore2000, datesFrom2000: dates - datesBefore2000, byPair };
  return pairCache;
}

// ---------------------------------------------------------------------------------------------
// The eight lines
// ---------------------------------------------------------------------------------------------

export interface LineStat {
  /** Dates counted. */
  dates: number;
  /** Dates whose grid holds all three numbers of the line. */
  complete: number;
  /** Dates whose grid holds none of them. */
  empty: number;
}

let lineCache: Readonly<Record<LineId, LineStat>> | null = null;

/**
 * How often each of the eight lines is complete or empty, over the dates of STATS_RANGES.all, in the
 * grid made from the date with the Mulank and the Bhagyank (the Kua number is left out, as in
 * GRID_STATS). Counted by loShu() itself the first time a page asks, and kept.
 */
export function lineStats(): Readonly<Record<LineId, LineStat>> {
  if (lineCache) return lineCache;
  const out = Object.fromEntries(LOSHU_LINES.map((l) => [l.id, { dates: 0, complete: 0, empty: 0 }])) as Record<LineId, LineStat>;
  const { from, to } = STATS_RANGES.all;
  for (let y = from; y <= to; y++) {
    for (let m = 1; m <= 12; m++) {
      const days = m === 2 && leap(y) ? 29 : DAYS_IN[m - 1];
      for (let d = 1; d <= days; d++) {
        for (const line of loShu({ y, m, d }, null).full.lines) {
          const stat = out[line.id];
          stat.dates++;
          if (line.status === 'full') stat.complete++;
          else if (line.status === 'empty') stat.empty++;
        }
      }
    }
  }
  lineCache = out;
  return out;
}
