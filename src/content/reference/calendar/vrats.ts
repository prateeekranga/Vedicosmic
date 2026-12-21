/**
 * The dated lists of the 2027 vrats: Ekadashi, Purnima, Amavasya, Pradosh, Sankashti Chaturthi and
 * Durga Ashtami. Every date, name and time is read from the site's own panchang engine through
 * `yearData()`, so these pages and the Vrat Calendar tool can never disagree.
 */
import type { VratKind } from '@/engine/vrat';
import type { RefBlock, RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  BLOG, CAL_PATHS, HOME_CRUMB, HUB_CRUMB, MONTH_NAMES, NOTE_FLAG, PLACE, PLACE_NAME, REVIEWED, SOURCE, TOOL, YEAR,
  clock, countWord, dayMonth, listOf, longDate, momentLabel, monthOf, shortDate, weekdayName, withDeva, yearData, type VratRow,
} from './common';

type Kind = VratKind;

interface Spec {
  kind: Kind;
  path: string;
  /** The vrat as a heading names it. */
  name: string;
  /** Prefix of the question ids. */
  prefix: string;
  /** The tithi the vrat is kept for, as the table headings name it. */
  tithi: string;
  /** How the engine decides each date, in plain words. */
  rule: string[];
  /** The rule in one clause, for the opening answer. */
  ruleShort: string;
  /** What the vrat is. */
  what: string[];
  wiki?: string;
  /** Wording for the page title and description. */
  titleTail: string;
  descTail: string;
  /** What the heading promises after the name and year. */
  h1Tail?: string;
  blog: string;
}

