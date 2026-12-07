/**
 * Reference pages for each Mulank, the number of the day of the month a person was born on, read
 * through its planet. Everything comes from the data and the engine the Lo Shu calculator itself
 * uses (the table of numbers, the planetary friendships, the pair tables, the life-area texts and
 * the Vivah Mulank rule), so a page and the tool never disagree.
 */
import {
  AREA_IDS, DIGITS, LOSHU_LAYOUT, PLANET_OF, favourableDates, mulankMaha, pairRelation, relationsOf, vivahYear,
  type Digit, type Relation, type YMD,
} from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { NUMBER_TRAIT } from '@/data/numerology/westernText';
import { RELATION_TEXT, SAME_NUMBER_TEXT } from '@/data/numerology/loshuText';
import { AREA_NUMBER_TEXT, AREA_TEXT, GEM_NOTE, HEALTH_NOTE, REMEDY_TEXT } from '@/data/numerology/lifeAreaText';
import { FAVOURABLE_NOTE } from '@/data/numerology/dashaText';
import { LINEAGE, MARRIAGE_LEDE, MARRIAGE_SOURCE, MONEY_NOTE, MONEY_NUMBER_TEXT, MONEY_SOURCE, marriageRule } from '@/data/numerology/extrasText';
import { PAIR_TIPS } from '@/data/numerology/pairTips';
import type { RefBlock, RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, NODE_WEEKDAY, PATHS, REVIEWED, TOOL, ThePlanet, badgeOf, dayList, daysOf, listOf,
  lower, mulankWorking, ordinal, planets, thePlanet, weekdayOf,
} from './common';

// ---------------------------------------------------------------------------------------------
// Pieces the Bhagyank and pair pages use as well
// ---------------------------------------------------------------------------------------------

/** How one planet regards another, in the words the tool uses. */
export const relationWord = (r: Relation): string => (r === 'enemy' ? 'unfriendly' : r);

/** "the top row, left column" for a number's cell of the Lo Shu square. */
export function cellOf(n: Digit): string {
  const row = LOSHU_LAYOUT.findIndex((r) => r.includes(n));
  const col = LOSHU_LAYOUT[row].indexOf(n);
  return `the ${['top', 'middle', 'bottom'][row]} row, ${['left', 'centre', 'right'][col]} column`;
}

/** The weekday of a number's planet in a sentence; Rahu and Ketu borrow one. */
export const weekdayShort = (n: Digit): string => NUMBERS[n].day ?? `${NODE_WEEKDAY[n]} (borrowed, as ${PLANET_OF[n]} has no weekday of its own)`;

