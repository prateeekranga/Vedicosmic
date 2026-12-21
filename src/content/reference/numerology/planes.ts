/**
 * Two reference pages on the lines of the Lo Shu square: the six planes (three rows and three
 * columns) and the two Raj Yogs (the diagonals). The lines, their names and their readings are the
 * ones the Numerology Calculator draws and reads (LOSHU_LINES and LINE_TEXT), and how often a line is
 * complete is counted by the engine. Nothing is said here that those do not define.
 */
import { LOSHU_LAYOUT, LOSHU_LINES, PLANET_OF, type Digit, type LineDef, type LineId } from '@/engine/numerology';
import { LINE_TEXT } from '@/data/numerology/loshuText';
import type { BlogSource } from '@/types/blog.types';
import type { RefBlock, RefEntry, RefPage, RefSection } from '@/types/reference.types';
import { HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, listOf, lower } from './common';
import { STATS_RANGES, lineStats, percent } from './gridStats';

const ROW_NAMES = ['top', 'middle', 'bottom'] as const;
const COL_NAMES = ['left', 'centre', 'right'] as const;

const cellOf = (n: Digit): { row: number; col: number } => {
  const row = LOSHU_LAYOUT.findIndex((r) => r.includes(n));
  return { row, col: LOSHU_LAYOUT[row].indexOf(n) };
};

/** Where a line runs on the square: "the top row", "the centre column", "the diagonal from the top left to the bottom right". */
function whereOf(line: LineDef): string {
  const first = cellOf(line.cells[0]);
  const last = cellOf(line.cells[2]);
  if (line.kind === 'row') return `the ${ROW_NAMES[first.row]} row`;
  if (line.kind === 'column') return `the ${COL_NAMES[first.col]} column`;
  const corner = (c: { row: number; col: number }) => `${ROW_NAMES[c.row]} ${COL_NAMES[c.col]}`;
  return `the diagonal from the ${corner(first)} to the ${corner(last)}`;
}

const lineOf = (id: LineId): LineDef => LOSHU_LINES.find((l) => l.id === id)!;
const dashed = (line: LineDef): string => line.cells.join('-');
const withPlanets = (line: LineDef): string => line.cells.map((n) => `${n} (${PLANET_OF[n]})`).join(', ');

const ROWS: readonly LineId[] = ['mental', 'emotional', 'practical'];
const COLUMNS: readonly LineId[] = ['thought', 'will', 'action'];
const YOGS: readonly LineId[] = ['golden', 'silver'];

const REVIEW_FRAME = 'A reading from the tradition, offered for reflection. A complete or an empty line is not a forecast and not a verdict.';

const LO_SHU_SOURCE: BlogSource = {
  title: 'Lo Shu Square',
  by: 'Wikipedia, the free encyclopedia',
  note: 'Further reading on the 3 by 3 square itself. It does not cover the planes or the Raj Yogs as this site names and reads them.',
  url: 'https://en.wikipedia.org/wiki/Lo_Shu_Square',
};

/** How often a line is complete or empty, as a sentence about one line. */
function howOften(id: LineId): string {
  const s = lineStats()[id];
  const { label } = STATS_RANGES.all;
  return `${percent(s.complete, s.dates)} of dates of birth from ${label} complete it, and ${percent(s.empty, s.dates)} leave it empty.`;
}

/** The square marking one line, and what the calculator says of it in each state. */
function lineBlocks(id: LineId): RefBlock[] {
  const line = lineOf(id);
  const t = LINE_TEXT[id];
  return [
    { kind: 'square', mark: [...line.cells], caption: `The ${t.name} on the Lo Shu square: ${dashed(line)}, ${whereOf(line)}.` },
    { kind: 'facts', rows: [
      { label: 'Numbers', value: withPlanets(line) },
      { label: 'About', value: t.theme },
      { label: 'Complete', value: t.full },
      { label: 'Two of three', value: t.partial },
      { label: 'Empty', value: t.empty },
      { label: 'How common', value: howOften(id) },
    ] },
  ];
}

/** A section for one line, headed by its name and numbers. */
const lineSection = (id: LineId): RefSection => {
  const line = lineOf(id);
  const t = LINE_TEXT[id];
  return { id: `line-${id}`, heading: `${t.name}: ${dashed(line)}`, menu: t.name, blocks: lineBlocks(id) };
};

/** Where the eight lines sit and how often each is complete, one row each. */
function overviewTable(ids: readonly LineId[], caption: string): RefBlock {
  return {
    kind: 'table', caption, head: ['Line', 'Numbers', 'Where', 'Complete in'],
    rows: ids.map((id) => {
      const line = lineOf(id);
      const s = lineStats()[id];
      return [LINE_TEXT[id].name, dashed(line), whereOf(line), `${percent(s.complete, s.dates)} of dates`];
    }),
  };
}