const SPECS: Record<Kind, Spec> = {
  ekadashi: {
    kind: 'ekadashi', path: CAL_PATHS.ekadashi, name: 'Ekadashi', prefix: 'ek27', tithi: 'Ekadashi',
    rule: [
      `The engine keeps each Ekadashi on the day whose sunrise at ${PLACE_NAME} falls in the tithi. This is the sunrise rule, the common Smarta practice.`,
      'A tithi in force at two sunrises running is kept on the first of the two days. A tithi that begins and ends between two sunrises, and so touches neither, is given to the day it falls in.',
    ],
    ruleShort: `each date is the day whose sunrise at ${PLACE_NAME} falls in the tithi`,
    what: [
      'Ekadashi is the eleventh tithi of each lunar fortnight, so it comes twice in a lunar month: once while the Moon waxes (Shukla) and once while it wanes (Krishna).',
      'Households that keep the vrat give the day to Vishnu, usually by fasting or eating lightly and spending time in prayer. How strictly the fast is kept differs between families and traditions, and anyone with a medical condition should check with a doctor first.',
      'A tithi does not begin and end with the calendar day, so the date is worked out afresh for each place and each year.',
    ],
    wiki: 'https://en.wikipedia.org/wiki/Ekadashi',
    titleTail: 'with Names and Timings', descTail: 'each with its name, lunar month and tithi times',
    h1Tail: 'dates, names and tithi timings',
    blog: BLOG.ekadashi,
  },
  purnima: {
    kind: 'purnima', path: CAL_PATHS.purnima, name: 'Purnima', prefix: 'pu27', tithi: 'Purnima',
    rule: [
      `The engine keeps each Purnima on the day whose sunrise at ${PLACE_NAME} falls in the tithi.`,
      'A tithi in force at two sunrises running is kept on the first of the two days. A tithi that begins and ends between two sunrises, and so touches neither, is given to the day it falls in.',
    ],
    ruleShort: `each date is the day whose sunrise at ${PLACE_NAME} falls in the tithi`,
    what: [
      'Purnima is the fifteenth and last tithi of the bright fortnight, the day the Moon is full. It comes once in each lunar month.',
      'Many families mark it with prayer, a fast, a bath or a gift to others. Each Purnima is named for its lunar month, and two are widely known by another name: Vaishakha Purnima as Buddha Purnima and Ashadha Purnima as Guru Purnima.',
      'Festivals kept around a Purnima, such as Holi and Raksha Bandhan, follow rules of their own and are not listed here.',
      'The Moon is full at one instant, but the tithi runs from the moment the Moon is 168° ahead of the Sun to the moment it is 180° ahead, so the date depends on where the sunrise falls.',
    ],
    wiki: 'https://en.wikipedia.org/wiki/Purnima',
    titleTail: 'with Names and Timings', descTail: 'each with its name and tithi times',
    h1Tail: 'dates, names and tithi timings',
    blog: BLOG.panchang,
  },
  amavasya: {
    kind: 'amavasya', path: CAL_PATHS.amavasya, name: 'Amavasya', prefix: 'am27', tithi: 'Amavasya',
    rule: [
      `The engine keeps each Amavasya on the day whose sunrise at ${PLACE_NAME} falls in the tithi.`,
      'A tithi in force at two sunrises running is kept on the first of the two days. A tithi that begins and ends between two sunrises, and so touches neither, is given to the day it falls in.',
    ],
    ruleShort: `each date is the day whose sunrise at ${PLACE_NAME} falls in the tithi`,
    what: [
      'Amavasya is the thirtieth and last tithi of the dark fortnight, the day of the new moon. It comes once in each lunar month.',
      'Many families keep it quietly and remember their ancestors on it, and rites for ancestors are often timed to the part of the day in which the tithi is in force rather than to sunrise.',
      'A Monday Amavasya is called Somvati and a Saturday Amavasya Shani Amavasya; both are named here from the weekday alone.',
    ],
    wiki: 'https://en.wikipedia.org/wiki/Amavasya',
    titleTail: 'with Tithi Timings', descTail: 'with lunar month and tithi times',
    blog: BLOG.panchang,
  },
  pradosh: {
    kind: 'pradosh', path: CAL_PATHS.pradosh, name: 'Pradosh', prefix: 'pr27', tithi: 'Trayodashi',
    rule: [
      `The engine keeps each Pradosh on the day when Trayodashi, the thirteenth tithi, is in force in the 2 hours 24 minutes after sunset at ${PLACE_NAME}. It is not decided at sunrise, so the day can differ from the day of the tithi at sunrise.`,
      'Where Trayodashi covers that stretch on two evenings, the evening with more of it is taken. Each vrat is named for its weekday, as in Soma Pradosh on a Monday, Bhauma Pradosh on a Tuesday and Shani Pradosh on a Saturday.',
    ],
    ruleShort: `each date is the day Trayodashi holds in the 2 h 24 min after sunset`,
    what: [
      'Pradosh is the evening twilight of Trayodashi, the thirteenth tithi of each fortnight, so it comes twice in a lunar month.',
      'Households that keep it give the evening to Shiva with prayer, and many fast through the day. It is named for the weekday it falls on, and tradition gives the Monday, Tuesday and Saturday ones names of their own.',
      'Because it is read in the evening, its date is decided by the tithi at dusk and not at sunrise.',
    ],
    wiki: 'https://en.wikipedia.org/wiki/Pradosha',
    titleTail: 'and Weekday Names', descTail: 'with weekday names and tithi times',
    blog: BLOG.panchang,
  },
  chaturthi: {
    kind: 'chaturthi', path: CAL_PATHS.sankashti, name: 'Sankashti Chaturthi', prefix: 'sc27', tithi: 'Chaturthi',
    rule: [
      `The engine keeps each Sankashti Chaturthi on the day when Krishna Chaturthi, the fourth tithi of the dark fortnight, is in force at moonrise at ${PLACE_NAME}.`,
      'Where Krishna Chaturthi is in force at no moonrise at all, the day on which it is in force at sunrise is taken, unless the evening before already had it at moonrise.',
    ],
    ruleShort: `each date is the day Krishna Chaturthi holds at moonrise`,
    what: [
      'Sankashti Chaturthi is the fourth tithi of the dark fortnight, kept once in each lunar month for Ganesha.',
      'The fast is traditionally kept through the day and ended at moonrise, once the Moon has been seen, which is why the moonrise time is given beside each date.',
      'A Sankashti Chaturthi that falls on a Tuesday is called Angarki Sankashti Chaturthi; it is named here from the weekday alone.',
    ],
    wiki: 'https://en.wikipedia.org/wiki/Sankashti_Chaturthi',
    titleTail: 'with Moonrise', descTail: 'with moonrise and tithi times',
    blog: BLOG.panchang,
  },
  ashtami: {
    kind: 'ashtami', path: CAL_PATHS.ashtami, name: 'Durga Ashtami', prefix: 'da27', tithi: 'Ashtami',
    rule: [
      `The engine keeps each Durga Ashtami on the day whose sunrise at ${PLACE_NAME} falls in Shukla Ashtami, the eighth tithi of the bright fortnight.`,
      'A tithi in force at two sunrises running is kept on the first of the two days. A tithi that begins and ends between two sunrises, and so touches neither, is given to the day it falls in.',
    ],
    ruleShort: `each date is the day whose sunrise at ${PLACE_NAME} falls in the tithi`,
    what: [
      'Durga Ashtami, in the site’s Vrat Calendar, is the eighth tithi of the bright fortnight, kept once in each lunar month for the Goddess.',
      'The engine lists the bright-fortnight Ashtami only. The Ashtami of the dark fortnight is not part of this list.',
      'Households that keep it give the day to prayer to Durga, and many fast. The annual festivals that fall on an Ashtami have rules of their own and are not listed here.',
    ],
    titleTail: 'with Tithi Timings', descTail: 'with lunar month and tithi times',
    blog: BLOG.panchang,
  },
};

