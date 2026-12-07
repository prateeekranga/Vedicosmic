/**
 * How often each number is missing from, or repeated in, a Lo Shu grid, counted over every date of
 * birth in a range. The grid is the one the Lo Shu calculator builds from a date alone: the digits
 * of the date plus the Driver and the Conductor (the Kua number needs a gender, so it is left out).
 *
 * The figures below are written out so a page does not have to count 27,759 grids in the visitor's
 * browser; tests/reference.test.ts counts them again and fails if the calculator's rules change.
 */
import { DIGITS, loShu, type Digit } from '@/engine/numerology';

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
