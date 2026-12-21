import { dateInZone } from '@/engine/time';

/**
 * Whether the day a page was worked out for is no longer today where the page belongs. A page saved
 * as plain data keeps its day for good, so one opened after a late build or from a cache would
 * otherwise show a past day as today's.
 */
export function pageDayIsOver(dated: { date: string; zone: string }, nowMs: number): boolean {
  return dateInZone(nowMs, dated.zone) !== dated.date;
}
