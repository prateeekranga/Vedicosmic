/**
 * The index of the numerology reference pages: Mulank, Bhagyank, the 81 pairs, missing and repeated
 * numbers, name numbers, and the charts. It links to every page of the family and explains each
 * number in a line, in the terms the calculators use.
 */
import { DIGITS, PLANET_OF, loShu, rootOf } from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { compoundReading } from '@/data/numerology/chaldeanCompounds';
import type { RefEntry, RefPage, RefSection } from '@/types/reference.types';
import {
  CHEIRO_SOURCE, COMPOUNDS, COMPOUND_FROM, COMPOUND_TO, HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, bhagyankWorking, mulankWorking, nineLinks, ordinal, planets,
} from './common';

const EXAMPLE = { y: 1990, m: 8, d: 15 };

/** A step of the calculator's own working, without its closing full stop. */
const stepOf = (key: string, steps: { key: string; working: string }[]): string => (steps.find((s) => s.key === key)?.working ?? '').replace(/\.$/, '');

export function hubPage(): RefPage {
  const grid = loShu(EXAMPLE, null);
  // The Mulank of each day of the month as the calculator gives it (the month and year never change it).
  const mulankOfDay = (d: number) => loShu({ y: EXAMPLE.y, m: 1, d }, null).driver;
  const dayRows = DIGITS.map((n) => ({ n, days: Array.from({ length: 31 }, (_, i) => i + 1).filter((d) => mulankOfDay(d) === n) }));

  const sections: RefSection[] = [
    {
      id: 'basics', heading: 'The numbers and how each is worked out', menu: 'The basics',
      blocks: [
        { kind: 'p', text: 'Every number here belongs to a planet in Indian numerology: 1 Sun, 2 Moon, 3 Jupiter, 4 Rahu, 5 Mercury, 6 Venus, 7 Ketu, 8 Saturn and 9 Mars. Each page below is built from the same data as the matching calculator, so a page and the calculator always agree.' },
        { kind: 'facts', rows: [
          { label: 'Mulank (Driver)', value: 'The day of the month added down to one digit. It is kept as a single digit, never 11, 22 or 33.' },
          { label: 'Bhagyank (Conductor)', value: 'Every digit of the full date of birth added, then added down to one digit.' },
          { label: 'Lo Shu grid', value: 'A 3 by 3 square with rows 4 9 2, 3 5 7 and 8 1 6. The digits of the date are written in their cells, and the Mulank, Bhagyank and Kua number are added. A zero has no cell.' },
          { label: 'Name number', value: 'The Chaldean total of the letters of a name, read as a compound number from 10 to 52, with its root.' },
          { label: 'Kua number', value: 'Worked from the calendar year of birth and the gender, for the Eight Mansions school of feng shui.' },
        ] },
        { kind: 'facts', rows: [
          { label: `Worked example: ${EXAMPLE.d} August ${EXAMPLE.y}`, value: `Mulank ${grid.driver}, Bhagyank ${grid.conductor}` },
          { label: 'Mulank working', value: stepOf('driver', grid.steps) },
          { label: 'Bhagyank working', value: stepOf('conductor', grid.steps) },
        ] },
      ],
    },
    {
      id: 'mulank', heading: 'Mulank 1 to 9: the day you were born', menu: 'Mulank',
      blocks: [
        { kind: 'p', text: 'Only the day counts, so any month and any year give the same Mulank. A day of two digits is added once, or twice, until one digit is left.' },
        {
          kind: 'table', caption: 'Day of birth to Mulank, days 1 to 31', head: ['Mulank', 'Planet', 'Days of the month'],
          rows: dayRows.map(({ n, days }) => [`Mulank ${n}`, PLANET_OF[n], days.map(ordinal).join(', ')]),
          links: dayRows.map(({ n }) => PATHS.mulank(n)),
        },
      ],
    },
    {
      id: 'bhagyank', heading: 'Bhagyank 1 to 9: the whole date of birth', menu: 'Bhagyank',
      blocks: [
        { kind: 'links', items: nineLinks(PATHS.bhagyank, (n) => `Bhagyank ${n}`, (n) => `${NUMBERS[n].planet}, ${NUMBERS[n].keyword.toLowerCase()}`) },
      ],
    },
    {
      id: 'pairs', heading: 'The 81 Mulank and Bhagyank pairs', menu: 'The 81 pairs',
      blocks: [
        { kind: 'p', text: 'Each page reads one Mulank with one Bhagyank together: how the two planets regard each other, and the numbers, dates, colours, lines of work and name totals the pair tables give for that pair.' },
        { kind: 'matrix', caption: 'The 81 pages of Mulank with Bhagyank', rowLabel: 'Mulank', colLabel: 'Bhagyank', href: (r, c) => PATHS.pair(r, c) },
      ],
    },
    {
      id: 'missing', heading: 'Missing numbers 1 to 9 in the Lo Shu grid', menu: 'Missing numbers',
      blocks: [
        { kind: 'p', text: 'A number that does not appear in the grid. Each page gives the reading, the lines that need the number, how common it is and the customs teachers suggest.' },
        { kind: 'links', items: nineLinks(PATHS.missing, (n) => `Missing ${n}`, (n) => PLANET_OF[n]) },
      ],
    },
    {
      id: 'repeated', heading: 'Repeated numbers 1 to 9 in the Lo Shu grid', menu: 'Repeated numbers',
      blocks: [
        { kind: 'p', text: 'A number that appears twice, three times or more. Each page gives the reading for each count and the customs used to balance it.' },
        { kind: 'links', items: nineLinks(PATHS.repeated, (n) => `Repeated ${n}`, (n) => PLANET_OF[n]) },
      ],
    },
    {
      id: 'lines', heading: 'Planes and Raj Yogs: the lines of the Lo Shu grid', menu: 'Planes and yogs',
      blocks: [
        { kind: 'p', text: 'The grid has eight lines of three numbers. Its three rows and three columns are the planes, and its two diagonals are the Raj Yogs.' },
        { kind: 'links', items: [
          { to: PATHS.planes, label: 'Lo Shu grid planes', note: 'Mental, emotional, practical, thought, will and action' },
          { to: PATHS.yogs, label: 'Lo Shu grid Raj Yogs', note: 'The golden 4-5-6 and the silver 2-5-8' },
        ] },
      ],
    },
    {
      id: 'names', heading: `Name numbers ${COMPOUND_FROM} to ${COMPOUND_TO} in Chaldean numerology`, menu: 'Name numbers',
      blocks: [
        { kind: 'p', text: `A name number (Namank नामांक) is the Chaldean total of a name’s letters. The chart gives Cheiro’s reading for every total from ${COMPOUND_FROM} to ${COMPOUND_TO}. Each number also has a page of its own.` },
        { kind: 'links', items: [{ to: PATHS.compoundChart, label: 'Chaldean compound numbers chart', note: `All ${COMPOUNDS.length} readings, with the letter values` }] },
        { kind: 'links', items: COMPOUNDS.map((n) => ({ to: PATHS.nameNumber(n), label: `Name number ${n}`, note: compoundReading(n)?.symbol ?? `Root ${rootOf(n)}` })) },
      ],
    },
    {
      id: 'charts', heading: 'Charts: mobile pairs, compatibility, personal year and Kua', menu: 'Charts',
      blocks: [
        { kind: 'links', items: [
          { to: PATHS.mobilePairs, label: 'Mobile number pair chart', note: 'Every digit pair from 00 to 99 with its class and reading' },
          { to: PATHS.compatibility, label: 'Number compatibility chart', note: 'Friendly, neutral and unfriendly numbers, 1 to 9' },
          { to: PATHS.personalYear, label: 'Personal year 2027', note: 'Your personal year from your birth month and day' },
          { to: PATHS.kua, label: 'Kua number chart', note: 'By year of birth, 1950 to 2030, for men and women' },
        ] },
      ],
    },
    {
      id: 'tools', heading: 'The calculators', menu: 'Calculators',
      blocks: [
        { kind: 'p', text: 'These work out your own date, name or number, and show every step.' },
        { kind: 'links', items: [
          { to: TOOL.numerology, label: 'Numerology Calculator', note: 'Lo Shu grid, Mulank, Bhagyank, Kua, remedies and the Western numbers' },
          { to: TOOL.chaldean, label: 'Chaldean Numerology Calculator', note: 'A name’s compound number and root' },
          { to: TOOL.mobile, label: 'Mobile Number Numerology', note: 'A phone number pair by pair' },
          { to: TOOL.lifePath, label: 'Life Path Number Calculator', note: 'Life path and personal year' },
        ] },
      ],
    },
  ];

  return {
    path: PATHS.hub,
    family: 'numerology-hub',
    title: 'Numerology Numbers: Mulank, Bhagyank, Lo Shu and Names',
    description: 'Reference pages for Mulank, Bhagyank, the Lo Shu grid, missing and repeated numbers, Chaldean name numbers, the Kua number and Personal Year 2027.',
    h1: 'Numerology Numbers: Mulank, Bhagyank, Lo Shu Grid and Names',
    eyebrow: 'Numerology · Reference',
    sub: 'Every number, pair and chart in one index',
    lede: `In Ank Jyotish (अंक ज्योतिष), Indian numerology, the Mulank (मूलांक) is the day of birth added down to one digit and the Bhagyank (भाग्यांक) is the whole date of birth added down to one digit, each ruled by a planet from 1 Sun to 9 Mars. The Lo Shu grid (लो शू ग्रिड) is a 3 by 3 square for the digits of a date, showing which numbers are present, missing or repeated.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Mulank and Bhagyank', value: '1 to 9 each, with 81 pairs' },
      { label: 'Lo Shu grid', value: 'Missing and repeated numbers 1 to 9, planes and Raj Yogs' },
      { label: 'Name numbers', value: `${COMPOUND_FROM} to ${COMPOUND_TO}, ${COMPOUNDS.length} in all` },
      { label: 'Charts', value: 'Mobile pairs, compatibility, personal year, Kua' },
    ],
    cta: { to: TOOL.loshu, label: 'Make your Lo Shu grid', text: 'Enter your date of birth to get your Mulank, Bhagyank, Kua number and grid, with every step of the working.' },
    sections,
    faqHeading: 'Numerology numbers: questions people ask',
    faqs: [
      { id: 'hub-mulank', header: 'What is a Mulank in numerology?', body: `The Mulank, also called the Driver, is the day of the month you were born added down to one digit. A birth on the ${EXAMPLE.d}th gives ${mulankWorking(EXAMPLE.d)}, so Mulank ${grid.driver}. It is never kept as 11, 22 or 33, and ${planets(grid.driver)} planet rules it.` },
      { id: 'hub-bhagyank', header: 'What is a Bhagyank in numerology?', body: `The Bhagyank, also called the Conductor, is every digit of the full date of birth added, then added down to one digit. For ${EXAMPLE.d} August ${EXAMPLE.y} that is ${bhagyankWorking(EXAMPLE)}, so Bhagyank ${grid.conductor}.` },
      { id: 'hub-loshu', header: 'What is the Lo Shu grid?', body: 'The Lo Shu grid is a 3 by 3 square whose rows are 4 9 2, 3 5 7 and 8 1 6. The digits of a date of birth are written in their cells, and the Mulank, Bhagyank and Kua number are added. The numbers that are absent are the missing numbers, and those that appear more than once are repeated.' },
      { id: 'hub-name', header: 'How is a name number different from a Mulank or Bhagyank?', body: 'The Mulank and Bhagyank come from the date of birth. A name number comes from the letters of a name, counted with Cheiro’s Chaldean values from 1 to 8, and its total from 10 to 52 is the compound number. Added down to one digit it gives a root, which carries a planet like the others.' },
      { id: 'hub-expression', header: 'What is the difference between the Expression number and the Chaldean name number?', body: 'They use different letter tables, so they often differ. The Expression number belongs to the Western system and runs 1 to 9 plus the master numbers 11, 22 and 33. The Chaldean number has a compound, such as 23 or 41, and a root from 1 to 9.' },
      { id: 'hub-y', header: 'Does Y count as a vowel in numerology?', body: 'Schools disagree about Y. The Numerology Calculator keeps one rule: A, E, I, O and U are vowels and Y is a consonant, so a name with no vowels has no Soul Urge number.' },
      { id: 'hub-same', header: 'Do these pages give the same answers as the calculators?', body: 'Yes. Each page is built from the same tables and engine functions the calculators use, so the readings, letter values and years in a table are the ones a calculator gives for the same input. The calculators add your own date, name or number.' },
      { id: 'hub-forecast', header: 'Are the readings in numerology a forecast?', body: 'No. Each reading is what a tradition associates with a number, offered for reflection. None of them is a prediction or a promise about health, money or relationships, and teachers differ on many details.' },
    ],
    source: 'Readings come from the data the calculators use: planets and keywords for 1 to 9, the Lo Shu texts, Cheiro’s compound readings (Book of Numbers, 1926), the mobile number pair chart and the Eight Mansions Kua rule.',
    sources: [CHEIRO_SOURCE],
    crumbs: [HOME_CRUMB, HUB_CRUMB],
    related: [
      { to: TOOL.numerology, label: 'Numerology Calculator', note: 'Your grid, Mulank, Bhagyank and the Western numbers' },
      { to: TOOL.chaldean, label: 'Chaldean Numerology Calculator', note: 'Your name’s compound number' },
      { to: TOOL.mobile, label: 'Mobile Number Numerology', note: 'A phone number pair by pair' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
      { to: '/blog/chaldean-numerology-explained', label: 'Chaldean numerology explained', note: 'How the system differs from the Western one' },
    ],
    about: { name: 'Indian numerology (Ank Jyotish): Mulank, Bhagyank and the Lo Shu grid', sameAs: 'https://en.wikipedia.org/wiki/Numerology' },
  };
}

export const HUB_ENTRIES: RefEntry[] = [{ path: PATHS.hub, family: 'numerology-hub', build: hubPage }];