/** The most and the least often complete of a group, for a sentence. */
function extremes(ids: readonly LineId[]): { most: LineId; least: LineId } {
  const stats = lineStats();
  const sorted = [...ids].sort((a, b) => stats[b].complete - stats[a].complete);
  return { most: sorted[0], least: sorted[sorted.length - 1] };
}

// ---------------------------------------------------------------------------------------------
// The six planes
// ---------------------------------------------------------------------------------------------

export function planesPage(): RefPage {
  const planes = [...ROWS, ...COLUMNS];
  const { most, least } = extremes(planes);
  const mostT = LINE_TEXT[most].name;
  const leastT = LINE_TEXT[least].name;

  const sections: RefSection[] = [
    {
      id: 'what', heading: 'What a plane is', menu: 'What a plane is',
      blocks: [
        { kind: 'p', text: 'The Lo Shu square has eight lines of three numbers each: three rows, three columns and two diagonals. The Numerology Calculator calls the three rows and the three columns planes, and the two diagonals Raj Yogs.' },
        { kind: 'p', text: 'A plane is read by how much of it a grid holds. All three numbers make it complete, two of three make it partly drawn, one makes it lightly drawn, and none leaves it empty. Each state has its own reading, set out below.' },
        overviewTable(planes, 'The six planes of the Lo Shu grid, where each runs and how often it is complete'),
        { kind: 'note', text: `${REVIEW_FRAME} The counts use the grid made from the date, the Mulank and the Bhagyank, for every date of birth from ${STATS_RANGES.all.label}.` },
      ],
    },
    { id: 'rows', heading: 'The three rows: mental, emotional and practical', menu: 'The rows', blocks: [
      { kind: 'p', text: 'The three rows stand for thinking, feeling and getting things done.' },
    ] },
    ...ROWS.map(lineSection),
    { id: 'columns', heading: 'The three columns: thought, will and action', menu: 'The columns', blocks: [
      { kind: 'p', text: 'The three columns stand for planning, determination and action.' },
    ] },
    ...COLUMNS.map(lineSection),
    {
      id: 'yours', heading: 'Finding the planes of your own grid', menu: 'Your own grid',
      blocks: [
        { kind: 'p', text: 'The Numerology Calculator draws your grid from your date of birth, marks every plane as complete, partly drawn or empty, and gives the reading for each state. A missing number is what leaves a plane incomplete, so each missing number page lists the lines that need it.' },
        { kind: 'links', items: [
          { to: PATHS.yogs, label: 'Raj Yogs of the Lo Shu grid', note: 'The two diagonals, the golden 4-5-6 and the silver 2-5-8' },
          { to: PATHS.missing(5), label: 'Missing number 5', note: `The centre of the square, on ${LOSHU_LINES.filter((l) => l.cells.includes(5)).length} lines at once` },
          { to: PATHS.hub, label: 'Numerology numbers', note: 'Every number, pair and chart in one index' },
        ] },
      ],
    },
  ];

  return {
    path: PATHS.planes,
    family: 'numerology-lo-shu-lines',
    title: 'Lo Shu Grid Planes: Mental, Emotional, Practical',
    description: 'The six planes of the Lo Shu grid, three rows and three columns: what each is read as when complete, partly drawn or empty, and how often a date completes it.',
    h1: 'The Six Planes of the Lo Shu Grid',
    eyebrow: 'Lo Shu grid · Planes',
    sub: 'Three rows, three columns: which numbers, what they are read as',
    lede: `A plane of the Lo Shu grid (लो शू ग्रिड) is one of its three rows or three columns: the mental, emotional and practical planes across, and the thought, will and action planes down. A plane is complete when all three of its numbers are in the grid. This page shows each plane on the square, with its reading when complete, partly drawn and empty.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Planes', value: '6: three rows and three columns' },
      { label: 'Rows', value: 'Mental 4-9-2, emotional 3-5-7, practical 8-1-6' },
      { label: 'Columns', value: 'Thought 4-3-8, will 9-5-1, action 2-7-6' },
      { label: 'Most often complete', value: mostT },
      { label: 'Least often complete', value: leastT },
    ],
    cta: { to: TOOL.loshu, label: 'Make your Lo Shu grid', text: 'Enter your date of birth to see which planes of your own grid are complete, partly drawn or empty, with the reading for each.' },
    sections,
    faqHeading: 'Lo Shu grid planes: questions people ask',
    faqs: [
      { id: 'pl-what', header: 'What are the planes in the Lo Shu grid?', body: `They are the three rows and three columns of the square. The rows are the mental plane 4-9-2, the emotional plane 3-5-7 and the practical plane 8-1-6. The columns are the thought plane 4-3-8, the will plane 9-5-1 and the action plane 2-7-6.` },
      { id: 'pl-complete', header: 'When is a plane complete in a Lo Shu grid?', body: `When all three of its numbers are in the grid, counting the date’s digits, the Mulank, the Bhagyank and the Kua number. Two of three is a partly drawn plane, one of three a lightly drawn one, and none an empty plane.` },
      { id: 'pl-empty', header: 'What does an empty plane mean in the Lo Shu grid?', body: `Each plane has its own reading. For the mental plane the tradition says: ${LINE_TEXT.mental.empty} The other five are set out on this page. None is a fault or a forecast.` },
      { id: 'pl-common', header: 'Which Lo Shu plane is most often complete?', body: `Of dates of birth from ${STATS_RANGES.all.label}, the ${lower(mostT)} is complete most often, in ${percent(lineStats()[most].complete, lineStats()[most].dates)} of them, and the ${lower(leastT)} least often, in ${percent(lineStats()[least].complete, lineStats()[least].dates)}.` },
      { id: 'pl-yog', header: 'How are planes different from Raj Yogs in the Lo Shu grid?', body: `Planes are the three rows and three columns. Raj Yogs are the two diagonals, the golden 4-5-6 and the silver 2-5-8. All eight are lines of three numbers, and the calculator reads each by how many of its numbers the grid holds.` },
      { id: 'pl-forecast', header: 'Does a complete plane predict anything?', body: `No. A plane’s reading is what the tradition associates with the line, offered for reflection. It is not a prediction about health, money or relationships, and teachers differ on many details.` },
    ],
    source: `The lines, their names and their readings are the ones the Numerology Calculator shows, restated here in full. Shares are counted by the calculator’s own grid for every date from ${STATS_RANGES.all.label}.`,
    sources: [LO_SHU_SOURCE],
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: 'Lo Shu grid planes', path: PATHS.planes }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your grid and its planes from your date of birth' },
      { to: PATHS.yogs, label: 'Raj Yogs of the Lo Shu grid', note: 'The two diagonals' },
      { to: PATHS.missing(5), label: 'Missing number 5', note: 'What it means when the grid lacks it' },
      { to: PATHS.repeated(5), label: 'Number 5 repeated', note: 'The centre number, held twice or more' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: 'Lo Shu grid planes (the three rows and three columns of the square)' },
  };
}

// ---------------------------------------------------------------------------------------------
// The two Raj Yogs
// ---------------------------------------------------------------------------------------------

export function yogsPage(): RefPage {
  const golden = lineOf('golden');
  const silver = lineOf('silver');
  const stats = lineStats();

  const sections: RefSection[] = [
    {
      id: 'what', heading: 'What the Raj Yogs of the Lo Shu grid are', menu: 'What they are',
      blocks: [
        { kind: 'p', text: `The two diagonals of the square are the Raj Yogs in the Numerology Calculator: the golden ${dashed(golden)}, from ${whereOf(golden).replace('the diagonal from ', '')}, and the silver ${dashed(silver)}, from ${whereOf(silver).replace('the diagonal from ', '')}. Both pass through the centre, 5.` },
        { kind: 'p', text: 'A Raj Yog is complete when all three of its numbers are in the grid, counting the date’s digits, the Mulank, the Bhagyank and the Kua number. Two of three is a partly drawn line, and none an empty one. The calculator uses the word Raj Yog for these two diagonals only; the six rows and columns are its planes.' },
        overviewTable(YOGS, 'The two Raj Yogs of the Lo Shu grid, where each runs and how often it is complete'),
        { kind: 'note', text: `${REVIEW_FRAME} The counts use the grid made from the date, the Mulank and the Bhagyank, for every date of birth from ${STATS_RANGES.all.label}.` },
      ],
    },
    lineSection('golden'),
    lineSection('silver'),
    {
      id: 'completing', heading: 'Which missing numbers would complete a Raj Yog', menu: 'Completing a yog',
      blocks: [
        { kind: 'p', text: `When a grid holds two of a yog’s three numbers, the missing one completes it: 4, 5 or 6 for the golden yog, and 2, 5 or 8 for the silver. The calculator lists a missing number that would complete a Raj Yog first among the missing numbers to work on, ahead of one that completes another line.` },
        { kind: 'links', items: [4, 5, 6, 2, 8].map((n) => ({ to: PATHS.missing(n), label: `Missing number ${n}`, note: `${PLANET_OF[n as Digit]}; on ${listOf(LOSHU_LINES.filter((l) => l.cells.includes(n as Digit)).map((l) => LINE_TEXT[l.id].name))}` })) },
      ],
    },
    {
      id: 'names', heading: 'A note on the name “arrows”', menu: 'On the name',
      blocks: [
        { kind: 'p', text: 'The Numerology Calculator does not use the word arrows. It calls the six rows and columns planes and the two diagonals Raj Yogs, and this page keeps to those terms.' },
        { kind: 'links', items: [{ to: PATHS.planes, label: 'The six planes', note: 'The three rows and three columns, with their readings' }] },
      ],
    },
  ];

  return {
    path: PATHS.yogs,
    family: 'numerology-lo-shu-lines',
    title: 'Lo Shu Grid Raj Yogs: Golden 4-5-6 and Silver 2-5-8',
    description: 'The two Raj Yogs of the Lo Shu grid, the golden 4-5-6 and the silver 2-5-8 diagonals: what each means, which missing numbers complete it and how common each is.',
    h1: 'Raj Yogs of the Lo Shu Grid: Golden and Silver Diagonals',
    eyebrow: 'Lo Shu grid · Raj Yogs',
    sub: 'The golden 4-5-6 and the silver 2-5-8',
    lede: `The Lo Shu grid (लो शू ग्रिड) has two diagonal lines that teachers call Raj Yogs: the golden 4-5-6 and the silver 2-5-8. A Raj Yog is complete when all three of its numbers are in the grid. This page shows each on the square, with its reading when complete, partly drawn and empty, and the missing numbers that would complete it.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Golden Raj Yog', value: `${dashed(golden)}, read as steady recognition` },
      { label: 'Silver Raj Yog', value: `${dashed(silver)}, read as building security patiently` },
      { label: 'Shared number', value: '5, the centre of the square' },
      { label: `Golden complete in`, value: `${percent(stats.golden.complete, stats.golden.dates)} of dates` },
      { label: `Silver complete in`, value: `${percent(stats.silver.complete, stats.silver.dates)} of dates` },
    ],
    cta: { to: TOOL.loshu, label: 'Make your Lo Shu grid', text: 'Enter your date of birth to see whether either Raj Yog of your own grid is complete, partly drawn or empty, with the reading for each.' },
    sections,
    faqHeading: 'Lo Shu grid Raj Yogs: questions people ask',
    faqs: [
      { id: 'yg-what', header: 'What is a Raj Yog in the Lo Shu grid?', body: `It is one of the two diagonals of the square. The golden Raj Yog is 4-5-6 and the silver is 2-5-8. Each is complete when the grid holds all three of its numbers, and the calculator reads it by how many it holds.` },
      { id: 'yg-golden', header: 'What does the golden Raj Yog 4-5-6 mean?', body: `${LINE_TEXT.golden.full} It is a reading of a tradition, not a forecast.` },
      { id: 'yg-silver', header: 'What does the silver Raj Yog 2-5-8 mean?', body: `${LINE_TEXT.silver.full} It is a reading of a tradition, not a forecast.` },
      { id: 'yg-missing', header: 'What if a Raj Yog is missing from my Lo Shu grid?', body: `The golden diagonal empty is read as: ${LINE_TEXT.golden.empty} The silver diagonal empty is read as: ${LINE_TEXT.silver.empty}` },
      { id: 'yg-common', header: 'How common are the Raj Yogs in a Lo Shu grid?', body: `Of dates of birth from ${STATS_RANGES.all.label}, ${percent(stats.golden.complete, stats.golden.dates)} complete the golden Raj Yog and ${percent(stats.silver.complete, stats.silver.dates)} the silver, counting the date, the Mulank and the Bhagyank.` },
      { id: 'yg-arrows', header: 'Are Raj Yogs the same as arrows in the Lo Shu grid?', body: `The Numerology Calculator does not use the word arrows. It calls the two diagonals Raj Yogs and the six rows and columns planes, and this page keeps to those terms.` },
    ],
    source: `The lines, their names and their readings are the ones the Numerology Calculator shows, restated here in full. Shares are counted by the calculator’s own grid for every date from ${STATS_RANGES.all.label}.`,
    sources: [LO_SHU_SOURCE],
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: 'Lo Shu grid Raj Yogs', path: PATHS.yogs }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your grid and its Raj Yogs from your date of birth' },
      { to: PATHS.planes, label: 'Planes of the Lo Shu grid', note: 'The three rows and three columns' },
      { to: PATHS.missing(5), label: 'Missing number 5', note: 'The number both yogs share' },
      { to: PATHS.missing(4), label: 'Missing number 4', note: 'Completes the golden yog' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: 'Lo Shu grid Raj Yogs (the golden 4-5-6 and silver 2-5-8 diagonals)' },
  };
}

export const LINE_ENTRIES: RefEntry[] = [
  { path: PATHS.planes, family: 'numerology-lo-shu-lines', build: planesPage },
  { path: PATHS.yogs, family: 'numerology-lo-shu-lines', build: yogsPage },
];
