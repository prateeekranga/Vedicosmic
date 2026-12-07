/**
 * Reference pages for the 81 Mulank and Bhagyank pairs (Driver with Conductor). Each page is built
 * from the pair's own row of the pair tables, from the planetary friendship table and from the
 * same engine functions the Lo Shu calculator uses, so the page and the tool cannot disagree.
 */
import {
  DIGITS, PLANET_OF, carefulNumbers, pairRelation, rootOf, type Digit, type Relation, type YMD,
} from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { RELATION_TEXT } from '@/data/numerology/loshuText';
import {
  CAREFUL_NONE, CAREFUL_TIER_TEXT, GEM_NOTE, weekdaysOf,
} from '@/data/numerology/lifeAreaText';
import { MARRIAGE_SOURCE, marriageRule, nameBest } from '@/data/numerology/extrasText';
import {
  PAIR_INTRO, PAIR_LABEL, PAIR_NONE, nameRoots, numbersWithPlanets, pairTips,
} from '@/data/numerology/pairTips';
import type { RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, ThePlanet, badgeOf, bhagyankWorking, dayList, exampleDates, listOf, longDate,
  lower, mulankWorking, planets, thePlanet,
} from './common';
import { mutualText, relationWord } from './mulank';

/** Short beside the stones; the full note is in the page's source line. */
const STONE_NOTE = 'Stones are listed as the tables give them. Ask a qualified astrologer before wearing one, most of all blue sapphire, cat’s eye, hessonite or red coral.';
const MARRIAGE_NOTE = 'This is a lineage teaching, not a classical text, and a favourable year is an opening, not a promise.';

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
  const examples = exampleDates(m, b, 3);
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
        { kind: 'note', text: STONE_NOTE },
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
      ],
    },
    {
      id: 'dates', heading: `Dates of birth with Mulank ${m} and Bhagyank ${b}`, menu: 'Dates of birth',
      blocks: [
        {
          kind: 'table', caption: `Dates of birth with Mulank ${m} and Bhagyank ${b}, each worked out with the calculator`, head: ['Date of birth', 'Mulank working', 'Bhagyank working'],
          rows: examples.map((d: YMD) => [longDate(d), mulankWorking(d.d), bhagyankWorking(d)]),
        },
      ],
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
        { kind: 'p', text: `${marriageRule(m)} The Bhagyank does not change the list.` },
        { kind: 'note', text: MARRIAGE_NOTE },
      ],
    },
    {
      id: 'all-pairs', heading: 'Every pair, 81 in all', menu: 'All pairs',
      blocks: [
        { kind: 'matrix', caption: `Each cell opens one pair. The one you are reading is Mulank ${m} with Bhagyank ${b}.`, rowLabel: 'Mulank', colLabel: 'Bhagyank', href: PATHS.pair, current: [m, b] },
      ],
    },
    {
      id: 'nearby', heading: `Pairs with Mulank ${m} or Bhagyank ${b}`, menu: 'Nearby pairs',
      blocks: [
        { kind: 'links', items: [
          ...DIGITS.filter((d) => d !== b).map((d): RefLink => ({ to: PATHS.pair(m, d), label: `Mulank ${m} with Bhagyank ${d}`, note: mutualText(m, d).label })),
          ...DIGITS.filter((d) => d !== m).map((d): RefLink => ({ to: PATHS.pair(d, b), label: `Mulank ${d} with Bhagyank ${b}`, note: mutualText(d, b).label })),
        ] },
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
    lede: `Mulank ${m} with Bhagyank ${b} is the pair for people born on the ${dayList(m, 'or')} of a month whose full date of birth adds down to ${b}. ${ThePlanet(m)} rules the Mulank, the Driver, and ${thePlanet(b)} the Bhagyank, the Conductor. ${same ? `Mulank ${m} with Bhagyank ${b} is the same number twice.` : `For ${m} and ${b}, tradition reads the two planets as ${lower(mutual.label)}.`} The pair tables favour ${listOf(work.slice(0, 3))} as work and ${listOf(tips.colours.slice(0, 3).map(lower))} as colours.`,
    lastReviewed: REVIEWED,
    badge: { text: `${m}·${b}`, fill: badgeOf(m).fill, ink: badgeOf(m).ink },
    glance: [
      { label: 'Mulank (Driver)', value: `${m}, ${mi.planet}, born on the ${dayList(m, 'or')}` },
      { label: 'Bhagyank (Conductor)', value: `${b}, ${bi.planet}` },
      { label: 'The two planets', value: mutual.label },
      { label: PAIR_LABEL.numbers, value: tips.numbers.join(', ') },
      { label: PAIR_LABEL.colours, value: tips.colours.join(', ') },
      ...(tips.bestName ? [{ label: 'Best name total', value: String(tips.bestName) }] : [{ label: 'Favourable weekday', value: weekday }]),
    ],
    cta: { to: TOOL.loshu, label: 'Find your own pair', text: `Enter your date of birth to see whether you are Mulank ${m} with Bhagyank ${b}, or which pair you are, with its numbers, dates, colours, stones, work and marriage years.` },
    sections,
    faqHeading: `Mulank ${m} and Bhagyank ${b}: questions people ask`,
    faqs: [
      { id: `p${m}${b}-mean`, header: `What does Mulank ${m} with Bhagyank ${b} mean?`, body: `Mulank ${m} is ${planets(m)} number, standing for ${lower(mi.keyword)}, and Bhagyank ${b} is ${planets(b)}, standing for ${lower(bi.keyword)}. ${same ? 'Both are the same number, so the planet’s qualities are doubled.' : `The planets are ${lower(mutual.label)}`}, which tradition reads as ${same ? 'a very consistent character' : relationMeaning(rel.mutual)} for Mulank ${m} with Bhagyank ${b}.` },
      { id: `p${m}${b}-lucky`, header: `What are the lucky numbers for Mulank ${m} and Bhagyank ${b}?`, body: `For Mulank ${m} with Bhagyank ${b}, the pair tables give ${listOf(tips.numbers)} as favourable numbers and the ${capped(tips.dates, 8)} as favourable dates of a month. ${tips.carefulDates.length ? `They ask for care with the ${capped(tips.carefulDates, 6)}, as a preference of the tradition and not a forecast.` : 'They single out no dates to go carefully with, and all of this is a preference of the tradition, not a forecast.'}` },
      { id: `p${m}${b}-career`, header: `Which career suits Mulank ${m} and Bhagyank ${b}?`, body: `For Mulank ${m} with Bhagyank ${b}, the pair tables name ${capped(work, 8)} as lines of work that suit. That shows what the tradition favours for this pair, and it is not a limit on what anyone can choose to do.` },
      { id: `p${m}${b}-colour`, header: `Which colours and stones go with Mulank ${m} and Bhagyank ${b}?`, body: `The pair tables give ${listOf(tips.colours.map(lower))} as colours that suit Mulank ${m} with Bhagyank ${b}${tips.carefulColours.length ? `, and ${listOf(tips.carefulColours.map(lower))} to go easy on` : ''}. Its stones are ${capped(tips.stones.map(lower), 5)}; ask a qualified astrologer before wearing any stone.` },
      { id: `p${m}${b}-name`, header: `Which name numbers suit Mulank ${m} and Bhagyank ${b}?`, body: `For Mulank ${m} with Bhagyank ${b}, the pair tables give the Chaldean name totals ${capped(tips.names, 8)}${tips.bestName ? `, and pick out ${tips.bestName} as the best` : ''}. For a business name the totals are ${capped(tips.business, 6)}, a preference of the tradition and not a promise.` },
      { id: `p${m}${b}-marriage`, header: `Which years favour marriage for Mulank ${m} and Bhagyank ${b}?`, body: `Mulank ${m} with Bhagyank ${b} takes the same years as every Bhagyank, because the rule uses the Mulank and the birth month: ${lower(marriageRule(m).replace(/^For Mulank \d, /, ''))} This is a lineage teaching, not a classical text, and a favourable year is an opening, not a promise.` },
    ],
    source: `${PAIR_INTRO} ${GEM_NOTE} ${MARRIAGE_SOURCE} The planetary friendships follow the Brihat Parashara Hora Shastra for the seven visible planets, and the usual convention for Rahu and Ketu.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Mulank ${m} Bhagyank ${b}`, path: PATHS.pair(m, b) }],
    related: [
      { to: TOOL.loshu, label: 'Lo Shu Grid Calculator', note: 'Your pair, grid and tips from your date of birth' },
      { to: PATHS.mulank(m), label: `Mulank ${m}`, note: `Ruled by ${thePlanet(m)}` },
      { to: PATHS.bhagyank(b), label: `Bhagyank ${b}`, note: `Ruled by ${thePlanet(b)}` },
      ...(m === b ? [] : [{ to: PATHS.pair(b, m), label: `Mulank ${b} with Bhagyank ${m}`, note: 'The same two numbers the other way round' }]),
      { to: PATHS.compatibility, label: 'Number compatibility chart', note: 'How every two numbers stand' },
      { to: '/blog/loshu-grid-explained', label: 'The Lo Shu grid explained', note: 'How the square is built and read' },
    ],
    about: { name: 'Numerology', sameAs: 'https://en.wikipedia.org/wiki/Numerology' },
  };
}

export const PAIR_ENTRIES: RefEntry[] = DIGITS.flatMap((m) =>
  DIGITS.map((b) => ({ path: PATHS.pair(m, b), family: 'numerology-pair', build: () => pairPage(m, b) })));
