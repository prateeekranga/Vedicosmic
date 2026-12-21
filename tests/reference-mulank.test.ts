/**
 * The 99 numerology reference pages for Mulank, Bhagyank and the 81 pairs: every page passes the shared
 * checks, every date and relation it states is recomputed with the engine, and every pair page shows
 * exactly the pair tables the calculator shows.
 */
import { describe, expect, it } from 'vitest';
import { DIGITS, RELATION_TABLE, loShu, lifePath, pairRelation, type Digit } from '@/engine/numerology';
import { PAIR_TIPS } from '@/data/numerology/pairTips';
import { getBlogPost } from '@/data/blog';
import { TOOLS } from '@/content/routes';
import type { RefBlock, RefPage } from '@/types/reference.types';
import { MULANK_ENTRIES, mulankPage } from '@/content/reference/numerology/mulank';
import { BHAGYANK_ENTRIES, bhagyankPage, datesForBhagyank } from '@/content/reference/numerology/bhagyank';
import { PAIR_ENTRIES, pairPage } from '@/content/reference/numerology/pairs';
import { missingNumberPage, repeatedNumberPage } from '@/content/reference/numerology/loshuNumbers';
import { PATHS, exampleDates, mulankWorking, bhagyankWorking, daysOf, longDate } from '@/content/reference/numerology/common';
import { checkPage, checkTogether, linksOf, ownShare, wordCount, bodyStrings } from './helpers/referenceChecks';

const mulanks = DIGITS.map(mulankPage);
const bhagyanks = DIGITS.map(bhagyankPage);
const pairs = DIGITS.flatMap((m) => DIGITS.map((b) => pairPage(m, b)));
const loshuPages = [...DIGITS.map(missingNumberPage), ...DIGITS.map(repeatedNumberPage)];
const all = [...mulanks, ...bhagyanks, ...pairs];

const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(s.length / 2)]; };
const blocksOf = (p: RefPage, kind: RefBlock['kind']) => p.sections.flatMap((s) => s.blocks.filter((b) => b.kind === kind));

describe('entries', () => {
  it('lists every page once, with its family', () => {
    expect(MULANK_ENTRIES).toHaveLength(9);
    expect(BHAGYANK_ENTRIES).toHaveLength(9);
    expect(PAIR_ENTRIES).toHaveLength(81);
    for (const e of [...MULANK_ENTRIES, ...BHAGYANK_ENTRIES, ...PAIR_ENTRIES]) {
      const page = e.build();
      expect(page.path).toBe(e.path);
      expect(page.family).toBe(e.family);
    }
    expect(MULANK_ENTRIES.every((e) => e.family === 'numerology-mulank')).toBe(true);
    expect(BHAGYANK_ENTRIES.every((e) => e.family === 'numerology-bhagyank')).toBe(true);
    expect(PAIR_ENTRIES.every((e) => e.family === 'numerology-pair')).toBe(true);
  });
});

describe('every page', () => {
  it.each(all.map((p) => [p.path, p] as const))('%s passes the shared checks', (_path, page) => { checkPage(page); });

  it('the 99 pages and the 18 Lo Shu pages share no address, title, heading or question', () => {
    checkTogether([...all, ...loshuPages]);
  });

  it('the questions name the number and the answers are 30 to 75 words (15 to 75 on a pair page, where the tables say the rest)', () => {
    for (const p of all) for (const f of p.faqs) {
      const nums = p.path.match(/\d/g)!;
      expect(nums.some((d) => f.header.includes(d)), `${p.path}: "${f.header}"`).toBe(true);
      const w = wordCount([f.body]);
      expect(w, `${p.path}: ${f.id} is ${w} words`).toBeGreaterThanOrEqual(p.family === 'numerology-pair' ? 15 : 30);
      expect(w, `${p.path}: ${f.id} is ${w} words`).toBeLessThanOrEqual(75);
    }
    for (const p of mulanks) for (const f of p.faqs) expect(f.header).toMatch(/Mulank \d/);
    for (const p of bhagyanks) for (const f of p.faqs) expect(f.header).toMatch(/Bhagyank/);
    for (const p of pairs) for (const f of p.faqs) expect(f.header).toMatch(/Mulank \d and Bhagyank \d|Mulank \d with Bhagyank \d/);
  });

  it('question ids follow the family pattern', () => {
    for (const p of mulanks) for (const f of p.faqs) expect(f.id).toMatch(/^mu[1-9]-/);
    for (const p of bhagyanks) for (const f of p.faqs) expect(f.id).toMatch(/^bh[1-9]-/);
    for (const p of pairs) for (const f of p.faqs) expect(f.id).toMatch(/^p[1-9][1-9]-/);
  });

  it('titles of the three families have the shape the brief gives', () => {
    for (const p of mulanks) expect(p.title).toMatch(/^Mulank [1-9]: /);
    for (const p of bhagyanks) expect(p.title).toMatch(/^Bhagyank [1-9]: /);
    for (const p of pairs) {
      const [m, b] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1);
      expect(p.title).toContain(`Mulank ${m} Bhagyank ${b}`);
      expect(p.title).toContain(`Driver ${m}`);
      expect(p.title).toContain(`Conductor ${b}`);
    }
  });
});

