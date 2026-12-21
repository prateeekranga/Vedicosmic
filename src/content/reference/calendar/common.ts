/**
 * Shared pieces of the Hindu calendar 2027 reference pages: their addresses, the year worked out once
 * by the site's own panchang and vrat engine, and small helpers for writing dates, times and lists.
 *
 * Nothing here is computed when the module loads. The year is built the first time a page asks for it
 * and kept for the pages that follow.
 */
import { dayOverview, type DayOverview } from '@/engine/day';
import { addDays, daySunTimes, elementSpans, weekdayOf, type Place, type Span } from '@/engine/panchang';
import { nextMoonrise } from '@/engine/sky';
import { dateInZone, localToUtc, timeInZone } from '@/engine/time';
import { vratsBetween, type Vrat, type VratKind } from '@/engine/vrat';
import { DEFAULT_PLACE } from '@/lib/places';
import type { EkadashiName } from '@/data/ekadashiNames';
import { vratNaming } from '@/lib/vratTitle';
import type { RefEntry, RefLink } from '@/types/reference.types';

export const YEAR = 2027;
/** The day this family's data and wording were last checked against the engine. */
export const REVIEWED = '2026-12-07';

/** The place every date and time on these pages is worked out for. */
export const PLACE: Place = { lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, zone: DEFAULT_PLACE.zone };
export const PLACE_NAME = 'New Delhi';

const CAL_BASE = '/calendar';
export const HOME_CRUMB = { name: 'Home', path: '/' };
export const HUB_CRUMB = { name: `Hindu calendar ${YEAR}`, path: CAL_BASE };

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const WEEKDAY_SHORT = WEEKDAY_NAMES.map((d) => d.slice(0, 3));

export const monthSlug = (m: number): string => `${MONTH_NAMES[m - 1].toLowerCase()}-${YEAR}`;

export const CAL_PATHS = {
  hub: CAL_BASE,
  ekadashi: `${CAL_BASE}/ekadashi-${YEAR}`,
  purnima: `${CAL_BASE}/purnima-${YEAR}`,
  amavasya: `${CAL_BASE}/amavasya-${YEAR}`,
  pradosh: `${CAL_BASE}/pradosh-vrat-${YEAR}`,
  sankashti: `${CAL_BASE}/sankashti-chaturthi-${YEAR}`,
  ashtami: `${CAL_BASE}/durga-ashtami-${YEAR}`,
  month: (m: number) => `${CAL_BASE}/${monthSlug(m)}`,
} as const;

/** Every address of the family, for tests that check links. */
export const ALL_CAL_PATHS: readonly string[] = [
  CAL_PATHS.hub, CAL_PATHS.ekadashi, CAL_PATHS.purnima, CAL_PATHS.amavasya, CAL_PATHS.pradosh, CAL_PATHS.sankashti, CAL_PATHS.ashtami,
  ...Array.from({ length: 12 }, (_, i) => CAL_PATHS.month(i + 1)),
];

export const TOOL = {
  vrat: '/tools/vrat-calendar',
  panchang: '/tools/panchang',
} as const;
/** Blog posts these pages point to. */
export const BLOG = {
  ekadashi: '/blog/ekadashi-fasting-guide',
  panchang: '/blog/panchang-101-tithi-nakshatra',
} as const;

export const SOURCE = `Dates and times come from the site's own panchang engine, worked out for ${PLACE_NAME} (${PLACE.lat}° N, ${PLACE.lon}° E) and shown in Indian Standard Time. The method, its rules and its tests are set out on the page How we calculate.`;

export const NOTE_FLAG = '*';

/** Devanagari spellings readers search for; written once, in brackets, after a term's first use in a page's opening lines. */
const DEVANAGARI: Readonly<Record<string, string>> = {
  Ekadashi: 'एकादशी', Pradosh: 'प्रदोष', Purnima: 'पूर्णिमा', Amavasya: 'अमावस्या', 'Sankashti Chaturthi': 'संकष्टी चतुर्थी', Panchang: 'पंचांग',
};
/** "Ekadashi (एकादशी)"; a term with no spelling on the list is returned as it is. */
export const withDeva = (term: string): string => (DEVANAGARI[term] ? `${term} (${DEVANAGARI[term]})` : term);

// ---------------------------------------------------------------------------------------------
// The year, worked out once
// ---------------------------------------------------------------------------------------------

