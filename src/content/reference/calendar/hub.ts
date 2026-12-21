/**
 * The hub of the 2027 Hindu calendar: the year at a glance, the twelve months with their
 * Ekadashi, Purnima and Amavasya dates, and links to every dated list. Read from the site's own
 * panchang engine through `yearData()`.
 */
import type { RefEntry, RefPage } from '@/types/reference.types';
import { MONTH_ENTRIES } from './months';
import { VRAT_ENTRIES } from './vrats';
import {
  CAL_PATHS, HOME_CRUMB, MONTH_NAMES, PLACE, PLACE_NAME, REVIEWED, SOURCE, TOOL, YEAR,
  dayMonth, listOf, longDate, monthOf, withDeva, yearData,
} from './common';
import { VRAT_KINDS, specOf } from './vrats';

const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

export function hubPage(): RefPage {
  const { rows, byMonth } = yearData();
  const count = (k: (typeof VRAT_KINDS)[number]) => rows[k].length;
  const first = (k: (typeof VRAT_KINDS)[number]) => rows[k][0].vrat.date;
  const flaggedAll = VRAT_KINDS.flatMap((k) => rows[k].filter((r) => r.differs.length > 0));
  const dayOfMonth = (k: (typeof VRAT_KINDS)[number], m: number): string =>
    rows[k].filter((r) => monthOf(r.vrat.date) === m).map((r) => Number(r.vrat.date.slice(8))).join(', ');

  const lede = `The Hindu calendar for ${YEAR} lists ${count('ekadashi')} ${withDeva('Ekadashi')}, ${count('purnima')} ${withDeva('Purnima')}, ${count('amavasya')} ${withDeva('Amavasya')}, ${count('pradosh')} ${withDeva('Pradosh')}, ${count('chaturthi')} ${withDeva('Sankashti Chaturthi')} and ${count('ashtami')} Durga Ashtami dates for ${PLACE_NAME}, with a tithi table for every day of every month. All dates and times come from the site’s ${withDeva('Panchang').replace('Panchang', 'panchang')} engine, in Indian Standard Time.`;

  return {
    path: CAL_PATHS.hub,
    family: 'calendar-hub',
    title: `Hindu Calendar ${YEAR}: Vrat Dates and Monthly Tithi Tables`,
    description: `Hindu calendar ${YEAR} for ${PLACE_NAME}: Ekadashi, Purnima, Amavasya, Pradosh, Sankashti Chaturthi and Durga Ashtami dates, and a tithi table for each month.`,
    h1: `Hindu calendar ${YEAR}: vrat dates and tithi tables`,
    eyebrow: `Hindu calendar ${YEAR}`,
    sub: `Vrat dates and a tithi table for every month, ${PLACE_NAME}`,
    lede,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Ekadashi', value: String(count('ekadashi')) },
      { label: 'Purnima', value: String(count('purnima')) },
      { label: 'Amavasya', value: String(count('amavasya')) },
      { label: 'Place', value: `${PLACE_NAME}, IST` },
    ],
    cta: { to: TOOL.vrat, label: 'Vrat Calendar', text: `These dates are for ${PLACE_NAME}. The Vrat Calendar works out the next 45 days of vrats for your own city, at your own sunrise, sunset and moonrise.` },
    sections: [
      {
        id: 'months',
        heading: `Month by month in ${YEAR}`,
        menu: 'Months',
        blocks: [
          { kind: 'p', text: `Each row gives the days of the month on which Ekadashi, Purnima and Amavasya fall in ${PLACE_NAME}. Open a month for the tithi, nakshatra, sunrise, sunset and vrats of every day.` },
          {
            kind: 'table',
            caption: `Ekadashi, Purnima and Amavasya days of each month of ${YEAR} in ${PLACE_NAME}`,
            head: ['Month', 'Ekadashi', 'Purnima', 'Amavasya'],
            rows: byMonth.map((_, i) => [`${MONTH_NAMES[i]}`, dayOfMonth('ekadashi', i + 1), dayOfMonth('purnima', i + 1), dayOfMonth('amavasya', i + 1)]),
            links: byMonth.map((_, i) => CAL_PATHS.month(i + 1)),
          },
        ],
      },
      {
        id: 'lists',
        heading: 'A dated list for each vrat',
        menu: 'Vrat lists',
        blocks: [
          {
            kind: 'links',
            items: VRAT_KINDS.map((k) => ({ to: specOf(k).path, label: `${specOf(k).name} ${YEAR}`, note: `From ${dayMonth(first(k))} to ${dayMonth(rows[k][count(k) - 1].vrat.date)}, with tithi times` })),
          },
        ],
      },
      {
        id: 'rule',
        heading: 'Place, time and the rule',
        menu: 'Method',
        blocks: [
          { kind: 'p', text: `Every date is worked out for ${PLACE_NAME} and every time is Indian Standard Time. Ekadashi, Purnima, Amavasya and Durga Ashtami fall on the day whose sunrise is in that tithi. Pradosh falls on the day Trayodashi is in force in the 2 hours 24 minutes after sunset, and Sankashti Chaturthi on the day Krishna Chaturthi is in force at moonrise.` },
          { kind: 'p', text: 'A tithi that begins and ends between two sunrises belongs to the day it falls in, and a tithi in force at two sunrises running is kept on the first day.' },
          {
            kind: 'facts',
            rows: [
              { label: 'Place', value: `${PLACE_NAME} (${PLACE.lat}° N, ${PLACE.lon}° E)` },
              { label: 'Time', value: 'Indian Standard Time, 24-hour' },
              { label: 'Dates marked', value: `${plural(flaggedAll.length, 'date')} across the six lists sit close to a sunrise or evening the rule reads and are marked there` },
            ],
          },
          { kind: 'note', text: 'A calendar made for another city, or one that follows another rule such as the Vaishnava rule for Ekadashi, can list the day before or after. Confirm an important fast with the calendar of your own tradition.' },
        ],
      },
      {
        id: 'tools',
        heading: 'For your own city',
        menu: 'Live tools',
        blocks: [
          {
            kind: 'links',
            items: [
              { to: TOOL.vrat, label: 'Vrat Calendar', note: 'The next 45 days of vrats for any city' },
              { to: TOOL.panchang, label: 'Panchang', note: 'Tithi, nakshatra, moonrise and Rahu Kaal for any day and city' },
            ],
          },
        ],
      },
    ],
    faqHeading: `Hindu calendar ${YEAR}: questions answered from the dates`,
    faqs: [
      {
        id: 'hub27-first',
        header: `When are the first Ekadashi, Purnima and Amavasya of the Hindu calendar ${YEAR}?`,
        body: `For ${PLACE_NAME}, the first Ekadashi of ${YEAR} is ${longDate(first('ekadashi'))}, the first Purnima is ${longDate(first('purnima'))} and the first Amavasya is ${longDate(first('amavasya'))}.`,
      },
      {
        id: 'hub27-count',
        header: `How many vrat dates are in the Hindu calendar ${YEAR}?`,
        body: `${listOf(VRAT_KINDS.map((k) => `${count(k)} ${specOf(k).name}`))} dates fall in ${YEAR} for ${PLACE_NAME}. A lunar month is about 29.5 days, so the monthly vrats come 12 or 13 times a year and the twice-monthly ones about 25.`,
      },
      {
        id: 'hub27-place',
        header: `Which place and time does the Hindu calendar ${YEAR} use?`,
        body: `${PLACE_NAME}, at ${PLACE.lat}° N and ${PLACE.lon}° E, in Indian Standard Time. The Sun rises at a different moment in other cities, so a date can differ elsewhere; the Vrat Calendar tool works out the dates for any city.`,
      },
      {
        id: 'hub27-differ',
        header: `Why do Hindu calendar ${YEAR} dates differ between websites?`,
        body: `Sites differ in the city they use and the rule they follow: sunrise, evening or moonrise, Smarta or Vaishnava. ${flaggedAll.length} dates in these lists sit close to the moment their rule reads and are marked on the vrat pages with the tithi times behind them.`,
      },
      {
        id: 'hub27-months',
        header: `How do I find a day in the Hindu calendar ${YEAR}?`,
        body: `Open the month in the table. Each of the twelve month pages gives the tithi and nakshatra at sunrise, sunrise and sunset, and the vrat of every day, and each date opens the Panchang for that day.`,
      },
    ],
    source: SOURCE,
    crumbs: [HOME_CRUMB, { name: `Hindu calendar ${YEAR}`, path: CAL_PATHS.hub }],
    related: [
      { to: CAL_PATHS.ekadashi, label: `Ekadashi ${YEAR}`, note: 'Every date with tithi times' },
      { to: CAL_PATHS.month(1), label: `Hindu calendar January ${YEAR}`, note: 'The first month' },
      { to: CAL_PATHS.purnima, label: `Purnima ${YEAR}`, note: 'Every full-moon date' },
      { to: CAL_PATHS.amavasya, label: `Amavasya ${YEAR}`, note: 'Every new-moon date' },
      { to: TOOL.vrat, label: 'Vrat Calendar', note: 'Your own city' },
      { to: TOOL.panchang, label: 'Panchang', note: 'Any day, any city' },
    ],
    about: { name: 'Hindu calendar', sameAs: 'https://en.wikipedia.org/wiki/Hindu_calendar' },
  };
}

export const HUB_ENTRY: RefEntry = { path: CAL_PATHS.hub, family: 'calendar-hub', build: hubPage };


/** Every page of the family, hub first. */
export const CALENDAR_ENTRIES: RefEntry[] = [HUB_ENTRY, ...VRAT_ENTRIES, ...MONTH_ENTRIES];