/** The order the six lists are shown in. */
export const VRAT_KINDS: readonly Kind[] = ['ekadashi', 'purnima', 'amavasya', 'pradosh', 'chaturthi', 'ashtami'];
export const specOf = (kind: Kind): Spec => SPECS[kind];

const lunarCell = (r: VratRow): string => (r.amanta === r.purnimanta ? r.amanta : `${r.amanta} / ${r.purnimanta}`);

/** The weekday name the tradition gives a date, where the weekday alone decides it. */
function weekdayTitle(kind: Kind, weekday: number): string {
  if (kind === 'amavasya') return weekday === 1 ? 'Somvati' : weekday === 6 ? 'Shani' : '-';
  if (kind === 'chaturthi') return weekday === 2 ? 'Angarki' : '-';
  return '-';
}

const flagged = (rows: VratRow[]): VratRow[] => rows.filter((r) => r.differs.length > 0);
const mark = (r: VratRow): string => `${shortDate(r.vrat.date)}${r.differs.length ? NOTE_FLAG : ''}`;

/** The table of every date of a vrat. */
function tableOf(spec: Spec, rows: VratRow[]): RefBlock {
  const begin = `${spec.tithi} begins`;
  const end = `${spec.tithi} ends`;
  let head: string[];
  let cells: (r: VratRow) => string[];
  switch (spec.kind) {
    case 'ekadashi':
      head = ['Date', 'Name', 'Paksha', 'Lunar month', begin, end];
      cells = (r) => [mark(r), r.title, r.vrat.paksha, lunarCell(r), momentLabel(r.tithi.begins), momentLabel(r.tithi.ends)];
      break;
    case 'pradosh':
      head = ['Date', 'Name', 'Lunar month', begin, end];
      cells = (r) => [mark(r), r.vrat.name, lunarCell(r), momentLabel(r.tithi.begins), momentLabel(r.tithi.ends)];
      break;
    case 'amavasya':
      head = ['Date', 'Day name', 'Lunar month', begin, end];
      cells = (r) => [mark(r), weekdayTitle('amavasya', r.weekday), lunarCell(r), momentLabel(r.tithi.begins), momentLabel(r.tithi.ends)];
      break;
    case 'chaturthi':
      head = ['Date', 'Day name', 'Lunar month', 'Moonrise', begin, end];
      cells = (r) => [mark(r), weekdayTitle('chaturthi', r.weekday), lunarCell(r), r.moonrise === null ? '-' : clock(r.moonrise), momentLabel(r.tithi.begins), momentLabel(r.tithi.ends)];
      break;
    case 'purnima':
      // The name holds the lunar month, which is the same under both counts while the Moon waxes.
      head = ['Date', 'Name', begin, end];
      cells = (r) => [mark(r), r.alias ? `${r.title} (${r.alias})` : r.title, momentLabel(r.tithi.begins), momentLabel(r.tithi.ends)];
      break;
    default:
      head = ['Date', 'Lunar month', begin, end];
      cells = (r) => [mark(r), lunarCell(r), momentLabel(r.tithi.begins), momentLabel(r.tithi.ends)];
  }
  const names = spec.kind === 'ekadashi' ? ' Each Ekadashi carries the name of its lunar month and fortnight.' : spec.kind === 'pradosh' ? '' : ` Every date is ${/^[AEIOU]/.test(spec.name) ? 'an' : 'a'} ${spec.name}${spec.kind === 'purnima' ? ' (Shukla paksha)' : spec.kind === 'amavasya' ? ' (Krishna paksha)' : spec.kind === 'chaturthi' ? ' (Krishna paksha)' : ' (Shukla paksha)'}.`;
  return {
    kind: 'table',
    caption: `${spec.name} dates in ${YEAR} for ${PLACE_NAME}, with the times the tithi begins and ends in IST.${names}`,
    head,
    rows: rows.map(cells),
  };
}

