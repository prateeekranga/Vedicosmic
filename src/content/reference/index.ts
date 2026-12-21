/**
 * Every reference page the site publishes. This file pulls in the builders, the numerology data and
 * the astronomy engine, so only the static build imports it (src/entry-server.tsx): the browser
 * gets each page as plain data instead (src/lib/refData.ts).
 */
import type { PlainBlock, PlainRefPage, RefBlock, RefEntry, RefPage } from '@/types/reference.types';
import { shareImageFor } from '@/lib/seoHead';
import { LOSHU_NUMBER_ENTRIES } from './numerology/loshuNumbers';
import { MULANK_ENTRIES } from './numerology/mulank';
import { BHAGYANK_ENTRIES } from './numerology/bhagyank';
import { PAIR_ENTRIES } from './numerology/pairs';
import { COMPOUND_ENTRIES } from './numerology/compound';
import { CHART_ENTRIES } from './numerology/charts';
import { HUB_ENTRIES } from './numerology/hub';
import { LINE_ENTRIES } from './numerology/planes';
import { CALENDAR_ENTRIES } from './calendar/hub';
import { PANCHANG_ENTRIES } from './panchang/build';
import { NAKSHATRA_ENTRIES } from './nakshatra/hub';

/** Each family's index first, then its pages in the order the index lists them. */
export const REFERENCE_ENTRIES: readonly RefEntry[] = [
  ...HUB_ENTRIES,
  ...MULANK_ENTRIES,
  ...BHAGYANK_ENTRIES,
  ...PAIR_ENTRIES,
  ...LOSHU_NUMBER_ENTRIES,
  ...COMPOUND_ENTRIES,
  ...CHART_ENTRIES,
  ...LINE_ENTRIES,
  ...CALENDAR_ENTRIES,
  ...PANCHANG_ENTRIES,
  ...NAKSHATRA_ENTRIES,
];

/** The index page of each family: the second step of every trail. */
export const REFERENCE_HUBS: readonly string[] = ['/numerology', '/calendar', '/panchang', '/nakshatra'];

const BY_PATH = new Map(REFERENCE_ENTRIES.map((e) => [e.path, e]));
const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];

function plainBlock(b: RefBlock): PlainBlock {
  if (b.kind !== 'matrix') return b;
  return {
    kind: 'matrix', caption: b.caption, rowLabel: b.rowLabel, colLabel: b.colLabel,
    hrefs: NINE.map((r) => NINE.map((c) => b.href(r, c))),
    cells: NINE.map((r) => NINE.map((c) => (b.cell ? b.cell(r, c) : `${r}·${c}`))),
    ...(b.current ? { current: b.current } : {}),
  };
}

/**
 * Whether a page gets a share card of its own. The calendar pages and the hubs do; the numerology
 * number pages share their hub's card, so two hundred near-identical images are not rebuilt and
 * republished with every build.
 */
export function hasOwnCard(entry: { path: string; family: string }): boolean {
  return REFERENCE_HUBS.includes(entry.path) || entry.family.startsWith('calendar');
}

/** The page as plain data, with its links worked out and its share card chosen. */
export function toPlain(page: RefPage): PlainRefPage {
  const hub = page.crumbs[1]?.path ?? page.path;
  return {
    ...page,
    sections: page.sections.map((s) => ({ ...s, blocks: s.blocks.map(plainBlock) })),
    image: shareImageFor(hasOwnCard(page) ? page.path : hub),
  };
}

const built = new Map<string, PlainRefPage>();

/** The reference page at a path, or undefined when there is none. */
export function getRefPage(path: string): PlainRefPage | undefined {
  const hit = built.get(path);
  if (hit) return hit;
  const entry = BY_PATH.get(path);
  if (!entry) return undefined;
  const page = toPlain(entry.build());
  built.set(path, page);
  return page;
}
