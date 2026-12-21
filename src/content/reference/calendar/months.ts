/**
 * The twelve month pages of the 2027 Hindu calendar: one row for each day with the tithi and
 * nakshatra at sunrise, sunrise and sunset, and the vrats of the day, all read from the site's own
 * panchang engine through `yearData()`.
 */
import type { RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  CAL_PATHS, HOME_CRUMB, HUB_CRUMB, MONTH_NAMES, PLACE_NAME, REVIEWED, SOURCE, TOOL, YEAR,
  clock, countWord, dayMonth, listOf, panchangFor, shortDate, vratTitle, withDeva, yearData, type DayRow,
} from './common';
import { VRAT_KINDS, specOf } from './vrats';

const two = (m: number): string => String(m).padStart(2, '0');
const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The dates in a month on which a kind of vrat falls, as "3 and 19 January". */
function vratDates(days: DayRow[], kind: (typeof VRAT_KINDS)[number], month: string): string {
  const hits = days.filter((d) => d.vrats.some((v) => v.kind === kind)).map((d) => Number(d.date.slice(8)));
  return `${listOf(hits)} ${month}`;
}

/** The lunar month in force at sunrise on each day, as runs: "Margashirsha to 7 January, then Pausha from 8 January". */
function monthRuns(days: DayRow[], pick: (d: DayRow) => string): string {
  const runs: { name: string; from: string; to: string }[] = [];
  for (const d of days) {
    const name = pick(d);
    const last = runs[runs.length - 1];
    if (last && last.name === name) last.to = d.date;
    else runs.push({ name, from: d.date, to: d.date });
  }
  if (runs.length === 1) return `${runs[0].name} on every day`;
  return runs.map((r, i) => (i === 0 ? `${r.name} to ${dayMonth(r.to)}` : i === runs.length - 1 ? `${r.name} from ${dayMonth(r.from)}` : `${r.name} from ${dayMonth(r.from)} to ${dayMonth(r.to)}`)).join(', then ');
}

const label = (m: { name: string; adhika: boolean }): string => (m.adhika ? `Adhika ${m.name}` : m.name);