const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

const siblingsOf = (kind: Kind): Kind[] => {
  const i = VRAT_KINDS.indexOf(kind);
  return [1, 2, 3].map((k) => VRAT_KINDS[(i + k) % VRAT_KINDS.length]);
};

/** "Sunday 3 January" style list used in answers: "3 January (Sunday)". */
const withWeekday = (date: string): string => `${dayMonth(date)} (${weekdayName(date)})`;

function buildPage(kind: Kind): RefPage {
  const spec = SPECS[kind];
  const rows = yearData().rows[kind];
  const n = rows.length;
  const first = rows[0];
  const last = rows[n - 1];
  const shukla = rows.filter((r) => r.vrat.paksha === 'Shukla').length;
  const krishna = n - shukla;
  const diff = flagged(rows);

  // The answer, before anything else.
  const paksha = kind === 'ekadashi' || kind === 'pradosh' ? `, ${shukla} in the bright fortnight and ${krishna} in the dark` : '';
  const nextFew = rows.slice(1, 4).map((r) => dayMonth(r.vrat.date));
  const firstName = kind === 'ekadashi' || kind === 'purnima' ? `${first.title} on ` : '';
  const lede = `There are ${n} ${withDeva(spec.name)} dates in ${YEAR} for ${PLACE_NAME}${paksha}. The first is ${firstName}${longDate(first.vrat.date).replace(` ${YEAR}`, '')}, followed by ${listOf(nextFew)}; the last is ${dayMonth(last.vrat.date)}. In this list ${spec.ruleShort}; calendars that follow another rule or another city can differ by a day.`;

  const dateSection: RefSection = {
    id: 'dates',
    heading: `${spec.name} dates in ${YEAR}`,
    menu: 'All dates',
    blocks: [
      {
        kind: 'p',
        text: `Times are Indian Standard Time, 24-hour, for ${PLACE_NAME}. Where a lunar month has two names, the first is the amanta month, which ends at the new moon and is used in the south and west, and the second is the purnimanta month, which ends at the full moon and is used in the north.${diff.length ? ` A ${NOTE_FLAG} after a date marks a day on which calendars can differ.` : ''}`,
      },
      tableOf(spec, rows),
      ...(kind === 'chaturthi'
        ? [{ kind: 'p' as const, text: 'Moonrise is the first moonrise after midnight on that date in New Delhi. Day name shows Angarki on a Tuesday.' }]
        : []),
      ...(kind === 'ekadashi' ? [{ kind: 'p' as const, text: ekadashiNamesNote(rows) }] : []),
    ],
  };

  const monthLinks: RefLink[] = [];
  for (let m = 1; m <= 12; m++) {
    const c = rows.filter((r) => monthOf(r.vrat.date) === m).length;
    if (c) monthLinks.push({ to: CAL_PATHS.month(m), label: `${MONTH_NAMES[m - 1]} ${YEAR}`, note: `${plural(c, 'date')}; every day of the month` });
  }

  const differSection: RefSection = {
    id: 'calendars-differ',
    heading: `${spec.name} dates on which calendars differ`,
    menu: 'Where calendars differ',
    blocks: diff.length
      ? [
          { kind: 'p', text: `${cap(countWord(diff.length))} of the ${n} dates ${diff.length === 1 ? 'is' : 'are'} close enough to a sunrise, or to the evening or moonrise the rule reads, that another calendar can reach a different day. Each is worked out from the tithi times in the table.` },
          { kind: 'list', items: diff.map((r) => `${shortDate(r.vrat.date)}: ${r.differs.join(' ')}`) },
        ]
      : [{ kind: 'p', text: `No ${spec.name} date in ${YEAR} has its tithi beginning or ending within about an hour of the sunrise the rule reads.` }],
  };

  const decided: RefSection = {
    id: 'how-decided',
    heading: 'How these dates are decided',
    menu: 'How decided',
    blocks: [
      ...spec.rule.map((text): RefBlock => ({ kind: 'p', text })),
      {
        kind: 'facts',
        rows: [
          { label: 'Place', value: `${PLACE_NAME} (${PLACE.lat}° N, ${PLACE.lon}° E)` },
          { label: 'Time', value: 'Indian Standard Time, 24-hour' },
          { label: 'Engine', value: 'The site’s own panchang engine, the one the Vrat Calendar and Panchang tools use' },
        ],
      },
      {
        kind: 'note',
        text: `A calendar made for another city, or one that follows another rule${spec.kind === 'ekadashi' ? ' (the Vaishnava rule for Ekadashi, for example)' : ''}, can list the day before or after. Printed panchangs also differ from one another. For a fast that matters to you, confirm the date with the calendar of your own tradition.`,
      },
    ],
  };

  const about: RefSection = {
    id: 'what-is',
    heading: `What ${spec.name} is`,
    menu: `About ${spec.name}`,
    blocks: [
      ...spec.what.map((text): RefBlock => ({ kind: 'p', text })),
      { kind: 'links', items: [{ to: spec.blog, label: kind === 'ekadashi' ? 'Ekadashi fasting guide' : 'Panchang 101: tithi and nakshatra', note: kind === 'ekadashi' ? 'The meaning of the vrat and who should take care before fasting' : 'What a tithi is and how a panchang is read' }] },
    ],
  };

  const sections: RefSection[] = [dateSection, differSection, { id: 'by-month', heading: `${spec.name} by month`, menu: 'By month', blocks: [{ kind: 'links', items: monthLinks }] }, decided, about];

  // ----- Questions, each answered from the table -----
  const q = spec.name;
  const faqs = [];
  faqs.push({
    id: `${spec.prefix}-first`,
    header: `When is the first ${q} of ${YEAR}?`,
    body: `The first ${q} of ${YEAR} for ${PLACE_NAME} is ${longDate(first.vrat.date)}${kind === 'ekadashi' && first.named ? `. It is ${first.title}, the ${first.vrat.name} of ${first.purnimanta} as the north counts the month` : kind === 'purnima' ? `. It is ${first.title}` : `, named ${first.vrat.name} by the engine`}. The next ${Math.min(2, n - 1) === 1 ? 'date is' : `${countWord(Math.min(2, n - 1))} dates are`} ${listOf(rows.slice(1, 3).map((r) => withWeekday(r.vrat.date)))}.`,
  });
  faqs.push({
    id: `${spec.prefix}-count`,
    header: `How many ${q} dates are there in ${YEAR}?`,
    body: kind === 'ekadashi' || kind === 'pradosh'
      ? `There are ${n} ${q} dates in ${YEAR} for ${PLACE_NAME}: ${shukla} in the bright fortnight (Shukla) and ${krishna} in the dark fortnight (Krishna). The first is ${dayMonth(first.vrat.date)} and the last is ${dayMonth(last.vrat.date)}.`
      : `There are ${n} ${q} dates in ${YEAR} for ${PLACE_NAME}, one in each lunar month${n === 13 ? ', because a lunar month is about 29.5 days, a little shorter than a calendar month' : ''}. The first is ${dayMonth(first.vrat.date)} and the last is ${dayMonth(last.vrat.date)}.`,
  });
  const jan = rows.filter((r) => monthOf(r.vrat.date) === 1);
  faqs.push({
    id: `${spec.prefix}-jan`,
    header: `When is ${q} in January ${YEAR}?`,
    body: jan.length
      ? `${q} in January ${YEAR} falls on ${listOf(jan.map((r) => withWeekday(r.vrat.date)))} for ${PLACE_NAME}. The January month page lists the tithi, nakshatra, sunrise and sunset for every day of the month.`
      : `No ${q} date falls in January ${YEAR} for ${PLACE_NAME}; the first is ${longDate(first.vrat.date)}.`,
  });
  // An Ekadashi is looked up by its name, not its weekday, so the best-known ones take the weekday question's place.
  if (kind === 'ekadashi') faqs.push(...KNOWN_EKADASHIS.map((name) => namedEkadashiFaq(spec, rows, name)).filter((f) => f !== null));
  else if (kind === 'purnima') faqs.push(...rows.filter((r) => r.alias).map((r) => knownPurnimaFaq(spec, r)));
  else faqs.push(weekdayFaq(spec, rows));
  faqs.push(timeFaq(spec, rows));
  faqs.push({
    id: `${spec.prefix}-differ`,
    header: `Why can ${q} ${YEAR} dates differ from other calendars?`,
    body: diff.length
      ? `${cap(countWord(diff.length))} ${diff.length === 1 ? 'date' : 'dates'} in ${YEAR} ${diff.length === 1 ? 'sits' : 'sit'} close to a sunrise or to the evening or moonrise the rule reads: ${listOf(diff.map((r) => dayMonth(r.vrat.date)))}. A calendar made for another city, or one that follows another rule, can list the day before or after those dates.`
      : `The engine's rule decides each ${q} date by the tithi at one moment of the day, and in ${YEAR} none falls within an hour of that moment, so a calendar for another city is likely to agree. Calendars that follow another rule can still differ.`,
  });

  return {
    path: spec.path,
    family: 'calendar-vrat',
    title: `${q} ${YEAR}: All ${n} Dates ${spec.titleTail}`,
    description: `All ${n} ${q} dates in ${YEAR} for ${PLACE_NAME}, from ${dayMonth(first.vrat.date)} to ${dayMonth(last.vrat.date)}, ${spec.descTail} (IST).`,
    h1: `${q} ${YEAR}: ${spec.h1Tail ?? 'dates and tithi timings'}`,
    eyebrow: `Hindu calendar ${YEAR}`,
    sub: `${n} dates, ${PLACE_NAME}, IST`,
    lede,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Dates in the year', value: String(n) },
      { label: 'First', value: shortDate(first.vrat.date) },
      { label: 'Last', value: shortDate(last.vrat.date) },
      { label: 'Place', value: `${PLACE_NAME}, IST` },
    ],
    cta: { to: TOOL.vrat, label: 'Vrat Calendar', text: `These dates are for ${PLACE_NAME}. Choose your own city in the Vrat Calendar to see the next 45 days of vrats at your own sunrise, sunset and moonrise.` },
    sections,
    faqHeading: `${q} ${YEAR}: questions answered from the dates`,
    faqs,
    source: SOURCE,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `${q} ${YEAR}`, path: spec.path }],
    related: relatedOf(spec, first.vrat.date),
    about: { name: q, ...(spec.wiki ? { sameAs: spec.wiki } : {}) },
  };
}

