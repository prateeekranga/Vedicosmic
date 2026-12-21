/**
 * What the reference pages added in the trust upgrade rest on: the 81 pair pages say what only the
 * pair can say (counted from the engine), repeat less across siblings, and keep one copy of the
 * marriage reading; the Lo Shu plane and Raj Yog pages say only what the engine defines; the hub's
 * day-to-Mulank table is the calculator's; the readings never ask the reader to buy anything; and
 * the Devanagari terms and structured-data names are the ones agreed.
 */
import { describe, expect, it } from 'vitest';
import { DIGITS, LOSHU_LINES, loShu, type Digit } from '@/engine/numerology';
import { REFERENCE_ENTRIES } from '@/content/reference';
import { BLOG_POSTS } from '@/data/blog';
import { marriageRule } from '@/data/numerology/extrasText';
import { STATS_RANGES, lineStats, pairKey, pairStats } from '@/content/reference/numerology/gridStats';
import { PATHS } from '@/content/reference/numerology/common';
import { pairsListing } from '@/content/reference/numerology/compound';
import { LINE_TEXT } from '@/data/numerology/loshuText';
import type { RefBlock, RefPage } from '@/types/reference.types';
import { bodyStrings, linksOf, ownShare, stringsOf } from './helpers/referenceChecks';

const entriesOf = (family: string) => REFERENCE_ENTRIES.filter((e) => e.family === family);
const pairPages = entriesOf('numerology-pair').map((e) => e.build());
const namePages = entriesOf('numerology-name-number').map((e) => e.build());
const all = REFERENCE_ENTRIES.map((e) => e.build());
const page = (path: string): RefPage => {
  const hit = all.find((p) => p.path === path);
  if (!hit) throw new Error(`No page ${path}`);
  return hit;
};
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const blocksOf = (p: RefPage, kind: RefBlock['kind']) => p.sections.flatMap((s) => s.blocks.filter((b) => b.kind === kind));

describe('the pair counts a page prints', () => {
  it('equal a recount by loShu() over every date from 1950 to 2025', () => {
    const { from, to } = STATS_RANGES.all;
    const counts = new Map<string, number>();
    const complete = Object.fromEntries(LOSHU_LINES.map((l) => [l.id, 0])) as Record<string, number>;
    let dates = 0;
    for (let y = from; y <= to; y++) {
      for (let m = 1; m <= 12; m++) {
        const days = new Date(y, m, 0).getDate();
        for (let d = 1; d <= days; d++) {
          dates++;
          const r = loShu({ y, m, d }, null);
          const key = pairKey(r.driver, r.conductor);
          counts.set(key, (counts.get(key) ?? 0) + 1);
          for (const line of r.full.lines) if (line.status === 'full') complete[line.id]++;
        }
      }
    }
    const stats = pairStats();
    expect(stats.dates).toBe(dates);
    for (const m of DIGITS) for (const b of DIGITS) expect(stats.byPair.get(pairKey(m, b))!.count, `${m}/${b}`).toBe(counts.get(pairKey(m, b)) ?? 0);
    for (const l of LOSHU_LINES) expect(lineStats()[l.id].complete, l.id).toBe(complete[l.id]);
    // Ranks run from 1 and each date belongs to exactly one pair.
    expect([...stats.byPair.values()].reduce((n, s) => n + s.count, 0)).toBe(dates);
    expect(Math.min(...[...stats.byPair.values()].map((s) => s.rank))).toBe(1);
  });

  it('are printed on every pair page, with examples that give the pair', () => {
    for (const p of pairPages) {
      const [m, b] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1).map(Number) as [Digit, Digit];
      const stat = pairStats().byPair.get(pairKey(m, b))!;
      const text = stringsOf(p).join(' ');
      expect(text, p.path).toContain(stat.count.toLocaleString('en-IN'));
      expect(text, p.path).toContain(`${((stat.count / pairStats().dates) * 100).toFixed(1)}%`);
      expect(text, p.path).toContain('for example');
      for (const e of stat.examples) {
        const r = loShu(e.date, null);
        expect([r.driver, r.conductor], p.path).toEqual([m, b]);
      }
    }
  });
});