export interface VratRow {
  vrat: Vrat;
  /** The name a reader looks for: "Nirjala Ekadashi", "Ashadha Purnima"; otherwise the engine's name. */
  title: string;
  /** Ekadashi only: its traditional name and the other names it goes by. */
  named: EkadashiName | null;
  /** Purnima only: the other name it is widely known by ("Guru Purnima"). */
  alias: string | null;
  /** 0 = Sunday. */
  weekday: number;
  sunrise: number;
  /** The sunrise that ends the panchang day. */
  nextSunrise: number;
  /** The tithi the observance is kept for: the span in force at sunrise (or, for Pradosh, in the evening). */
  tithi: { index: number; name: string; begins: number; ends: number };
  amanta: string;
  purnimanta: string;
  /** Sankashti only: the first moonrise after local midnight, as the engine reads it. */
  moonrise: number | null;
  /** Sankashti only: whether the Chaturthi is in force at that moonrise. */
  chaturthiAtMoonrise: boolean;
  /** The lines that say why another calendar may list the day before or after. */
  differs: string[];
}

export interface DayRow {
  date: string;
  day: DayOverview;
  vrats: Vrat[];
}

export interface YearData {
  vrats: Vrat[];
  /** The title of each vrat, by kind and date. */
  titles: Map<string, string>;
  rows: Record<VratKind, VratRow[]>;
  days: DayRow[];
  /** Days of each month, 1 to 12. */
  byMonth: DayRow[][];
}

const monthLabel = (m: { name: string; adhika: boolean }): string => (m.adhika ? `Adhika ${m.name}` : m.name);

/** Time that a span's start, found as the end of the span before it. */
function spanWithStart(spans: Span[], index: number): { span: Span; begins: number } | null {
  const i = spans.findIndex((s) => s.index === index);
  if (i <= 0) return null;
  return { span: spans[i], begins: spans[i - 1].ends };
}

const HOUR = 3600000;
const MINUTE = 60000;
/** A tithi that begins, or ends, this close to a sunrise is one on which calendars can differ. */
const NEAR_MS = 60 * MINUTE;
/** A tithi that ends this soon after sunrise holds the sunrise for only a short while. */
const SHORT_HOLD_MS = 120 * MINUTE;
/** Pradosh kaal, the stretch after sunset the engine reads Trayodashi in: 2 h 24 min. */
const PRADOSH_KAAL_MS = 144 * MINUTE;

const hm = (ms: number): string => timeInZone(ms, PLACE.zone);
const dateOf = (ms: number): string => dateInZone(ms, PLACE.zone);

/** "35 minutes", "1 hour 52 minutes". */
function duration(ms: number): string {
  const m = Math.round(ms / MINUTE);
  const h = Math.floor(m / 60);
  const r = m % 60;
  const minutes = `${r} ${r === 1 ? 'minute' : 'minutes'}`;
  if (h === 0) return minutes;
  return `${h} ${h === 1 ? 'hour' : 'hours'}${r ? ` ${minutes}` : ''}`;
}

/** How the day is named in a note: "Tuesday 5 January". */
const noteDay = (date: string): string => `${WEEKDAY_NAMES[weekdayOf(date)]} ${dayMonth(date)}`;

const KIND_WORD: Record<VratKind, string> = { ekadashi: 'Ekadashi', purnima: 'Purnima', amavasya: 'Amavasya', ashtami: 'Ashtami', pradosh: 'Trayodashi', chaturthi: 'Chaturthi' };

/** Milliseconds of the Pradosh kaal of `date`'s evening that fall inside the tithi. */
function kaalOverlap(date: string, begins: number, ends: number): number {
  const sun = daySunTimes(date, PLACE);
  if (!sun) return 0;
  return Math.max(0, Math.min(ends, sun.sunset + PRADOSH_KAAL_MS) - Math.max(begins, sun.sunset));
}

/**
 * The reasons a date is one on which calendars differ, each worked out from the tithi's own times
 * around the sunrises of the panchang day (or, for Pradosh and Sankashti, around the evening the
 * rule reads). Empty when nothing is close.
 */