function relatedOf(spec: Spec, firstDate: string): RefLink[] {
  const sibs = siblingsOf(spec.kind).map((k): RefLink => ({ to: SPECS[k].path, label: `${SPECS[k].name} ${YEAR}`, note: 'Every date of the year' }));
  return [
    { to: CAL_PATHS.month(monthOf(firstDate)), label: `Hindu calendar ${MONTH_NAMES[monthOf(firstDate) - 1]} ${YEAR}`, note: 'Tithi, nakshatra and vrats for each day' },
    ...sibs,
    { to: TOOL.panchang, label: 'Panchang', note: 'Any day, any city' },
    { to: spec.blog, label: spec.kind === 'ekadashi' ? 'Ekadashi fasting guide' : 'Panchang 101', note: spec.kind === 'ekadashi' ? 'What the vrat is and how it is kept' : 'How a panchang is read' },
  ];
}

/** The Ekadashis most often looked up by name; each gets a question of its own. */
const KNOWN_EKADASHIS = ['Nirjala', 'Devshayani', 'Devutthana'] as const;

/** Where an Ekadashi's name comes from, and the other names some of them go by. */
function ekadashiNamesNote(rows: VratRow[]): string {
  const seen = new Set<string>();
  const others: string[] = [];
  for (const r of rows) {
    if (!r.named?.alias?.length || seen.has(r.named.name)) continue;
    seen.add(r.named.name);
    others.push(`${r.named.name} as ${listOf(r.named.alias, 'or')}`);
  }
  return `An Ekadashi takes its name from its lunar month, counted the northern way (purnimanta), and its fortnight. Shukla is the bright fortnight and Krishna the dark.${others.length ? ` Some are known by other names too: ${listOf(others)}.` : ''}`;
}

