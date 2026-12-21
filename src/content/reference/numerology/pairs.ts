/**
 * Reference pages for the 81 Mulank and Bhagyank pairs (Driver with Conductor). Each page is built
 * from the pair's own row of the pair tables, from the planetary friendship table and from the
 * same engine functions the Numerology Calculator uses, so the page and the tool cannot disagree.
 */
import {
  DIGITS, PLANET_OF, carefulNumbers, pairRelation, relationsOf, rootOf, type Digit, type Relation,
} from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { RELATION_TEXT } from '@/data/numerology/loshuText';
import {
  CAREFUL_NONE, CAREFUL_TIER_TEXT, GEM_NOTE, weekdaysOf,
} from '@/data/numerology/lifeAreaText';
import { LINEAGE, nameBest } from '@/data/numerology/extrasText';
import {
  PAIR_INTRO, PAIR_LABEL, PAIR_NONE, nameRoots, numbersWithPlanets, pairTips,
} from '@/data/numerology/pairTips';
import type { RefBlock, RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, ThePlanet, badgeOf, bhagyankWorking, dayList, listOf, longDate,
  lower, mulankWorking, ordinal, planets, thePlanet,
} from './common';
import { STATS_RANGES, pairKey, pairStats } from './gridStats';
import { mutualText, relationWord } from './mulank';

const MARRIAGE_NOTE = 'A favourable year is an opening, not a promise: a marriage rests on two people, their families and their choices.';
/** The fixed attribution sentence the pages carry for a lineage teaching, worded as the Mulank page has it. */
const ATTRIBUTION = `This method is ${LINEAGE}, used here exactly as taught; it is not from a classical text.`;

/** Said once on each page, so the questions below it do not each repeat it. */
const FAVOUR_NOTE = 'These show what the tradition favours, not a limit on any choice.';

/** One decimal place: a pair is about 1 date in 81, so whole percentages would all read 1%. */
const pct = (part: number, whole: number): string => `${((part / whole) * 100).toFixed(1)}%`;

/** The reading of a mutual relation as a short phrase for a sentence, taken from the tool's own text. */
const relationMeaning = (r: keyof typeof RELATION_TEXT): string => lower(RELATION_TEXT[r].text.replace(/^.*?Tradition reads this as /, '').replace(/\.$/, ''));

const regard = (r: Relation): string => (r === 'friend' ? 'a friend' : relationWord(r));

const orNone = (xs: readonly (string | number)[]) => (xs.length ? xs.join(', ') : PAIR_NONE);

/** A list cut to `limit` entries for a short answer, with the number left out. */
const capped = (xs: readonly (string | number)[], limit: number): string =>
  (xs.length > limit ? `${xs.slice(0, limit).join(', ')} and ${xs.length - limit} more` : listOf(xs));

/** The dates of a list grouped by the number each adds down to: "1 (1, 10, 19), 6 (6, 15)". */
function datesByRoot(dates: readonly number[]): string {
  const groups = new Map<Digit, number[]>();
  for (const d of dates) groups.set(rootOf(d), [...(groups.get(rootOf(d)) ?? []), d]);
  return [...groups].sort((a, b) => a[0] - b[0]).map(([root, ds]) => `${root} (${ds.join(', ')})`).join(', ');
}