describe('the 81 pair pages', () => {
  it('carry no 81-cell grid and no second copy of the marriage reading', () => {
    for (const p of pairPages) {
      const [m] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1).map(Number) as [Digit, Digit];
      expect(blocksOf(p, 'matrix'), p.path).toHaveLength(0);
      expect(stringsOf(p).join(' '), p.path).not.toContain(marriageRule(m));
      expect(linksOf(p), p.path).toContain(PATHS.mulank(m));
    }
    // The reading is in full on the Mulank page, once.
    for (const m of DIGITS) expect(stringsOf(page(PATHS.mulank(m))).join(' ')).toContain(marriageRule(m));
  });

  it('keep every pair reachable in two clicks: the hub holds the grid, and every page links the hub', () => {
    const hub = page(PATHS.hub);
    const hubLinks = new Set(linksOf(hub));
    for (const m of DIGITS) for (const b of DIGITS) expect(hubLinks.has(PATHS.pair(m, b)), `${m}/${b}`).toBe(true);
    for (const p of pairPages) {
      expect(p.crumbs[1].path).toBe(PATHS.hub);
      // Two rows of eight links to the siblings, as the grid's row and column.
      const links = linksOf(p);
      expect(links.filter((l) => l.startsWith('/numerology/mulank-') && l.includes('-bhagyank-')).length, p.path).toBeGreaterThanOrEqual(16);
    }
  });

  it('do not use the word compatibility in a title or a heading', () => {
    for (const p of pairPages) {
      for (const s of [p.title, p.h1, ...p.sections.map((x) => x.heading)]) expect(s, p.path).not.toMatch(/compatib/i);
    }
  });

  it('keep the share of sentences found on no sibling page above the level reached', () => {
    const share = ownShare(pairPages);
    const shares = pairPages.map((p) => share.get(p.path)!);
    console.log(`[pairs] own share min ${Math.min(...shares).toFixed(2)}, median ${median(shares).toFixed(2)}`);
    expect(Math.min(...shares)).toBeGreaterThanOrEqual(0.45);
    expect(median(shares)).toBeGreaterThanOrEqual(0.55);
  });

  it('repeat no more than the frame the pages need: words found on 9 or more pages stay under 45%', () => {
    const units = (p: RefPage) => stringsOf(p).flatMap((t) => t.split(/(?<=[.!?])\s+/)).map((s) => s.trim().toLowerCase()).filter((s) => s.split(/\s+/).length >= 4);
    const per = pairPages.map(units);
    const uses = new Map<string, number>();
    for (const l of per) for (const s of new Set(l)) uses.set(s, (uses.get(s) ?? 0) + 1);
    let shared = 0;
    let total = 0;
    for (const l of per) for (const s of l) { const w = s.split(/\s+/).length; total += w; if ((uses.get(s) ?? 0) >= 9) shared += w; }
    console.log(`[pairs] ${(shared / total * 100).toFixed(1)}% of words sit in sentences found on 9 or more pages`);
    expect(shared / total).toBeLessThan(0.45);
  });
});

describe('the name-number pages', () => {
  it('open with a whole sentence and cite Cheiro with the address the blog already uses', () => {
    const known = new Set(BLOG_POSTS.flatMap((b) => (b.sources ?? []).map((s) => s.url)));
    for (const p of namePages) {
      expect(p.lede, p.path).toMatch(/^In Chaldean numerology the name number \(Namank नामांक\) \d+/);
      expect(p.lede, p.path).toMatch(/ is (read|has no reading)/);
      expect(p.sources, p.path).toHaveLength(1);
      expect(p.sources![0].title).toContain('Book of Numbers');
      expect(known.has(p.sources![0].url), p.path).toBe(true);
    }
  });

  it('print the pairs paragraph only when a pair lists the number', () => {
    for (const p of namePages) {
      const n = Number(p.path.match(/name-number-(\d+)/)![1]);
      expect(p.sections.some((s) => s.id === 'pairs'), p.path).toBe(pairsListing(n).length > 0);
    }
  });
});