/** "When is Nirjala Ekadashi in 2027?", answered from its row. Null in a year that has no such Ekadashi. */
function namedEkadashiFaq(spec: Spec, rows: VratRow[], name: string): { id: string; header: string; body: string } | null {
  const hits = rows.filter((r) => r.named?.name === name);
  if (!hits.length) return null;
  const r = hits[0];
  const also = r.named?.alias?.length ? `, also called ${listOf(r.named.alias.map((a) => `${a} Ekadashi`), 'or')},` : '';
  const again = hits.length > 1 ? ` It comes again on ${listOf(hits.slice(1).map((h) => longDate(h.vrat.date)))}.` : '';
  const differs = r.differs.length ? ` ${r.differs.join(' ')}` : '';
  return {
    id: `${spec.prefix}-${name.toLowerCase()}`,
    header: `When is ${name} Ekadashi in ${YEAR}?`,
    body: `${name} Ekadashi${also} is on ${longDate(r.vrat.date)} for ${PLACE_NAME}. It is the ${r.vrat.name} of ${r.purnimanta}, and the tithi runs from ${momentLabel(r.tithi.begins)} to ${momentLabel(r.tithi.ends)} (IST).${again}${differs}`,
  };
}

/** "When is Guru Purnima in 2027?", answered from its row. */
function knownPurnimaFaq(spec: Spec, r: VratRow): { id: string; header: string; body: string } {
  const differs = r.differs.length ? ` ${r.differs.join(' ')}` : '';
  return {
    id: `${spec.prefix}-${r.alias!.split(' ')[0].toLowerCase()}`,
    header: `When is ${r.alias} in ${YEAR}?`,
    body: `${r.alias} is ${r.title}, on ${longDate(r.vrat.date)} for ${PLACE_NAME}. The Purnima tithi runs from ${momentLabel(r.tithi.begins)} to ${momentLabel(r.tithi.ends)} (IST).${differs}`,
  };
}

