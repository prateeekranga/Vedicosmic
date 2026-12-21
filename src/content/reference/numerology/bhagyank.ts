/**
 * Reference pages for each Bhagyank, the number of the whole date of birth added down to one digit
 * (the Conductor on the Numerology Calculator). The readings, the pair tables and the working all come
 * from the same data and engine functions the calculator uses.
 */
import { DIGITS, PLANET_OF, loShu, pairRelation, type Digit, type YMD } from '@/engine/numerology';
import { MASTER_TEXT, NUMBERS } from '@/data/numerology/numbers';
import { LIFE_PATH_TEXT } from '@/data/numerology/westernText';
import { GEM_NOTE } from '@/data/numerology/lifeAreaText';
import { PAIR_TIPS } from '@/data/numerology/pairTips';
import type { RefEntry, RefLink, RefPage, RefSection } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, PATHS, REVIEWED, TOOL, ThePlanet, badgeOf, bhagyankWorking, dayList, exampleDates, listOf, longDate,
  lower, mulankWorking, planets, thePlanet, weekdayOf,
} from './common';
import { mutualText, workOfBhagyank } from './mulank';

const MASTER_OF: Readonly<Partial<Record<Digit, 11 | 22 | 33>>> = { 2: 11, 4: 22, 6: 33 };

/** Decades the example dates are spread over. */
const DECADES = [1960, 1970, 1980, 1990, 2000] as const;

/**
 * One date of birth in each decade that gives a Bhagyank, found with the calculator itself and
 * chosen so that the Mulanks differ where they can. Fixed starting points keep the list stable.
 */
export function datesForBhagyank(b: Digit): YMD[] {
  const out: YMD[] = [];
  const usedMulanks = new Set<Digit>();
  DECADES.forEach((start, k) => {
    let fallback: YMD | null = null;
    let chosen: YMD | null = null;
    for (let dy = 0; dy < 10 && !chosen; dy++) {
      const y = start + ((dy + k * 3) % 10);
      for (let dm = 0; dm < 12 && !chosen; dm++) {
        const m = ((dm + k * 5) % 12) + 1;
        for (let dd = 0; dd < 28 && !chosen; dd++) {
          const d = ((dd + k * 7 + 3) % 28) + 1;
          const r = loShu({ y, m, d }, null);
          if (r.conductor !== b) continue;
          fallback ??= { y, m, d };
          if (!usedMulanks.has(r.driver)) { chosen = { y, m, d }; usedMulanks.add(r.driver); }
        }
      }
    }
    const pick = chosen ?? fallback;
    if (pick) out.push(pick);
  });
  return out;
}

