/**
 * The "panchang today" pages: one for each city on the list (cities.ts) and the index of them.
 *
 * Every name and time is read from `dayOverview`, the same call the Panchang tool makes, and written
 * with the tool's own clock and wording (src/components/astro/PanchangView.tsx), so a page and the
 * tool can never give two answers for one city and day. A page is true for one day only: it is built
 * for the build day (the daily 00:05 India-time build passes that in), and carries the day it was
 * worked out for (`dated`) so a copy opened later can say so.
 *
 * Nothing is computed when the module loads. A day is worked out the first time a page asks for it.
 */
import { dayOverview, type DayOverview } from '@/engine/day';
import { VARAS, addDays, type Span } from '@/engine/panchang';
import { CHOGHADIYA_QUALITY, type Choghadiya, type Window } from '@/engine/muhurta';
import { timeInZone } from '@/engine/time';
import { CHOGHADIYA_INTRO, CHOGHADIYA_LABEL, VARA_LORD, WEEKDAYS, WINDOW_TEXT, ABHIJIT_WEDNESDAY_NOTE } from '@/data/panchangText';
import { clockLabel, clockLabelOn, formatLongDate } from '@/lib/format';
import { BUILD_TODAY } from '@/lib/blogSchedule';
import type { RefEntry, RefLink, RefPage } from '@/types/reference.types';
import { PANCHANG_CITIES, cityPlace, nearestCities, type PanchangCity } from './cities';

export const HUB_PATH = '/panchang';
export const cityPath = (c: PanchangCity): string => `${HUB_PATH}/${c.slug}`;
const TOOL_PANCHANG = '/tools/panchang';
const TOOL_HORA = '/tools/planetary-hours';
/** The Panchang tool opened on a city, and optionally on another day. */
export const toolFor = (c: PanchangCity, date?: string): string => `${TOOL_PANCHANG}?city=${c.slug}${date ? `&date=${date}` : ''}`;

const HOME_CRUMB = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'Panchang by city', path: HUB_PATH };
const PANCHANGAM = 'https://en.wikipedia.org/wiki/Panchangam';
/** The count of cities, as the pages write it. */
const COUNT = PANCHANG_CITIES.length;

/** "Tue 22 Dec": a row heading in the seven-day table. */
const shortDate = (date: string): string => {
  const [, m, d] = date.split('-').map(Number);
  return `${WEEKDAYS[new Date(`${date}T12:00:00Z`).getUTCDay()].slice(0, 3)} ${d} ${MONTHS_SHORT[m - 1]}`;
};
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Monday, 21 December 2026". */
export const dateLine = (date: string): string => `${WEEKDAYS[new Date(`${date}T12:00:00Z`).getUTCDay()]}, ${formatLongDate(date)}`;

// ---------------------------------------------------------------------------------------------
// One day at one city, worked out once
// ---------------------------------------------------------------------------------------------

const days = new Map<string, DayOverview>();

/** The day's overview, exactly as the tool gets it. Throws if the Sun does not rise there (it always does for these cities). */
export function dayFor(city: PanchangCity, date: string): DayOverview {
  const key = `${city.slug}|${date}`;
  let day = days.get(key);
  if (!day) {
    const place = cityPlace(city);
    const found = dayOverview(date, { lat: place.lat, lon: place.lon, zone: place.zone });
    if (!found) throw new Error(`No sunrise at ${city.name} on ${date}`);
    day = found;
    days.set(key, day);
  }
  return day;
}

const span = (w: Window, clock: (ms: number) => string): string => `${clock(w.start)} to ${clock(w.end)}`;
const quality = (c: Choghadiya): string => CHOGHADIYA_LABEL[CHOGHADIYA_QUALITY[c.name]];
const monthLabel = (m: { name: string; adhika: boolean }): string => (m.adhika ? `Adhika ${m.name}` : m.name);

/** A limb as the tool's card gives it: the value at sunrise with its end, then what follows before the next sunrise. */
function limb(spans: Span[], until: number, clock: (ms: number) => string): string {
  const [first, ...rest] = spans;
  const later = rest.filter((_, i) => spans[i].ends < until);
  return [`${first.name}, until ${clock(first.ends)}`, ...later.map((s) => `then ${s.name}, until ${clock(s.ends)}`)].join('; ');
}