function differences(kind: VratKind, row: Omit<VratRow, 'differs'>): string[] {
  const { vrat, sunrise, nextSunrise, tithi } = row;
  const { begins, ends } = tithi;
  const name = KIND_WORD[kind];
  const day = noteDay(vrat.date);
  const prev = noteDay(addDays(vrat.date, -1));
  const next = noteDay(addDays(vrat.date, 1));
  const out: string[] = [];

  if (kind === 'pradosh') {
    const here = kaalOverlap(vrat.date, begins, ends);
    for (const other of [addDays(vrat.date, -1), addDays(vrat.date, 1)]) {
      const there = kaalOverlap(other, begins, ends);
      if (there > 0) {
        const label = noteDay(other);
        out.push(`${name} is in force for ${duration(here)} of the Pradosh kaal on ${day} and for ${duration(there)} of it on ${label}. The engine takes the evening that holds more of it; a calendar that takes the other evening would list ${label}.`);
      }
    }
    return out;
  }
  if (kind === 'chaturthi') {
    if (!row.chaturthiAtMoonrise && row.moonrise !== null) {
      out.push(`${name} begins at ${hm(begins)} on ${dayMonth(dateOf(begins))} and ends at ${hm(ends)} on ${dayMonth(dateOf(ends))}, and the Moon rises at ${hm(row.moonrise)} on ${dayMonth(vrat.date)}, outside it. It is in force at no moonrise, so the engine gives it to the day it holds at sunrise; a calendar that waits for a moonrise inside the tithi has no day for it and may list another.`);
    }
    return out;
  }

  if (begins > sunrise) {
    // Begins and ends between two sunrises: in force at neither.
    out.push(`${name} begins at ${hm(begins)} on ${dayMonth(dateOf(begins))}, after sunrise, and ends at ${hm(ends)} on ${dayMonth(dateOf(ends))}, before the next sunrise, so it is in force at neither sunrise. The engine gives it to ${day}, the day it begins; a calendar that needs the tithi at sunrise has no day for it and may list ${prev} or ${next}.`);
    return out;
  }
  if (ends > nextSunrise) {
    const late = ends - nextSunrise <= SHORT_HOLD_MS ? ` and holds that sunrise for only ${duration(ends - nextSunrise)}` : '';
    out.push(`${name} is in force at two sunrises running: it begins at ${hm(begins)} on ${dayMonth(dateOf(begins))} and ends at ${hm(ends)} on ${dayMonth(dateOf(ends))}${late}. The engine takes the first day, ${day}; a calendar that takes the second would list ${next}.`);
  } else if (ends - sunrise <= SHORT_HOLD_MS) {
    out.push(`${name} ends at ${hm(ends)}, ${duration(ends - sunrise)} after sunrise at ${hm(sunrise)} on ${day}, and began at ${hm(begins)} on ${dayMonth(dateOf(begins))}. Most of it falls on ${prev}. A calendar that keeps the day the tithi covers longer, or one made for a place where the Sun rises later and finds it already over, would list ${prev}.`);
  } else if (nextSunrise - ends <= NEAR_MS) {
    out.push(`${name} ends at ${hm(ends)}, ${duration(nextSunrise - ends)} before the next sunrise at ${hm(nextSunrise)}. A calendar that counts a tithi that has only just ended as present at that sunrise would list ${next}.`);
  }
  if (sunrise - begins <= NEAR_MS) {
    const dawn = kind === 'ekadashi'
      ? ' The tithi before it, Dashami, is still in force until then, and a calendar that keeps Ekadashi only when Dashami has gone before dawn would list the next day.'
      : ' A calendar made for a place where the Sun rises earlier finds the tithi not yet begun at its sunrise and would list the next day.';
    out.push(`${name} begins at ${hm(begins)}, ${duration(sunrise - begins)} before sunrise at ${hm(sunrise)} on ${day}.${dawn}`);
  }
  return out;
}

/** "5 Jan". */
export function dayMonth(date: string): string {
  const [, m, d] = date.split('-').map(Number);
  return `${d} ${MONTH_NAMES[m - 1]}`;
}
/** "Tue 5 Jan". */
export function shortDate(date: string): string {
  const [, m, d] = date.split('-').map(Number);
  return `${WEEKDAY_SHORT[weekdayOf(date)]} ${d} ${MONTH_SHORT[m - 1]}`;
}
/** "Tuesday 5 January 2027". */
export function longDate(date: string): string {
  return `${WEEKDAY_NAMES[weekdayOf(date)]} ${dayMonth(date)} ${date.slice(0, 4)}`;
}
/** "5 Jan 14:32": a moment, with the day it falls on. */
export function momentLabel(ms: number): string {
  const [, m, d] = dateOf(ms).split('-').map(Number);
  return `${d} ${MONTH_SHORT[m - 1]} ${hm(ms)}`;
}
export const clock = hm;
export const weekdayName = (date: string): string => WEEKDAY_NAMES[weekdayOf(date)];

let cached: YearData | null = null;

