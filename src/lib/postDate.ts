/**
 * A post's date as text. Dates are stored as date-only ISO strings ("2026-01-15"), which parse as
 * UTC midnight, so they are always formatted in UTC with a fixed locale: the build server (IST) and
 * a visitor's browser (anywhere) then print the same day, and hydration never sees a difference.
 */
const LONG = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
const SHORT = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });

export function formatPostDate(iso: string, style: 'long' | 'short' = 'long'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return (style === 'long' ? LONG : SHORT).format(d);
}