describe('common helpers', () => {
  it('mulankWorking writes every day of the month as the sum the tool teaches', () => {
    expect(mulankWorking(5)).toBe('5');
    expect(mulankWorking(14)).toBe('1 + 4 = 5');
    expect(mulankWorking(19)).toBe('1 + 9 = 10 → 1 + 0 = 1');
    expect(mulankWorking(28)).toBe('2 + 8 = 10 → 1 + 0 = 1');
    expect(mulankWorking(29)).toBe('2 + 9 = 11 → 1 + 1 = 2');
    expect(mulankWorking(30)).toBe('3 + 0 = 3');
    for (let d = 1; d <= 31; d++) {
      const last = Number(mulankWorking(d).split('= ').pop());
      expect(last, `day ${d}`).toBe(loShu({ y: 1991, m: 1, d }, null).driver);
    }
  });

  it('exampleDates gives real dates with the Mulank and Bhagyank asked for, for all 81 pairs', () => {
    for (const m of DIGITS) for (const b of DIGITS) {
      const ds = exampleDates(m, b, 3);
      expect(ds, `${m}/${b}`).toHaveLength(3);
      expect(new Set(ds.map((d) => longDate(d))).size).toBe(3);
      for (const d of ds) {
        const r = loShu(d, null);
        expect(r.driver, longDate(d)).toBe(m);
        expect(r.conductor, longDate(d)).toBe(b);
        expect(daysOf(m)).toContain(d.d);
        const sum = Number(bhagyankWorking(d).split('= ').pop()!.split(' = ').pop());
        expect(sum).toBe(b);
        expect(d.y).toBeLessThanOrEqual(2030);
      }
    }
  });
});