export function monthPage(m: number): RefPage {
  const month = MONTH_NAMES[m - 1];
  const days = yearData().byMonth[m - 1];
  const count = days.length;

  const sentence = (kind: (typeof VRAT_KINDS)[number]) => `${withDeva(specOf(kind).name)} falls on ${vratDates(days, kind, month)}`;
  const short = (kind: (typeof VRAT_KINDS)[number]) => `${withDeva(specOf(kind).name)} on ${vratDates(days, kind, month)}`;
  const lede = `In ${month} ${YEAR}, for ${PLACE_NAME}, ${sentence('ekadashi')}, ${short('purnima')} and ${short('amavasya')}. ${sentence('pradosh')}, ${short('chaturthi')} and ${short('ashtami')}. The table gives the tithi and nakshatra at sunrise for all ${count} days.`;

  const amanta = monthRuns(days, (d) => label(d.day.month.amanta));
  const purnimanta = monthRuns(days, (d) => label(d.day.month.purnimanta));

  const table: RefSection = {
    id: 'days',
    heading: `Every day of ${month} ${YEAR}`,
    menu: 'Day by day',
    blocks: [
      { kind: 'p', text: `Times are Indian Standard Time, 24-hour, for ${PLACE_NAME}. The date in each row opens the Panchang for that day.` },
      {
        kind: 'table',
        caption: `Tithi, nakshatra, sunrise, sunset and vrats for each day of ${month} ${YEAR} in ${PLACE_NAME}`,
        head: ['Date', 'Tithi at sunrise', 'Nakshatra', 'Sunrise', 'Sunset', 'Vrat'],
        rows: days.map((d) => [
          shortDate(d.date),
          d.day.panchang.tithi[0].name,
          d.day.panchang.nakshatra[0].name,
          clock(d.day.panchang.sunrise),
          clock(d.day.panchang.sunset),
          d.vrats.length ? d.vrats.map(vratTitle).join(', ') : '-',
        ]),
        links: days.map((d) => panchangFor(d.date)),
      },
    ],
  };

  const lunar: RefSection = {
    id: 'lunar-months',
    heading: `Lunar months in ${month} ${YEAR}`,
    menu: 'Lunar months',
    blocks: [
      { kind: 'p', text: 'The engine names the lunar month in both counts. The amanta month, used in the south and west of India, ends at the new moon. The purnimanta month, used in the north, ends at the full moon, so the two names differ through the dark fortnight. The month in force at sunrise is shown.' },
      { kind: 'facts', rows: [{ label: 'Amanta month', value: amanta }, { label: 'Purnimanta month', value: purnimanta }] },
    ],
  };

  const read: RefSection = {
    id: 'how-to-read',
    heading: 'How to read this table',
    menu: 'How to read it',
    blocks: [
      {
        kind: 'list',
        items: [
          'Tithi at sunrise is the lunar day in force at the moment the Sun rises. It can change later in the same day, so the tithi at sunrise is not always the tithi a vrat is kept for.',
          'Nakshatra is the Moon’s star-group at sunrise; it too can change during the day.',
          'Vrat names the observances the engine places on that day. Ekadashi, Purnima, Amavasya and Durga Ashtami follow the tithi at sunrise. Pradosh follows the evening after sunset, and Sankashti Chaturthi follows moonrise, so their days can differ from the tithi shown.',
          'The panchang day runs from one sunrise to the next, so a date here is the day that begins at that sunrise. A tithi that begins and ends between two sunrises never shows in the tithi column, but the Vrat column still names it.',
        ],
      },
    ],
  };

  const prev = m > 1 ? CAL_PATHS.month(m - 1) : null;
  const next = m < 12 ? CAL_PATHS.month(m + 1) : null;
  const more: RefLink[] = [
    ...(prev ? [{ to: prev, label: `${MONTH_NAMES[m - 2]} ${YEAR}`, note: 'Previous month' }] : []),
    ...(next ? [{ to: next, label: `${MONTH_NAMES[m]} ${YEAR}`, note: 'Next month' }] : []),
    ...VRAT_KINDS.map((k): RefLink => ({ to: specOf(k).path, label: `${specOf(k).name} ${YEAR}`, note: 'Every date of the year' })),
    { to: TOOL.panchang, label: 'Panchang', note: 'Any day, any city' },
  ];
  const links: RefSection = { id: 'more', heading: `More of the ${YEAR} calendar`, menu: 'More', blocks: [{ kind: 'links', items: more }] };

  // ----- Questions, each answered from the table -----
  const first = days[0];
  const last = days[count - 1];
  const withVrat = days.filter((d) => d.vrats.length > 0);
  const byKind = VRAT_KINDS.map((k) => ({ k, n: days.filter((d) => d.vrats.some((v) => v.kind === k)).length }));
  const nakshatras = new Set(days.map((d) => d.day.panchang.nakshatra[0].name));
  const prefix = `m${two(m)}-27`;
  const faqs = [
    {
      id: `${prefix}-main`,
      header: `When are Ekadashi, Purnima and Amavasya in ${month} ${YEAR}?`,
      body: `For ${PLACE_NAME}, ${sentence('ekadashi')}, ${short('purnima')} and ${short('amavasya')}. Each is the day whose sunrise falls in that tithi, and the table gives the tithi at sunrise for every day of the month.`,
    },
    {
      id: `${prefix}-lunar`,
      header: `Which Hindu lunar month is ${month} ${YEAR}?`,
      body: `By the engine, the amanta month at sunrise runs as ${amanta}. The purnimanta month runs as ${purnimanta}. The two counts differ through the dark fortnight, when the purnimanta month is already the next one.`,
    },
    {
      id: `${prefix}-sun`,
      header: `When are sunrise and sunset in ${PLACE_NAME} in ${month} ${YEAR}?`,
      body: `On ${dayMonth(first.date)} the Sun rises at ${clock(first.day.panchang.sunrise)} and sets at ${clock(first.day.panchang.sunset)} in ${PLACE_NAME}. By ${dayMonth(last.date)} sunrise is at ${clock(last.day.panchang.sunrise)} and sunset at ${clock(last.day.panchang.sunset)}, in Indian Standard Time.`,
    },
    {
      id: `${prefix}-days`,
      header: `How many days of ${month} ${YEAR} carry a vrat?`,
      body: `${cap(countWord(withVrat.length))} ${withVrat.length === 1 ? 'day' : 'days'} of the ${count} in ${month} ${YEAR} carry at least one of the six vrats listed: ${listOf(byKind.filter((x) => x.n > 0).map((x) => `${specOf(x.k).name} on ${plural(x.n, 'day')}`))}. A day can carry more than one.`,
    },
    {
      id: `${prefix}-nakshatra`,
      header: `Which nakshatras fall at sunrise in ${month} ${YEAR}?`,
      body: `The Moon is in ${first.day.panchang.nakshatra[0].name} at sunrise on ${dayMonth(first.date)} and in ${last.day.panchang.nakshatra[0].name} at sunrise on ${dayMonth(last.date)}. Across the month ${plural(nakshatras.size, 'different nakshatra')} ${nakshatras.size === 1 ? 'appears' : 'appear'} at sunrise, each shown in the table.`,
    },
  ];

  const order = [next, prev].filter((x): x is string => !!x);
  return {
    path: CAL_PATHS.month(m),
    family: 'calendar-month',
    title: `Hindu Calendar ${month} ${YEAR}: Tithi, Nakshatra, Vrat Dates`,
    description: `Hindu calendar for ${month} ${YEAR} in ${PLACE_NAME}: the tithi and nakshatra at sunrise, sunrise and sunset, and the vrat dates of all ${count} days (IST).`,
    h1: `Hindu calendar ${month} ${YEAR}`,
    eyebrow: `Hindu calendar ${YEAR}`,
    sub: `${month}, ${PLACE_NAME}, IST`,
    lede,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Days', value: String(count) },
      { label: 'Vrat days', value: String(withVrat.length) },
      { label: 'First sunrise', value: clock(first.day.panchang.sunrise) },
      { label: 'Place', value: `${PLACE_NAME}, IST` },
    ],
    cta: { to: TOOL.panchang, label: 'Panchang', text: `These days are for ${PLACE_NAME}. Open the Panchang for any date and any city to see yoga, karana, moonrise, Rahu Kaal and the rest of the day.` },
    sections: [table, lunar, read, links],
    faqHeading: `${month} ${YEAR}: questions answered from the table`,
    faqs,
    source: SOURCE,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `${month} ${YEAR}`, path: CAL_PATHS.month(m) }],
    related: [
      ...order.map((to): RefLink => ({ to, label: `Hindu calendar ${to === next ? MONTH_NAMES[m] : MONTH_NAMES[m - 2]} ${YEAR}`, note: to === next ? 'Next month' : 'Previous month' })),
      { to: CAL_PATHS.ekadashi, label: `Ekadashi ${YEAR}`, note: 'Every date of the year' },
      { to: CAL_PATHS.purnima, label: `Purnima ${YEAR}`, note: 'Every date of the year' },
      { to: CAL_PATHS.amavasya, label: `Amavasya ${YEAR}`, note: 'Every date of the year' },
      { to: TOOL.vrat, label: 'Vrat Calendar', note: 'Your own city' },
    ].slice(0, 6),
    about: { name: `Hindu calendar, ${month} ${YEAR}` },
  };
}

export const MONTH_ENTRIES: RefEntry[] = Array.from({ length: 12 }, (_, i) => ({
  path: CAL_PATHS.month(i + 1),
  family: 'calendar-month',
  build: () => monthPage(i + 1),
}));

