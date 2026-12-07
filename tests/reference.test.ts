/**
 * Every reference page the site publishes, whichever family it belongs to: the page checks, nothing
 * shared with any other page of the site, links that lead somewhere, and data that survives being
 * saved as JSON (the static build writes it into the page and beside it).
 */
import { describe, expect, it } from 'vitest';
import { REFERENCE_ENTRIES, REFERENCE_HUBS, getRefPage, hasOwnCard } from '@/content/reference';
import { HUB_REFERENCE, REFERENCE_FAMILIES, TOOL_REFERENCE } from '@/content/siteReference';
import { GRID_STATS, STATS_RANGES, countGrids, type StatsRange } from '@/content/reference/numerology/gridStats';
import { TOOLS, STATIC_ROUTES, liveTools } from '@/content/routes';
import { getToolContent } from '@/content/toolContent';
import { TOOL_HUBS, TOOLS_INDEX } from '@/content/toolHubs';
import { BLOG_POSTS } from '@/data/blog';
import { BLOG_CATEGORIES } from '@/data/blogCategories';
import { HOME_CONTENT } from '@/data/homeContent';
import { CONTACT_CONTENT } from '@/data/contactContent';
import { LOSHU_LAYOUT } from '@/engine/numerology';
import { toolPageDescription, toolPageTitle } from '@/lib/schema';
import { SQUARE_LAYOUT, glanceGrid, glanceTile, referenceJsonLd } from '@/pages/ReferencePage';
import { toolFaqs } from '@/pages/ToolPage';
import type { RefPage } from '@/types/reference.types';
import { bodyStrings, checkPage, checkTogether, linksOf, ownShare, wordCount } from './helpers/referenceChecks';

const pages: RefPage[] = REFERENCE_ENTRIES.map((e) => e.build());
const byFamily = new Map<string, RefPage[]>();
for (const p of pages) byFamily.set(p.family, [...(byFamily.get(p.family) ?? []), p]);
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

/**
 * The least share of a page's running words that must be its own, by family. A family made from one
 * template shares its frame; these floors keep the frame from outweighing what each page alone says.
 */
const OWN_SHARE_FLOOR: Record<string, number> = {
  'numerology-missing': 0.45,
  'numerology-repeated': 0.45,
};
const DEFAULT_OWN_SHARE_FLOOR = 0.4;

