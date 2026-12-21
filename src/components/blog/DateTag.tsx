/**
 * A date as text, in a <time> element so a machine reads the day without parsing the words.
 * `iso` is the stored date ("2026-12-08", or a full timestamp); `datetime` is always the day only.
 */
export function DateTag({ iso, children }: { iso: string; children: React.ReactNode }) {
  const day = /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : undefined;
  return day ? <time dateTime={day}>{children}</time> : <>{children}</>;
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** "23 October 2026" (the way the policy pages write their dates) as "2026-10-23"; undefined if it does not read that way. */
export function dayFromLongDate(text: string): string | undefined {
  const m = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(text.trim());
  const month = m ? MONTHS.indexOf(m[2].toLowerCase()) : -1;
  if (!m || month < 0) return undefined;
  return `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
}