describe('dates and relations are the engine’s', () => {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dateOf = (text: string) => {
    const m = /^(\d+) (\w+) (\d{4})$/.exec(text)!;
    return { d: Number(m[1]), m: MONTHS.indexOf(m[2]) + 1, y: Number(m[3]) };
  };

  it('every date in a pair table gives the pair', () => {
    for (const p of pairs) {
      const [m, b] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1).map(Number);
      const tables = blocksOf(p, 'table');
      const t = tables.find((x) => x.kind === 'table' && x.head[1] === 'Date of birth');
      expect(t, p.path).toBeDefined();
      if (t?.kind !== 'table') continue;
      for (const row of t.rows) {
        const r = loShu(dateOf(row[1]), null);
        expect([r.driver, r.conductor], `${p.path} ${row[1]}`).toEqual([m, b]);
        expect(row[2]).toBe(mulankWorking(dateOf(row[1]).d));
        expect(row[3]).toBe(bhagyankWorking(dateOf(row[1])));
      }
    }
  });

  it('every date on a Bhagyank page gives that Bhagyank, one in each decade', () => {
    for (const n of DIGITS) {
      const ds = datesForBhagyank(n);
      expect(ds).toHaveLength(5);
      expect(ds.map((d) => Math.floor(d.y / 10) * 10)).toEqual([1960, 1970, 1980, 1990, 2000]);
      const page = bhagyanks[n - 1];
      const t = blocksOf(page, 'table').find((x) => x.kind === 'table' && x.head[0] === 'Date of birth');
      expect(t?.kind === 'table' && t.rows.length).toBe(5);
      if (t?.kind !== 'table') continue;
      t.rows.forEach((row, i) => {
        const d = dateOf(row[0]);
        const r = loShu(d, null);
        expect(r.conductor, `${n} ${row[0]}`).toBe(n);
        expect(row[1]).toBe(mulankWorking(d.d));
        expect(row[2]).toBe(bhagyankWorking(d));
        expect(d).toEqual(ds[i]);
      });
    }
  });

  it('the worked example on a Bhagyank page ends on that Bhagyank', () => {
    for (const n of DIGITS) {
      const how = bhagyanks[n - 1].sections.find((s) => s.id === 'how')!;
      const text = how.blocks.filter((b) => b.kind === 'p').map((b) => (b.kind === 'p' ? b.text : '')).join(' ');
      const found = /born on (\d+ \w+ \d{4}), the Bhagyank is [^.]*= (\d)\. The day alone gives Mulank (\d)/.exec(text)!;
      const r = loShu(dateOf(found[1]), null);
      expect(r.conductor).toBe(n);
      expect(Number(found[2])).toBe(n);
      expect(Number(found[3])).toBe(r.driver);
    }
  });

  it('the Bhagyank is the digit of the Western Life Path, with 11, 22 and 33 as 2, 4 and 6', () => {
    for (let y = 1930; y <= 2029; y += 3) for (let m = 1; m <= 12; m++) for (const d of [1, 9, 13, 22, 28]) {
      const date = { y, m, d };
      const lp = lifePath(date);
      expect(lp.root, `${y}-${m}-${d}`).toBe(loShu(date, null).conductor);
    }
    expect(bhagyanks[1].sections.find((s) => s.id === 'western')!.blocks.some((b) => b.kind === 'p' && /Life Path 11/.test(b.text))).toBe(true);
  });

  it('every relation a page states is the engine’s', () => {
    for (const p of pairs) {
      const [m, b] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1).map(Number) as [Digit, Digit];
      const rel = pairRelation(m, b);
      const para = p.sections.find((s) => s.id === 'planets')!.blocks[0];
      expect(para.kind).toBe('p');
      if (para.kind !== 'p' || m === b) continue;
      const word = (r: string) => (r === 'enemy' ? 'unfriendly' : r === 'friend' ? 'a friend' : r);
      expect(para.text).toMatch(new RegExp(`as ${word(rel.aToB)}, and .* as ${word(rel.bToA)}, so`));
    }
    for (const p of mulanks) {
      const n = Number(p.path.match(/mulank-(\d)/)![1]) as Digit;
      const t = blocksOf(p, 'table').find((x) => x.kind === 'table' && x.head[0] === 'Number');
      if (t?.kind !== 'table') throw new Error('no relation table');
      expect(t.rows).toHaveLength(8);
      for (const row of t.rows) {
        const d = Number(row[0].replace('Mulank ', '')) as Digit;
        const expected = RELATION_TABLE[n][d] === 'enemy' ? 'Unfriendly' : RELATION_TABLE[n][d] === 'friend' ? 'Friend' : 'Neutral';
        expect(row[2], `${n}->${d}`).toBe(expected);
      }
    }
    for (const p of [...mulanks, ...bhagyanks]) {
      const n = Number(p.path.match(/-(\d)$/)![1]) as Digit;
      const t = blocksOf(p, 'table').find((x) => x.kind === 'table' && /^Bhagyank|^Mulank$/.test(x.head[0]) && x.head.includes('Planet') && x.head[2] === 'How the two planets stand');
      if (t?.kind !== 'table') throw new Error('no pair table');
      expect(t.rows).toHaveLength(9);
      t.rows.forEach((row, i) => {
        const other = (i + 1) as Digit;
        const [m, b] = p.family === 'numerology-mulank' ? [n, other] : [other, n];
        expect(t.links![i]).toBe(PATHS.pair(m, b));
        expect(row[0]).toBe(`Mulank ${m} with Bhagyank ${b}`);
      });
    }
  });

  it('each pair page shows exactly its row of the pair tables', () => {
    for (const p of pairs) {
      const [m, b] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1).map(Number) as [Digit, Digit];
      const tips = PAIR_TIPS[m][b];
      const facts = new Map(p.sections.flatMap((s) => s.blocks).flatMap((x) => (x.kind === 'facts' ? x.rows : [])).map((r) => [r.label, r.value]));
      const list = (xs: readonly (string | number)[]) => xs.join(', ');
      expect(facts.get('Lucky numbers')).toBe(tips.numbers.map((d) => `${d} ${['', 'Sun', 'Moon', 'Jupiter', 'Rahu', 'Mercury', 'Venus', 'Ketu', 'Saturn', 'Mars'][d]}`).join(', '));
      expect(facts.get('Dates that suit')).toBe(list(tips.dates));
      expect(facts.get('Dates to go carefully with')).toBe(tips.carefulDates.length ? list(tips.carefulDates) : 'None singled out for your pair.');
      expect(facts.get('Colours that suit')).toBe(list(tips.colours));
      expect(facts.get('Colours to go easy on')).toBe(tips.carefulColours.length ? list(tips.carefulColours) : 'None singled out for your pair.');
      expect(facts.get('Stones linked with the pair')).toBe(list(tips.stones));
      expect(facts.get('Stones the tables say to skip') ?? '').toBe(tips.stonesToSkip.length ? list(tips.stonesToSkip) : '');
      expect(facts.get('Lines of work that suit')).toBe(list(tips.work));
      expect(facts.get('Name totals that suit')).toBe(list(tips.names));
      expect(facts.get('Business name totals')).toBe(list(tips.business));
      expect(facts.has('Best name total')).toBe(!!tips.bestName);
      if (tips.bestName) expect(facts.get('Best name total')).toContain(String(tips.bestName));
      // The pair page carries the stone caution; the lineage attribution is in its source line, once.
      const notes = p.sections.flatMap((s) => s.blocks).flatMap((x) => (x.kind === 'note' ? [x.text] : []));
      expect(notes.some((t) => /qualified astrologer/.test(t))).toBe(true);
      expect(p.source).toContain('This method is a lineage teaching passed to VediCosmic’s founder by a spiritual guru, used here exactly as taught; it is not from a classical text.');
      // No 81-cell grid: two rows of links and one link to the chart on the index.
      expect(p.sections.some((s) => s.blocks.some((x) => x.kind === 'matrix'))).toBe(false);
      expect(linksOf(p)).toContain(`${PATHS.hub}#pairs`);
    }
  });

  it('Mulank pages carry the tool’s cautions where they show the matter', () => {
    for (const p of mulanks) {
      const notes = p.sections.flatMap((s) => s.blocks).flatMap((x) => (x.kind === 'note' ? [x.text] : []));
      expect(notes.some((t) => /qualified astrologer/.test(t)), p.path).toBe(true);
      expect(notes.some((t) => /lineage teaching/.test(t)), p.path).toBe(true);
      expect(notes.some((t) => /preference of the tradition/.test(t)), p.path).toBe(true);
      const n = Number(p.path.match(/(\d)$/)![1]);
      const hasHealth = [1, 2, 5, 8, 9].includes(n);
      expect(notes.some((t) => /not medical advice/i.test(t)), p.path).toBe(hasHealth);
    }
  });
});

