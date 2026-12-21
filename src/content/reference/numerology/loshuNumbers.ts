/**
 * Reference pages for each number of the Lo Shu grid: what it means when the number is missing,
 * and what it means when the grid holds it more than once. Every reading and remedy comes from
 * the data the Numerology Calculator itself shows, so the page and the tool always say the same thing.
 */
import {
  AREA_IDS, DIGITS, LOSHU_LAYOUT, LOSHU_LINES, NUMBER_DIRECTION, PLANET_OF, type Digit,
} from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { DIRECTION_NAME, LINE_TEXT, MISSING_TEXT, REPEAT_TEXT } from '@/data/numerology/loshuText';
import { EXCESS_LABEL, EXCESS_REMEDY, MISSING_LABEL, MISSING_REMEDY, REMEDY_PROVENANCE, missingNumbersAdvice } from '@/data/numerology/remedyText';
import { AREA_NUMBER_TEXT, AREA_TEXT, HEALTH_NOTE } from '@/data/numerology/lifeAreaText';
import { DASHA_TEXT } from '@/data/numerology/dashaText';
import {
  GAYATRI, LINEAGE, MONEY_NOTE, MONEY_NUMBER_TEXT, MONEY_SOURCE, SEVENS_DOCTOR, SEVENS_HABITS, SEVENS_REMEDIES, SEVENS_REMEDY_INTRO,
} from '@/data/numerology/extrasText';
import type { RefBlock, RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, ThePlanet, badgeOf, dayList, listOf, lower, planets, thePlanet, weekdayOf,
} from './common';
import { GRID_STATS, STATS_RANGES, percent, type StatsRange } from './gridStats';

/** The data's label says "swap"; this site sells nothing and asks for no purchase, so the page says "use". */
const ITEMS_LABEL = 'Items to use';

const linesOf = (n: Digit) => LOSHU_LINES.filter((l) => l.cells.includes(n));
const lineLabel = (cells: readonly Digit[]) => cells.join('-');

/** "the top row, left column", and the compass point the square gives the number. */
function placeOf(n: Digit): { cell: string; direction: string } {
  const row = LOSHU_LAYOUT.findIndex((r) => r.includes(n));
  const col = LOSHU_LAYOUT[row].indexOf(n);
  const cell = `the ${['top', 'middle', 'bottom'][row]} row, ${['left', 'centre', 'right'][col]} column`;
  const d = NUMBER_DIRECTION[n];
  return { cell, direction: d === 'centre' ? 'the centre' : `the ${DIRECTION_NAME[d]}` };
}

const repeatDigits = (n: Digit, times: number) => String(n).repeat(times);

/** The share of dates in a range whose grid holds the number 0, 1, 2, 3 and 4+ times. */
const shares = (n: Digit, range: StatsRange): string[] => {
  const s = GRID_STATS[range][n];
  return s.counts.map((c) => percent(c, s.dates));
};

const statsTable = (n: Digit): RefBlock => ({
  kind: 'table',
  caption: `How often ${n} appears in a Lo Shu grid, by year of birth`,
  head: ['Born', 'Missing', 'Once', 'Twice', 'Three times', 'Four or more'],
  rows: (Object.keys(STATS_RANGES) as StatsRange[]).map((r) => [STATS_RANGES[r].label, ...shares(n, r)]),
});

const STATS_METHOD = `These figures count every date of birth from 1 January ${STATS_RANGES.all.from} to 31 December ${STATS_RANGES.all.to}, ${GRID_STATS.all[1].dates.toLocaleString('en-IN')} dates in all, with the grid built as the calculator builds it from a date: the digits of the date, plus the Mulank (Driver) and the Bhagyank (Conductor).`;
const STATS_KUA_NOTE = 'The Kua number, which needs a gender as well as a year of birth, can add one more number to a grid. It is left out of this count.';

