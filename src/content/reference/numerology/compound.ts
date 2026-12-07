/**
 * Reference pages for the Chaldean compound numbers: the chart of all of them, and one page for
 * each name number from 10 to 52. Every reading, letter value and total comes from the data and
 * engine functions the Chaldean calculator itself uses, so the pages and the tool say the same thing.
 */
import {
  CHALDEAN_VALUES, DIGITS, PLANET_OF, chaldeanName, compoundKeyOf, rootOf, type Digit,
} from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { COMPOUND_SOURCE, compoundReading, type CompoundReading } from '@/data/numerology/chaldeanCompounds';
import { PAIR_TIPS } from '@/data/numerology/pairTips';
import type { RefBlock, RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  COMPOUNDS, COMPOUND_FROM, COMPOUND_TO, HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, ThePlanet, badgeOf, listOf, lower, planets, reduceSteps, thePlanet,
} from './common';
import { namesAdding } from './exampleNames';

const BLOG_CHALDEAN = '/blog/chaldean-numerology-explained';

const reading = (n: number): CompoundReading => {
  const r = compoundReading(n);
  if (!r) throw new Error(`No compound reading for ${n}`);
  return r;
};
const rootDigit = (n: number): Digit => rootOf(n);

/** The number whose reading a compound shares (itself when it has its own). */
const baseOf = (n: number): number => reading(n).sameAs ?? n;
/** Every compound read the same way as `n`, itself included. */
export const sameReading = (n: number): number[] => COMPOUNDS.filter((m) => baseOf(m) === baseOf(n));
/** The compounds that add down to the same root as `n`, itself left out. */
export const sameRoot = (n: number): number[] => COMPOUNDS.filter((m) => m !== n && rootOf(m) === rootOf(n));
/** Totals from 53 to 99 that the calculator adds down to `n`. */
export const reachingFromAbove = (n: number): number[] => Array.from({ length: 47 }, (_, i) => 53 + i).filter((t) => compoundKeyOf(t) === n);

/** Every Mulank and Bhagyank pair whose name totals include `total`. */
export function pairsListing(total: number): [Digit, Digit][] {
  return DIGITS.flatMap((m) => DIGITS.filter((b) => PAIR_TIPS[m][b].names.includes(total)).map((b) => [m, b] as [Digit, Digit]));
}
/** The pairs the tables single out `total` as the best name total for. */
export function pairsBest(total: number): [Digit, Digit][] {
  return DIGITS.flatMap((m) => DIGITS.filter((b) => PAIR_TIPS[m][b].bestName === total).map((b) => [m, b] as [Digit, Digit]));
}

const PAIR_TABLES_SOURCE = 'The name totals on the pair lists come from the pair tables the founder of VediCosmic works with, a living teaching rather than a classical text.';
const FRAME_NOTE = 'A reading from the tradition, offered for reflection. It is not a forecast, and a name total is one thing to look at, not a verdict.';

/** "M 4 + A 1 + H 5": a single word, letter by letter, as the calculator works it. */
function wordWorking(name: string): string {
  const w = chaldeanName(name);
  if (!w) throw new Error(`Cannot count ${name}`);
  return `${w.words.map((x) => x.letters.map((l) => `${l.ch} ${l.value}`).join(' + ')).join(' + ')} = ${w.compound}`;
}

/** A compound's one-line reading, with its symbol when Cheiro gives one. */
const readingLine = (n: number): string => {
  const r = reading(n);
  const head = r.sameAs ? `Same reading as ${r.sameAs}${r.symbol ? `, ${r.symbol}` : ''}.` : r.symbol ? `${r.symbol}.` : '';
  return head ? `${head} ${r.text}` : r.text;
};

const numberLink = (m: number, note?: string): RefLink => {
  const r = reading(m);
  return { to: PATHS.nameNumber(m), label: `Name number ${m}`, note: note ?? r.symbol ?? (r.sameAs ? `Same reading as ${r.sameAs}` : 'Chaldean compound') };
};

const LETTER_ROWS: [string, string][] = [1, 2, 3, 4, 5, 6, 7, 8].map((v) => [
  String(v),
  Object.keys(CHALDEAN_VALUES).filter((ch) => CHALDEAN_VALUES[ch] === v).join(', '),
]);

// ---------------------------------------------------------------------------------------------
// The chart
// ---------------------------------------------------------------------------------------------