/** The whole of 2027 for New Delhi: every vrat, with the tithi times behind it, and every day. Built on first use. */
export function yearData(): YearData {
  if (cached) return cached;
  const vrats = vratsBetween(`${YEAR}-01-01`, 365, PLACE);
  const days: DayRow[] = [];
  const byMonth: DayRow[][] = Array.from({ length: 12 }, () => []);
  for (let i = 0; i < 365; i++) {
    const date = addDays(`${YEAR}-01-01`, i);
    const day = dayOverview(date, PLACE);
    if (!day) throw new Error(`No sunrise at ${PLACE_NAME} on ${date}`);
    const row = { date, day, vrats: vrats.filter((v) => v.date === date) };
    days.push(row);
    byMonth[Number(date.slice(5, 7)) - 1].push(row);
  }
  const dayOf = new Map(days.map((d) => [d.date, d]));

  const rows: Record<VratKind, VratRow[]> = { ekadashi: [], purnima: [], amavasya: [], pradosh: [], chaturthi: [], ashtami: [] };
  for (const vrat of vrats) {
    const d = dayOf.get(vrat.date)!;
    const { sunrise, nextSunrise } = d.day.panchang;
    // Spans from 30 hours before sunrise, so that the start of the tithi in force is the end of the one before it.
    const spans = elementSpans('tithi', sunrise - 30 * HOUR, nextSunrise);
    let wanted: number;
    if (vrat.kind === 'ekadashi') wanted = vrat.paksha === 'Shukla' ? 10 : 25;
    else if (vrat.kind === 'purnima') wanted = 14;
    else if (vrat.kind === 'amavasya') wanted = 29;
    else if (vrat.kind === 'ashtami') wanted = 7;
    else if (vrat.kind === 'chaturthi') wanted = 18;
    else wanted = vrat.paksha === 'Shukla' ? 12 : 27;
    // A tithi can occur twice in a window of this length only at its two ends; the one nearest the day is wanted.
    const found = spanWithStart(spans, wanted);
    if (!found) throw new Error(`No ${vrat.kind} span for ${vrat.date}`);
    const month = d.day.month;
    const midnight = localToUtc(vrat.date, '00:00', PLACE.zone);
    const moonrise = vrat.kind === 'chaturthi' ? nextMoonrise(midnight, PLACE.lat, PLACE.lon, 1) : null;
    // An Ekadashi and a Purnima are named for the lunar month, counted the northern way.
    const base = {
      vrat, ...vratNaming(vrat, month.purnimanta),
      weekday: weekdayOf(vrat.date), sunrise, nextSunrise,
      tithi: { index: wanted, name: found.span.name, begins: found.begins, ends: found.span.ends },
      amanta: monthLabel(month.amanta), purnimanta: monthLabel(month.purnimanta),
      moonrise,
      chaturthiAtMoonrise: moonrise !== null && found.begins <= moonrise && moonrise < found.span.ends,
    };
    rows[vrat.kind].push({ ...base, differs: differences(vrat.kind, base) });
  }
  const titles = new Map<string, string>();
  for (const kind of Object.keys(rows) as VratKind[]) for (const r of rows[kind]) titles.set(titleKey(r.vrat), r.title);
  cached = { vrats, titles, rows, days, byMonth };
  return cached;
}

const titleKey = (v: Vrat): string => `${v.kind}|${v.date}`;
/** A vrat of the year as the pages name it: "Nirjala Ekadashi" where the engine says "Shukla Ekadashi". */
export const vratTitle = (v: Vrat): string => yearData().titles.get(titleKey(v)) ?? v.name;

// ---------------------------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------------------------

/** "1, 2 and 3"; "1 or 2". */
export function listOf(items: readonly (string | number)[], word: 'and' | 'or' = 'and'): string {
  const xs = items.map(String);
  if (xs.length === 0) return '';
  if (xs.length === 1) return xs[0];
  if (xs.length === 2) return `${xs[0]} ${word} ${xs[1]}`;
  return `${xs.slice(0, -1).join(', ')} ${word} ${xs[xs.length - 1]}`;
}

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
/** A count as a word up to twenty, as a figure above. */
export const countWord = (n: number): string => (n <= 20 ? NUMBER_WORDS[n] : String(n));

export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** The dates of a list of vrats as "5 January, 19 January". */
export const datesOf = (vrats: readonly { date: string }[]): string[] => vrats.map((v) => dayMonth(v.date));

/** The calendar month, 1 to 12, of a YYYY-MM-DD date. */
export const monthOf = (date: string): number => Number(date.slice(5, 7));

/** The Panchang tool for one day. */
export const panchangFor = (date: string): string => `${TOOL.panchang}?date=${date}`;

export const pageLink = (to: string, label: string, note?: string): RefLink => ({ to, label, ...(note ? { note } : {}) });

export type { RefEntry };