/** The nine Mulank-and-Bhagyank pairs' lines of work for one number, most often named first. */
function rankedWork(pairs: readonly Digit[][]): { line: string; count: number }[] {
  const counts = new Map<string, { line: string; count: number }>();
  for (const [m, b] of pairs) {
    for (const line of PAIR_TIPS[m as Digit][b as Digit].work) {
      const key = line.toLowerCase();
      const hit = counts.get(key);
      if (hit) hit.count += 1; else counts.set(key, { line, count: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count);
}
/** Lines of work the pair tables give with a Mulank, across its nine Bhagyank pairings. */
export const workOfMulank = (m: Digit) => rankedWork(DIGITS.map((b) => [m, b]));
/** Lines of work the pair tables give with a Bhagyank, across its nine Mulank pairings. */
export const workOfBhagyank = (b: Digit) => rankedWork(DIGITS.map((m) => [m, b]));

/** The tool's wording for how two planets regard each other, for a pair of numbers. */
export function mutualText(m: Digit, b: Digit): { label: string; text: string } {
  return m === b ? { label: 'The same number', text: SAME_NUMBER_TEXT } : RELATION_TEXT[pairRelation(m, b).mutual];
}

const wordsOf = (xs: readonly string[], limit: number): string => listOf(xs.slice(0, limit).map(lower));

// ---------------------------------------------------------------------------------------------
// Mulank page
// ---------------------------------------------------------------------------------------------

const GEM_STONE_NOTE = GEM_NOTE;
const FRIENDSHIP_NOTE = 'The friendships follow the Brihat Parashara Hora Shastra for the seven visible planets. Rahu and Ketu have no row there, so the table uses the convention most teachers follow, and schools differ on these details.';

export function mulankPage(n: Digit): RefPage {
  const info = NUMBERS[n];
  const days = daysOf(n);
  const rel = relationsOf(n);
  const dates = favourableDates(n);
  const work = workOfMulank(n);
  const career = AREA_NUMBER_TEXT.career[n];
  const money = n === 5 || n === 6 ? MONEY_NUMBER_TEXT[n] : null;
  const friendNumbers = [n, ...rel.friends].sort((a, b) => a - b);
  const sample = { y: 1990, m: 3, d: days[0] } satisfies YMD;
  const maha = mulankMaha(sample);
  const year = vivahYear(sample, 2028);
  const twoDigit = days.filter((d) => d > 9);
  const marriage = marriageRule(n);

  const relationRows = [
    ...rel.friends.map((d) => ({ d, word: 'Friend' })),
    ...rel.neutral.map((d) => ({ d, word: 'Neutral' })),
    ...rel.enemies.map((d) => ({ d, word: 'Unfriendly' })),
  ];

  const areaRows = AREA_IDS.flatMap((area) => {
    const t = AREA_NUMBER_TEXT[area][n];
    return t ? [{ area, t }] : [];
  });
  const hasHealth = !!AREA_NUMBER_TEXT.health[n];

  const sections: RefSection[] = [
    {
      id: 'meaning', heading: `What Mulank ${n} means`, menu: 'Meaning',
      blocks: [
        { kind: 'p', text: info.strength },
        { kind: 'p', text: info.growthEdge },
        { kind: 'p', text: `In Western numerology the number ${n} is described as ${NUMBER_TRAIT[n]}. Indian numerology reads it through ${thePlanet(n)}${info.sanskrit === info.planet ? '' : `, called ${info.sanskrit} in Sanskrit`}, which is why the Mulank is always named with its planet.` },
        { kind: 'square', mark: [n], caption: `The Lo Shu square. ${n} sits in ${cellOf(n)}.` },
      ],
    },
    {
      id: 'how', heading: `How Mulank ${n} is worked out`, menu: 'How it is worked out',
      blocks: [
        { kind: 'p', text: `The Mulank is the day of the month you were born on, added down to one digit. It is also called the Driver number, the psychic number or the birth number. Only the day counts: the month and the year do not change it. The days that add down to ${n} are the ${dayList(n, 'and')}.` },
        { kind: 'table', caption: `Days of the month that give Mulank ${n}`, head: ['Day', 'Working'], rows: days.map((d) => [ordinal(d), `${mulankWorking(d)}${d > 9 ? '' : ', already one digit'}`]) },
        { kind: 'p', text: `${twoDigit.length ? `A day such as the ${ordinal(twoDigit[twoDigit.length - 1])} is added once or twice until one digit is left.` : `Every day of this Mulank is a single digit, so it needs no adding.`} Mulank ${n} is then read beside the Bhagyank, which comes from the whole date of birth.` },
      ],
    },
    {
      id: 'friends', heading: `Friendly and unfriendly numbers for Mulank ${n}`, menu: 'Friendly numbers',
      blocks: [
        { kind: 'p', text: `Each number belongs to a planet, and the tradition says how one planet regards another. ${ThePlanet(n)} counts ${listOf(rel.friends.map((d) => `${d} (${PLANET_OF[d]})`))} as ${rel.friends.length === 1 ? 'a friend' : 'friends'}${rel.neutral.length ? `, is neutral to ${listOf(rel.neutral.map((d) => `${d} (${PLANET_OF[d]})`))}` : ''}${rel.enemies.length ? ` and counts ${listOf(rel.enemies.map((d) => `${d} (${PLANET_OF[d]})`))} as unfriendly` : ''}.` },
        {
          kind: 'table', caption: `How ${thePlanet(n)} regards the other eight numbers`, head: ['Number', 'Planet', 'Relation'],
          rows: relationRows.map(({ d, word }) => [`Mulank ${d}`, PLANET_OF[d], word]),
          links: relationRows.map(({ d }) => PATHS.mulank(d)),
        },
        { kind: 'note', text: FRIENDSHIP_NOTE },
      ],
    },
    {
      id: 'dates', heading: `Favourable dates and weekday for Mulank ${n}`, menu: 'Dates',
      blocks: [
        { kind: 'facts', rows: [
          { label: 'Favourable numbers', value: friendNumbers.map((d) => `${d} (${PLANET_OF[d]})`).join(', ') },
          { label: 'Dates that add down to your own number', value: dates.own.join(', ') },
          { label: 'Dates that add down to a friendly number', value: dates.friendly.filter((d) => !dates.own.includes(d)).join(', ') },
          { label: 'Favourable weekday', value: weekdayOf(n) },
        ] },
        { kind: 'note', text: FAVOURABLE_NOTE },
      ],
    },
    {
      id: 'planet', heading: `Colours, stone and mantra of Mulank ${n}`, menu: 'Colours and stone',
      blocks: [
        { kind: 'facts', rows: [
          { label: 'Planet', value: info.sanskrit === info.planet ? info.planet : `${info.planet} (${info.sanskrit})` },
          { label: 'Colours', value: info.colours.join(', ') },
          { label: 'Gemstone linked with the planet', value: info.gemstone },
          { label: 'Mantra', value: info.mantra },
          { label: 'Charity', value: REMEDY_TEXT[n].charity },
          { label: 'Observance', value: REMEDY_TEXT[n].observance },
        ] },
        { kind: 'note', text: `${GEM_STONE_NOTE} The charity and observance are customs of the tradition to try, not promises.` },
      ],
    },
    {
      id: 'work', heading: `Work for Mulank ${n}`, menu: 'Work',
      blocks: [
        { kind: 'p', text: `The pair tables give lines of work for each Mulank with each Bhagyank. Across the nine pairs of Mulank ${n}, these are named most often, in this order, with the number of pairs that name each in brackets.` },
        { kind: 'list', items: work.slice(0, 10).map((w) => `${w.line} (${w.count} of 9)`) },
        ...(career ? [{ kind: 'p' as const, text: `For career in general the tradition reads ${planets(n)} number as ${lower(career.role)}. ${career.gives.replace(/^[^.]*\. /, '')} ${career.habit}` }] : []),
      ],
    },
    ...(areaRows.some((a) => a.area !== 'career') || money ? [{
      id: 'life', heading: `Relationships, energy and money for Mulank ${n}`, menu: 'Daily life',
      blocks: [
        { kind: 'p', text: `The tradition links each area of life with a handful of numbers, and gives one practical step for building each. These are the areas in which ${n} is one of them.` },
        { kind: 'facts', rows: [
          ...areaRows.filter((a) => a.area !== 'career').map(({ area, t }) => ({ label: `${AREA_TEXT[area].name}: ${lower(t.role)}`, value: `${t.gives.replace(/^[^.]*\. /, '')} ${t.habit}` })),
          ...(money ? [{ label: `Money: ${lower(money.role)}`, value: `${money.gives.replace(/^[^.]*\. /, '')} ${money.habit}` }] : []),
        ] },
        ...(money ? [{ kind: 'note' as const, text: `${MONEY_SOURCE} ${MONEY_NOTE}` }] : []),
        ...(hasHealth ? [{ kind: 'note' as const, text: HEALTH_NOTE }] : []),
      ] as RefBlock[],
    }] : []),
    {
      id: 'marriage', heading: `Marriage years for Mulank ${n}`, menu: 'Marriage',
      blocks: [
        { kind: 'p', text: `${marriage} ${MARRIAGE_LEDE.replace(/^[^.]*\. /, '')}` },
        { kind: 'p', text: `For example, for someone born on the ${ordinal(sample.d)} of March, the Mulank Maha is worked out as ${maha.working}, which gives ${maha.value}. For 2028, ${year.working}. ${year.vivah} ${year.match ? 'is' : 'is not'} in Mulank ${n}’s list, so 2028 ${year.match ? 'is' : 'is not'} a marriage year by this method.` },
        { kind: 'note', text: MARRIAGE_SOURCE },
      ],
    },
    {
      id: 'pairs', heading: `Mulank ${n} with each Bhagyank`, menu: 'With each Bhagyank',
      blocks: [
        { kind: 'p', text: `Each page below reads Mulank ${n} with one Bhagyank: the planets and how they regard each other, and the numbers, dates, colours, stones, work and name totals the pair tables give.` },
        {
          kind: 'table', caption: `Mulank ${n} with each Bhagyank`, head: ['Bhagyank', 'Planet', 'How the two planets stand'],
          rows: DIGITS.map((b) => [`Mulank ${n} with Bhagyank ${b}`, PLANET_OF[b], mutualText(n, b).label]),
          links: DIGITS.map((b) => PATHS.pair(n, b)),
        },
      ],
    },
    {
      id: 'other-numbers', heading: 'The other Mulank pages', menu: 'Other numbers',
      blocks: [
        { kind: 'links', items: [
          { to: PATHS.bhagyank(n), label: `Bhagyank ${n}`, note: 'The same number from the whole date of birth' },
          { to: PATHS.missing(n), label: `Missing number ${n}`, note: 'In the Lo Shu grid' },
          { to: PATHS.repeated(n), label: `Number ${n} repeated`, note: 'In the Lo Shu grid' },
          ...DIGITS.filter((d) => d !== n).map((d): RefLink => ({ to: PATHS.mulank(d), label: `Mulank ${d}`, note: `${PLANET_OF[d]}, born on the ${dayList(d, 'or')}` })),
        ] },
      ],
    },
  ];

  return {
    path: PATHS.mulank(n),
    family: 'numerology-mulank',
    title: `Mulank ${n}: Meaning, Lucky Numbers, Colours & Career`,
    description: `Mulank ${n} is for people born on the ${dayList(n, 'or')}, ruled by ${info.planet}. Its friendly numbers, favourable dates, colours, stone, work and marriage years.`,
    h1: `Mulank ${n}: ${planets(n)} number, born on the ${dayList(n, 'or')}`,
    eyebrow: 'Numerology · Mulank',
    sub: `${info.planet} · ${info.keyword}`,
    lede: `Mulank ${n} belongs to people born on the ${dayList(n, 'or')} of any month. It is also called the Driver, psychic or birth number, and ${thePlanet(n)} rules it. ${info.strength}`,
    lastReviewed: REVIEWED,
    badge: badgeOf(n),
    glance: [
      { label: 'Born on', value: `The ${dayList(n, 'or')}` },
      { label: 'Planet', value: info.sanskrit === info.planet ? info.planet : `${info.planet} (${info.sanskrit})` },
      { label: 'Stands for', value: info.keyword },
      { label: 'Friendly numbers', value: friendNumbers.join(', ') },
      { label: 'Weekday', value: weekdayOf(n) },
      { label: 'Colours', value: info.colours.join(', ') },
      { label: 'Mantra', value: info.mantra },
    ],
    cta: { to: TOOL.loshu, label: 'Find your Mulank and Bhagyank', text: `Enter your date of birth to see your own Mulank and Bhagyank, your Lo Shu grid, and the numbers, dates and marriage years that go with your pair.` },
    sections,
    faqHeading: `Mulank ${n}: questions people ask`,
    faqs: [
      { id: `mu${n}-driver`, header: `Is Mulank ${n} the same as the driver number or psychic number ${n}?`, body: `Yes. Mulank, Driver number, psychic number and birth number are different names for one number: the day of the month you were born on, added down to one digit. Mulank ${n} belongs to the ${dayList(n, 'or')} of any month, and ${thePlanet(n)} rules it. The month and year do not change it.` },
      { id: `mu${n}-lucky`, header: `What is the lucky number for Mulank ${n}?`, body: `Teachers count ${listOf(friendNumbers)} as favourable for Mulank ${n}, because ${thePlanet(n)} regards those planets as friends. Dates that add down to them are the ${listOf(dates.friendly.map(ordinal))}. This is a preference of the tradition, following the friendship table, and not a forecast.` },
      { id: `mu${n}-colour`, header: `What are the lucky colours for Mulank ${n}?`, body: `The tradition links Mulank ${n} with ${listOf(info.colours.map(lower))}, the colours of ${thePlanet(n)}, and with ${weekdayShort(n)}. Its stone is ${lower(info.gemstone)}, and teachers advise asking a qualified astrologer before wearing any stone. Colours are a custom to try, not a promise.` },
      { id: `mu${n}-career`, header: `Which career suits Mulank ${n}?`, body: `Across the nine Bhagyank pairings of Mulank ${n}, the pair tables name ${wordsOf(work.map((w) => w.line), 6)} most often.${career ? ` Tradition also links ${planets(n)} number with ${lower(career.role)}.` : ''} These are lines of work the tradition favours, not a limit on what anyone can choose.` },
      { id: `mu${n}-marriage`, header: `Which years favour marriage for Mulank ${n}?`, body: `${marriage} A year’s Vivah Mulank comes from the year plus your Mulank and birth month, added down to one digit. It is ${LINEAGE}, not a classical text, and a favourable year is an opening, not a promise.` },
      { id: `mu${n}-bhagyank`, header: `Which Bhagyank goes with Mulank ${n} most easily?`, body: `The Bhagyank pairings where the two planets are friendly on both sides, or friendly on one and neutral on the other, are ${listOf(DIGITS.filter((b) => ['mutual-friends', 'friendly'].includes(b === n ? 'mutual-friends' : pairRelation(n, b).mutual)))}. Tradition reads these as the easiest to hold together. Every other pairing has its own page with the same tables.` },
    ],
    source: `The planet, colours, stone and mantra come from the site’s table of the nine numbers. ${FRIENDSHIP_NOTE} The work lines are from the pair tables of ${LINEAGE}. Marriage years are ${LINEAGE}, used as taught.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Mulank ${n}`, path: PATHS.mulank(n) }],
    related: [
      { to: TOOL.loshu, label: 'Lo Shu Grid Calculator', note: 'Your Mulank, Bhagyank and grid from your date of birth' },
      { to: PATHS.bhagyank(n), label: `Bhagyank ${n}`, note: 'The same number from the whole date' },
      { to: PATHS.pair(n, n), label: `Mulank ${n} with Bhagyank ${n}`, note: 'The same number twice' },
      { to: PATHS.missing(n), label: `Missing number ${n}`, note: 'What it means when the grid lacks it' },
      { to: PATHS.compatibility, label: 'Number compatibility chart', note: 'Every number’s friends in one table' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: 'Numerology', sameAs: 'https://en.wikipedia.org/wiki/Numerology' },
  };
}

export const MULANK_ENTRIES: RefEntry[] = DIGITS.map((n) => ({ path: PATHS.mulank(n), family: 'numerology-mulank', build: () => mulankPage(n) }));