/** The weekday question: a named weekday where the tradition has one, otherwise how the dates spread over the week. */
function weekdayFaq(spec: Spec, rows: VratRow[]): { id: string; header: string; body: string } {
  const q = spec.name;
  const on = (day: number) => rows.filter((r) => r.weekday === day);
  const dates = (day: number) => on(day).map((r) => dayMonth(r.vrat.date));
  const list = (day: number) => (on(day).length ? listOf(dates(day)) : 'none');
  if (spec.kind === 'amavasya') {
    return {
      id: `${spec.prefix}-weekday`,
      header: `Which Amavasya ${YEAR} dates are Somvati or Shani Amavasya?`,
      body: `Somvati Amavasya is an Amavasya on a Monday: ${list(1)}. Shani Amavasya is one on a Saturday: ${list(6)}. The names come from the weekday of the date the engine gives, with no other rule added.`,
    };
  }
  if (spec.kind === 'pradosh') {
    return {
      id: `${spec.prefix}-weekday`,
      header: `Which Pradosh Vrat ${YEAR} dates are Soma, Bhauma or Shani Pradosh?`,
      body: `Soma Pradosh falls on a Monday: ${list(1)}. Bhauma Pradosh falls on a Tuesday: ${list(2)}. Shani Pradosh falls on a Saturday: ${list(6)}. Each takes its name from the weekday of the date the engine gives.`,
    };
  }
  if (spec.kind === 'chaturthi') {
    return {
      id: `${spec.prefix}-weekday`,
      header: `Which Sankashti Chaturthi ${YEAR} dates are Angarki?`,
      body: `A Sankashti Chaturthi that falls on a Tuesday is called Angarki. In ${YEAR} the Tuesday dates are: ${list(2)}. The name comes from the weekday of the date the engine gives.`,
    };
  }
  const counts = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, c: on(d).length }));
  const top = Math.max(...counts.map((x) => x.c));
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const best = counts.filter((x) => x.c === top).map((x) => names[x.d]);
  return {
    id: `${spec.prefix}-weekday`,
    header: `Which weekday has the most ${q} dates in ${YEAR}?`,
    body: `${listOf(best)} ${best.length === 1 ? 'has' : 'have'} the most, with ${top} of the ${rows.length} dates. By weekday the dates fall as ${listOf(counts.map((x) => `${names[x.d]} ${x.c}`))}. No weekday has a special rule for ${q}.`,
  };
}