export function pairPage(m: Digit, b: Digit): RefPage {
  const mi = NUMBERS[m];
  const bi = NUMBERS[b];
  const tips = pairTips(m, b);
  const rel = pairRelation(m, b);
  const same = m === b;
  const mutual = mutualText(m, b);
  const careful = carefulNumbers(m, b);
  const differs = careful.numbers.filter((c) => tips.numbers.includes(c.digit)).map((c) => `${c.digit} (${PLANET_OF[c.digit]})`);
  // How each of the other numbers stands with the two planets at once, from the friendship table.
  const rm = relationsOf(m);
  const rb = relationsOf(b);
  const rest = DIGITS.filter((d) => d !== m && d !== b);
  const planetList = (xs: readonly Digit[]) => (xs.length ? xs.map((d) => `${d} (${PLANET_OF[d]})`).join(', ') : 'none');
  const friendsOfBoth = rest.filter((d) => rm.friends.includes(d) && rb.friends.includes(d));
  const enemiesOfBoth = rest.filter((d) => rm.enemies.includes(d) && rb.enemies.includes(d));
  const splitNumbers = rest.filter((d) => (rm.friends.includes(d) && rb.enemies.includes(d)) || (rb.friends.includes(d) && rm.enemies.includes(d)));
  const stat = pairStats().byPair.get(pairKey(m, b))!;
  const total = pairStats().dates;
  const { from, to } = STATS_RANGES.all;
  const share = pct(stat.count, total);
  const standing = `${stat.tied ? 'joint ' : ''}${ordinal(stat.rank)}`;
  // The same two numbers the other way round, for the line that sets the pair beside its mirror.
  const mirror = pairStats().byPair.get(pairKey(b, m))!;
  const firstDate = stat.examples[0]?.date;
  const lastDate = stat.examples[stat.examples.length - 1]?.date;
  const roots = nameRoots(tips);
  const work = tips.work.map(lower);
  const weekday = mi.day ? `${mi.day}, the day of ${mi.planet}` : `${mi.planet} has no weekday of its own`;

  const tierRows = (['challenging', 'mixed', 'careful'] as const).flatMap((tier) => {
    const members = careful.numbers.filter((c) => c.tier === tier).map((c) => c.digit);
    if (!members.length) return [];
    const dates = careful.dates[tier].filter((d) => !tips.dates.includes(d));
    const leftOut = careful.dates[tier].filter((d) => tips.dates.includes(d));
    const days = weekdaysOf(members);
    return [{
      label: CAREFUL_TIER_TEXT[tier].label,
      value: `${members.map((d) => `${d} (${PLANET_OF[d]})`).join(', ')}. Dates: ${dates.length ? dates.join(', ') : 'none left'}${leftOut.length ? `; ${leftOut.join(', ')} left out, because the pair tables give them for this pair` : ''}.${days.length ? ` Weekdays: ${days.join(', ')}.` : ''}`,
    }];
  });

  const sections: RefSection[] = [
    {
      id: 'numbers', heading: `The two numbers: ${m} and ${b}`, menu: 'The two numbers',
      blocks: [
        { kind: 'facts', rows: [
          { label: `Mulank ${m}`, value: `${mi.planet}, ${lower(mi.keyword)}. Born on the ${dayList(m, 'or')}.` },
          { label: `Bhagyank ${b}`, value: `${bi.planet}, ${lower(bi.keyword)}. The whole date adds down to ${b}.` },
        ] },
        { kind: 'links', items: [
          { to: PATHS.mulank(m), label: `Mulank ${m}`, note: 'Friendly numbers and work' },
          { to: PATHS.bhagyank(b), label: `Bhagyank ${b}`, note: 'Life Path link and work' },
        ] },
        { kind: 'square', mark: [m, b], caption: `The Lo Shu square with ${same ? String(m) : `${m} and ${b}`} marked.` },
      ],
    },
    {
      id: 'planets', heading: `How the planets of ${m} and ${b} stand`, menu: 'The two planets',
      blocks: [
        { kind: 'p', text: same
          ? `Both numbers are ${m}, so one planet, ${thePlanet(m)}, stands in both places, and a number counts as its own friend in the table.`
          : `${ThePlanet(m)} regards ${thePlanet(b)} as ${regard(rel.aToB)}, and ${thePlanet(b)} regards ${thePlanet(m)} as ${regard(rel.bToA)}, so the table reads Mulank ${m} with Bhagyank ${b} as ${lower(mutual.label)}.` },
        { kind: 'p', text: mutual.text },
        { kind: 'facts', rows: [
          { label: `Friends of both ${planets(m)} and ${planets(b)} number`, value: planetList(friendsOfBoth) },
          { label: `Friend to one, unfriendly to the other`, value: planetList(splitNumbers) },
          { label: `Unfriendly to both ${thePlanet(m)} and ${thePlanet(b)}`, value: planetList(enemiesOfBoth) },
        ] },
      ],
    },
    {
      id: 'lucky', heading: `Favourable numbers and dates for Mulank ${m} with Bhagyank ${b}`, menu: 'Numbers and dates',
      blocks: [
        { kind: 'facts', rows: [
          { label: PAIR_LABEL.numbers, value: numbersWithPlanets(tips.numbers) },
          { label: 'Favourable weekday', value: weekday },
          { label: PAIR_LABEL.dates, value: tips.dates.join(', ') },
          { label: PAIR_LABEL.carefulDates, value: orNone(tips.carefulDates) },
        ] },
        { kind: 'p', text: `Grouped by the number each adds down to, the dates are ${datesByRoot(tips.dates)}.` },
        ...(differs.length ? [{ kind: 'note' as const, text: `The pair tables count ${listOf(differs)} favourable for this pair, though the friendship table treats ${differs.length === 1 ? 'its planet' : 'their planets'} with care. Teachers differ, and many use the pair tables for names and dates.` }] : []),
      ],
    },
    {
      id: 'colours', heading: `Colours and stones for Mulank ${m} with Bhagyank ${b}`, menu: 'Colours and stones',
      blocks: [
        { kind: 'facts', rows: [
          { label: PAIR_LABEL.colours, value: tips.colours.join(', ') },
          { label: PAIR_LABEL.carefulColours, value: orNone(tips.carefulColours) },
          { label: PAIR_LABEL.stones, value: tips.stones.join(', ') },
          ...(tips.stonesToSkip.length ? [{ label: PAIR_LABEL.stonesToSkip, value: tips.stonesToSkip.join(', ') }] : []),
        ] },
        { kind: 'note', text: GEM_NOTE },
      ],
    },
    {
      id: 'work-names', heading: `Work and name totals for Mulank ${m} with Bhagyank ${b}`, menu: 'Work and names',
      blocks: [
        { kind: 'facts', rows: [
          { label: PAIR_LABEL.work, value: tips.work.join(', ') },
          { label: PAIR_LABEL.names, value: tips.names.join(', ') },
          ...(tips.bestName ? [{ label: 'Best name total', value: nameBest(tips.bestName) }] : []),
          { label: PAIR_LABEL.business, value: tips.business.join(', ') },
        ] },
        { kind: 'p', text: `${tips.names.length} name totals suit the pair. Added down to one digit they come to ${listOf(roots)}, which makes ${roots.length === 1 ? 'that number' : 'those numbers'} the root${roots.length === 1 ? '' : 's'} to look for in a name counted the Chaldean way.` },
        { kind: 'note', text: FAVOUR_NOTE },
      ],
    },
    {
      id: 'dates', heading: `Dates of birth with Mulank ${m} and Bhagyank ${b}`, menu: 'Dates of birth',
      blocks: [
        { kind: 'p', text: stat.count
          ? `Mulank ${m} with Bhagyank ${b} is the pair for ${stat.count.toLocaleString('en-IN')} of the ${total.toLocaleString('en-IN')} dates of birth from 1 January ${from} to 31 December ${to}, ${share} of them. That puts it ${standing} among the 81 pairs for how often it comes up. ${stat.count > 1 && firstDate && lastDate ? `The first of those dates is ${longDate(firstDate)} and the last is ${longDate(lastDate)}, one every ${(total / stat.count).toFixed(1)} days on average. ` : ''}${same ? '' : `The same two numbers the other way round, Mulank ${b} with Bhagyank ${m}, give ${mirror.count.toLocaleString('en-IN')} dates, ${pct(mirror.count, total)}. `}Mulank ${m} with Bhagyank ${b} is ${pct(stat.before2000, pairStats().datesBefore2000)} of the births before 2000 and ${pct(stat.from2000, pairStats().datesFrom2000)} of those from 2000 on.`.trim()
          : `None of the ${total.toLocaleString('en-IN')} dates of birth from 1 January ${from} to 31 December ${to} gives this pair, so it needs a birth outside those years.` },
        ...(stat.examples.length ? [
          { kind: 'table' as const, caption: `Dates of birth with Mulank ${m} and Bhagyank ${b}, for example the earliest, the middle and the latest from ${from} to ${to}, each worked out with the calculator`, head: ['Which', 'Date of birth', 'Mulank working', 'Bhagyank working'],
            rows: stat.examples.map((e) => [e.which === 'middle' ? 'Middle one' : e.which === 'earliest' ? 'Earliest' : 'Latest', longDate(e.date), mulankWorking(e.date.d), bhagyankWorking(e.date)]) },
          ] : []),
      ] as RefBlock[],
    },
    {
      id: 'careful', heading: `Numbers to go carefully with`, menu: 'Go carefully with',
      blocks: [
        ...(tierRows.length
          ? [{ kind: 'facts' as const, rows: tierRows }]
          : [{ kind: 'p' as const, text: CAREFUL_NONE }]),
        { kind: 'note', text: 'These ask for a little more care, not for avoidance.' },
      ],
    },
    {
      id: 'marriage', heading: `Marriage years for Mulank ${m}`, menu: 'Marriage',
      blocks: [
        { kind: 'p', text: `Marriage years come from the Mulank and the birth month, so Bhagyank ${b} does not change Mulank ${m}’s list. It is set out in full, with a worked year, on the Mulank ${m} page. ${MARRIAGE_NOTE}` },
        { kind: 'links', items: [{ to: PATHS.mulank(m), label: `Marriage years for Mulank ${m}`, note: 'The list and how a year is checked' }] },
      ],
    },
    {
      id: 'nearby', heading: `Other pairs with Mulank ${m} or Bhagyank ${b}`, menu: 'Other pairs',
      blocks: [
        { kind: 'p', text: `Mulank ${m} with each Bhagyank:` },
        { kind: 'links', items: DIGITS.filter((d) => d !== b).map((d): RefLink => ({ to: PATHS.pair(m, d), label: `Mulank ${m} with Bhagyank ${d}`, note: mutualText(m, d).label })) },
        { kind: 'p', text: `Bhagyank ${b} with each Mulank:` },
        { kind: 'links', items: DIGITS.filter((d) => d !== m).map((d): RefLink => ({ to: PATHS.pair(d, b), label: `Mulank ${d} with Bhagyank ${b}`, note: mutualText(d, b).label })) },
        { kind: 'links', items: [{ to: `${PATHS.hub}#pairs`, label: 'All 81 pairs in one chart', note: 'The full Mulank and Bhagyank grid, on the numerology index' }] },
      ],
    },
  ];

  return {
    path: PATHS.pair(m, b),
    family: 'numerology-pair',
    title: `Mulank ${m} Bhagyank ${b}: Driver ${m}, Conductor ${b} Meaning`,
    description: `Mulank ${m} (${mi.planet}) with Bhagyank ${b} (${bi.planet}): driver ${m} and conductor ${b}, with lucky numbers, dates, colours, work, name totals and stones.`,
    h1: `Mulank ${m} and Bhagyank ${b}`,
    eyebrow: 'Numerology · Mulank and Bhagyank',
    sub: `${mi.planet} with ${bi.planet} · ${mutual.label}`,
    lede: `Mulank ${m} (मूलांक) with Bhagyank ${b} (भाग्यांक) is the pair for people born on the ${dayList(m, 'or')} of a month whose full date of birth adds down to ${b}. ${ThePlanet(m)} rules the Mulank and ${thePlanet(b)} the Bhagyank. ${same ? `It is the same number twice.` : `Tradition reads the two planets as ${lower(mutual.label)}.`} The pair tables favour ${listOf(work.slice(0, 3))} as work.`,
    lastReviewed: REVIEWED,
    badge: { text: `${m}·${b}`, fill: badgeOf(m).fill, ink: badgeOf(m).ink },
    glance: [
      { label: 'Mulank (Driver)', value: `${m}, ${mi.planet}, born on the ${dayList(m, 'or')}` },
      { label: 'Bhagyank (Conductor)', value: `${b}, ${bi.planet}` },
      { label: 'The two planets', value: mutual.label },
      { label: PAIR_LABEL.numbers, value: tips.numbers.join(', ') },
      { label: PAIR_LABEL.colours, value: tips.colours.join(', ') },
      ...(tips.bestName ? [{ label: 'Best name total', value: String(tips.bestName) }] : [{ label: 'Favourable weekday', value: weekday }]),
      ...(stat.count ? [{ label: `Dates of birth ${from} to ${to}`, value: `${share}, ${standing} of 81 pairs` }] : []),
    ],
    cta: { to: TOOL.loshu, label: 'Find your own pair', text: `Enter your date of birth to see whether you are Mulank ${m} with Bhagyank ${b}, or which pair you are, with its numbers, dates, colours, stones, work and marriage years.` },
    sections,
    faqHeading: `Mulank ${m} and Bhagyank ${b}: questions people ask`,
    faqs: [
      { id: `p${m}${b}-mean`, header: `What does Mulank ${m} with Bhagyank ${b} mean?`, body: `Mulank ${m} is ${planets(m)} number, standing for ${lower(mi.keyword)}, and Bhagyank ${b} is ${planets(b)}, standing for ${lower(bi.keyword)}. ${same ? 'Both are the same number, so the planet’s qualities are doubled.' : `The planets are ${lower(mutual.label)}`}, which tradition reads as ${same ? 'a very consistent character' : relationMeaning(rel.mutual)}.` },
      { id: `p${m}${b}-lucky`, header: `What are the lucky numbers for Mulank ${m} and Bhagyank ${b}?`, body: `The pair tables give ${listOf(tips.numbers)} as favourable numbers and the ${capped(tips.dates, 8)} as favourable dates of a month. ${tips.carefulDates.length ? `They ask for care with the ${capped(tips.carefulDates, 6)}.` : 'They single out no dates to go carefully with.'}` },
      { id: `p${m}${b}-career`, header: `Which career suits Mulank ${m} and Bhagyank ${b}?`, body: `The pair tables name ${capped(work, 8)} as lines of work that suit this pair.` },
      { id: `p${m}${b}-colour`, header: `Which colours and stones go with Mulank ${m} and Bhagyank ${b}?`, body: `The pair tables give ${listOf(tips.colours.map(lower))} as colours that suit${tips.carefulColours.length ? `, and ${listOf(tips.carefulColours.map(lower))} to go easy on` : ''}. Its stones are ${capped(tips.stones.map(lower), 5)}; ask a qualified astrologer before wearing any stone.` },
      { id: `p${m}${b}-name`, header: `Which name numbers suit Mulank ${m} and Bhagyank ${b}?`, body: `The pair tables give the Chaldean name totals ${capped(tips.names, 8)}${tips.bestName ? `, and pick out ${tips.bestName} as the best` : ''}. For a business name the totals are ${capped(tips.business, 6)}.` },
      { id: `p${m}${b}-common`, header: `How common is Mulank ${m} with Bhagyank ${b}?`, body: stat.count
        ? `Mulank ${m} with Bhagyank ${b} is ${share} of the dates of birth from ${from} to ${to}, ${stat.count.toLocaleString('en-IN')} of ${total.toLocaleString('en-IN')}. That is the ${standing} most common of the 81 pairs, and the middle date among them is ${stat.examples.length > 2 ? longDate(stat.examples[1].date) : 'not shown, as there are too few'}.`
        : `No date of birth from ${from} to ${to} gives it. The pair exists only for births outside those years.` },
    ],
    source: `${PAIR_INTRO.slice(0, PAIR_INTRO.indexOf('.') + 1)} ${ATTRIBUTION} The planetary friendships follow the Brihat Parashara Hora Shastra for the seven visible planets, and the usual convention for Rahu and Ketu.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Mulank ${m} Bhagyank ${b}`, path: PATHS.pair(m, b) }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your pair, grid and tips from your date of birth' },
      { to: PATHS.mulank(m), label: `Mulank ${m}`, note: `Ruled by ${thePlanet(m)}` },
      { to: PATHS.bhagyank(b), label: `Bhagyank ${b}`, note: `Ruled by ${thePlanet(b)}` },
      ...(m === b ? [] : [{ to: PATHS.pair(b, m), label: `Mulank ${b} with Bhagyank ${m}`, note: 'The same two numbers the other way round' }]),
      { to: PATHS.compatibility, label: 'Number compatibility chart', note: 'How every two numbers stand' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: `Mulank ${m} with Bhagyank ${b} (birth number with destiny number in Indian numerology)` },
  };
}

export const PAIR_ENTRIES: RefEntry[] = DIGITS.flatMap((m) =>
  DIGITS.map((b) => ({ path: PATHS.pair(m, b), family: 'numerology-pair', build: () => pairPage(m, b) })));
