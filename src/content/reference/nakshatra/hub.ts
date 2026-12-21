/**
 * The index of the nakshatra pages: what a nakshatra is, all 27 in one table with their degrees,
 * rulers, deities and symbols, the padas, and the gana, yoni and nadi groups the matching tables
 * use. Everything is read from the site's nakshatra data and engine.
 */
import { DASHA_SEQUENCE } from '@/engine/dasha';
import type { RefEntry, RefPage } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_PATH, NAKSHATRAS, REVIEWED, SOURCE, TOOL, YEAR, YONI_NAMES,
  cap, link, padasOf, pathOf, point, signLabel, spanText, starFrom, starTo,
} from './common';
import { STAR_ENTRIES } from './star';
import { listOf } from '../calendar/common';

const GANAS = ['Deva', 'Manushya', 'Rakshasa'] as const;
const NADIS = ['Aadi', 'Madhya', 'Antya'] as const;
const names = (xs: { name: string }[]): string => listOf(xs.map((x) => x.name));

export function hubPage(): RefPage {
  const ashwini = NAKSHATRAS[0];
  const lede = 'A nakshatra is one of the 27 equal parts of the zodiac, each 13°20′ wide, counted from 0° of sidereal Aries. Your birth star, or janma nakshatra, is the one the Moon was in when you were born. This site measures them in the sidereal zodiac with the Lahiri (Chitrapaksha) ayanamsa.';

  return {
    path: HUB_PATH,
    family: 'nakshatra-hub',
    title: 'The 27 Nakshatras: Names, Lords, Deities and Degrees',
    description: 'All 27 nakshatras in order, with the name in Devanagari, degrees of the zodiac, ruling planet, deity and symbol, and how padas, gana, yoni and nadi work.',
    h1: 'The 27 nakshatras: names, lords, deities and degrees',
    eyebrow: 'Nakshatras',
    sub: 'The 27 birth stars: degrees, lords, deities and padas',
    lede,
    lastReviewed: REVIEWED,
    cta: {
      to: TOOL.nakshatra, label: 'Nakshatra Finder',
      text: 'Find your own birth star from your date of birth. Give the time and place for the exact star and pada, or leave the time out and see the star or stars the Moon crossed that day.',
    },
    sections: [
      {
        id: 'all-27',
        heading: 'All 27 nakshatras in order',
        menu: 'All 27',
        blocks: [
          { kind: 'p', text: 'Each row gives the degrees the star covers in the sidereal zodiac, its ruling planet, its deity and its symbol. Open a star for its padas, its gana, yoni and nadi, and the dates the Moon is in it during 2027.' },
          {
            kind: 'table',
            caption: 'The 27 nakshatras with their degrees, ruling planets, deities and symbols',
            head: ['Nakshatra', 'No.', 'Degrees of the zodiac', 'Ruling planet', 'Deity', 'Symbol'],
            rows: NAKSHATRAS.map((s) => [`${s.name} (${s.dev})`, String(s.n), spanText(starFrom(s), starTo(s)), s.ruler, s.deity, s.symbol]),
            links: NAKSHATRAS.map(pathOf),
          },
          { kind: 'p', text: 'The signs are named in English, Aries for Mesha, Taurus for Vrishabha and so on. Two and a quarter nakshatras fit in each sign, so a star often begins in one sign and ends in the next.' },
        ],
      },
      {
        id: 'padas',
        heading: 'Padas: the four quarters of a nakshatra',
        menu: 'Padas',
        blocks: [
          { kind: 'p', text: `A pada is a quarter of a nakshatra, 3°20′ wide, so the zodiac holds 108 of them. Each pada belongs to one navamsa sign, and the 108 padas take the twelve signs in order, starting with Mesha. Ashwini’s four padas fall in ${listOf(padasOf(ashwini).map((p) => signLabel(p.navamsa)))}, and Bharani’s first pada falls in ${signLabel(padasOf(NAKSHATRAS[1])[0].navamsa)}.` },
          { kind: 'p', text: `The first pada of the zodiac runs from ${point(0)} to ${point(200, true)}; the last, the fourth of Revati, from ${point(21400)} to ${point(21600, true)}.` },
        ],
      },
      {
        id: 'planets',
        heading: 'The nine planets and the 27 stars',
        menu: 'Ruling planets',
        blocks: [
          { kind: 'p', text: 'The nine planets of the Vimshottari order rule the stars in turn, three times round the zodiac. The planet of the star the Moon was in at birth opens the dasha count, and its length in years is the one given here.' },
          {
            kind: 'table',
            caption: 'The Vimshottari order, its years and the three nakshatras each planet rules',
            head: ['Planet', 'Years', 'Nakshatras it rules'],
            rows: DASHA_SEQUENCE.map((d, i) => [cap(d.lord), String(d.years), names([NAKSHATRAS[i], NAKSHATRAS[i + 9], NAKSHATRAS[i + 18]])]),
          },
        ],
      },
      {
        id: 'matching',
        heading: 'Gana, yoni and nadi',
        menu: 'Gana, yoni, nadi',
        blocks: [
          { kind: 'p', text: 'Each star also belongs to a gana, a yoni and a nadi. The Kundali Matching tool compares them for two people: gana is worth up to 6 points, yoni up to 4 and nadi 8, out of the 36 of Ashtakoot. These are the groups it uses.' },
          {
            kind: 'table',
            caption: 'The nakshatras of each gana',
            head: ['Gana', 'Stars'],
            rows: GANAS.map((g) => [g, names(NAKSHATRAS.filter((s) => s.gana === g))]),
          },
          {
            kind: 'table',
            caption: 'The nakshatras of each nadi',
            head: ['Nadi', 'Stars'],
            rows: NADIS.map((n) => [n, names(NAKSHATRAS.filter((s) => s.nadi === n))]),
          },
          {
            kind: 'table',
            caption: 'The nakshatras of each yoni, the animal assigned to a star',
            head: ['Yoni', 'Stars'],
            rows: YONI_NAMES.map((y, i) => [y, names(NAKSHATRAS.filter((s) => s.yoniIndex === i))]),
          },
          { kind: 'links', items: [link(TOOL.matching, 'Kundali Matching', 'Match two birth stars across the eight kootas')] },
        ],
      },
    ],
    faqHeading: 'Nakshatras: questions answered from the data',
    faqs: [
      {
        id: 'nakhub-count',
        header: 'How many nakshatras are there and how wide is each?',
        body: 'There are 27, and each is 13 degrees 20 minutes wide, which is 360 degrees divided by 27. They are counted from 0 degrees of sidereal Aries, so Ashwini is first and Revati, ending at the last degree of Pisces, is twenty-seventh.',
      },
      {
        id: 'nakhub-first',
        header: 'Which nakshatra is first and which is last?',
        body: `Ashwini (${ashwini.dev}) is first, from ${spanText(starFrom(ashwini), starTo(ashwini))}. Revati (${NAKSHATRAS[26].dev}) is last, from ${spanText(starFrom(NAKSHATRAS[26]), starTo(NAKSHATRAS[26]))}.`,
      },
      {
        id: 'nakhub-pada',
        header: 'What is a pada of a nakshatra?',
        body: 'A pada is one quarter of a nakshatra, 3 degrees 20 minutes wide. There are 108 round the zodiac, nine to each sign, and each one belongs to one navamsa sign, which is how the pada connects to the navamsa chart.',
      },
      {
        id: 'nakhub-nadi',
        header: 'What is nadi in a nakshatra?',
        body: `Nadi is one of three groups, ${listOf([...NADIS])}, with nine stars in each. In Ashtakoot matching it carries the most points, 8 of 36, and two people of the same nadi score 0 on that factor.`,
      },
      {
        id: 'nakhub-gana',
        header: 'Which nakshatras are Deva, Manushya and Rakshasa?',
        body: `The 27 stars fall nine to each gana. ${GANAS.map((g) => `${g}: ${names(NAKSHATRAS.filter((s) => s.gana === g))}`).join('. ')}.`,
      },
      {
        id: 'nakhub-lords',
        header: 'Which planet rules which nakshatra?',
        body: `The nine planets rule three stars each, in the Vimshottari order from Ketu to Mercury, repeated three times. Ketu rules ${names([NAKSHATRAS[0], NAKSHATRAS[9], NAKSHATRAS[18]])}; the table of planets gives the other eight.`,
      },
      {
        id: 'nakhub-date',
        header: 'Can I find my nakshatra from my date of birth alone?',
        body: 'Not always to a single star. The Moon takes about a day to cross one nakshatra, so a calendar day holds two stars on most dates, three on a few and one on some. The Nakshatra Finder shows each star of the day, with the time of the change.',
      },
      {
        id: 'nakhub-ayanamsa',
        header: 'Which ayanamsa do these nakshatra degrees use?',
        body: 'The Lahiri (Chitrapaksha) ayanamsa, in its mean form. The site subtracts it from the Moon’s tropical position, then divides the circle into 27 equal parts. Another ayanamsa would move every boundary by a fraction of a degree.',
      },
    ],
    source: SOURCE,
    crumbs: [HOME_CRUMB, { name: 'Nakshatras', path: HUB_PATH }],
    related: [
      link(TOOL.nakshatra, 'Nakshatra Finder', 'Your birth star from your date of birth'),
      link(TOOL.matching, 'Kundali Matching', 'Gana, yoni and nadi scored for two people'),
      link(TOOL.kundli, 'Kundli', 'The Moon’s star beside the whole chart'),
      link(TOOL.panchang, 'Panchang', 'The Moon’s star on any day'),
      link('/calendar', `Hindu calendar ${YEAR}`, 'Vrat dates and a tithi table for every month'),
    ],
    about: { name: 'Nakshatra', sameAs: 'https://en.wikipedia.org/wiki/Nakshatra' },
  };
}

export const NAKSHATRA_ENTRIES: RefEntry[] = [
  { path: HUB_PATH, family: 'nakshatra-hub', build: hubPage },
  ...STAR_ENTRIES,
];
