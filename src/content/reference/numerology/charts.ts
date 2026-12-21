/**
 * Reference charts built from the same tables the calculators use: the mobile number pair chart,
 * the friendly and unfriendly numbers, Personal Year 2027 and the Kua number. Every figure in a
 * table is worked out by the engine functions when the page is built.
 */
import {
  DIGITS, MOBILE_STANDARD, PAIR_IMPACT, PAIR_YOGA, PLANET_OF, RELATION_TABLE, analyseMobile, digitSum, kua, pairImpact, pairRelation,
  pairYoga, personalCycles, relationsOf, rootOf, yogaImpact, type Digit, type Gender, type MutualRelation, type PairImpact, type PairYoga,
} from '@/engine/numerology';
import {
  IMPACT_LABEL, IMPACT_NOTE, YOGA_LABEL, YOGA_NOTE, YOGA_PLANETS, pairReading,
} from '@/data/numerology/mobilePairText';
import { cautionText } from '@/data/numerology/mobileText';
import { DIRECTION_NAME, KUA_DIRECTION_TEXT, KUA_GROUP_TEXT, KUA_TEXT, RELATION_TEXT, SAME_NUMBER_TEXT } from '@/data/numerology/loshuText';
import { CYCLE_TEXT } from '@/data/numerology/westernText';
import type { RefBlock, RefEntry, RefPage, RefSection } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, daysOf, listOf, lower, reduceSteps, thePlanet, withPlanet,
} from './common';

const FRAME_TRADITION = 'A reading from the tradition, offered for reflection. It is not a forecast.';

// =============================================================================================
// Mobile number pair chart
// =============================================================================================

const planetOfDigit = (d: number): string => (d === 0 ? 'Zero' : PLANET_OF[d as Digit]);
const pairPlanets = (a: number, b: number): string => (a === b ? `${planetOfDigit(a)}, doubled` : `${planetOfDigit(a)} and ${planetOfDigit(b)}`);

/** The keys of the chart, smaller digit first, in written order. */
export const PAIR_KEYS: readonly string[] = Object.keys(PAIR_IMPACT).sort();
const keyDigits = (key: string): [number, number] => [Number(key[0]), Number(key[1])];

/** One table row for a pair written as the key has it. */
function pairRow(a: number, b: number, label: string): string[] {
  const yoga = pairYoga(a, b);
  return [label, pairPlanets(a, b), IMPACT_LABEL[pairImpact(a, b)], yoga ? YOGA_LABEL[yoga] : 'None', pairReading(a, b)];
}

/** The rows for a group of keys. 12 and 21 are read differently, so 21 gets a row of its own. */
export function pairRows(keys: readonly string[]): string[][] {
  return keys.flatMap((key) => {
    const [a, b] = keyDigits(key);
    const rows = [pairRow(a, b, a === b ? key : key === '12' ? '12' : `${a}${b} or ${b}${a}`)];
    if (key === '12') rows.push(pairRow(2, 1, '21'));
    return rows;
  });
}

const PAIR_HEAD = ['Pair', 'Planets', 'Class', 'Named yoga', 'Reading'];
const GROUPS: { id: string; heading: string; menu: string; intro: string; keys: string[] }[] = [
  { id: 'doubled', heading: 'Doubled digits: 00 to 99', menu: 'Doubled digits', intro: 'A digit beside itself is read as that planet’s theme doubled. The same digit three times in a row is flagged separately in the calculator.', keys: PAIR_KEYS.filter((k) => k[0] === k[1]) },
  { id: 'zero', heading: 'Pairs with a zero: 01 to 09', menu: 'With a zero', intro: 'Zero has no planet. The chart reads it as strengthening the digit beside it, so each pair takes its leaning from that digit.', keys: PAIR_KEYS.filter((k) => k[0] === '0' && k[1] !== '0') },
  { id: 'sun-moon', heading: 'Pairs with 1 (Sun) and 2 (Moon)', menu: 'With 1 and 2', intro: 'The pairs that contain a 1, and 23, follow the chart that circulates among Indian teachers. The others are classed from the same planets’ friendship and from yogas of the same name in a birth chart. 12 and 21 are read differently, so both are listed.', keys: PAIR_KEYS.filter((k) => k[0] !== k[1] && k[0] !== '0' && (k[0] === '1' || k[0] === '2')) },
  { id: 'jupiter-rahu', heading: 'Pairs with 3 (Jupiter) and 4 (Rahu)', menu: 'With 3 and 4', intro: 'Of these, 34 and 45 are on the chart that circulates among Indian teachers. The others are classed from the same planets’ friendship and from yogas of the same name in a birth chart.', keys: PAIR_KEYS.filter((k) => k[0] !== k[1] && (k[0] === '3' || k[0] === '4')) },
  { id: 'others', heading: 'Pairs with 5, 6, 7 and 8', menu: 'With 5 to 8', intro: 'Of these, 56, 67, 78 and 89 are on the chart that circulates among Indian teachers. The others are classed from the same planets’ friendship and from yogas of the same name in a birth chart.', keys: PAIR_KEYS.filter((k) => k[0] !== k[1] && ['5', '6', '7', '8'].includes(k[0])) },
];

/** The named yogas with the pairs that carry them, in written order. */
export function yogaRows(): { yoga: PairYoga; keys: string[] }[] {
  const yogas = [...new Set(Object.values(PAIR_YOGA))];
  return yogas.map((yoga) => ({ yoga, keys: PAIR_KEYS.filter((k) => PAIR_YOGA[k] === yoga) }));
}