describe('the Lo Shu planes and Raj Yog pages', () => {
  const planes = page(PATHS.planes);
  const yogs = page(PATHS.yogs);

  it('mark on the square exactly the cells of each line the engine defines', () => {
    const marks = (p: RefPage) => p.sections.flatMap((s) => s.blocks).flatMap((b) => (b.kind === 'square' ? [[...b.mark].sort().join('')] : []));
    const cells = (ids: string[]) => LOSHU_LINES.filter((l) => ids.includes(l.id)).map((l) => [...l.cells].sort().join('')).sort();
    expect(marks(planes).sort()).toEqual(cells(['mental', 'emotional', 'practical', 'thought', 'will', 'action']));
    expect(marks(yogs).sort()).toEqual(cells(['golden', 'silver']));
  });

  it('give each line the reading the calculator gives, word for word', () => {
    for (const id of ['mental', 'emotional', 'practical', 'thought', 'will', 'action'] as const) expect(JSON.stringify(planes)).toContain(JSON.stringify(LINE_TEXT[id].full).slice(1, -1));
    for (const id of ['golden', 'silver'] as const) expect(JSON.stringify(yogs)).toContain(JSON.stringify(LINE_TEXT[id].full).slice(1, -1));
  });

  it('are listed on the hub and linked from the missing and repeated number pages', () => {
    const hubLinks = linksOf(page(PATHS.hub));
    expect(hubLinks).toContain(PATHS.planes);
    expect(hubLinks).toContain(PATHS.yogs);
    for (const n of DIGITS) {
      expect(linksOf(page(PATHS.missing(n))), `missing ${n}`).toContain(PATHS.planes);
      expect(linksOf(page(PATHS.repeated(n))), `repeated ${n}`).toContain(PATHS.planes);
    }
  });
});

describe('the numerology index', () => {
  const hub = page(PATHS.hub);

  it('has a day-of-birth table for days 1 to 31 that the calculator confirms, and a worked example', () => {
    const table = blocksOf(hub, 'table').find((b) => b.kind === 'table' && b.caption.startsWith('Day of birth to Mulank'));
    if (table?.kind !== 'table') throw new Error('no day table');
    const seen: number[] = [];
    for (const row of table.rows) {
      const mulank = Number(row[0].replace('Mulank ', ''));
      for (const day of row[2].split(', ').map((x) => Number(x.replace(/\D/g, '')))) {
        expect(loShu({ y: 1990, m: 1, d: day }, null).driver, `day ${day}`).toBe(mulank);
        seen.push(day);
      }
    }
    expect(seen.sort((a, b) => a - b)).toEqual(Array.from({ length: 31 }, (_, i) => i + 1));
    const g = loShu({ y: 1990, m: 8, d: 15 }, null);
    const facts = JSON.stringify(hub.sections[0]);
    expect(facts).toContain(`Mulank ${g.driver}, Bhagyank ${g.conductor}`);
  });

  it('has not grown past eight questions', () => {
    expect(hub.faqs.length).toBeLessThanOrEqual(8);
  });
});