describe('reference pages', () => {
  it('are listed once, at the address they are built for', () => {
    expect(new Set(REFERENCE_ENTRIES.map((e) => e.path)).size).toBe(REFERENCE_ENTRIES.length);
    REFERENCE_ENTRIES.forEach((e, i) => {
      expect(pages[i].path, e.path).toBe(e.path);
      expect(pages[i].family, e.path).toBe(e.family);
    });
  });

  it('each pass the page checks', () => {
    for (const page of pages) checkPage(page);
  });

  it('share no address, title, description, heading or question with one another', () => {
    checkTogether(pages);
  });

  it('share no title, description or question with the rest of the site', () => {
    const live = liveTools();
    const titles = new Map<string, string>();
    const descriptions = new Map<string, string>();
    const questions = new Map<string, string>();
    for (const t of TOOLS.filter((x) => x.indexable)) {
      titles.set(key(toolPageTitle(t)), `/tools/${t.slug}`);
      descriptions.set(key(toolPageDescription(t)), `/tools/${t.slug}`);
    }
    for (const h of [...TOOL_HUBS, TOOLS_INDEX]) { titles.set(key(h.title), h.path); descriptions.set(key(h.description), h.path); }
    for (const p of BLOG_POSTS) {
      titles.set(key(p.seoTitle ?? p.title), `/blog/${p.slug}`);
      titles.set(key(p.title), `/blog/${p.slug}`);
      descriptions.set(key(p.excerpt), `/blog/${p.slug}`);
      for (const f of p.faqs ?? []) questions.set(key(f.header), `/blog/${p.slug}`);
    }
    for (const f of HOME_CONTENT.faqs) questions.set(key(f.header), '/');
    for (const f of CONTACT_CONTENT.faqs) questions.set(key(f.header), '/contact');
    for (const f of TOOLS_INDEX.faqs) questions.set(key(f.header), '/tools');
    for (const t of live) for (const f of toolFaqs(t, getToolContent(t.slug))) questions.set(key(f.header), `/tools/${t.slug}`);

    const clashes: string[] = [];
    for (const page of pages) {
      if (titles.has(key(page.title))) clashes.push(`${page.path}: title also on ${titles.get(key(page.title))}`);
      if (descriptions.has(key(page.description))) clashes.push(`${page.path}: description also on ${descriptions.get(key(page.description))}`);
      for (const f of page.faqs) if (questions.has(key(f.header))) clashes.push(`${page.path}: "${f.header}" also on ${questions.get(key(f.header))}`);
    }
    expect(clashes).toEqual([]);
  });

  it('link only to pages that exist', () => {
    const known = new Set<string>([
      ...REFERENCE_ENTRIES.map((e) => e.path),
      ...STATIC_ROUTES.map((r) => r.path),
      ...liveTools().map((t) => `/tools/${t.slug}`),
      ...TOOL_HUBS.map((h) => h.path),
      ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
      ...BLOG_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `/blog/category/${c.id}`),
    ]);
    const broken: string[] = [];
    for (const page of pages) {
      for (const to of linksOf(page)) {
        const target = to.split(/[?#]/)[0].replace(/\/$/, '') || '/';
        if (!known.has(target)) broken.push(`${page.path} → ${to}`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('are each linked from at least three other reference pages, and from the index of their family', () => {
    const inbound = new Map<string, Set<string>>();
    for (const page of pages) {
      for (const to of linksOf(page)) {
        const target = to.split(/[?#]/)[0];
        if (target === page.path) continue;
        if (!inbound.has(target)) inbound.set(target, new Set());
        inbound.get(target)!.add(page.path);
      }
    }
    const lonely = pages.filter((p) => !REFERENCE_HUBS.includes(p.path) && (inbound.get(p.path)?.size ?? 0) < 3)
      .map((p) => `${p.path}: ${inbound.get(p.path)?.size ?? 0}`);
    expect(lonely).toEqual([]);
    for (const hub of REFERENCE_HUBS) {
      const hubPage = pages.find((p) => p.path === hub);
      if (!hubPage) continue;
      const listed = new Set(linksOf(hubPage).map((to) => to.split(/[?#]/)[0]));
      const unlisted = pages.filter((p) => p.path !== hub && p.crumbs[1]?.path === hub && !listed.has(p.path)).map((p) => p.path);
      expect(unlisted, `pages the ${hub} index does not list`).toEqual([]);
    }
  });

  it('hang from an index page that exists', () => {
    const paths = new Set(pages.map((p) => p.path));
    for (const page of pages) {
      const hub = page.crumbs[1]?.path ?? page.path;
      expect(REFERENCE_HUBS, `${page.path}: second crumb`).toContain(hub);
      // An index that has not been registered yet would leave its pages with a trail to nowhere.
      expect(paths.has(hub), `${page.path}: its index ${hub} is not registered`).toBe(true);
    }
  });

  it('are plain data once built, small enough to travel inside the page', () => {
    for (const entry of REFERENCE_ENTRIES) {
      const plain = getRefPage(entry.path)!;
      const json = JSON.stringify(plain);
      expect(JSON.parse(json), entry.path).toEqual(plain);
      expect(json.length, `${entry.path}: ${json.length} characters of data`).toBeLessThan(90_000);
      const hub = plain.crumbs[1]?.path ?? plain.path;
      expect(plain.image, entry.path).toBe(`/og${hasOwnCard(entry) ? entry.path : hub}.jpg`);
    }
    expect(getRefPage('/numerology/no-such-page')).toBeUndefined();
  });

  it('describe themselves truthfully in structured data', () => {
    for (const entry of REFERENCE_ENTRIES) {
      const plain = getRefPage(entry.path)!;
      const ld = referenceJsonLd(plain) as Record<string, unknown>[];
      expect(JSON.parse(JSON.stringify(ld)), entry.path).toEqual(ld);
      const types = ld.map((o) => o['@type']);
      expect(types, entry.path).toContain('BreadcrumbList');
      expect(types.some((t) => t === 'WebPage' || t === 'CollectionPage'), entry.path).toBe(true);
      const faq = ld.find((o) => o['@type'] === 'FAQPage') as { mainEntity: { name: string }[] } | undefined;
      expect(faq?.mainEntity.map((q) => q.name), entry.path).toEqual(plain.faqs.map((f) => f.header));
      const crumbs = ld.find((o) => o['@type'] === 'BreadcrumbList') as { itemListElement: unknown[] };
      expect(crumbs.itemListElement.length, entry.path).toBe(plain.crumbs.length);
    }
  });

  it('are mostly their own words within each family', () => {
    for (const [family, list] of byFamily) {
      if (list.length < 2) continue;
      const shares = [...ownShare(list).values()];
      const floor = OWN_SHARE_FLOOR[family] ?? DEFAULT_OWN_SHARE_FLOOR;
      const words = list.map((p) => wordCount(bodyStrings(p)));
      console.log(`[reference] ${family}: ${list.length} pages, ${Math.min(...words)}-${Math.max(...words)} words (median ${median(words)}), own share ${Math.min(...shares).toFixed(2)}-${Math.max(...shares).toFixed(2)} (median ${median(shares).toFixed(2)})`);
      expect(Math.min(...shares), `${family}: least own share`).toBeGreaterThanOrEqual(floor);
    }
  });
});

describe('links into the reference pages from the rest of the site', () => {
  const paths = new Set(REFERENCE_ENTRIES.map((e) => e.path));

  it('name only pages that exist', () => {
    const missing: string[] = [];
    for (const f of REFERENCE_FAMILIES) {
      expect(REFERENCE_HUBS, f.id).toContain(f.to);
      for (const l of [{ to: f.to, label: f.title }, ...f.links]) if (!paths.has(l.to)) missing.push(`${f.id}: ${l.to}`);
      expect(new Set(f.links.map((l) => l.to)).size, `${f.id}: a page listed twice`).toBe(f.links.length);
    }
    for (const [slug, links] of Object.entries(TOOL_REFERENCE)) {
      for (const l of links) if (!paths.has(l.to)) missing.push(`${slug}: ${l.to}`);
      expect(new Set(links.map((l) => l.to)).size, `${slug}: a page listed twice`).toBe(links.length);
    }
    expect(missing).toEqual([]);
  });

  it('sit beside live tools and on category pages that exist', () => {
    const live = new Set(liveTools().map((t) => t.slug));
    for (const slug of Object.keys(TOOL_REFERENCE)) expect(live.has(slug), slug).toBe(true);
    const families = new Set(REFERENCE_FAMILIES.map((f) => f.id));
    for (const [category, ids] of Object.entries(HUB_REFERENCE)) {
      expect(TOOL_HUBS.some((h) => h.id === category), category).toBe(true);
      for (const id of ids ?? []) expect(families.has(id), `${category}: ${id}`).toBe(true);
    }
  });

  it('reach each index from at least three tool pages', () => {
    for (const hub of REFERENCE_HUBS) {
      const from = Object.entries(TOOL_REFERENCE).filter(([, links]) => links.some((l) => l.to === hub)).map(([slug]) => slug);
      expect(from.length, `${hub}: linked from ${from.join(', ')}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('what the reference pages rest on', () => {
  it('draws the Lo Shu square as the engine lays it out', () => {
    expect([...SQUARE_LAYOUT]).toEqual(LOSHU_LAYOUT.flat());
  });

  it('publishes grid counts that a recount confirms', () => {
    for (const range of Object.keys(STATS_RANGES) as StatsRange[]) {
      expect(countGrids(STATS_RANGES[range].from, STATS_RANGES[range].to), range).toEqual(GRID_STATS[range]);
    }
  });
});

describe('the summary tiles under a reference page heading', () => {
  /** Lays the tiles out as CSS grid would and returns how many columns each row fills. */
  const rowsOf = (columns: number, spans: number[]): number[] => {
    const rows: number[] = [];
    let used = 0;
    for (const span of spans) {
      if (used + span > columns) { rows.push(used); used = 0; }
      used += span;
    }
    rows.push(used);
    return rows;
  };
  const spanIn = (classes: string, prefix: string): number => {
    const start = `${prefix}col-span-`;
    const hit = classes.split(' ').find((c) => c.startsWith(start));
    return hit ? Number(hit.slice(start.length)) : 0;
  };

  it('fill every row, on a phone and on a wide screen, for every count the pages use', () => {
    const used = new Set(REFERENCE_ENTRIES.map((e) => getRefPage(e.path)!.glance?.length ?? 0).filter((n) => n > 0));
    expect(used.size).toBeGreaterThan(0);
    for (const count of new Set([...used, 3, 4, 5, 6, 7, 8, 9])) {
      const tiles = Array.from({ length: count }, (_, i) => glanceTile(count, i));
      // A phone shows two a row.
      expect(new Set(rowsOf(2, tiles.map((t) => spanIn(t, '') || 1))), `${count} tiles on a phone`).toEqual(new Set([2]));
      // A wide screen uses the columns the grid names; a tile keeps its phone span unless it names another.
      const columns = Number(/md:grid-cols-(\d+)/.exec(glanceGrid(count))![1]);
      const wide = tiles.map((t) => spanIn(t, 'md:') || spanIn(t, '') || 1);
      expect(new Set(rowsOf(columns, wide)), `${count} tiles on a wide screen`).toEqual(new Set([columns]));
    }
  });
});