const CHART_EXAMPLE = 'Mahesh';

export function compoundChartPage(): RefPage {
  const total = chaldeanName(CHART_EXAMPLE)!;
  const exampleKey = total.compoundKey!;
  const exampleReading = reading(exampleKey);
  const exampleRoot = total.root;
  const shared = COMPOUNDS.filter((n) => reading(n).sameAs);
  const sample = 64;

  const sections: RefSection[] = [
    {
      id: 'what', heading: 'What a Chaldean compound number is', menu: 'What it is',
      blocks: [
        { kind: 'p', text: 'In Chaldean numerology every letter carries a value from 1 to 8. The values of all the letters in a name are added, and the total is its compound number. The compound added down to one digit is the root, which belongs to a planet.' },
        { kind: 'p', text: `Cheiro (Count Louis Hamon) described the compounds from ${COMPOUND_FROM} to ${COMPOUND_TO} in his Book of Numbers (1926), giving each a short reading and many of them a symbol. A total above ${COMPOUND_TO} has no reading of its own and is added down. A total below ${COMPOUND_FROM} is already a single digit, so only its root applies.` },
        { kind: 'note', text: FRAME_NOTE },
      ],
    },
    {
      id: 'letters', heading: 'Chaldean letter values', menu: 'Letter values',
      blocks: [
        { kind: 'p', text: 'These are the values Cheiro prints, and the values the Chaldean calculator uses. Each letter belongs to one row. Accents are dropped, so é counts as E.' },
        { kind: 'table', caption: 'Chaldean letter values, 1 to 8', head: ['Value', 'Letters'], rows: LETTER_ROWS },
        { kind: 'note', text: 'No letter has the value 9. A digit typed into a name keeps its own value, so a number in a brand name or a house name still counts.' },
      ],
    },
    {
      id: 'working', heading: 'A name worked through the calculator', menu: 'Worked name',
      blocks: [
        { kind: 'p', text: `Take the single name ${CHART_EXAMPLE}, counted as the Chaldean calculator counts it.` },
        { kind: 'facts', rows: [
          { label: 'Letters', value: wordWorking(CHART_EXAMPLE) },
          { label: 'Compound number', value: `${total.compound}${exampleReading.symbol ? `, ${exampleReading.symbol}` : ''}` },
          { label: 'Root number', value: `${reduceSteps(total.compound)}, which is ${thePlanet(exampleRoot)}’s number` },
          { label: 'Reading', value: exampleReading.text },
        ] },
        { kind: 'p', text: 'For a name of several words the calculator adds the total of each word and then adds those together. Some teachers add each word down first and then add the roots; the root is the same either way. Use the spelling the person actually signs with, in English letters, since letters from other scripts cannot be counted.' },
      ],
    },
    {
      id: 'chart', heading: `All ${COMPOUNDS.length} compound numbers, ${COMPOUND_FROM} to ${COMPOUND_TO}`, menu: 'The chart',
      blocks: [
        { kind: 'p', text: 'Each number links to its own page, with the Mulank and Bhagyank pairs that list it and first names that add up to it. The reading is the one the calculator shows.' },
        {
          kind: 'table', caption: 'Compound numbers 10 to 52 with the root, its planet and the reading',
          head: ['Number', 'Root', 'Planet of the root', 'Reading'],
          rows: COMPOUNDS.map((n) => [String(n), String(rootOf(n)), PLANET_OF[rootDigit(n)], readingLine(n)]),
          links: COMPOUNDS.map((n) => PATHS.nameNumber(n)),
        },
      ],
    },
    {
      id: 'limits', heading: `Totals above ${COMPOUND_TO} and below ${COMPOUND_FROM}`, menu: 'Above 52 and below 10',
      blocks: [
        { kind: 'p', text: `A total above ${COMPOUND_TO} has its digits added until it falls in the chart: ${sample} becomes ${String(sample).split('').join(' + ')} = ${compoundKeyOf(sample)}. A total below ${COMPOUND_FROM} has no compound reading, because it is already a single digit; only its root and planet apply. The calculator says so when a total is added down.` },
      ],
    },
    {
      id: 'shared', heading: 'Numbers that are read as another number', menu: 'Shared readings',
      blocks: [
        { kind: 'p', text: `Cheiro gives no separate reading for ${shared.length} of the numbers and reads each as an earlier one. The calculator says “Cheiro gives n the same reading as m” for them.` },
        { kind: 'list', items: shared.map((n) => `${n} is read as ${reading(n).sameAs}`) },
      ],
    },
    {
      id: 'where-from', heading: 'Where the readings come from', menu: 'Where from',
      blocks: [
        { kind: 'p', text: 'The readings are restated in plain words and in the tradition’s own terms. Cheiro’s sterner warnings are given as cautions about conduct, not as forecasts, so a reading that was harsh in the original is softened here, as it is in the calculator.' },
        { kind: 'note', text: `${COMPOUND_SOURCE} The letter values are the ones Cheiro prints.` },
      ],
    },
  ];

  return {
    path: PATHS.compoundChart,
    family: 'numerology-compound-chart',
    title: 'Chaldean Compound Numbers 10 to 52: Meanings Chart',
    description: 'Cheiro’s Chaldean compound numbers 10 to 52 with the root, planet and reading of each, the letter values, a worked name and what to do above 52.',
    h1: 'Chaldean Compound Numbers 10 to 52 and Their Meanings',
    eyebrow: 'Chaldean numerology · Compound numbers',
    sub: 'Cheiro’s readings for the totals 10 to 52',
    lede: `A compound number is the total you get by adding the Chaldean values of every letter in a name. Cheiro gives a reading for each total from ${COMPOUND_FROM} to ${COMPOUND_TO}, and a total above ${COMPOUND_TO} is added down until it falls in that range. This chart lists all ${COMPOUNDS.length} readings with the root and planet of each, and links to a page for every number.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Readings for', value: `${COMPOUND_FROM} to ${COMPOUND_TO}, ${COMPOUNDS.length} numbers` },
      { label: 'Letter values', value: '1 to 8; no letter is 9' },
      { label: `Above ${COMPOUND_TO}`, value: 'Digits added down until the total falls in the chart' },
      { label: 'Source', value: 'Cheiro, Book of Numbers (1926)' },
    ],
    cta: { to: TOOL.chaldean, label: 'Count your own name', text: 'Type a name or a word to see its compound number, its root, the letter values and the reading, with the working shown.' },
    sections,
    faqHeading: 'Chaldean compound numbers: questions people ask',
    faqs: [
      { id: 'cc-what', header: 'What are compound numbers in Chaldean numerology?', body: `A compound number is the total of the Chaldean values of every letter in a name. Cheiro gives a reading for each from ${COMPOUND_FROM} to ${COMPOUND_TO}. Added down to one digit, the compound gives the root number, which carries the planet of that digit.` },
      { id: 'cc-range', header: 'What do the compound numbers 10 to 52 mean?', body: `Each has a short reading in Cheiro’s Book of Numbers, restated here in plain words. Some are read as favourable, some as cautions about conduct, and ${shared.length} of the ${COMPOUNDS.length} are read as an earlier number. The chart above gives every reading, and each number has its own page.` },
      { id: 'cc-above', header: 'What if my name total is above 52?', body: `Its digits are added until the total falls in the chart. A total of ${sample} becomes ${compoundKeyOf(sample)}, and the reading for ${compoundKeyOf(sample)} applies. A total below ${COMPOUND_FROM} is already a single digit, so only its root and planet apply.` },
      { id: 'cc-nine', header: 'Why does no Chaldean letter have the value 9?', body: 'In the values Cheiro prints, the letters carry 1 to 8 and no letter is given 9. A 9 can still appear as a root, from a total such as 18 or 27, and a digit typed into a name keeps its own value.' },
      { id: 'cc-root', header: 'What is the difference between the compound number and the root number?', body: 'The compound is the whole total of the name, such as 23. The root is that total added down to one digit, here 5. The compound has Cheiro’s own reading; the root gives the planet and the broader theme that goes with it.' },
      { id: 'cc-source', header: 'Where do the compound number readings come from?', body: `They come from Cheiro’s Book of Numbers (1926), restated in plain words. His sterner warnings are given as cautions about conduct, not as forecasts. The Chaldean calculator on this site shows the same readings, so a page and the tool never differ.` },
    ],
    source: `${COMPOUND_SOURCE} Letter values are Cheiro’s, 1 to 8 with no letter valued 9, as the Chaldean Numerology Calculator uses them.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: 'Chaldean compound numbers', path: PATHS.compoundChart }],
    related: [
      { to: TOOL.chaldean, label: 'Chaldean Numerology Calculator', note: 'Your name’s compound, root and reading' },
      { to: PATHS.nameNumber(23), label: 'Name number 23', note: reading(23).symbol },
      { to: PATHS.nameNumber(19), label: 'Name number 19', note: reading(19).symbol },
      { to: TOOL.mobile, label: 'Mobile Number Numerology', note: 'A phone number’s total is read as a compound too' },
      { to: PATHS.mobilePairs, label: 'Mobile number pair chart', note: 'What each pair of digits is read as' },
      { to: BLOG_CHALDEAN, label: 'Chaldean numerology explained', note: 'How the system differs from the Western one' },
    ],
    about: { name: 'Chaldean numerology', sameAs: 'https://en.wikipedia.org/wiki/Chaldean_numerology' },
  };
}