/** The timing question for the first date: when the tithi ends (and, for Sankashti, moonrise). */
function timeFaq(spec: Spec, rows: VratRow[]): { id: string; header: string; body: string } {
  const r = rows[0];
  const d = r.vrat.date;
  const q = spec.name;
  if (spec.kind === 'chaturthi') {
    return {
      id: `${spec.prefix}-moonrise`,
      header: `When does the Moon rise on the first Sankashti Chaturthi of ${YEAR}?`,
      body: `On ${longDate(d)} the Moon rises at ${r.moonrise === null ? 'no time that day' : clock(r.moonrise)} in ${PLACE_NAME} (IST). Chaturthi begins at ${momentLabel(r.tithi.begins)} and ends at ${momentLabel(r.tithi.ends)}, so it is in force at moonrise, which is the engine’s rule for the date.`,
    };
  }
  return {
    id: `${spec.prefix}-time`,
    header: spec.kind === 'pradosh' ? `What time does Trayodashi end for the Pradosh of ${dayMonth(d)} ${YEAR}?` : `What time does ${q} end on ${dayMonth(d)} ${YEAR}?`,
    body: `On ${longDate(d)} the ${r.tithi.name} tithi begins at ${momentLabel(r.tithi.begins)} and ends at ${momentLabel(r.tithi.ends)}, in Indian Standard Time for ${PLACE_NAME}. Sunrise that day is at ${clock(r.sunrise)}.`,
  };
}

export const VRAT_ENTRIES: RefEntry[] = VRAT_KINDS.map((kind) => ({
  path: SPECS[kind].path,
  family: 'calendar-vrat',
  build: () => buildPage(kind),
}));

export { buildPage as vratPage };