/** The tool's "Lunar month" card, in one line. */
function monthLine(day: DayOverview, clock: (ms: number) => string): string {
  const m = day.month;
  const same = m.amanta.index === m.purnimanta.index && m.amanta.adhika === m.purnimanta.adhika;
  const base = same ? `${monthLabel(m.amanta)} in both the purnimanta and amanta counts` : `${monthLabel(m.purnimanta)} (purnimanta), ${monthLabel(m.amanta)} (amanta)`;
  if (!day.monthChange) return base;
  const c = day.monthChange;
  return `${base}; from ${clock(c.at)}, ${monthLabel(c.month.purnimanta)} (purnimanta), ${monthLabel(c.month.amanta)} (amanta)`;
}

/** The first span's name: the tithi, nakshatra, yoga or karana in force at sunrise. */
const atSunrise = (spans: Span[]): string => spans[0].name;

const listOf = (items: readonly string[]): string =>
  items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

// ---------------------------------------------------------------------------------------------
// A city page
// ---------------------------------------------------------------------------------------------

const WINDOW_ROWS = (day: DayOverview): { name: string; w: Window; kind: 'good' | 'avoid' }[] => [
  { name: WINDOW_TEXT.rahu.name, w: day.rahuKaal, kind: WINDOW_TEXT.rahu.kind },
  { name: WINDOW_TEXT.yamaganda.name, w: day.yamaganda, kind: WINDOW_TEXT.yamaganda.kind },
  { name: WINDOW_TEXT.gulika.name, w: day.gulikaKaal, kind: WINDOW_TEXT.gulika.kind },
  { name: WINDOW_TEXT.abhijit.name, w: day.abhijit, kind: WINDOW_TEXT.abhijit.kind },
  { name: WINDOW_TEXT.brahma.name, w: day.brahmaMuhurta, kind: WINDOW_TEXT.brahma.kind },
];