// ---------------------------------------------------------------------------------------------
// One page for each name number
// ---------------------------------------------------------------------------------------------

/** A pair as "Mulank 1 with Bhagyank 3". */
const pairName = ([m, b]: [Digit, Digit]) => `Mulank ${m} with Bhagyank ${b}`;

/** Up to `count` pairs spread along a list, so the links show different rows. */
function spread<T>(items: readonly T[], count: number): T[] {
  if (items.length <= count) return [...items];
  return Array.from({ length: count }, (_, i) => items[Math.round((i * (items.length - 1)) / (count - 1))]);
}

/** Mulank rows of a list of pairs: "Mulank 1: Bhagyank 1, 3 and 4". */
function pairRows(pairs: readonly [Digit, Digit][]): { label: string; value: string }[] {
  return DIGITS.flatMap((m) => {
    const bs = pairs.filter(([pm]) => pm === m).map(([, b]) => b);
    return bs.length ? [{ label: `Mulank ${m}`, value: `Bhagyank ${listOf(bs)}` }] : [];
  });
}

export function nameNumberPage(n: number): RefPage {
  if (n < COMPOUND_FROM || n > COMPOUND_TO) throw new RangeError(`Not a compound number: ${n}`);
  const r = reading(n);
  const root = rootDigit(n);
  const info = NUMBERS[root];
  const group = sameReading(n);
  const base = baseOf(n);
  const others = group.filter((m) => m !== n);
  const listed = pairsListing(n);
  const best = pairsBest(n);
  const rootListed = pairsListing(root);
  const names = namesAdding(n);
  const above = reachingFromAbove(n);
  const roots = sameRoot(n);
  const prev = n > COMPOUND_FROM ? n - 1 : null;
  const next = n < COMPOUND_TO ? n + 1 : null;
  const mulanks = [...new Set(listed.map(([m]) => m))];
  const symbolName = r.symbol ?? null;
  /** How a neighbouring number is known: its symbol, or the number it is read as. */
  const known = (m: number): string => (reading(m).sameAs ? `read as ${reading(m).sameAs}` : reading(m).symbol ?? 'a number with a reading but no symbol');

  const sections: RefSection[] = [
    {
      id: 'reading', heading: `What the name number ${n} is read as`, menu: 'Reading',
      blocks: [
        { kind: 'p', text: r.sameAs
          ? `Cheiro gives ${n} no reading of its own and reads it as ${r.sameAs}${symbolName ? `, ${symbolName}` : ''}, which is the reading shown above.`
          : symbolName ? `Cheiro’s symbol for ${n} is ${symbolName}, and the reading above is his.` : `Cheiro gives ${n} a reading but no symbol, and the reading above is his.` },
        { kind: 'p', text: `${n} adds down to ${root}: ${reduceSteps(n)}. ${ThePlanet(root)}’s number stands for ${lower(info.keyword)}.` },
        ...(others.length && (!r.sameAs || others.length > 1) ? [{
          kind: 'p' as const,
          text: r.sameAs ? `The numbers read the same way as ${n} are ${listOf(others)}.` : `Cheiro reads ${listOf(others)} the same way as ${n}, so those numbers carry this reading too.`,
        }] : []),
      ] as RefBlock[],
    },
    {
      id: 'total', heading: `How a name comes to ${n}`, menu: 'How a name reaches it',
      blocks: [
        { kind: 'p', text: `A name reaches ${n} when the Chaldean values of all its letters add to ${n}.${above.length ? ` A total above 52 is added down until it falls in the chart, so ${listOf(above.map((t) => `${t} (${String(t).split('').join(' + ')})`))} reach ${n} as well.` : ''}` },
        { kind: 'links', items: [{ to: PATHS.compoundChart, label: 'Chaldean letter values and the compound chart', note: 'How a name is totalled' }] },
      ],
    },
    {
      id: 'pairs', heading: `Mulank and Bhagyank pairs that list ${n}`, menu: 'Pair tables',
      blocks: listed.length ? [
        { kind: 'p', text: `${n} is on the pair tables’ name list for ${listed.length} of the 81 Mulank and Bhagyank pairs.` },
        { kind: 'facts', rows: pairRows(listed) },
        { kind: 'p', text: `${best.length ? `For ${listOf(best.map(pairName))} the tables pick out ${n} as the best name total. ` : ''}${rootListed.length ? `The single digit ${root} on its own, a name that adds straight to ${root}, is on the list for ${rootListed.length} pairs.` : `The lists never give the single digit ${root} on its own as a name total.`}` },
        { kind: 'links', items: spread(listed, 4).map(([m, b]) => ({ to: PATHS.pair(m, b), label: pairName([m, b]), note: `${PAIR_TIPS[m][b].names.length} name totals listed` })) },
      ] : [
        { kind: 'p', text: `${n} is on the pair tables’ name list for none of the 81 pairs. ${rootListed.length ? `The single digit ${root} on its own, a name that adds straight to ${root}, is on the list for ${rootListed.length} pairs.` : `The lists never give the single digit ${root} on its own either.`}` },
        { kind: 'p', text: `That says something about those lists and nothing about the number: the reading of ${n} stands whatever a pair’s list says.` },
      ],
    },
    ...(names.length ? [{
      id: 'names', heading: `First names that add up to ${n}`, menu: 'Names',
      blocks: [
        { kind: 'p' as const, text: `Single first names whose letters add to exactly ${n} include ${listOf(names.map((x) => x.name))}. They show the count, not advice on choosing a name.` },
        { kind: 'facts' as const, rows: names.slice(0, 4).map((x) => ({ label: x.name, value: wordWorking(x.name) })) },
      ],
    }] : []),
    {
      id: 'nearby', heading: `Nearby numbers and numbers with the root ${root}`, menu: 'Nearby numbers',
      blocks: [
        { kind: 'p', text: `${prev !== null && next !== null ? `${prev} is ${known(prev)}, and ${next} is ${known(next)}.` : prev !== null ? `${prev} is ${known(prev)}, and ${n} is the last number Cheiro reads.` : `${next} is ${known(next!)}, and ${n} is the first number Cheiro reads.`} The other compounds that add down to ${root} are ${listOf(roots)}.` },
        { kind: 'links', items: [
          ...[prev, next].filter((m): m is number => m !== null).map((m) => numberLink(m)),
          ...roots.filter((m) => m !== prev && m !== next).map((m) => numberLink(m, `Root ${root}`)),
          ...others.filter((m) => m !== prev && m !== next && !roots.includes(m)).map((m) => numberLink(m, `Same reading as ${n}`)),
          { to: PATHS.compoundChart, label: 'The compound number chart', note: 'All readings from 10 to 52' },
        ] },
      ],
    },
  ];

  const pairAnswer = listed.length
    ? `${n} is among the name totals for ${listed.length} of the 81 pairs, in the rows for Mulank ${listOf(mulanks)}. The pair pages show each pair’s full list.`
    : `${n} is not among the name totals for any of the 81 pairs. The tables list other totals for each pair, and the pair pages show them.`;

  return {
    path: PATHS.nameNumber(n),
    family: 'numerology-name-number',
    title: `Name Number ${n} in Numerology: Chaldean Meaning`,
    description: names.length
      ? `What the Chaldean name number ${n} means, the planet of root ${root}, the Mulank and Bhagyank pairs that list ${n}, and first names that add up to it.`
      : `What the Chaldean name number ${n} means, the planet of root ${root}, the Mulank and Bhagyank pairs that list ${n}, and how it sits among nearby compounds.`,
    h1: `Name Number ${n} in Chaldean Numerology`,
    eyebrow: 'Chaldean numerology · Name numbers',
    sub: `${r.sameAs ? `Read as ${r.sameAs}` : symbolName ?? `Compound ${n}`} · root ${root}, ${info.planet}`,
    lede: `${r.sameAs ? `Cheiro reads ${n} as ${r.sameAs}${symbolName ? `, ${symbolName}` : ''}. ` : symbolName ? `Cheiro calls the compound number ${n} ${symbolName}. ` : ''}${r.text} It adds down to ${root}, ${planets(root)} number.`,
    lastReviewed: REVIEWED,
    badge: badgeOf(root, String(n)),
    glance: [
      { label: 'Compound number', value: `${n}${symbolName ? `, ${symbolName}` : ''}` },
      { label: 'Root', value: `${root}, ${info.planet}` },
      { label: 'Planet’s number stands for', value: info.keyword },
      ...(others.length || r.sameAs ? [{ label: 'Read the same as', value: listOf(r.sameAs ? [base, ...others] : others) }] : []),
      { label: 'Pairs that list it', value: `${listed.length} of 81` },
    ],
    cta: { to: TOOL.chaldean, label: 'Count your own name', text: `Type a name to see whether its letters add to ${n}, with every letter value and the reading shown.` },
    sections,
    faqHeading: `Name number ${n}: questions people ask`,
    faqs: [
      { id: `nn${n}-mean`, header: `What does the name number ${n} mean in Chaldean numerology?`, body: `${r.sameAs ? `Cheiro reads ${n} as ${r.sameAs}. ` : symbolName ? `Cheiro’s symbol for ${n} is ${symbolName}. ` : ''}${r.text}` },
      { id: `nn${n}-good`, header: `Is ${n} a good name number?`, body: `The tradition does not sort numbers into good and bad in one word, and the reading of ${n} is for reflection, not a forecast. ${listed.length ? `The pair tables list ${n} as a name total for ${listed.length} of the 81 pairs, among them ${pairName(listed[0])}.` : `The pair tables list ${n} for none of the 81 pairs, which says nothing about the number itself.`}` },
      { id: `nn${n}-planet`, header: `Which planet rules the name number ${n}?`, body: `${n} adds down to ${root} (${reduceSteps(n)}), and ${root} belongs to ${thePlanet(root)}, called ${info.sanskrit} in Sanskrit. ${ThePlanet(root)}’s number stands for ${lower(info.keyword)}.` },
      { id: `nn${n}-pairs`, header: `Which Mulank and Bhagyank pairs list ${n} as a name total?`, body: pairAnswer },
      names.length
        ? { id: `nn${n}-names`, header: `Which first names add up to ${n} in Chaldean numerology?`, body: `Examples whose letters total exactly ${n} include ${listOf(names.slice(0, 5).map((x) => x.name))}, counted by the calculator’s letter values. A different spelling can change the total, so check the spelling you use.` }
        : { id: `nn${n}-root`, header: `Which numbers share the root ${root} with ${n}?`, body: `The other compound numbers that add down to ${root} are ${listOf(roots)}. They share ${thePlanet(root)} as the planet of the root, and each has its own reading in Cheiro’s list.` },
    ],
    source: `Readings are Cheiro’s, from Book of Numbers (1926), restated in plain words as the Chaldean Numerology Calculator shows them, and offered for reflection, not as forecasts. ${PAIR_TABLES_SOURCE}`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Name number ${n}`, path: PATHS.nameNumber(n) }],
    related: [
      { to: TOOL.chaldean, label: 'Chaldean Numerology Calculator', note: 'Your name’s compound, root and reading' },
      { to: PATHS.compoundChart, label: 'Chaldean compound numbers 10 to 52', note: 'Every reading in one chart' },
      ...(prev !== null ? [{ to: PATHS.nameNumber(prev), label: `Name number ${prev}` }] : []),
      ...(next !== null ? [{ to: PATHS.nameNumber(next), label: `Name number ${next}` }] : []),
      { to: BLOG_CHALDEAN, label: 'Chaldean numerology explained', note: 'How the system differs from the Western one' },
    ],
    about: { name: 'Chaldean numerology', sameAs: 'https://en.wikipedia.org/wiki/Chaldean_numerology' },
  };
}

export const COMPOUND_ENTRIES: RefEntry[] = [
  { path: PATHS.compoundChart, family: 'numerology-compound-chart', build: compoundChartPage },
  ...COMPOUNDS.map((n): RefEntry => ({ path: PATHS.nameNumber(n), family: 'numerology-name-number', build: () => nameNumberPage(n) })),
];
