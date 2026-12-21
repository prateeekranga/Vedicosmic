/**
 * One page for each of the 27 nakshatras. Every fact on a page is a line of the site's nakshatra
 * data (src/data/nakshatras.ts), the matching tables, the Vimshottari order (src/engine/dasha.ts) or
 * a figure the panchang engine returns for 2027. The only description of the star's nature is the
 * Nakshatra Finder's own one-line summary, given as it stands and labelled as tradition.
 */
import type { RefEntry, RefPage } from '@/types/reference.types';
import {
  HOME_CRUMB, HUB_CRUMB, HUB_PATH, NAKSHATRAS, REVIEWED, SOURCE, TOOL, YEAR,
  dashaOf, lengthText, link, momentText, neighbour, padasOf, pathOf, sameGana, sameNadi, sameYoni, signLabel, signsOf,
  spanDate, spanText, spansOf, starFrom, starTo, yearWindow, yoniOf, type NakshatraInfo,
} from './common';
import { listOf, panchangFor } from '../calendar/common';

const lowerThe = (s: string): string => (s.startsWith('The ') ? `the ${s.slice(4)}` : s);
const symbolText = (s: NakshatraInfo): string => s.symbol.replace(/ · /g, ' and ').replace(/^./, (c) => c.toLowerCase());
const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

/** "Karka (Cancer)" or "Mesha (Aries) and Vrishabha (Taurus)": the signs a star lies in. */
const signsText = (s: NakshatraInfo): string => listOf(signsOf(s).map(signLabel));

function titleOf(s: NakshatraInfo): string {
  const full = `${s.name} Nakshatra: Lord, Deity, Padas and ${YEAR} Dates`;
  // The two longest names lose the "and", not the last word: a title must not stop mid-phrase.
  return full.length <= 60 ? full : `${s.name} Nakshatra: Lord, Deity, Padas, ${YEAR} Dates`;
}

function descriptionOf(s: NakshatraInfo): string {
  const long = `${s.name} nakshatra (${s.dev}): ${spanText(starFrom(s), starTo(s))}. Lord ${s.ruler}, deity ${s.deity}, symbol ${symbolText(s)}, its four padas and the Moon’s dates in ${YEAR}.`;
  if (long.length <= 160) return long;
  return `${s.name} nakshatra (${s.dev}): ${spanText(starFrom(s), starTo(s))}. Lord ${s.ruler}, deity ${s.deity}, its four padas and the Moon’s dates in ${YEAR}.`;
}