/** One sentence on who can and cannot have the number missing. */
function missingByEra(n: Digit): string {
  const before = GRID_STATS.before2000[n];
  const after = GRID_STATS.from2000[n];
  if (before.counts[0] === 0) {
    return `No one born from 1950 to 1999 has a missing ${n}, because every year of the 1900s is written with a ${n}. Among dates from 2000 to 2025, ${percent(after.counts[0], after.dates)} have no ${n}.`;
  }
  if (after.counts[0] === 0) {
    return `No one born from 2000 to 2025 has a missing ${n}, because each of those years is written with a ${n}. Among dates from 1950 to 1999, ${percent(before.counts[0], before.dates)} have no ${n}.`;
  }
  return `Among dates from 1950 to 1999 the share is ${percent(before.counts[0], before.dates)}; among dates from 2000 to 2025 it is ${percent(after.counts[0], after.dates)}.`;
}

const planetLine = (n: Digit): string => {
  const info = NUMBERS[n];
  const sanskrit = info.sanskrit === info.planet ? '' : `, called ${info.sanskrit} in Sanskrit`;
  return `${ThePlanet(n)}${sanskrit}`;
};

const otherMissing = (n: Digit): RefLink[] => DIGITS.filter((d) => d !== n).map((d) => ({ to: PATHS.missing(d), label: `Missing ${d}`, note: PLANET_OF[d] }));
const otherRepeated = (n: Digit): RefLink[] => DIGITS.filter((d) => d !== n).map((d) => ({ to: PATHS.repeated(d), label: `Repeated ${d}`, note: PLANET_OF[d] }));

// ---------------------------------------------------------------------------------------------
// Missing number
// ---------------------------------------------------------------------------------------------