const PAIR_SOURCE = 'The pairs that contain a 1, the chain 23, 34, 45, 56, 67, 78 and 89, and the doubled digits follow the chart that circulates among Indian teachers. The remaining pairs are not on that chart. They are classed from the same planets’ friendship and from the yogas of the same name in a birth chart (Moon with Saturn, Moon with Mars, Rahu with Saturn). Zero has no planet and is read as strengthening the digit beside it.';
const PAIR_SAFETY = 'These are readings of a tradition, kept in its own terms and offered for reflection. A phone number has no measurable effect on health, money or the law, and no pair decides anything by itself.';
const EXAMPLE_NUMBER = '9876543210';
const RAJ_TEXT = 'The Raj yog is 1 and 7 side by side. Teachers attach one condition: the number should not also contain an 8. With no 8 the condition is met; with an 8 the yog is said to be weakened.';

const classOf = (impact: PairImpact): string => IMPACT_LABEL[impact].toLowerCase();

export function mobilePairChartPage(): RefPage {
  const example = analyseMobile(EXAMPLE_NUMBER)!;
  const { pairWeight, endingLength, overloadAt, runAt, manyZerosAt } = MOBILE_STANDARD;
  const tally = example.pairTally;
  const malefic = PAIR_KEYS.filter((k) => PAIR_IMPACT[k] === 'malefic');
  const total = Object.keys(PAIR_IMPACT).length;
  const exampleCautions = example.cautions.map(cautionText);

  const sections: RefSection[] = [
    {
      id: 'how', heading: 'How the tool splits a number into pairs', menu: 'How it splits',
      blocks: [
        { kind: 'p', text: `The Mobile Number Numerology tool drops a leading +91 or 0, since every number in the country shares it, and reads the digits that are left, from 7 to 15 of them. It then reads every pair of neighbouring digits in order. The pairs overlap: each digit except the first and last belongs to two pairs, so a ten-digit number has nine pairs.` },
        { kind: 'p', text: `The order of the two digits does not matter, except that 12 and 21 are read differently. That gives ${total} pairs from 00 to 99, listed below with the reading, the class and any named yoga. In the Number score the first pair weighs ${pairWeight.first} and the last ${pairWeight.last}, with those between rising evenly, and a pair among the last ${endingLength} digits weighs the most.` },
        { kind: 'p', text: 'The chart is a tradition of its own. It mostly agrees with the planetary friendships on the compatibility chart, but not always: it calls 1 with 7 a Raj yog, though the Sun and Ketu are not friends. So it is kept as its own table and is not worked out from the friendship table.' },
      ],
    },
    ...GROUPS.map((g): RefSection => ({
      id: g.id, heading: g.heading, menu: g.menu,
      blocks: [
        { kind: 'p', text: g.intro },
        { kind: 'table', caption: `${g.heading}: class and reading`, head: PAIR_HEAD, rows: pairRows(g.keys) },
      ],
    })),
    {
      id: 'yogas', heading: 'The named pairs, or yogas', menu: 'Named yogas',
      blocks: [
        { kind: 'p', text: 'Some pairs carry the name of a yoga. Raj yog and Bandhan yog are the chart’s own names. The others are the names astrology gives the same two planets together, which mobile numerology teachers carry over to the digits.' },
        {
          kind: 'table', caption: 'Named yogas, the planets they join and the pairs that carry them',
          head: ['Yoga', 'Planets', 'Pairs', 'Read as'],
          rows: yogaRows().map(({ yoga, keys }) => [YOGA_LABEL[yoga], YOGA_PLANETS[yoga], listOf(keys.map((k) => (k === '12' ? '12' : `${k} or ${k[1]}${k[0]}`)), 'and'), yogaImpact(yoga) === 'benefic' ? 'Favourable' : 'Marked for care']),
        },
        { kind: 'p', text: RAJ_TEXT },
        { kind: 'note', text: YOGA_NOTE },
      ],
    },
    {
      id: 'example', heading: 'A worked example: 98765 43210', menu: 'Worked example',
      blocks: [
        { kind: 'p', text: `The tool’s input box shows 98765 43210 as its example, and these digits are used here only to show the method. The digits add to ${example.total}, which is the compound number ${example.compoundKey} and root ${example.root}. The nine pairs, in order, are:` },
        {
          kind: 'table', caption: 'The nine pairs of 98765 43210 in order, with the chart’s class',
          head: ['Place', 'Pair', 'Class', 'Named yoga'],
          rows: example.sequence.map((p, i) => [String(i + 1), p.pair.join(''), IMPACT_LABEL[p.impact], p.yoga ? YOGA_LABEL[p.yoga] : 'None']),
        },
        { kind: 'p', text: `That is ${example.pairs.length} distinct pairs: ${tally.benefic} benefic, ${tally.neutral} neutral and ${tally.malefic} malefic. The last ${endingLength} digits ${example.ending.digits.join('')} add to ${example.ending.total}, root ${example.ending.root}, and the last pair is ${example.ending.lastPair.join('')}.` },
        { kind: 'p', text: `The points the tool lists for this number, whatever its score: ${exampleCautions.join(' ')}` },
      ],
    },
    {
      id: 'cautions', heading: 'What the tool cautions about', menu: 'Cautions',
      blocks: [
        { kind: 'p', text: IMPACT_NOTE },
        { kind: 'list', items: [
          'A pair classed malefic in the last four digits is listed as a point to watch, since teachers give the ending the most weight.',
          `A digit used ${overloadAt} times or more is flagged as overloaded; teachers prefer no digit more than three times.`,
          `${runAt} or more of the same digit in a row is read as one planet’s theme pushed too far.`,
          `${manyZerosAt} or more zeros are flagged, since zero is read as amplifying whatever stands beside it, and so is a number that ends in 0.`,
        ] },
        { kind: 'note', text: PAIR_SAFETY },
        { kind: 'note', text: PAIR_SOURCE },
      ],
    },
  ];

  const f14 = pairImpact(1, 4);
  return {
    path: PATHS.mobilePairs,
    family: 'numerology-mobile-pairs',
    title: 'Mobile Number Pair Chart: Meaning of Digit Pairs',
    description: `Every digit pair from 00 to 99 in mobile number numerology, with its class, any named yoga and the reading the tool gives, and how a number is split into pairs.`,
    h1: 'Mobile Number Numerology Pair Chart for Every Digit Pair',
    eyebrow: 'Mobile numerology · Pair chart',
    sub: `${total} pairs, each read as benefic, neutral or malefic`,
    lede: `Mobile number numerology reads every pair of neighbouring digits against a two-digit combination chart and classes it as benefic, neutral or malefic. This page lists all ${total} pairs with the class, any named yoga and the reading the Mobile Number Numerology tool gives, and explains how the tool splits a number into pairs.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Pairs in the chart', value: `${total}, from 00 to 99` },
      { label: 'Classes', value: 'Benefic, neutral and malefic' },
      { label: 'Named yogas', value: String(yogaRows().length) },
      { label: 'A ten-digit number has', value: '9 overlapping pairs' },
    ],
    cta: { to: TOOL.mobile, label: 'Read a mobile number', text: 'Type a number to see every pair in it, its class and reading, the last four digits and, with a date of birth, a score with its working.' },
    sections,
    faqHeading: 'Mobile number pairs: questions people ask',
    faqs: [
      { id: 'mp-meaning', header: 'What do the digit pairs in a mobile number mean in numerology?', body: `The tool reads every pair of neighbouring digits against the two-digit combination chart. Each pair is classed benefic, neutral or malefic and has a short reading from the tradition, built on the two planets the digits stand for. ${IMPACT_NOTE}` },
      { id: 'mp-1441', header: 'What do 14 and 41 mean in mobile number numerology?', body: `The chart classes 14 and 41 as ${classOf(f14)}. ${pairReading(1, 4)}` },
      { id: 'mp-count', header: 'How are the pairs in a mobile number counted?', body: `After a leading +91 or 0 is dropped, every pair of neighbouring digits is read in order, so the pairs overlap. A ten-digit number has nine pairs, and a repeated pair is listed once with the number of times it appears.` },
      { id: 'mp-care', header: 'Which mobile number pairs does the chart mark for care?', body: `The chart classes ${malefic.length} pairs as malefic: ${listOf(malefic.map((k) => (k[0] === k[1] ? k : `${k} or ${k[1]}${k[0]}`)))}. Malefic marks a pair the tradition asks you to be aware of. It is not a forecast.` },
      { id: 'mp-raj', header: 'What is the Raj yog in a mobile number?', body: `The chart calls 1 with 7 a Raj yog, linked with recognition and support from people in authority. ${RAJ_TEXT}` },
      { id: 'mp-forecast', header: 'Does a pair in my mobile number predict anything?', body: `No. ${PAIR_SAFETY}` },
    ],
    source: `${PAIR_SOURCE} The wording for each pair is the one the Mobile Number Numerology tool shows.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: 'Mobile number pair chart', path: PATHS.mobilePairs }],
    related: [
      { to: TOOL.mobile, label: 'Mobile Number Numerology', note: 'Your number pair by pair, with a score' },
      { to: PATHS.compatibility, label: 'Number compatibility chart', note: 'The friendships the score uses for birth numbers' },
      { to: PATHS.compoundChart, label: 'Chaldean compound numbers', note: 'A number’s total is read as a compound too' },
      { to: '/blog/mobile-number-numerology', label: 'Mobile number numerology', note: 'How the method works' },
    ],
    about: { name: 'Mobile number numerology: digit pairs' },
  };
}