export function starPage(s: NakshatraInfo): RefPage {
  const path = pathOf(s);
  const prev = neighbour(s, -1);
  const next = neighbour(s, 1);
  const dasha = dashaOf(s);
  const padas = padasOf(s);
  const spans = spansOf(s);
  const [yearFrom] = yearWindow();
  const starting = spans.filter((sp) => sp.begins >= yearFrom);
  // The stay already running as the year opens: only the star the Moon is in at midnight on 1 January has one.
  const carried = spans.length > starting.length ? spans[0] : null;
  const lengths = spans.map((sp) => sp.ends - sp.begins);
  const shortest = Math.min(...lengths);
  const longest = Math.max(...lengths);
  const yoni = yoniOf(s);
  const [first, last] = [starting[0], starting[starting.length - 1]];
  const visit = (sp: { begins: number; ends: number }): string => `from ${momentText(sp.begins)} to ${momentText(sp.ends)}`;
  const group = (label: string, value: string, mates: string[]): string =>
    mates.length ? `${value}. Shared with ${listOf(mates)}.` : `${value}. No other nakshatra of the 27 has the same ${label}.`;

  const where = signsOf(s).length === 1 ? `of the sidereal zodiac, wholly in ${signsText(s)}` : `of the sidereal zodiac, across ${signsText(s)}`;
  const lede = `${s.name} (${s.dev}) is nakshatra ${s.n} of the 27. It covers ${spanText(starFrom(s), starTo(s))} ${where}. Its ruling planet is ${s.ruler}, its deity is ${lowerThe(s.deity)} and its symbol is ${symbolText(s)}.`;

  return {
    path,
    family: 'nakshatra',
    title: titleOf(s),
    description: descriptionOf(s),
    h1: `${s.name} nakshatra: lord, deity, padas and ${YEAR} dates`,
    eyebrow: `Nakshatra ${s.n} of 27`,
    sub: `${s.name} · ${s.ruler} · ${s.deity}`,
    lede,
    lastReviewed: REVIEWED,
    cta: {
      to: TOOL.nakshatra, label: 'Nakshatra Finder',
      text: `Was the Moon in ${s.name} when you were born? The Nakshatra Finder works out your birth star from your date of birth, with or without the time, and shows the pada when the time is known.`,
    },
    sections: [
      {
        id: 'glance',
        heading: `${s.name} at a glance`,
        menu: 'At a glance',
        blocks: [{
          kind: 'facts',
          rows: [
            { label: 'Number', value: `${s.n} of 27` },
            { label: 'Span', value: spanText(starFrom(s), starTo(s)) },
            { label: signsOf(s).length > 1 ? 'Signs' : 'Sign', value: signsText(s) },
            { label: 'Ruling planet', value: s.ruler },
            { label: 'Deity', value: s.deity },
            { label: 'Symbol', value: s.symbol },
            { label: 'Gana', value: s.gana },
            { label: 'Yoni', value: yoni },
            { label: 'Nadi', value: s.nadi },
            { label: 'Dasha at birth', value: `${dasha.lord}, a Vimshottari period of ${dasha.years} years` },
          ],
        }],
      },
      {
        id: 'padas',
        heading: `The four padas of ${s.name}`,
        menu: 'Padas',
        blocks: [
          { kind: 'p', text: `Each pada is a quarter of the star, 3°20′ wide. The 108 padas of the zodiac take the twelve navamsa signs in turn, so the four padas of ${s.name} fall in ${listOf(padas.map((p) => signLabel(p.navamsa)))}.` },
          {
            kind: 'table',
            caption: `The four padas of ${s.name} with their navamsa signs`,
            head: ['Pada', 'Degrees of the zodiac', 'Navamsa sign'],
            rows: padas.map((p) => [`Pada ${p.pada}`, spanText(p.from, p.to), signLabel(p.navamsa)]),
          },
        ],
      },
      {
        id: 'summary',
        heading: 'The traditional summary',
        menu: 'Summary',
        blocks: [
          { kind: 'p', text: `The Nakshatra Finder’s own one-line summary of ${s.name} reads: “${s.trait}”.` },
          { kind: 'note', text: 'This is a traditional association, kept as the tool states it. It describes a star, not a person, and it is not a forecast.' },
        ],
      },
      {
        id: 'dates',
        heading: `When is the Moon in ${s.name} in ${YEAR}?`,
        menu: `${YEAR} dates`,
        blocks: [
          { kind: 'p', text: `The Moon enters ${s.name} ${plural(starting.length, 'time')} in ${YEAR}, about once in every lunar month.${carried ? ` It is also there as the year opens, in a stay that began on ${momentText(carried.begins)}.` : ''} The first ${carried ? 'new ' : ''}visit runs ${visit(first)} and the last ${visit(last)}. The stays in the table last from ${lengthText(shortest)} to ${lengthText(longest)}.` },
          {
            kind: 'table',
            caption: `Every span of the Moon in ${s.name} that touches ${YEAR}, in Indian Standard Time`,
            head: ['Moon enters', 'Moon leaves', 'Stays'],
            rows: spans.map((sp) => [momentText(sp.begins), momentText(sp.ends), lengthText(sp.ends - sp.begins)]),
            links: spans.map((sp) => panchangFor(spanDate(sp.begins))),
          },
          { kind: 'p', text: `All times are Indian Standard Time. The engine finds the Moon’s star without reference to the observer’s place, as panchangs do, so these spans hold for any city; only the clock changes. For a time zone other than India’s, or another year, the Panchang tool gives the star for any day.` },
          { kind: 'links', items: [link(TOOL.panchang, 'Panchang', 'The nakshatra of any day, in any city')] },
        ],
      },
      {
        id: 'matching',
        heading: `${s.name} in Ashtakoot matching`,
        menu: 'Matching',
        blocks: [
          { kind: 'p', text: 'The Kundali Matching tool compares the gana, yoni and nadi of two birth stars: gana is worth up to 6 points, yoni up to 4 and nadi 8, and two people of the same nadi score 0 on that one factor.' },
          {
            kind: 'facts',
            rows: [
              { label: 'Gana', value: group('gana', s.gana, sameGana(s)) },
              { label: 'Yoni', value: group('yoni', yoni, sameYoni(s)) },
              { label: 'Nadi', value: group('nadi', s.nadi, sameNadi(s)) },
            ],
          },
          { kind: 'links', items: [link(TOOL.matching, 'Kundali Matching', 'Match two birth stars across the eight kootas')] },
        ],
      },
      {
        id: 'neighbours',
        heading: 'The stars either side',
        menu: 'Neighbours',
        blocks: [{
          kind: 'links',
          items: [
            link(pathOf(prev), `${prev.name} (${prev.dev})`, `Nakshatra ${prev.n}, before ${s.name}. Ruled by ${prev.ruler}.`),
            link(pathOf(next), `${next.name} (${next.dev})`, `Nakshatra ${next.n}, after ${s.name}. Ruled by ${next.ruler}.`),
            link(HUB_PATH, 'All 27 nakshatras', 'Degrees, rulers, deities and symbols in one table'),
          ],
        }],
      },
    ],
    faqHeading: `${s.name} nakshatra: questions answered from the data`,
    faqs: [
      {
        id: `nak-${pathOf(s).slice(11)}-lord`,
        header: `Who is the lord of ${s.name} nakshatra?`,
        body: `${s.ruler} is the ruling planet of ${s.name}. In the Vimshottari order a person born with the Moon in ${s.name} begins in the ${s.ruler} period, which lasts ${dasha.years} years in all; how much of it remains depends on where in the star the Moon stood.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-rashi`,
        header: `Which rashi is ${s.name} nakshatra in?`,
        body: signsOf(s).length === 1
          ? `${s.name} lies wholly in ${signsText(s)}, from ${spanText(starFrom(s), starTo(s))} of the sidereal zodiac. All four of its padas are in that one sign.`
          : `${s.name} spans ${signsOf(s).length} signs: ${signsText(s)}. It runs from ${spanText(starFrom(s), starTo(s))}, so the Moon’s sign depends on which pada it was in.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-dates`,
        header: `What are the ${s.name} nakshatra dates in ${YEAR}?`,
        body: `The Moon enters ${s.name} ${plural(starting.length, 'time')} in ${YEAR}. The first of these stays is ${visit(first)} and the last is ${visit(last)}, in Indian Standard Time. The table on this page lists every one${carried ? ', and the stay that was already running when the year began' : ''}.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-deity`,
        header: `Who is the deity and what is the symbol of ${s.name} nakshatra?`,
        body: `The deity of ${s.name} is ${lowerThe(s.deity)} and its symbol is ${symbolText(s)}. These come from the nakshatra table the site’s tools share, and they are traditional associations.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-padas`,
        header: `What are the four padas of ${s.name} nakshatra?`,
        body: `${padas.map((p) => `Pada ${p.pada} covers ${spanText(p.from, p.to)} and falls in the navamsa sign ${signLabel(p.navamsa)}`).join('; ')}.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-matching`,
        header: `What are the gana, yoni and nadi of ${s.name} nakshatra?`,
        body: `${s.name} is ${s.gana} in gana, ${yoni} in yoni and ${s.nadi} in nadi. The Kundali Matching tool uses these three to score two birth stars against each other.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-stay`,
        header: `How long does the Moon stay in ${s.name} nakshatra?`,
        body: `The Moon’s stays in ${s.name} listed for ${YEAR} last between ${lengthText(shortest)} and ${lengthText(longest)}. The Moon crosses 13°20′ at a changing speed, so a stay can be a few hours under a day or a few hours over.`,
      },
      {
        id: `nak-${pathOf(s).slice(11)}-next`,
        header: `Which nakshatra comes before and after ${s.name}?`,
        body: `${prev.name} (${prev.dev}) comes before ${s.name} and ${next.name} (${next.dev}) comes after it. Their rulers are ${prev.ruler} and ${next.ruler}; ${s.name} itself is ruled by ${s.ruler}.`,
      },
    ],
    source: SOURCE,
    crumbs: [HOME_CRUMB, HUB_CRUMB, { name: `${s.name} nakshatra`, path }],
    related: [
      link(pathOf(prev), `${prev.name} nakshatra`, `The star before, number ${prev.n}`),
      link(pathOf(next), `${next.name} nakshatra`, `The star after, number ${next.n}`),
      link(HUB_PATH, 'All 27 nakshatras', 'Degrees, rulers, deities and symbols'),
      link(TOOL.nakshatra, 'Nakshatra Finder', 'Your own birth star'),
      link(TOOL.matching, 'Kundali Matching', 'Gana, yoni and nadi scored for two people'),
      link(TOOL.panchang, 'Panchang', 'The star of any day'),
    ],
    about: { name: `${s.name} nakshatra` },
  };
}

export const STAR_ENTRIES: RefEntry[] = NAKSHATRAS.map((s) => ({ path: pathOf(s), family: 'nakshatra', build: () => starPage(s) }));