export function missingNumberPage(n: Digit): RefPage {
  const info = NUMBERS[n];
  const missing = MISSING_TEXT[n];
  const remedy = MISSING_REMEDY[n];
  const lines = linesOf(n);
  const place = placeOf(n);
  const all = GRID_STATS.all[n];
  const lineNames = lines.map((l) => `${LINE_TEXT[l.id].name} (${lineLabel(l.cells)})`);

  const areaRows = AREA_IDS.flatMap((area) => {
    const t = AREA_NUMBER_TEXT[area][n];
    return t ? [{ label: `${AREA_TEXT[area].name}: ${lower(t.role)}`, value: `${t.gap} ${t.habit}` }] : [];
  });
  const money = n === 5 || n === 6 ? MONEY_NUMBER_TEXT[n] : null;
  if (money) areaRows.push({ label: `Money: ${lower(money.role)}`, value: `${money.gap} ${money.habit}` });
  const hasHealth = !!AREA_NUMBER_TEXT.health[n];

  const sections: RefSection[] = [
    {
      id: 'meaning', heading: `What a missing ${n} means in the Lo Shu grid`, menu: 'Meaning',
      blocks: [
        { kind: 'p', text: `${missing.meaning} In the Lo Shu grid every number from 1 to 9 has a fixed cell and a ruling planet, and ${n} is ${planets(n)} number. To see what is absent, look at what the number gives when it is there. ${info.strength}` },
        { kind: 'p', text: `A missing number is not read as a fault, and it is not a forecast. Teachers read it as a part of a person that grows through practice and habit instead of arriving by itself, which is why every missing number comes with remedies and none comes with a verdict.` },
        { kind: 'square', mark: [n], soft: [...new Set(lines.flatMap((l) => l.cells))].filter((d) => d !== n), caption: `The Lo Shu square. ${n} sits in ${place.cell}; the lighter cells share a line with it.` },
      ],
    },
    ...(areaRows.length ? [{
      id: 'areas', heading: `Career, relationships and daily energy without a ${n}`, menu: 'Life areas',
      blocks: [
        { kind: 'p', text: `The tradition links each area of life with a handful of numbers. These are the areas in which ${n} is one of them, with what its absence is read as and one practical step for each.` },
        { kind: 'facts', rows: areaRows },
        ...(money ? [{ kind: 'note' as const, text: `${MONEY_SOURCE} ${MONEY_NOTE}` }] : []),
        ...(hasHealth ? [{ kind: 'note' as const, text: HEALTH_NOTE }] : []),
      ] as RefBlock[],
    }] : []),
    {
      id: 'lines', heading: `Lines and planes that need the number ${n}`, menu: 'Lines',
      blocks: [
        { kind: 'p', text: `${n} belongs to ${lines.length} of the eight lines of the square: ${listOf(lineNames)}. A line counts as complete only when all three of its numbers are in the grid, so without a ${n} none of these can be complete.` },
        { kind: 'facts', rows: lines.map((l) => ({
          label: `${LINE_TEXT[l.id].name} (${lineLabel(l.cells)})`,
          value: `About ${LINE_TEXT[l.id].theme}. It needs ${listOf(l.cells.filter((c) => c !== n))} beside the ${n}.`,
        })) },
        { kind: 'links', items: [
          { to: PATHS.planes, label: 'The six planes of the grid', note: 'Rows and columns, with the reading of each' },
          ...(linesOf(n).some((l) => l.kind === 'diagonal') ? [{ to: PATHS.yogs, label: 'The two Raj Yogs', note: `The diagonals ${n} belongs to` }] : []),
        ] },
      ],
    },
    {
      id: 'how-common', heading: `How common is a missing ${n}?`, menu: 'How common',
      blocks: [
        { kind: 'p', text: `${percent(all.counts[0], all.dates)} of dates of birth from ${STATS_RANGES.all.label} have no ${n} in their grid. ${missingByEra(n)}` },
        statsTable(n),
        { kind: 'note', text: `${STATS_METHOD} ${STATS_KUA_NOTE}` },
      ],
    },
    {
      id: 'remedies', heading: `Remedies for a missing ${n}`, menu: 'Remedies',
      blocks: [
        { kind: 'p', text: `These are the customs Indian numerology teachers give for a missing ${n}, set in the frame of ${thePlanet(n)}. ${missing.practice}` },
        { kind: 'facts', rows: [
          { label: MISSING_LABEL.daily, value: remedy.daily.join(' ') },
          { label: MISSING_LABEL.offering, value: `${remedy.offering} The mantra is ${info.mantra}.` },
          { label: MISSING_LABEL.wear, value: remedy.wear },
          { label: MISSING_LABEL.wallpaper, value: remedy.wallpaper },
          { label: MISSING_LABEL.use, value: remedy.use },
          { label: MISSING_LABEL.numbers, value: missingNumbersAdvice(n) },
          { label: MISSING_LABEL.home, value: `The square gives ${n} to ${place.direction} of a home or a room. Teachers read a missing number as the point to keep clear, clean and well lit.` },
        ] },
        { kind: 'p', text: 'Five everyday things to use, in the order teachers give them: a watch, a pen, a bottle or cup, a wallet or bag, and a phone cover. Use what you already own; nothing here needs buying.' },
        { kind: 'list', items: [...remedy.items] },
        { kind: 'note', text: `${REMEDY_PROVENANCE} Each is a custom to try, not a promise. Nothing here needs buying.` },
      ],
    },
    {
      id: 'supplied', heading: `When a ${n} is supplied from elsewhere`, menu: 'When it is supplied',
      blocks: [
        { kind: 'p', text: `A number absent from the digits of a date is not always absent from the grid. The Indian method writes the Mulank, the Bhagyank and the Kua number into the square as well, so a person whose Mulank is ${n} (born on the ${dayList(n)} of a month) or whose Bhagyank is ${n} has a ${n} even when the date itself has none.` },
        { kind: 'p', text: `Teachers also read the numerology dasha periods as adding their number to the grid for as long as they last, so during a period of ${n} the number counts as present. ${DASHA_TEXT[n]}` },
      ],
    },
    {
      id: 'other-numbers', heading: 'The other numbers of the grid', menu: 'Other numbers',
      blocks: [
        { kind: 'links', items: [
          { to: PATHS.repeated(n), label: `Number ${n} repeated`, note: `What ${repeatDigits(n, 2)} and ${repeatDigits(n, 3)} mean` },
          { to: PATHS.mulank(n), label: `Mulank ${n}`, note: `Born on the ${dayList(n)}` },
          ...otherMissing(n),
        ] },
      ],
    },
  ];

  return {
    path: PATHS.missing(n),
    family: 'numerology-missing',
    title: `Missing Number ${n} in Lo Shu Grid: Meaning & Remedies`,
    description: `What a missing ${n} (${info.planet}) in your Lo Shu grid means, which lines it leaves open, how common it is, and the traditional remedies for it.`,
    h1: `Missing Number ${n} in the Lo Shu Grid`,
    eyebrow: 'Lo Shu grid · Missing numbers',
    sub: `${info.planet} · ${info.keyword}`,
    lede: `${missing.meaning} The number ${n} belongs to ${thePlanet(n)} and stands for ${lower(info.keyword)}. When no ${n} appears in a Lo Shu grid (लो शू ग्रिड), the tradition treats that quality as one to build on purpose, and gives daily habits, colours and customs for doing so.`,
    lastReviewed: REVIEWED,
    badge: badgeOf(n),
    glance: [
      { label: 'Planet', value: info.sanskrit === info.planet ? info.planet : `${info.planet} (${info.sanskrit})` },
      { label: 'Stands for', value: info.keyword },
      { label: 'Place in the square', value: `${place.cell.replace(/^the /, '')}; ${place.direction.replace(/^the /, '')}` },
      { label: 'Lines it belongs to', value: lines.map((l) => LINE_TEXT[l.id].name).join(', ') },
      { label: 'Colours', value: info.colours.join(', ') },
      { label: 'Mantra', value: info.mantra },
    ],
    cta: { to: TOOL.loshu, label: 'Make your Lo Shu grid', text: `Enter your date of birth to see whether ${n} is missing from your own grid, with every line, reading and remedy worked out for you.` },
    sections,
    faqHeading: `Missing number ${n}: questions people ask`,
    faqs: [
      { id: `mn${n}-mean`, header: `What does a missing ${n} in the Lo Shu grid mean?`, body: `${missing.meaning} ${n} is the number of ${thePlanet(n)} and stands for ${lower(info.keyword)}, so the tradition treats that quality as one to develop through habit. It is a reading for reflection, not a fault and not a forecast.` },
      { id: `mn${n}-remedy`, header: `What is the remedy for a missing ${n}?`, body: `${remedy.daily[0]} ${remedy.offering} ${remedy.wear} These are customs of the tradition to try, not promises.` },
      { id: `mn${n}-common`, header: `How common is a missing ${n}?`, body: `Of all dates of birth from ${STATS_RANGES.all.label}, ${percent(all.counts[0], all.dates)} have no ${n} in the grid made from the date, the Mulank and the Bhagyank. ${missingByEra(n)}` },
      { id: `mn${n}-filled`, header: `Can a missing ${n} be filled?`, body: `Teachers count a ${n} as present when your Mulank, Bhagyank or Kua number is ${n}, because the Indian method writes those numbers into the grid, and for the length of a dasha period of ${n}. ${missingNumbersAdvice(n)} ${remedy.use}` },
      { id: `mn${n}-lines`, header: `Which lines of the Lo Shu grid need the number ${n}?`, body: `${n} belongs to ${listOf(lineNames)}. None of these lines can be complete without a ${n}, whichever of their other numbers the grid holds.` },
      { id: `mn${n}-planet`, header: `Which planet rules the number ${n} in the Lo Shu grid?`, body: `${planetLine(n)}. Its weekday is ${weekdayOf(n)}, its colours are ${lower(listOf(info.colours))}, and its mantra is ${info.mantra}. The remedies for a missing ${n} are built around these.` },
    ],
    source: `Readings and remedies are the ones the Numerology Calculator shows. ${REMEDY_PROVENANCE}`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Missing number ${n}`, path: PATHS.missing(n) }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your grid, lines and remedies from your date of birth' },
      { to: PATHS.repeated(n), label: `Number ${n} repeated in the grid`, note: 'What two, three or four of it mean' },
      { to: PATHS.mulank(n), label: `Mulank ${n}`, note: `Ruled by ${thePlanet(n)}` },
      { to: PATHS.kua, label: 'Kua number by year of birth', note: 'The number the method adds to the grid' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: `Lo Shu grid: missing number ${n}` },
  };
}

// ---------------------------------------------------------------------------------------------
// Repeated number
// ---------------------------------------------------------------------------------------------

export function repeatedNumberPage(n: Digit): RefPage {
  const info = NUMBERS[n];
  const texts = REPEAT_TEXT[n];
  const excess = EXCESS_REMEDY[n];
  const all = GRID_STATS.all[n];
  const [two, three, four] = [2, 3, 4].map((t) => repeatDigits(n, t));
  const money = n === 5 || n === 6 ? MONEY_NUMBER_TEXT[n] : null;
  const howEnters = `A ${n} enters the grid once for every ${n} in the date of birth, written in full as day, month and four-digit year. The Indian method then adds the Mulank and the Bhagyank. A person born on the ${dayList(n)} of a month gains a ${n} from the Mulank, unless the day is a single digit or a round ten, twenty or thirty, which already is the Mulank. A date whose digits add down to ${n} gains one from the Bhagyank.`;

  const sections: RefSection[] = [
    {
      id: 'counts', heading: `What ${n}, ${two}, ${three} and ${four} mean`, menu: 'By count',
      blocks: [
        { kind: 'p', text: `A number held twice is usually read as a strength. Held three or more times, the tradition reads its planet, here ${thePlanet(n)}, as overpowering, and gives customs to balance it.` },
        { kind: 'table', caption: `Readings for the number ${n} by how many times the grid holds it`, head: ['In the grid', 'Reading'], rows: [
          [`${n} (once)`, texts[0]],
          [`${two} (twice)`, texts[1]],
          [`${three} (three times)`, texts[2]],
          [`${four} or more`, texts[3]],
        ] },
      ],
    },
    {
      id: 'how', heading: `How a grid comes to hold more than one ${n}`, menu: 'How it happens',
      blocks: [
        { kind: 'p', text: howEnters },
        { kind: 'p', text: `Of all dates of birth from ${STATS_RANGES.all.label}, ${percent(all.counts[2], all.dates)} hold the ${n} twice, ${percent(all.counts[3], all.dates)} three times and ${percent(all.counts[4], all.dates)} four times or more.` },
        statsTable(n),
        { kind: 'note', text: `${STATS_METHOD} ${STATS_KUA_NOTE}` },
      ],
    },
    {
      id: 'signs', heading: `Signs of too much ${n}`, menu: 'Signs',
      blocks: [
        { kind: 'p', text: excess.signs },
        ...(money ? [
          { kind: 'p' as const, text: money.heavy },
          { kind: 'note' as const, text: `${MONEY_SOURCE} ${MONEY_NOTE}` },
        ] : []),
      ],
    },
    {
      id: 'balance', heading: `How to balance a repeated ${n}`, menu: 'Balancing',
      blocks: [
        { kind: 'facts', rows: [
          { label: EXCESS_LABEL.balance, value: excess.balance.join(' ') },
          { label: EXCESS_LABEL.colour, value: excess.colour },
          { label: ITEMS_LABEL, value: excess.items.join(' ') },
          { label: EXCESS_LABEL.wallpaper, value: excess.wallpaper },
          { label: EXCESS_LABEL.give, value: excess.give },
          { label: EXCESS_LABEL.speak, value: excess.speak },
          { label: EXCESS_LABEL.numbers, value: `Where the choice is yours, go lighter on ${n} in a phone, house or vehicle number.` },
        ] },
        { kind: 'note', text: `${REMEDY_PROVENANCE} Each is a custom to try, not a promise.` },
      ],
    },
    ...(n === 7 ? [{
      id: 'several-sevens', heading: 'Several 7s in the lineage teaching', menu: 'Several 7s',
      blocks: [
        { kind: 'p', text: `In ${LINEAGE}, several 7s call for care with the stomach and digestion, care against injuries, and attention to health in general. ${SEVENS_REMEDY_INTRO}` },
        { kind: 'list', items: [...SEVENS_REMEDIES] },
        { kind: 'p', text: `The Gayatri mantra: ${GAYATRI}` },
        { kind: 'list', items: [...SEVENS_HABITS] },
        { kind: 'note', text: SEVENS_DOCTOR },
      ] as RefBlock[],
    }] : []),
    {
      id: 'other-numbers', heading: 'The other numbers of the grid', menu: 'Other numbers',
      blocks: [
        { kind: 'links', items: [
          { to: PATHS.missing(n), label: `Missing number ${n}`, note: 'Meaning and remedies' },
          { to: PATHS.mulank(n), label: `Mulank ${n}`, note: `Born on the ${dayList(n)}` },
          { to: PATHS.planes, label: 'Planes of the Lo Shu grid', note: 'The rows and columns a number sits on' },
          ...otherRepeated(n),
        ] },
      ],
    },
  ];

  return {
    path: PATHS.repeated(n),
    family: 'numerology-repeated',
    title: `Number ${n} Repeated in Lo Shu Grid: ${two}, ${three} Meaning`,
    description: `What one, two, three or four ${n}s mean in a Lo Shu grid, how too much ${info.planet} is read, and the customs traditionally used to balance it.`,
    h1: `Number ${n} Repeated in the Lo Shu Grid`,
    eyebrow: 'Lo Shu grid · Repeated numbers',
    sub: `${two}, ${three} and ${four}: readings and balance`,
    lede: `A ${n} that appears twice in a Lo Shu grid (लो शू ग्रिड) is usually read as a strength; three or more are read as ${planets(n)} influence running strong enough to need balancing. ${texts[1]}`,
    lastReviewed: REVIEWED,
    badge: badgeOf(n, two),
    glance: [
      { label: 'Planet', value: info.sanskrit === info.planet ? info.planet : `${info.planet} (${info.sanskrit})` },
      { label: 'Stands for', value: info.keyword },
      { label: `Grids with ${two}`, value: percent(all.counts[2], all.dates) },
      { label: `Grids with ${three}`, value: percent(all.counts[3], all.dates) },
      { label: `Grids with ${four} or more`, value: percent(all.counts[4], all.dates) },
    ],
    cta: { to: TOOL.loshu, label: 'Make your Lo Shu grid', text: `Enter your date of birth to count the ${n}s in your own grid and read what each repeated number means.` },
    sections,
    faqHeading: `Repeated number ${n}: questions people ask`,
    faqs: [
      { id: `rn${n}-two`, header: `What does ${two} mean in the Lo Shu grid?`, body: `${texts[1]} Two of a number is usually read as a good supply of what its planet, ${thePlanet(n)}, stands for: ${lower(info.keyword)}.` },
      { id: `rn${n}-three`, header: `What does ${three} mean in the Lo Shu grid?`, body: `${texts[2]} From three upwards the tradition starts to read ${planets(n)} influence as strong enough to balance.` },
      { id: `rn${n}-four`, header: `What if ${n} appears four or more times in the grid?`, body: `${texts[3]} ${excess.balance[0]}` },
      { id: `rn${n}-remedy`, header: `What is the remedy for too many ${n}s in the Lo Shu grid?`, body: `${excess.balance.join(' ')} ${excess.give} These are customs to try, not promises.` },
      { id: `rn${n}-good`, header: `Is a repeated ${n} good or bad?`, body: `Neither by itself. One or two ${n}s are read as ${planets(n)} qualities in good supply. Three or more are read as the same qualities overdone. ${excess.signs}` },
      { id: `rn${n}-how`, header: `How does a date of birth get more than one ${n}?`, body: howEnters },
    ],
    source: `Readings and balancing customs are the ones the Numerology Calculator shows. ${REMEDY_PROVENANCE}`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Repeated number ${n}`, path: PATHS.repeated(n) }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your grid, lines and remedies from your date of birth' },
      { to: PATHS.missing(n), label: `Missing number ${n}`, note: 'Meaning and remedies' },
      { to: PATHS.mulank(n), label: `Mulank ${n}`, note: `Ruled by ${thePlanet(n)}` },
      { to: PATHS.kua, label: 'Kua number by year of birth', note: 'The number the method adds to the grid' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: `Lo Shu grid: number ${n} repeated` },
  };
}

/** The eighteen pages of this file, each built when it is asked for. */
export const LOSHU_NUMBER_ENTRIES: RefEntry[] = [
  ...DIGITS.map((n) => ({ path: PATHS.missing(n), family: 'numerology-missing', build: () => missingNumberPage(n) })),
  ...DIGITS.map((n) => ({ path: PATHS.repeated(n), family: 'numerology-repeated', build: () => repeatedNumberPage(n) })),
];