// =============================================================================================
// Number compatibility chart
// =============================================================================================

const RELATION_WORD: Readonly<Record<'friend' | 'neutral' | 'enemy', string>> = { friend: 'Friend', neutral: 'Neutral', enemy: 'Unfriendly' };
const REGARD: Readonly<Record<'friend' | 'neutral' | 'enemy', string>> = { friend: 'a friend', neutral: 'neutral', enemy: 'unfriendly' };
const MUTUALS: readonly MutualRelation[] = ['mutual-friends', 'friendly', 'neutral', 'mixed', 'strained', 'opposed'];

/** Unordered pairs of different numbers, with how their planets regard each other both ways. */
export function pairsByMutual(): Record<MutualRelation, [Digit, Digit][]> {
  const out = { 'mutual-friends': [], friendly: [], neutral: [], mixed: [], strained: [], opposed: [] } as Record<MutualRelation, [Digit, Digit][]>;
  for (const a of DIGITS) for (const b of DIGITS) if (a < b) out[pairRelation(a, b).mutual].push([a, b]);
  return out;
}

/** The first pair of numbers whose planets do not regard each other alike, as an example. */
export function firstOneSidedPair(): [Digit, Digit] {
  for (const a of DIGITS) for (const b of DIGITS) if (a < b && RELATION_TABLE[a][b] !== RELATION_TABLE[b][a]) return [a, b];
  throw new Error('The friendship table is symmetric');
}

const numbersWith = (ns: readonly Digit[]): string => (ns.length ? ns.map((d) => `${d} ${PLANET_OF[d]}`).join(', ') : 'none');

const COMPAT_NOTE = 'The friendship table is a tradition’s reading of how the planets regard each other. It is not a verdict on any two people: nothing more follows from a pair of numbers than a preference, and teachers differ on the details.';