export function cityPage(city: PanchangCity, date: string = BUILD_TODAY): RefPage {
  const day = dayFor(city, date);
  const p = day.panchang;
  const zone = city.zone;
  const clock = (ms: number) => clockLabelOn(ms, zone, date);
  const when = dateLine(date);
  const weekday = WEEKDAYS[p.vara];
  const rahu = span(day.rahuKaal, clock);
  const sunrise = clockLabel(p.sunrise, zone);
  const sunset = clockLabel(p.sunset, zone);
  const tithiEnds = clock(p.tithi[0].ends);
  const nakshatraEnds = clock(p.nakshatra[0].ends);

  const choTable = (night: boolean): string[][] =>
    day.choghadiya.filter((c) => c.night === night).map((c) => [c.name, clock(c.start), clock(c.end), quality(c)]);
  const goodDay = day.choghadiya.filter((c) => !c.night && CHOGHADIYA_QUALITY[c.name] === 'good');
  const weekRows = Array.from({ length: 7 }, (_, i) => addDays(date, i + 1)).map((d) => ({ date: d, day: dayFor(city, d) }));

  // The two nearest cities, then the next two in the list, so that every city is linked from several others.
  const near = nearestCities(city, 2);
  const at0 = PANCHANG_CITIES.indexOf(city);
  for (let k = 1; near.length < 4; k++) {
    const next = PANCHANG_CITIES[(at0 + k) % PANCHANG_CITIES.length];
    if (!near.includes(next)) near.push(next);
  }
  const related: RefLink[] = [
    { to: HUB_PATH, label: `Panchang for ${COUNT} cities`, note: 'Sunrise, sunset and Rahu Kaal side by side' },
    { to: `${TOOL_HORA}?city=${city.slug}`, label: 'Hora calculator', note: 'The 24 planetary hours from the same sunrise' },
    ...near.map((n) => ({ to: cityPath(n), label: `Panchang for ${n.name}`, note: `${n.state}, today` })),
  ];

  const moon = (ms: number | null): string => (ms === null ? 'None this day' : clock(ms));

  return {
    path: cityPath(city),
    family: 'panchang-city',
    title: `${city.name} Panchang Today: Tithi, Rahu Kaal, Choghadiya`,
    description: `${city.name} panchang for ${weekday} ${formatLongDate(date)}: sunrise ${sunrise}, sunset ${sunset}, Rahu Kaal ${rahu}, tithi, nakshatra and Choghadiya.`,
    h1: `${city.name} panchang today: ${when}`,
    eyebrow: `Panchang today · ${city.name}`,
    sub: `Tithi, Rahu Kaal and Choghadiya for ${formatLongDate(date)}`,
    lede: `On ${when}, the Sun rises in ${city.name} at ${sunrise} and sets at ${sunset}. The tithi at sunrise is ${atSunrise(p.tithi)}, until ${tithiEnds}, and the nakshatra is ${atSunrise(p.nakshatra)}, until ${nakshatraEnds}. Rahu Kaal is from ${rahu}.`,
    lastReviewed: date,
    cta: {
      to: toolFor(city), label: 'Panchang for any date',
      text: `This page is for ${formatLongDate(date)} only. The Panchang tool, opened on ${city.name}, shows any other date from 1900 to 2100 and marks the part of the day that is running now.`,
    },
    sections: [
      {
        id: 'panchang', heading: `Panchang for ${city.name} on ${weekday}`, menu: 'Panchang',
        blocks: [
          {
            kind: 'facts',
            rows: [
              { label: 'Vara (weekday)', value: `${VARAS[p.vara]}, ${weekday}, the day of the ${VARA_LORD[p.vara]}` },
              { label: 'Sunrise and sunset', value: `${sunrise} and ${sunset}` },
              { label: 'Moonrise and moonset', value: `${moon(day.moon.moonrise)} and ${moon(day.moon.moonset)}` },
              { label: 'Tithi', value: limb(p.tithi, p.nextSunrise, clock) },
              { label: 'Nakshatra', value: limb(p.nakshatra, p.nextSunrise, clock) },
              { label: 'Yoga', value: limb(p.yoga, p.nextSunrise, clock) },
              { label: 'Karana', value: limb(p.karana, p.nextSunrise, clock) },
              { label: 'Paksha', value: `${p.paksha} paksha, the ${p.paksha === 'Shukla' ? 'bright' : 'dark'} fortnight` },
              { label: 'Lunar month', value: monthLine(day, clock) },
            ],
          },
          { kind: 'note', text: `The day runs from sunrise to the next sunrise, and each limb is the one in force at sunrise with the time it ends. A time followed by a date falls on that other day.` },
        ],
      },
      {
        id: 'rahu-kaal', heading: `Rahu Kaal and the muhurtas in ${city.name}`, menu: 'Rahu Kaal',
        blocks: [
          {
            kind: 'table',
            caption: `Rahu Kaal, Yamaganda, Gulika Kaal, Abhijit and Brahma muhurta in ${city.name} on ${formatLongDate(date)}`,
            head: ['Window', 'Starts', 'Ends', 'Class'],
            rows: WINDOW_ROWS(day).map((r) => [r.name, clock(r.w.start), clock(r.w.end), r.kind === 'good' ? 'Favourable' : 'Avoid']),
          },
          { kind: 'p', text: `${WINDOW_TEXT.rahu.note} Rahu Kaal is one of eight equal parts of the daytime between sunrise at ${sunrise} and sunset at ${sunset}.${day.abhijitSkipped ? ` ${ABHIJIT_WEDNESDAY_NOTE}` : ''}` },
        ],
      },
      {
        id: 'choghadiya', heading: `Choghadiya in ${city.name} today`, menu: 'Choghadiya',
        blocks: [
          { kind: 'p', text: CHOGHADIYA_INTRO },
          { kind: 'table', caption: `Day Choghadiya in ${city.name}, sunrise ${sunrise} to sunset ${sunset}`, head: ['Part', 'Starts', 'Ends', 'Class'], rows: choTable(false) },
          { kind: 'table', caption: `Night Choghadiya in ${city.name}, sunset ${sunset} to sunrise ${clock(p.nextSunrise)}`, head: ['Part', 'Starts', 'Ends', 'Class'], rows: choTable(true) },
        ],
      },
      {
        id: 'next-days', heading: `The next seven days in ${city.name}`, menu: 'Next 7 days',
        blocks: [
          {
            kind: 'table',
            caption: `Sunrise, sunset, tithi at sunrise and Rahu Kaal in ${city.name} for the seven days after ${formatLongDate(date)}`,
            head: ['Date', 'Sunrise', 'Sunset', 'Tithi at sunrise', 'Rahu Kaal'],
            rows: weekRows.map(({ date: d, day: o }) => [
              shortDate(d), clockLabel(o.panchang.sunrise, zone), clockLabel(o.panchang.sunset, zone), atSunrise(o.panchang.tithi),
              span(o.rahuKaal, (ms) => clockLabelOn(ms, zone, d)),
            ]),
            links: weekRows.map(({ date: d }) => toolFor(city, d)),
          },
          { kind: 'p', text: `Each date opens the Panchang tool on ${city.name} for that day, with the limbs, the muhurtas and the Choghadiya in full.` },
        ],
      },
    ],
    faqHeading: `${city.name} panchang today: questions answered from the day’s times`,
    faqs: [
      {
        id: `pc-${city.slug}-rahu`, header: `What is Rahu Kaal today in ${city.name}?`,
        body: `On ${when}, Rahu Kaal in ${city.name} is from ${rahu}. It is the ${ordinal(rahuPart(day))} of eight equal parts of the daytime, which runs from sunrise at ${sunrise} to sunset at ${sunset}. Yamaganda is ${span(day.yamaganda, clock)} and Gulika Kaal is ${span(day.gulikaKaal, clock)}.`,
      },
      {
        id: `pc-${city.slug}-sunrise`, header: `What time is sunrise in ${city.name} today?`,
        body: `The Sun rises in ${city.name} at ${sunrise} on ${formatLongDate(date)} and sets at ${sunset}, a day of ${dayLength(p.sunrise, p.sunset)}. The panchang day starts at that sunrise, so the tithi and Rahu Kaal on this page are counted from it.`,
      },
      {
        id: `pc-${city.slug}-tithi`, header: `What is today’s tithi in ${city.name}?`,
        body: `At sunrise on ${formatLongDate(date)} the tithi in ${city.name} is ${limb(p.tithi, p.nextSunrise, clock)}. It falls in the ${p.paksha} paksha, and the lunar month is ${monthLine(day, clock)}.`,
      },
      {
        id: `pc-${city.slug}-nakshatra`, header: `Which nakshatra, yoga and karana is it today in ${city.name}?`,
        body: `The nakshatra at sunrise in ${city.name} is ${limb(p.nakshatra, p.nextSunrise, clock)}. The yoga is ${limb(p.yoga, p.nextSunrise, clock)}, and the karana is ${limb(p.karana, p.nextSunrise, clock)}.`,
      },
      {
        id: `pc-${city.slug}-abhijit`, header: `When is Abhijit muhurta today in ${city.name}?`,
        body: `Abhijit muhurta in ${city.name} is ${span(day.abhijit, clock)} on ${weekday}. Abhijit is the eighth of fifteen parts of the daytime, around local noon, traditionally favoured for beginning most kinds of work.${day.abhijitSkipped ? ` ${ABHIJIT_WEDNESDAY_NOTE}` : ''} Brahma muhurta is ${span(day.brahmaMuhurta, clock)}.`,
      },
      {
        id: `pc-${city.slug}-choghadiya`, header: `Which daytime Choghadiya parts are good today in ${city.name}?`,
        body: `The Choghadiya parts classed Good in ${city.name} between sunrise and sunset are ${listOf(goodDay.map((c) => `${c.name} from ${span(c, clock)}`))}. Char is Neutral, and Udveg, Kaal and Rog are Avoid. The full day and night tables are above.`,
      },
      {
        id: `pc-${city.slug}-moon`, header: `What time is moonrise in ${city.name} today?`,
        body: `For the day starting ${formatLongDate(date)}, moonrise in ${city.name} is ${day.moon.moonrise === null ? 'not seen before the next sunrise' : `at ${clock(day.moon.moonrise)}`}, and moonset is ${day.moon.moonset === null ? 'not seen before the next sunrise' : `at ${clock(day.moon.moonset)}`}. The Moon rises about fifty minutes later each day.`,
      },
      {
        id: `pc-${city.slug}-differ`, header: `Why does ${city.name}’s Rahu Kaal differ from other cities?`,
        body: `Rahu Kaal is an eighth of the local daytime, so it moves with local sunrise and sunset: ${sunrise} and ${sunset} in ${city.name} today. The same weekday gives other clock times in another city. The index of ${COUNT} cities puts them side by side.`,
      },
    ],
    source: `Every name and time on this page is worked out by the site’s own panchang engine for ${city.name}${city.state === city.name ? '' : `, ${city.state}`} (${city.lat}° N, ${city.lon}° E, from the GeoNames place data, time zone ${zone}, Indian Standard Time) for ${formatLongDate(date)}, with the 12-hour clock and the wording of the Panchang tool. The page is rebuilt every day at 00:05 India time. The method, its rules and its tests are set out on the page How we calculate.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: city.name, path: cityPath(city) }],
    related,
    about: { name: `Panchang for ${city.name}, ${city.state}, India` },
    dated: { date, zone, to: toolFor(city), label: `Panchang for ${city.name} today` },
  };
}

/** Which eighth of the daytime Rahu Kaal is, 1 to 8, read back from its start. */
function rahuPart(day: DayOverview): number {
  return Math.round((day.rahuKaal.start - day.panchang.sunrise) / (day.dayLength / 8)) + 1;
}
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const ordinal = (n: number): string => ORDINALS[n - 1];

/** "9 hours 25 minutes": the span between two instants as their clock labels show them, each to the nearest minute. */
function dayLength(fromMs: number, toMs: number): string {
  const m = Math.round(toMs / 60000) - Math.round(fromMs / 60000);
  const mins = m % 60;
  return `${Math.floor(m / 60)} hours${mins ? ` ${mins} minute${mins === 1 ? '' : 's'}` : ''}`;
}

// ---------------------------------------------------------------------------------------------
// The index
// ---------------------------------------------------------------------------------------------

const minutesOfDay = (ms: number, zone: string): number => {
  const [h, m] = timeInZone(Math.round(ms / 60000) * 60000, zone).split(':').map(Number);
  return h * 60 + m;
};

export function hubPage(date: string = BUILD_TODAY): RefPage {
  const rows = PANCHANG_CITIES.map((c) => ({ c, day: dayFor(c, date) }));
  const bySunrise = [...rows].sort((a, b) => minutesOfDay(a.day.panchang.sunrise, a.c.zone) - minutesOfDay(b.day.panchang.sunrise, b.c.zone));
  const early = bySunrise[0], late = bySunrise[bySunrise.length - 1];
  const gap = minutesOfDay(late.day.panchang.sunrise, late.c.zone) - minutesOfDay(early.day.panchang.sunrise, early.c.zone);
  const sr = (r: (typeof rows)[number]) => clockLabel(r.day.panchang.sunrise, r.c.zone);
  const rk = (r: (typeof rows)[number]) => span(r.day.rahuKaal, (ms) => clockLabelOn(ms, r.c.zone, date));
  const when = dateLine(date);
  const pick = (slug: string) => rows.find((r) => r.c.slug === slug)!;
  const trio = ['delhi', 'mumbai', 'kolkata'].map(pick);

  return {
    path: HUB_PATH,
    family: 'panchang-hub',
    title: `Panchang by City: Rahu Kaal and Sunrise in ${COUNT} Cities`,
    description: `Today’s sunrise, sunset and Rahu Kaal in ${COUNT} Indian cities side by side, each linked to its full panchang with tithi, nakshatra and Choghadiya.`,
    h1: `Panchang by city: ${when}`,
    eyebrow: 'Panchang by city',
    sub: `Sunrise, sunset and Rahu Kaal in ${COUNT} cities, ${formatLongDate(date)}`,
    lede: `On ${when}, sunrise runs from ${sr(early)} in ${early.c.name} to ${sr(late)} in ${late.c.name} across these ${COUNT} cities, and each city has its own Rahu Kaal. Open a city for its tithi, nakshatra, muhurtas and Choghadiya, or use the Panchang tool for any other place and date.`,
    lastReviewed: date,
    cta: {
      to: TOOL_PANCHANG, label: 'Panchang tool',
      text: 'The Panchang tool is the main page for today’s panchang: any date from 1900 to 2100 and any place, with the part of the day that is running now marked.',
    },
    sections: [
      {
        id: 'cities', heading: `Sunrise, sunset and Rahu Kaal in ${COUNT} cities`, menu: 'Cities',
        blocks: [
          {
            kind: 'table',
            caption: `Sunrise, sunset and Rahu Kaal in ${COUNT} Indian cities on ${formatLongDate(date)}`,
            head: ['City', 'Sunrise', 'Sunset', 'Rahu Kaal'],
            rows: rows.map((r) => [r.c.name, sr(r), clockLabel(r.day.panchang.sunset, r.c.zone), rk(r)]),
            links: rows.map((r) => cityPath(r.c)),
          },
        ],
      },
      {
        id: 'why-differ', heading: 'Why the times differ from city to city', menu: 'Why they differ',
        blocks: [
          { kind: 'p', text: `A panchang day starts at the local sunrise, and Rahu Kaal, Yamaganda, Gulika Kaal and Choghadiya are fractions of the local daytime. A city further east sees the Sun earlier, and latitude moves sunrise too, in a direction that changes with the season. Today ${early.c.name} sunrise is at ${sr(early)} and ${late.c.name} sunrise at ${sr(late)}, ${gap} minutes apart.` },
          { kind: 'p', text: 'The tithi and nakshatra change at one instant for everyone, but the instant falls before sunrise in one city and after it in another, so two cities can name a different tithi for the same date.' },
        ],
      },
      {
        id: 'tools', heading: 'For any other place or day', menu: 'Tools',
        blocks: [
          {
            kind: 'links',
            items: [
              { to: TOOL_PANCHANG, label: 'Panchang tool', note: 'Any date and any place, with what is running now' },
              { to: TOOL_HORA, label: 'Hora calculator', note: 'The 24 planetary hours from your sunrise' },
              { to: '/calendar', label: 'Hindu calendar 2027', note: 'Vrat dates and a tithi table for every month' },
            ],
          },
        ],
      },
    ],
    faqHeading: 'Panchang by city: questions answered from the table',
    faqs: [
      {
        id: 'ph-where', header: 'Where do I find today’s panchang for my city?',
        body: `The Panchang tool shows today’s panchang for any place, and it opens on today by itself. The ${COUNT} cities on this page also have their own page with the day’s tithi, nakshatra, Rahu Kaal and Choghadiya written out.`,
      },
      {
        id: 'ph-rahu', header: 'What is Rahu Kaal today in Delhi, Mumbai and Kolkata?',
        body: `On ${when}, Rahu Kaal is ${listOf(trio.map((r) => `${rk(r)} in ${r.c.name}`))}. Each is an eighth of that city’s own daytime.`,
      },
      {
        id: 'ph-sunrise', header: `Why is sunrise earlier in ${early.c.name} than in ${late.c.name}?`,
        body: `Sunrise depends on a city’s longitude and, with the season, its latitude: ${early.c.name} is at ${early.c.lat}° N, ${early.c.lon}° E and ${late.c.name} at ${late.c.lat}° N, ${late.c.lon}° E. On ${formatLongDate(date)} sunrise is ${sr(early)} in ${early.c.name} and ${sr(late)} in ${late.c.name}, though both keep Indian Standard Time.`,
      },
      {
        id: 'ph-cities', header: 'Which cities have a panchang page?',
        body: `${listOf(PANCHANG_CITIES.map((c) => c.name))}. Each name is spelled as the site’s place search spells it, and the same city opens in the Panchang tool.`,
      },
      {
        id: 'ph-update', header: 'How often are these panchang pages updated?',
        body: 'Every day at 00:05 India time, so each page is worked out for the date in its heading. A copy opened after that day says so and links to the Panchang tool for today.',
      },
    ],
    source: `Every time and name on these pages is worked out by the site’s own panchang engine for each city’s coordinates in the GeoNames place data, in Indian Standard Time and the 12-hour clock of the Panchang tool. The method, its rules and its tests are set out on the page How we calculate.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB],
    related: [
      { to: TOOL_PANCHANG, label: 'Panchang tool', note: 'Any date, any place' },
      { to: TOOL_HORA, label: 'Hora calculator', note: 'Planetary hours from your sunrise' },
      { to: cityPath(pick('delhi').c), label: 'Panchang for Delhi', note: 'Today' },
      { to: cityPath(pick('mumbai').c), label: 'Panchang for Mumbai', note: 'Today' },
      { to: cityPath(pick('varanasi').c), label: 'Panchang for Varanasi', note: 'Today' },
      { to: '/calendar', label: 'Hindu calendar 2027', note: 'Vrat dates by month' },
    ],
    about: { name: 'Panchangam', sameAs: PANCHANGAM },
    dated: { date, zone: 'Asia/Kolkata', to: TOOL_PANCHANG, label: 'Panchang today' },
  };
}

/** The hub first, then each city in list order. Built for the build day when the static build asks for them. */
export const PANCHANG_ENTRIES: RefEntry[] = [
  { path: HUB_PATH, family: 'panchang-hub', build: () => hubPage() },
  ...PANCHANG_CITIES.map((c): RefEntry => ({ path: cityPath(c), family: 'panchang-city', build: () => cityPage(c) })),
];