describe('across every reference page', () => {
  it('nothing asks the reader to buy or to swap something in', () => {
    for (const p of all) {
      for (const s of stringsOf(p)) expect(s, p.path).not.toMatch(/\bto buy\b|\bswap in\b|\bbuy (a|an|the|new|some)\b/i);
    }
    for (const n of DIGITS) {
      const text = stringsOf(page(PATHS.missing(n))).join(' ');
      expect(text).toContain('nothing here needs buying');
    }
  });

  it('give the Devanagari term once, in the opening, and never in a title, description or heading', () => {
    const DEVA = ['मूलांक', 'भाग्यांक', 'नामांक', 'अंक ज्योतिष', 'लो शू ग्रिड', 'एकादशी', 'प्रदोष', 'पूर्णिमा', 'अमावस्या', 'संकष्टी चतुर्थी', 'पंचांग'];
    for (const p of all) {
      for (const s of [p.title, p.description, p.h1, p.eyebrow, p.sub, ...p.sections.map((x) => x.heading), ...p.faqs.map((f) => f.header)]) {
        for (const d of DEVA) expect(s, `${p.path}: ${d}`).not.toContain(d);
      }
      for (const d of DEVA) expect(p.lede.split(d).length - 1, `${p.path}: ${d}`).toBeLessThanOrEqual(1);
    }
    const lede = (path: string) => page(path).lede;
    expect(lede(PATHS.hub)).toContain('Mulank (मूलांक)');
    expect(lede(PATHS.hub)).toContain('Bhagyank (भाग्यांक)');
    expect(lede(PATHS.hub)).toContain('Ank Jyotish (अंक ज्योतिष)');
    expect(lede(PATHS.hub)).toContain('Lo Shu grid (लो शू ग्रिड)');
    expect(lede(PATHS.mulank(4))).toContain('Mulank 4 (मूलांक)');
    expect(lede(PATHS.bhagyank(4))).toContain('Bhagyank 4 (भाग्यांक)');
    expect(lede(PATHS.pair(4, 8))).toContain('Mulank 4 (मूलांक) with Bhagyank 8 (भाग्यांक)');
    expect(lede(PATHS.missing(5))).toContain('Lo Shu grid (लो शू ग्रिड)');
    expect(lede('/calendar')).toContain('Ekadashi (एकादशी)');
    expect(lede('/calendar')).toContain('Sankashti Chaturthi (संकष्टी चतुर्थी)');
    expect(lede('/calendar/ekadashi-2027')).toContain('Ekadashi (एकादशी)');
    expect(lede('/calendar/pradosh-vrat-2027')).toContain('Pradosh (प्रदोष)');
    expect(lede('/calendar/march-2027')).toContain('Purnima (पूर्णिमा)');
  });

  it('name what each page is about, and give sameAs only an address the repository already uses', () => {
    const known = new Set([
      ...BLOG_POSTS.flatMap((b) => [...(b.sources ?? []).map((s) => s.url), b.topic?.sameAs]),
      'https://en.wikipedia.org/wiki/Hindu_calendar', 'https://en.wikipedia.org/wiki/Ekadashi', 'https://en.wikipedia.org/wiki/Purnima',
      'https://en.wikipedia.org/wiki/Amavasya', 'https://en.wikipedia.org/wiki/Pradosha', 'https://en.wikipedia.org/wiki/Sankashti_Chaturthi',
      'https://en.wikipedia.org/wiki/Numerology', 'https://en.wikipedia.org/wiki/Chaldean_numerology',
    ]);
    for (const p of all) {
      expect(p.about, p.path).toBeDefined();
      expect(p.about!.name, p.path).not.toBe('Numerology');
      if (p.about!.sameAs) expect(known.has(p.about!.sameAs), `${p.path}: ${p.about!.sameAs}`).toBe(true);
    }
    expect(page(PATHS.mulank(4)).about!.name).toBe('Mulank 4 (birth number in Indian numerology)');
    expect(page(PATHS.missing(5)).about!.name).toBe('Lo Shu grid: missing number 5');
    expect(page('/calendar/march-2027').about!.name).toBe('Hindu calendar, March 2027');
  });
});

describe('bodyStrings of a pair page', () => {
  it('stay between 300 and 1,500 words, so the page is full without being a wall', () => {
    for (const p of pairPages) {
      const words = bodyStrings(p).join(' ').split(/\s+/).length;
      expect(words, p.path).toBeGreaterThanOrEqual(300);
      expect(words, p.path).toBeLessThanOrEqual(1500);
    }
  });
});