export function compatibilityChartPage(): RefPage {
  const byMutual = pairsByMutual();
  const [oa, ob] = firstOneSidedPair();
  const four8 = pairRelation(4, 8);
  const one = relationsOf(1);

  const sections: RefSection[] = [
    {
      id: 'how', heading: 'How the friendly and unfriendly numbers are worked out', menu: 'How it works',
      blocks: [
        { kind: 'p', text: `In Indian numerology each number belongs to a planet: ${DIGITS.map((d) => withPlanet(d)).join(', ')}. The site keeps one table of how each planet regards each other planet, and every tool reads it: the friendly numbers in a Lo Shu report, the harmony of Mulank and Bhagyank, and the fit of a name or mobile number with a date of birth.` },
        { kind: 'p', text: 'For the seven visible planets the table is the natural friendship (naisargika maitri) of the Brihat Parashara Hora Shastra. Rahu and Ketu are not in that list, so the table follows the convention most teachers use: Rahu sides with Mercury, Venus and Saturn, and Ketu with Mars, Venus and Saturn, and each planet returns the same regard to them. Schools differ on these details.' },
        { kind: 'note', text: COMPAT_NOTE },
      ],
    },
    {
      id: 'grid', heading: 'The 9 by 9 chart of friends and unfriendly numbers', menu: 'The chart',
      blocks: [
        { kind: 'p', text: `Read along a row: it shows how the planet of the number at the start of the row regards the planet of each number across the top. The chart is read from row to column, so the two directions can differ. For instance, ${thePlanet(oa)} counts ${thePlanet(ob)} as ${REGARD[RELATION_TABLE[oa][ob]]}, while ${thePlanet(ob)} counts ${thePlanet(oa)} as ${REGARD[RELATION_TABLE[ob][oa]]}.` },
        {
          kind: 'table', caption: 'How the planet of each row’s number regards the planet of each column’s number',
          head: ['Number', ...DIGITS.map((d) => withPlanet(d))],
          rows: DIGITS.map((a) => [withPlanet(a), ...DIGITS.map((b) => (a === b ? 'Same' : RELATION_WORD[RELATION_TABLE[a][b]]))]),
        },
        { kind: 'p', text: 'A number is its own friend. When a Mulank and a Bhagyank are the same number, the tool does not read the table but says that the planet’s qualities are doubled.' },
      ],
    },
    {
      id: 'by-number', heading: 'Friends, neutrals and unfriendly numbers of each number', menu: 'Number by number',
      blocks: [
        { kind: 'p', text: 'The same table, set out one number at a time, as the Lo Shu report lists them for a Mulank. A number’s own planet is left out of its row.' },
        { kind: 'facts', rows: DIGITS.map((n) => {
          const r = relationsOf(n);
          return { label: withPlanet(n), value: `Friends: ${numbersWith(r.friends)}. Neutral: ${numbersWith(r.neutral)}. Unfriendly: ${numbersWith(r.enemies)}.` };
        }) },
      ],
    },
    {
      id: 'meaning', heading: 'What each kind of pairing means', menu: 'What it means',
      blocks: [
        { kind: 'p', text: 'For two different numbers the tool looks at both directions together and gives the pair one of six readings. The counts are of the 36 pairs of two different numbers, whichever way round. A number with itself is read separately.' },
        {
          kind: 'table', caption: 'The six readings of two numbers together, in the tool’s words',
          head: ['Reading', 'What the tool says', 'Number of pairs', 'Example'],
          rows: [
            ...MUTUALS.map((m) => [
              RELATION_TEXT[m].label, RELATION_TEXT[m].text, String(byMutual[m].length),
              byMutual[m].length ? `${byMutual[m][0][0]} with ${byMutual[m][0][1]}` : 'None',
            ]),
            ['Same number', SAME_NUMBER_TEXT, '9 of 81', '4 with 4'],
          ],
        },
        { kind: 'note', text: COMPAT_NOTE },
      ],
    },
    {
      id: 'pages', heading: 'The 81 Mulank and Bhagyank pages', menu: 'The 81 pairs',
      blocks: [
        { kind: 'p', text: 'Each cell opens the reading for one Mulank, the day of birth added down, with one Bhagyank, the whole date added down. Each page shows how the two planets regard each other.' },
        { kind: 'matrix', caption: 'The 81 pages of Mulank with Bhagyank', rowLabel: 'Mulank', colLabel: 'Bhagyank', href: (r, c) => PATHS.pair(r, c) },
      ],
    },
  ];

  return {
    path: PATHS.compatibility,
    family: 'numerology-compatibility',
    title: 'Numerology Compatibility Chart: Friendly Numbers',
    description: 'The 9 by 9 chart of friendly, neutral and unfriendly numbers in Indian numerology, from the planets of 1 to 9, and what each pairing means.',
    h1: 'Number Compatibility Chart: Friendly and Unfriendly Numbers',
    eyebrow: 'Numerology · Compatibility',
    sub: 'How the planets of 1 to 9 regard each other',
    lede: `Indian numerology gives each number from 1 to 9 a planet, and a traditional table says whether each planet counts another as a friend, neutral or unfriendly. This chart shows the whole table, how it reads for each number, and what the tool says for each kind of pairing. It is the tradition’s reading of planetary friendship, not a verdict on any two people.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Numbers', value: '1 to 9, each with a planet' },
      { label: 'Planets', value: DIGITS.map((d) => `${d} ${PLANET_OF[d]}`).join(', ') },
      { label: 'A relation is', value: 'Friend, neutral or unfriendly, read from row to column' },
      { label: 'Pairings of two numbers', value: 'Six readings, plus the same number twice' },
    ],
    cta: { to: TOOL.loshu, label: 'Read your Mulank and Bhagyank', text: 'Enter your date of birth to see how the planets of your Mulank and Bhagyank regard each other, with the friendly numbers for you.' },
    sections,
    faqHeading: 'Number compatibility: questions people ask',
    faqs: [
      { id: 'nc-friends', header: 'Which numbers are friends in numerology?', body: `It depends on the planets. For 1 the Sun counts ${numbersWith(one.friends)} as friends. Each number has its own row in the chart above, and the table is the one every tool on this site reads.` },
      { id: 'nc-48', header: 'Are 4 and 8 compatible in numerology?', body: `The planet of 4 is Rahu and that of 8 is Saturn. Rahu counts Saturn as ${REGARD[RELATION_TABLE[4][8]]} and Saturn counts Rahu as ${REGARD[RELATION_TABLE[8][4]]}, so the tool reads the pair as “${RELATION_TEXT[four8.mutual].label.toLowerCase()}”. ${RELATION_TEXT[four8.mutual].text}` },
      { id: 'nc-enemy', header: 'Which numbers are enemies in numerology?', body: `The table calls the numbers whose planets regard each other unfriendly the enemy numbers. For 1, the unfriendly numbers are ${numbersWith(one.enemies)}. The tool’s own word is unfriendly, and nothing more follows from it than a preference.` },
      { id: 'nc-onesided', header: 'Can a number be a friend one way and not the other?', body: `Yes. The table is read from row to column. The planet of ${oa} counts ${thePlanet(ob)} as ${REGARD[RELATION_TABLE[oa][ob]]}, while the planet of ${ob} counts ${thePlanet(oa)} as ${REGARD[RELATION_TABLE[ob][oa]]}. The tool then reads the pair as ${RELATION_TEXT[pairRelation(oa, ob).mutual].label.toLowerCase()}.` },
      { id: 'nc-verdict', header: 'Does an unfriendly pair of numbers mean two people cannot get on?', body: `No. ${COMPAT_NOTE}` },
      { id: 'nc-source', header: 'Where does the friendship table of numbers come from?', body: 'For the seven visible planets it is the natural friendship of the Brihat Parashara Hora Shastra. Rahu and Ketu are not in that list, so it follows the convention most teachers use. Schools differ, so a change of school means changing this one table.' },
    ],
    source: 'Natural planetary friendship (naisargika maitri) after the Brihat Parashara Hora Shastra, with Rahu and Ketu placed by the convention most teachers use. The wording for each pairing is the one the Numerology Calculator shows.',
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: 'Number compatibility chart', path: PATHS.compatibility }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your Mulank, Bhagyank and friendly numbers' },
      { to: PATHS.pair(4, 8), label: 'Mulank 4 with Bhagyank 8', note: 'One of the 81 pairs' },
      { to: PATHS.mobilePairs, label: 'Mobile number pair chart', note: 'A separate chart of digit pairs' },
      { to: '/blog/numerology-compatibility-life-path', label: 'Numerology compatibility', note: 'How life path numbers are compared' },
    ],
    about: { name: 'Number compatibility in Indian numerology: friendly and unfriendly planets of the numbers 1 to 9' },
  };
}

// =============================================================================================
// Personal Year 2027
// =============================================================================================

export const PERSONAL_YEAR = 2027;
/** The steps after the first figure: 25 gives "2 + 5 = 7". */
const after = (n: number): string => reduceSteps(n).replace(/^\d+ → /, '');
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The personal year the engine gives for a birth month and day on a date in 2027. */
export const personalYearOf = (m: number, d: number, year = PERSONAL_YEAR): Digit =>
  personalCycles({ y: 2000, m, d }, { y: year, m: 1, d: 1 }).year;

export function personalYear2027Page(): RefPage {
  const universal = rootOf(digitSum(PERSONAL_YEAR));
  const yearDigits = String(PERSONAL_YEAR).split('').join(' + ');
  const example = { m: 8, d: 15 };
  const exampleYear = personalYearOf(example.m, example.d);
  const dayDigits = String(example.d).split('').join(' + ');
  const exampleSum = digitSum(example.m) + digitSum(example.d) + digitSum(PERSONAL_YEAR);
  const exampleDays = [1, 2, 3].map((m) => {
    const dr = DIGITS.find((x) => personalYearOf(m, x) === 5)!;
    return `${daysOf(dr)[0]} ${MONTH_NAMES[m - 1]}`;
  });

  const sections: RefSection[] = [
    {
      id: 'method', heading: 'How a personal year is worked out', menu: 'The method',
      blocks: [
        { kind: 'p', text: `The personal year is the birth month and day added to the calendar year, then added down to one digit. The engine adds the digits of the birth month, the digits of the birth day and the digits of the year, and reduces the total. A birth year plays no part. The personal year changes on 1 January in this method, so every person has one personal year for the whole of ${PERSONAL_YEAR}.` },
        { kind: 'facts', rows: [
          { label: 'The year', value: `${yearDigits} = ${digitSum(PERSONAL_YEAR)}, then ${after(digitSum(PERSONAL_YEAR))}, so the universal year ${PERSONAL_YEAR} is ${universal}` },
          { label: 'The personal year', value: `The digits of the month, plus the digits of the day, plus ${digitSum(PERSONAL_YEAR)}, added down to one digit` },
          { label: 'The cycle', value: 'It runs in a nine-year cycle, from 1 for beginnings to 9 for completion' },
        ] },
        { kind: 'p', text: 'Some teachers change the personal year on the birthday instead of on 1 January. This page, like the Life Path calculator, follows the calendar year.' },
      ],
    },
    {
      id: 'table', heading: `Your personal year in ${PERSONAL_YEAR} by birth month and day`, menu: 'Find yours',
      blocks: [
        { kind: 'p', text: 'Find your birth month in the first column and the group that holds your birth day along the top. Days in one group add down to the same digit, so they give the same personal year.' },
        {
          kind: 'table', caption: `Personal year number in ${PERSONAL_YEAR} for every birth month and day`,
          head: ['Birth month', ...DIGITS.map((dr) => `Day ${daysOf(dr).join(', ')}`)],
          rows: MONTH_NAMES.map((name, i) => [name, ...DIGITS.map((dr) => String(personalYearOf(i + 1, dr)))]),
        },
      ],
    },
    {
      id: 'themes', heading: 'The theme of each personal year, 1 to 9', menu: 'Themes',
      blocks: [
        { kind: 'p', text: 'These are themes for reflection, in the words the Life Path calculator uses. They describe the flavour of a period, such as beginning, building or finishing. They are not forecasts, and nothing in them is a promise about health, money or relationships.' },
        {
          kind: 'table', caption: 'Personal year themes, 1 to 9',
          head: ['Personal year', 'Theme', 'Reading'],
          rows: DIGITS.map((n) => [String(n), CYCLE_TEXT[n].keyword, CYCLE_TEXT[n].year]),
        },
      ],
    },
    {
      id: 'example', heading: 'A worked example', menu: 'Worked example',
      blocks: [
        { kind: 'p', text: `Take a birthday on ${example.d} ${MONTH_NAMES[example.m - 1]}. The month gives ${example.m}, the day gives ${dayDigits} = ${digitSum(example.d)}, and ${PERSONAL_YEAR} gives ${digitSum(PERSONAL_YEAR)}. Together: ${example.m} + ${digitSum(example.d)} + ${digitSum(PERSONAL_YEAR)} = ${exampleSum}, then ${after(exampleSum)}. The personal year for ${PERSONAL_YEAR} is ${exampleYear}.` },
        { kind: 'p', text: `The theme of personal year ${exampleYear} is ${lower(CYCLE_TEXT[exampleYear].keyword)}. ${CYCLE_TEXT[exampleYear].year}` },
        { kind: 'note', text: `${FRAME_TRADITION} The personal month and day, which add the calendar month and the day of the month, are in the Life Path calculator.` },
      ],
    },
  ];

  return {
    path: PATHS.personalYear,
    family: 'numerology-personal-year',
    title: `Personal Year Number ${PERSONAL_YEAR}: Find Yours and Read It`,
    description: `Find your numerology personal year for ${PERSONAL_YEAR} from your birth month and day in one table, with the theme of each personal year from 1 to 9 and a worked example.`,
    h1: `Your Personal Year Number in ${PERSONAL_YEAR}, 1 to 9`,
    eyebrow: 'Numerology · Personal year',
    sub: `Universal year ${universal}; find the personal year for your birthday`,
    lede: `Your personal year in ${PERSONAL_YEAR} comes from your birth month and day added to the year ${PERSONAL_YEAR}, then added down to one digit. The year itself adds down to ${universal}, and the table below gives the personal year for every birth month and day. Each personal year has a theme for reflection, not a forecast.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Universal year', value: `${PERSONAL_YEAR} adds down to ${universal}` },
      { label: 'Changes on', value: '1 January' },
      { label: 'Depends on', value: 'Birth month and day, not birth year' },
      { label: 'Cycle', value: 'Nine years, 1 to 9' },
    ],
    cta: { to: TOOL.lifePath, label: 'Find your personal year', text: 'Enter your date of birth to get your personal year, month and day for today, with the working shown.' },
    sections,
    faqHeading: `Personal year ${PERSONAL_YEAR}: questions people ask`,
    faqs: [
      { id: 'py-mine', header: `What is my personal year number in ${PERSONAL_YEAR}?`, body: `Add the digits of your birth month, the digits of your birth day and the digits of ${PERSONAL_YEAR}, then add the total down to one digit. The table above gives the answer for every birth month and day, and the Life Path calculator works it out from your date of birth.` },
      { id: 'py-universal', header: `What is the universal year for ${PERSONAL_YEAR}?`, body: `The digits of ${PERSONAL_YEAR} add to ${digitSum(PERSONAL_YEAR)}, which adds down to ${universal}. Everyone shares that universal year, and each person’s personal year adds their own birth month and day to it.` },
      { id: 'py-change', header: `Does the personal year change on 1 January or on my birthday in ${PERSONAL_YEAR}?`, body: `On 1 January in this method, because it uses the calendar year, so one personal year covers all of ${PERSONAL_YEAR}. Some teachers change it on the birthday instead. The table follows the calendar year, as the Life Path calculator does.` },
      { id: 'py-five', header: `What does personal year 5 mean in ${PERSONAL_YEAR}?`, body: `Personal year 5 is read as ${lower(CYCLE_TEXT[5].keyword)}. ${CYCLE_TEXT[5].year} Birthdays that give a 5 in ${PERSONAL_YEAR} include ${listOf(exampleDays)}. It is a theme for reflection, not a forecast.` },
      { id: 'py-themes', header: `What do the personal year numbers 1 to 9 mean in ${PERSONAL_YEAR}?`, body: `The themes are ${DIGITS.map((n) => `${n} for ${lower(CYCLE_TEXT[n].keyword)}`).join(', ')}. Each is a theme for reflection in the words the Life Path calculator uses, and none is a forecast.` },
      { id: 'py-forecast', header: `Does my personal year number predict ${PERSONAL_YEAR}?`, body: `No. A personal year describes the flavour of a period, such as beginning, building or finishing, and gives something to reflect on. It makes no promise about health, money or relationships, and the same number comes round every nine years.` },
    ],
    source: 'The personal year follows the Life Path calculator: the birth month and day added to the calendar year, reduced to one digit. The themes are the ones the Life Path calculator shows.',
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Personal year ${PERSONAL_YEAR}`, path: PATHS.personalYear }],
    related: [
      { to: TOOL.lifePath, label: 'Life Path Number Calculator', note: 'Your personal year, month and day' },
      { to: TOOL.numerology, label: 'Numerology Calculator', note: 'Life path, Lo Shu grid and personal year together' },
      { to: PATHS.kua, label: 'Kua number', note: 'Another number worked from the year' },
      { to: '/blog/life-path-number-guide-2026', label: 'Life path number guide', note: 'How the Western numbers are worked out' },
    ],
    about: { name: `Personal year ${PERSONAL_YEAR} in numerology (a number worked from the birth month and day)` },
  };
}

// =============================================================================================
// Kua number
// =============================================================================================

export const KUA_FROM = 1950;
export const KUA_TO = 2030;
export const KUA_YEARS: readonly number[] = Array.from({ length: KUA_TO - KUA_FROM + 1 }, (_, i) => KUA_FROM + i);

/** The engine's Kua for a year of birth, read from the middle of the year so the February rule never applies. */
export const kuaFor = (year: number, gender: Gender) => kua({ y: year, m: 6, d: 15 }, gender);
const kuaCell = (year: number, gender: Gender): string => {
  const k = kuaFor(year, gender);
  return k.raw === 5 ? `${k.mansion} (from 5)` : String(k.mansion);
};

const KUA_ERAS: [number, number][] = [[1950, 1969], [1970, 1989], [1990, 2009], [2010, 2030]];
const KUA_ORDER = ['shengQi', 'tianYi', 'yanNian', 'fuWei'] as const;
const KUA_NUMBERS = DIGITS.filter((d) => d !== 5);

/** A year of birth whose Kua is the given mansion for a man, for showing its four directions. */
const yearFor = (mansion: number): number => KUA_YEARS.find((y) => kuaFor(y, 'male').mansion === mansion)!;

export function kuaNumberPage(): RefPage {
  const m1990 = kuaFor(1990, 'male');
  const f1990 = kuaFor(1990, 'female');
  const early = kua({ y: 1990, m: 1, d: 20 }, 'male');
  const earlyAlt = early.solarYearAlternative!;
  const rootOf1990 = rootOf(digitSum(1990));

  const sections: RefSection[] = [
    {
      id: 'rule', heading: 'How the Kua number is worked out', menu: 'The rule',
      blocks: [
        { kind: 'p', text: 'The Kua number comes from the year of birth and the gender, and it is used in the Eight Mansions school of feng shui. The Numerology Calculator works it out like this.' },
        { kind: 'list', ordered: true, items: [
          'Take the calendar year of birth, for example 1990.',
          `Add its digits down to one digit: 1 + 9 + 9 + 0 = ${reduceSteps(digitSum(1990))}.`,
          `For a man, take 11 minus that digit. For a woman, take 4 plus that digit. Add the result down to one digit again if it has two.`,
          'A result of 5 has no direction of its own, so it is read as 2 for a man and 8 for a woman.',
        ] },
        { kind: 'p', text: `For a man born in 1990 the year gives ${rootOf1990}, and 11 − ${rootOf1990} = ${11 - rootOf1990}, which adds down to ${m1990.raw}: Kua ${m1990.mansion}. For a woman born in 1990, 4 + ${rootOf1990} = ${4 + rootOf1990}, which adds down to ${f1990.raw}${f1990.raw === 5 ? `, read as ${f1990.mansion}` : ''}: Kua ${f1990.mansion}.` },
        { kind: 'p', text: 'Years from 2000 use the same rule, with no separate formula. The digit-sum method gives the same result as the rules with the last two digits that books quote for years before and after 2000.' },
      ],
    },
    {
      id: 'chart', heading: `Kua number by year of birth, ${KUA_FROM} to ${KUA_TO}`, menu: 'Kua by year',
      blocks: [
        { kind: 'p', text: 'A number marked “from 5” came out as 5 and was read as 2 for a man or 8 for a woman. The years are calendar years: for a birth from 1 January to 3 February, see the section on the year boundary below.' },
        ...KUA_ERAS.map(([from, to]): RefBlock => ({
          kind: 'table', caption: `Kua number for births in ${from} to ${to}`,
          head: ['Year of birth', 'Man', 'Woman'],
          rows: KUA_YEARS.filter((y) => y >= from && y <= to).map((y) => [String(y), kuaCell(y, 'male'), kuaCell(y, 'female')]),
        })),
      ],
    },
    {
      id: 'meaning', heading: 'What each Kua number is read as', menu: 'What it means',
      blocks: [
        { kind: 'p', text: `${KUA_GROUP_TEXT.east} ${KUA_GROUP_TEXT.west}` },
        {
          kind: 'table', caption: 'Kua numbers 1 to 9 without 5, with the group and the reading',
          head: ['Kua', 'Group', 'Reading'],
          rows: KUA_NUMBERS.map((k) => [String(k), kuaFor(yearFor(k), 'male').group === 'east' ? 'East' : 'West', KUA_TEXT[k as Exclude<Digit, 5>]]),
        },
        { kind: 'note', text: FRAME_TRADITION },
      ],
    },
    {
      id: 'directions', heading: 'The four favourable directions of each Kua', menu: 'Directions',
      blocks: [
        { kind: 'p', text: 'Eight Mansions gives each Kua four favourable directions. The Numerology Calculator lists them with what each is traditionally used for.' },
        {
          kind: 'table', caption: 'Favourable directions for each Kua number',
          head: ['Kua', ...KUA_ORDER.map((k) => `${KUA_DIRECTION_TEXT[k].name}, ${KUA_DIRECTION_TEXT[k].english}`)],
          rows: KUA_NUMBERS.map((k) => {
            const d = kuaFor(yearFor(k), 'male').directions;
            return [String(k), ...KUA_ORDER.map((key) => DIRECTION_NAME[d[key]])];
          }),
        },
        { kind: 'list', items: KUA_ORDER.map((k) => `${KUA_DIRECTION_TEXT[k].name}, ${KUA_DIRECTION_TEXT[k].english}: ${KUA_DIRECTION_TEXT[k].use}`) },
      ],
    },
    {
      id: 'boundary', heading: 'The year boundary for January and early February births', menu: 'Year boundary',
      blocks: [
        { kind: 'p', text: 'This site follows the calendar-year rule, the method widely taught in India alongside the Lo Shu grid: the year is the year printed on the birth date. Feng shui teachers who count the Chinese solar year start the year on 4 February, so for a birth before 4 February they use the year before.' },
        { kind: 'p', text: `The two can differ for every birth from 1 January to 3 February. A man born on 20 January 1990 has Kua ${early.mansion} by the calendar year and Kua ${earlyAlt.mansion} by the solar year, which uses ${earlyAlt.year}. To read a Kua the solar-year way, take the previous year’s row in the chart above. The Numerology Calculator tells you when a birth date is one of these.` },
      ],
    },
    {
      id: 'loshu', heading: 'How the Numerology Calculator uses the Kua number', menu: 'In the Lo Shu grid',
      blocks: [
        { kind: 'p', text: 'When a gender is given, the calculator writes the Kua number into the Lo Shu grid as an extra number, beside the Mulank and Bhagyank. A Kua of 5 is written as 2 or 8, the number it is read as. So a number missing from the digits of a date can be supplied by the Kua.' },
        { kind: 'p', text: 'The report also shows the Kua’s trigram and element, its reading and its four favourable directions. The missing and repeated number pages count only the date digits with the Mulank and Bhagyank, because a Kua needs a gender as well as a year.' },
      ],
    },
  ];

  return {
    path: PATHS.kua,
    family: 'numerology-kua',
    title: 'Kua Number Chart by Year of Birth, 1950 to 2030',
    description: `Find your Kua number from your year of birth for a man or a woman, 1950 to 2030, with the rule, what each Kua means and its four favourable directions.`,
    h1: 'Kua Number by Year of Birth for Men and Women',
    eyebrow: 'Feng shui · Eight Mansions',
    sub: `Years ${KUA_FROM} to ${KUA_TO}, with the rule and the directions`,
    lede: `Your Kua number comes from the calendar year you were born and your gender: the year’s digits are added down, then taken from 11 for a man or added to 4 for a woman. A result of 5 is read as 2 for a man and 8 for a woman. The chart gives the Kua for every year from ${KUA_FROM} to ${KUA_TO}, with the reading and directions of each.`,
    lastReviewed: REVIEWED,
    glance: [
      { label: 'Man', value: '11 minus the digit of the birth year' },
      { label: 'Woman', value: '4 plus the digit of the birth year' },
      { label: 'A result of 5', value: 'Read as 2 for a man, 8 for a woman' },
      { label: 'Year used', value: 'The calendar year of birth' },
    ],
    cta: { to: TOOL.loshu, label: 'Find your Kua number', text: 'Enter your date of birth and gender to get your Kua with its working, directions and place in your Lo Shu grid.' },
    sections,
    faqHeading: 'Kua number: questions people ask',
    faqs: [
      { id: 'kua-what', header: 'What is the Kua number?', body: `The Kua number is a number from 1 to 9, without 5, worked from the year of birth and gender. It belongs to a trigram and an element, and it gives four favourable directions in the Eight Mansions school of feng shui.` },
      { id: 'kua-formula', header: 'How is the Kua number calculated for a man and for a woman?', body: 'Add the digits of the year of birth down to one digit. For a man take 11 minus that digit, and for a woman take 4 plus that digit, then add the result down again if it has two digits. A 5 is read as 2 for a man and 8 for a woman.' },
      { id: 'kua-1990', header: 'What is the Kua number for a female born in 1990?', body: `The digits of 1990 add down to ${rootOf1990}, and 4 + ${rootOf1990} = ${4 + rootOf1990}, which adds down to ${f1990.raw}. A woman’s 5 is read as 8, so her Kua is ${f1990.mansion}. A man born in 1990 has Kua ${m1990.mansion}.` },
      { id: 'kua-five', header: 'Why is a Kua number of 5 read as 2 or 8?', body: 'Eight Mansions has no direction of its own for 5, so the rule reads it as 2 for a man and 8 for a woman. The calculator shows “from 5” beside such a result, and writes the number it is read as into the Lo Shu grid.' },
      { id: 'kua-feb', header: 'Does the Kua number use the Chinese new year?', body: `Not on this site. It uses the calendar year, the method widely taught in India with the Lo Shu grid. Teachers who count the Chinese solar year, which starts on 4 February, use the year before for births from 1 January to 3 February, and may get a different Kua.` },
      { id: 'kua-2000', header: 'Is the Kua rule different for people born after 2000?', body: 'No. The digit-sum rule works for every year. It gives the same result as the separate last-two-digit rules that books quote for births before and after 2000, so one method covers both.' },
    ],
    source: 'The rule is the one the Numerology Calculator uses: the digits of the calendar year of birth added down, then 11 minus that digit for a man or 4 plus it for a woman. The directions are the four favourable directions of the Eight Mansions school of feng shui.',
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: 'Kua number', path: PATHS.kua }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your Kua, directions and grid' },
      { to: PATHS.missing(5), label: 'Missing number 5', note: 'A grid number the Kua can supply' },
      { to: PATHS.personalYear, label: `Personal year ${PERSONAL_YEAR}`, note: 'Another number worked from the year' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
      { to: '/blog/vastu-shastra-basics', label: 'Vastu shastra basics', note: 'Directions in the home' },
    ],
    about: { name: 'Kua number (Eight Mansions feng shui)' },
  };
}

export const CHART_ENTRIES: RefEntry[] = [
  { path: PATHS.mobilePairs, family: 'numerology-mobile-pairs', build: mobilePairChartPage },
  { path: PATHS.compatibility, family: 'numerology-compatibility', build: compatibilityChartPage },
  { path: PATHS.personalYear, family: 'numerology-personal-year', build: personalYear2027Page },
  { path: PATHS.kua, family: 'numerology-kua', build: kuaNumberPage },
];