describe('links', () => {
  const NUM_LINK = new RegExp(`^/numerology(/(missing-number-[1-9]|repeated-number-[1-9]|mulank-[1-9]|bhagyank-[1-9]|mulank-[1-9]-bhagyank-[1-9]|chaldean-compound-numbers|name-number-(1[0-9]|[2-4][0-9]|5[0-2])|mobile-number-pair-chart|number-compatibility-chart|personal-year-2027|kua-number))?$`);
  const toolSlugs = new Set(TOOLS.map((t) => t.slug));

  it('every link goes to a page of the family, a tool or a blog post that exists', () => {
    for (const p of all) {
      for (const to of linksOf(p)) {
        const [path] = to.split('#');
        if (path === '/') continue;
        if (path.startsWith('/numerology')) expect(path, `${p.path} -> ${to}`).toMatch(NUM_LINK);
        else if (path.startsWith('/tools/')) expect(toolSlugs.has(path.slice('/tools/'.length)), `${p.path} -> ${to}`).toBe(true);
        else if (path.startsWith('/blog/')) expect(getBlogPost(path.slice('/blog/'.length)), `${p.path} -> ${to}`).toBeDefined();
        else throw new Error(`${p.path}: unexpected link ${to}`);
      }
    }
  });

  it('each page links its two numbers’ own pages and the calculator', () => {
    for (const p of pairs) {
      const links = linksOf(p);
      const [m, b] = p.path.match(/mulank-(\d)-bhagyank-(\d)/)!.slice(1);
      expect(links).toContain(`/numerology/mulank-${m}`);
      expect(links).toContain(`/numerology/bhagyank-${b}`);
      expect(links).toContain('/tools/numerology');
    }
  });
});

describe('uniqueness and size', () => {
  const report = (name: string, pages: RefPage[]) => {
    const share = ownShare(pages);
    const shares = pages.map((p) => share.get(p.path)!);
    const words = pages.map((p) => wordCount(bodyStrings(p)));
    const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
    console.log(`${name}: own share min ${pct(Math.min(...shares))}, median ${pct(median(shares))}; words min ${Math.min(...words)}, median ${median(words)}, max ${Math.max(...words)}`);
    return { shares, words };
  };

  it('reports the share of each page that is its own, and its length', () => {
    const mu = report('Mulank', mulanks);
    const bh = report('Bhagyank', bhagyanks);
    const pr = report('Pairs', pairs);
    const mixed = ownShare(all);
    console.log(`All 99 together: min ${(Math.min(...all.map((p) => mixed.get(p.path)!)) * 100).toFixed(1)}%`);
    expect(Math.min(...mu.words)).toBeGreaterThanOrEqual(300);
    expect(Math.min(...bh.words)).toBeGreaterThanOrEqual(300);
    expect(Math.min(...pr.words)).toBeGreaterThanOrEqual(300);
    expect(median(pr.shares)).toBeGreaterThanOrEqual(0.5);
    expect(Math.min(...pr.shares)).toBeGreaterThanOrEqual(0.4);
  });
});