export function bhagyankPage(n: Digit): RefPage {
  const info = NUMBERS[n];
  const work = workOfBhagyank(n);
  const master = MASTER_OF[n];
  const exampleMulank = ((n % 9) + 1) as Digit;
  const example = exampleDates(exampleMulank, n, 1)[0];
  const exampleSum = example ? loShu(example, null) : null;
  const dates = datesForBhagyank(n);

  const sections: RefSection[] = [
    {
      id: 'meaning', heading: `What Bhagyank ${n} means`, menu: 'Meaning',
      blocks: [
        { kind: 'p', text: info.strength },
        { kind: 'p', text: info.growthEdge },
        { kind: 'p', text: `Teachers read the Bhagyank as the direction a life takes, set beside the Mulank, which they read as inner nature. Bhagyank ${n} puts ${thePlanet(n)} in that place of direction${info.sanskrit === info.planet ? '' : `, called ${info.sanskrit} in Sanskrit`}.` },
        { kind: 'square', mark: [n], caption: `The Lo Shu square. ${n} is ${planets(n)} number.` },
      ],
    },
    {
      id: 'how', heading: `How Bhagyank ${n} is worked out`, menu: 'How it is worked out',
      blocks: [
        { kind: 'p', text: `The Bhagyank is every digit of the full date of birth, day, month and four-digit year, added together and then added down to one digit. It is also called the Conductor number, and the destiny number in Indian numerology. Unlike the Mulank, it uses the whole date.` },
        ...(example && exampleSum ? [{
          kind: 'p' as const,
          text: `For a person born on ${longDate(example)}, the Bhagyank is ${bhagyankWorking(example)}. The day alone gives Mulank ${exampleSum.driver} (${mulankWorking(example.d)}), so this date is Mulank ${exampleSum.driver} with Bhagyank ${n}.`,
        }] : []),
        { kind: 'p', text: `The Bhagyank is always a single digit from 1 to 9. The calculator never stops at 11, 22 or 33 when it works out a Bhagyank.` },
      ],
    },
    {
      id: 'western', heading: `Bhagyank ${n} and the Western Life Path`, menu: 'Life Path',
      blocks: [
        { kind: 'p', text: `The Western Life Path adds the month, the day and the year separately, keeps 11, 22 and 33 when one appears, and then adds the three. The Bhagyank adds every digit in one go and always goes down to one digit. Both end on the same digit, so Bhagyank ${n} is Life Path ${n}${master ? `, or Life Path ${master}, which is read as the ${n} at a higher pitch` : ''}.` },
        { kind: 'p', text: LIFE_PATH_TEXT[n] },
        ...(master ? [{ kind: 'p' as const, text: MASTER_TEXT[master].text }] : []),
      ],
    },
    {
      id: 'planet', heading: `Colours, stone and mantra of Bhagyank ${n}`, menu: 'Colours and stone',
      blocks: [
        { kind: 'facts', rows: [
          { label: 'Planet', value: info.sanskrit === info.planet ? info.planet : `${info.planet} (${info.sanskrit})` },
          { label: 'Weekday', value: weekdayOf(n) },
          { label: 'Colours', value: info.colours.join(', ') },
          { label: 'Gemstone linked with the planet', value: info.gemstone },
          { label: 'Mantra', value: info.mantra },
        ] },
        { kind: 'note', text: GEM_NOTE },
      ],
    },
    {
      id: 'work', heading: `Work for Bhagyank ${n}`, menu: 'Work',
      blocks: [
        { kind: 'p', text: `The pair tables give lines of work for each Mulank with each Bhagyank. Gathered from the nine pairs that have Bhagyank ${n}, with each line named once, the tables give ${work.length} in all. These are the ones named by the most pairs first.` },
        { kind: 'list', items: work.map((w) => w.line) },
      ],
    },
    {
      id: 'dates', heading: `Dates of birth that give Bhagyank ${n}`, menu: 'Dates of birth',
      blocks: [
        { kind: 'p', text: `One date from each decade, each worked out with the calculator. The day sets the Mulank, so the same Bhagyank can sit with different Mulanks.` },
        {
          kind: 'table', caption: `Dates of birth with Bhagyank ${n}`, head: ['Date of birth', 'Mulank', 'Bhagyank working'],
          rows: dates.map((d) => [longDate(d), `${mulankWorking(d.d)}`, bhagyankWorking(d)]),
        },
      ],
    },
    {
      id: 'mulanks', heading: `Bhagyank ${n} with each Mulank`, menu: 'With each Mulank',
      blocks: [
        { kind: 'p', text: `Each page below reads one Mulank with Bhagyank ${n}: how the two planets regard each other, and the numbers the pair tables favour for the pair.` },
        {
          kind: 'table', caption: `Bhagyank ${n} with each Mulank`, head: ['Mulank', 'Planet', 'How the two planets stand', 'Favourable numbers'],
          rows: DIGITS.map((m) => [`Mulank ${m} with Bhagyank ${n}`, PLANET_OF[m], mutualText(m, n).label, PAIR_TIPS[m][n].numbers.join(', ')]),
          links: DIGITS.map((m) => PATHS.pair(m, n)),
        },
      ],
    },
    {
      id: 'other-numbers', heading: 'The other Bhagyank pages', menu: 'Other numbers',
      blocks: [
        { kind: 'links', items: [
          { to: PATHS.mulank(n), label: `Mulank ${n}`, note: `Born on the ${dayList(n, 'or')}` },
          ...DIGITS.filter((d) => d !== n).map((d): RefLink => ({ to: PATHS.bhagyank(d), label: `Bhagyank ${d}`, note: PLANET_OF[d] })),
        ] },
      ],
    },
  ];

  const top = work.slice(0, 6).map((w) => lower(w.line));
  const friendly = DIGITS.filter((m) => m !== n && ['mutual-friends', 'friendly'].includes(pairRelation(m, n).mutual));

  return {
    path: PATHS.bhagyank(n),
    family: 'numerology-bhagyank',
    title: `Bhagyank ${n}: Meaning, Conductor Number & Career`,
    description: `Bhagyank ${n} is the Conductor number from the whole date of birth, ruled by ${info.planet}. Its meaning, Life Path link, colours, work and Mulank pairings.`,
    h1: `Bhagyank ${n}: ${planets(n)} number from the whole date`,
    eyebrow: 'Numerology · Bhagyank',
    sub: `${info.planet} · ${info.keyword}`,
    lede: `Bhagyank ${n} (भाग्यांक) is the number you get by adding every digit of a full date of birth down to one digit, and getting ${n}. It is also called the Conductor or destiny number, and ${thePlanet(n)} rules it. ${info.strength}`,
    lastReviewed: REVIEWED,
    badge: badgeOf(n),
    glance: [
      { label: 'Worked out from', value: 'Every digit of the full date of birth' },
      { label: 'Planet', value: info.sanskrit === info.planet ? info.planet : `${info.planet} (${info.sanskrit})` },
      { label: 'Stands for', value: info.keyword },
      { label: 'Western Life Path', value: master ? `${n} (or ${master})` : String(n) },
      { label: 'Colours', value: info.colours.join(', ') },
      { label: 'Mantra', value: info.mantra },
    ],
    cta: { to: TOOL.loshu, label: 'Find your Mulank and Bhagyank', text: `Enter your date of birth to see your own Bhagyank with your Mulank, with the numbers, dates, colours and work the pair tables give for your pair.` },
    sections,
    faqHeading: `Bhagyank ${n}: questions people ask`,
    faqs: [
      { id: `bh${n}-what`, header: `What is Bhagyank ${n} in numerology?`, body: `Bhagyank ${n} is the number a full date of birth adds down to when the answer is ${n}. Teachers read it through ${thePlanet(n)}, as the direction a life takes, beside the Mulank, which is read as inner nature. It stands for ${lower(info.keyword)}.` },
      { id: `bh${n}-how`, header: `How do I find out if my Bhagyank is ${n}?`, body: `Write the date in full as day, month and four-digit year, add every digit, and add the total down to one digit.${example ? ` For ${longDate(example)} that is ${bhagyankWorking(example)}.` : ''} If the final digit is ${n}, your Bhagyank is ${n}.` },
      { id: `bh${n}-destiny`, header: `Is Bhagyank ${n} the same as destiny number ${n} or Life Path ${n}?`, body: `In Indian numerology, destiny number and Conductor number are other names for the Bhagyank. It matches the Western Life Path digit: Bhagyank ${n} is Life Path ${n}${master ? ` or Life Path ${master}` : ''}. The Life Path keeps 11, 22 and 33, while the Bhagyank always ends on one digit.` },
      { id: `bh${n}-career`, header: `Which career suits Bhagyank ${n}?`, body: `Across its nine Mulank pairings, the pair tables name ${listOf(top)} for Bhagyank ${n} most often, ${work.length} lines of work in all. They are lines of work the tradition favours, not a limit on what anyone can choose, and each pairing has its own list.` },
      { id: `bh${n}-mulank`, header: `Which Mulank goes with Bhagyank ${n} most easily?`, body: `${ThePlanet(n)} is the planet of Bhagyank ${n}. ${friendly.length ? `The Mulanks whose planets are friendly with it, on one side or both, are ${listOf(friendly)}.` : `No other Mulank is friendly with it on either side in the table.`} Tradition reads those pairings as the easiest to hold together, and each pairing has a page of its own.` },
      { id: `bh${n}-dates`, header: `Which dates of birth give Bhagyank ${n}?`, body: `Many do, across every year. Among them are ${listOf(dates.slice(0, 3).map(longDate))}. Each is worked out by adding every digit of the date, and the day of the month sets the Mulank: the ${dayList(n, 'or')} give Mulank ${n}.` },
    ],
    source: `The planet, colours, stone and mantra come from the site’s table of the nine numbers, and the Life Path reading from its Western texts. The work lines are from the pair tables of a lineage teaching passed to VediCosmic’s founder by a spiritual guru.`,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `Bhagyank ${n}`, path: PATHS.bhagyank(n) }],
    related: [
      { to: TOOL.loshu, label: 'Numerology Calculator', note: 'Your Mulank, Bhagyank and grid from your date of birth' },
      { to: TOOL.lifePath, label: 'Life Path Number Calculator', note: 'The Western Life Path for a date' },
      { to: PATHS.mulank(n), label: `Mulank ${n}`, note: 'The same number from the day of birth' },
      { to: PATHS.pair(n, n), label: `Mulank ${n} with Bhagyank ${n}`, note: 'The same number twice' },
      { to: PATHS.personalYear, label: 'Personal Year 2027', note: 'The number of the year, by birthday' },
      { to: '/blog/life-path-number-guide-2026', label: 'Life Path number guide', note: 'How the Western number is worked out' },
    ],
    about: { name: `Bhagyank ${n} (destiny or conductor number in Indian numerology)` },
  };
}

export const BHAGYANK_ENTRIES: RefEntry[] = DIGITS.map((n) => ({ path: PATHS.bhagyank(n), family: 'numerology-bhagyank', build: () => bhagyankPage(n) }));
