/**
 * The chart reference pages: the Chaldean compound chart and its 43 name-number pages, the mobile
 * pair chart, the compatibility chart, Personal Year 2027, the Kua number and the hub. Every figure
 * in a table is recomputed here from the engine, and every link is checked against the addresses
 * of the family, the tools and the blog.
 */
import { describe, expect, it } from 'vitest';
import {
  CHALDEAN_VALUES, DIGITS, PAIR_IMPACT, PAIR_YOGA, PLANET_OF, RELATION_TABLE, analyseMobile, chaldeanName, compoundKeyOf,
  daysInMonth, digitSum, kua, pairImpact, pairRelation, pairYoga, personalCycles, relationsOf, rootOf, type Digit, type Gender,
} from '@/engine/numerology';
import { compoundReading } from '@/data/numerology/chaldeanCompounds';
import { PAIR_TIPS } from '@/data/numerology/pairTips';
import { RELATION_TEXT } from '@/data/numerology/loshuText';
import { CYCLE_TEXT } from '@/data/numerology/westernText';
import { getBlogPost } from '@/data/blog';
import { getTool } from '@/content/routes';
import type { RefBlock, RefPage } from '@/types/reference.types';
import { COMPOUNDS, PATHS } from '@/content/reference/numerology/common';
import { COMPOUND_ENTRIES, compoundChartPage, nameNumberPage, pairsListing, reachingFromAbove } from '@/content/reference/numerology/compound';
import { CHART_ENTRIES, KUA_YEARS, PAIR_KEYS, compatibilityChartPage, kuaFor, kuaNumberPage, mobilePairChartPage, personalYear2027Page, personalYearOf, pairsByMutual } from '@/content/reference/numerology/charts';
import { HUB_ENTRIES, hubPage } from '@/content/reference/numerology/hub';
import { INDIAN_NAMES, WORLD_NAMES, namesAdding } from '@/content/reference/numerology/exampleNames';
import { missingNumberPage, repeatedNumberPage } from '@/content/reference/numerology/loshuNumbers';
import { bodyStrings, checkPage, checkTogether, linksOf, ownShare, wordCount } from './helpers/referenceChecks';

const entries = [...COMPOUND_ENTRIES, ...CHART_ENTRIES, ...HUB_ENTRIES];
const pages: RefPage[] = entries.map((e) => e.build());
const byPath = new Map(pages.map((p) => [p.path, p]));
const nameNumberPages = COMPOUNDS.map((n) => byPath.get(PATHS.nameNumber(n))!);
const loshuPages = DIGITS.flatMap((n) => [missingNumberPage(n), repeatedNumberPage(n)]);

const tables = (page: RefPage) => page.sections.flatMap((s) => s.blocks).filter((b): b is Extract<RefBlock, { kind: 'table' }> => b.kind === 'table');
const tableOf = (page: RefPage, caption: RegExp) => tables(page).find((t) => caption.test(t.caption))!;
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

describe('the chart pages as a set', () => {
  it('has 49 pages, each at the address and in the family its entry gives', () => {
    expect(pages).toHaveLength(1 + 43 + 4 + 1);
    entries.forEach((e, i) => { expect(pages[i].path).toBe(e.path); expect(pages[i].family).toBe(e.family); });
    expect(new Set(pages.map((p) => p.family))).toEqual(new Set([
      'numerology-compound-chart', 'numerology-name-number', 'numerology-mobile-pairs', 'numerology-compatibility',
      'numerology-personal-year', 'numerology-kua', 'numerology-hub',
    ]));
  });

  it.each(pages.map((p) => [p.path, p] as const))('%s passes the page checks', (_path, page) => { checkPage(page); });

  it('shares no address, title, description, heading or question with the other pages, the 18 Lo Shu pages included', () => {
    checkTogether([...pages, ...loshuPages]);
  });

  it('puts the right words in the titles that were asked for', () => {
    expect(byPath.get(PATHS.personalYear)!.title).toMatch(/Personal Year/);
    expect(byPath.get(PATHS.personalYear)!.title).toContain('2027');
    expect(byPath.get(PATHS.hub)!.crumbs.map((c) => c.path)).toEqual(['/', PATHS.hub]);
    for (const p of pages.filter((x) => x.path !== PATHS.hub)) expect(p.crumbs.map((c) => c.path)).toEqual(['/', PATHS.hub, p.path]);
  });

  it('links only to the family’s own addresses, to tools that exist and to posts that exist', () => {
    const NUM = /^\/numerology(\/(missing-number-[1-9]|repeated-number-[1-9]|mulank-[1-9]|bhagyank-[1-9]|mulank-[1-9]-bhagyank-[1-9]|chaldean-compound-numbers|lo-shu-grid-planes|lo-shu-grid-raj-yogs|name-number-(1[0-9]|[2-4][0-9]|5[0-2])|mobile-number-pair-chart|number-compatibility-chart|personal-year-2027|kua-number))?$/;
    for (const p of pages) {
      for (const to of new Set(linksOf(p))) {
        if (to === '/') continue;
        if (to.startsWith('/numerology')) expect(NUM.test(to), `${p.path}: ${to}`).toBe(true);
        else if (to.startsWith('/tools/')) expect(getTool(to.slice('/tools/'.length)), `${p.path}: ${to}`).toBeTruthy();
        else if (to.startsWith('/blog/')) expect(getBlogPost(to.slice('/blog/'.length)), `${p.path}: ${to}`).toBeTruthy();
        else throw new Error(`${p.path}: link ${to} is outside the family, the tools and the blog`);
      }
    }
  });

  it('prints how long the pages are and how much of each name-number page is its own', () => {
    const words = pages.map((p) => wordCount(bodyStrings(p)));
    const share = ownShare(nameNumberPages);
    const values = [...share.values()];
    // The same measure with every figure masked, so a sentence that differs only by its number does not count as its own.
    const masked = nameNumberPages.map((p) => ({ ...p, lede: p.lede.replace(/\d+/g, '#'), sections: p.sections.map((s) => ({ ...s, blocks: s.blocks.map((b) => (b.kind === 'p' || b.kind === 'note' ? { ...b, text: b.text.replace(/\d+/g, '#') } : b)) })), faqs: p.faqs.map((f) => ({ ...f, header: f.header.replace(/\d+/g, '#'), body: f.body.replace(/\d+/g, '#') })) }));
    const strict = [...ownShare(masked).values()];
    console.log(`WORDS min ${Math.min(...words)} median ${median(words)} max ${Math.max(...words)} (${pages.length} pages)`);
    console.log(`NAME-NUMBER WORDS min ${Math.min(...nameNumberPages.map((p) => wordCount(bodyStrings(p))))} median ${median(nameNumberPages.map((p) => wordCount(bodyStrings(p))))} max ${Math.max(...nameNumberPages.map((p) => wordCount(bodyStrings(p))))}`);
    console.log(`OWNSHARE name numbers min ${Math.min(...values).toFixed(3)} median ${median(values).toFixed(3)}; with figures masked min ${Math.min(...strict).toFixed(3)} median ${median(strict).toFixed(3)}`);
    const maskedLow = [...ownShare(masked)].sort((a, b) => a[1] - b[1]).map(([k, v]) => `${k.split('-').pop()}=${v.toFixed(2)}`);
    console.log(`masked ownShare, lowest to highest: ${maskedLow.join(' ')}`);
    const low = [...share].sort((a, b) => a[1] - b[1]).slice(0, 5).map(([k, v]) => `${k.split('-').pop()}=${v.toFixed(2)}`);
    console.log(`lowest ownShare: ${low.join(' ')}`);
    expect(Math.min(...values)).toBeGreaterThan(0.3);
  });
});

describe('the compound chart', () => {
  const page = compoundChartPage();

  it('lists the letter values straight from the engine, with no 9', () => {
    const t = tableOf(page, /letter values/);
    expect(t.rows).toHaveLength(8);
    const seen: string[] = [];
    for (const [value, letters] of t.rows) {
      for (const ch of letters.split(', ')) { expect(CHALDEAN_VALUES[ch]).toBe(Number(value)); seen.push(ch); }
    }
    expect(seen.sort().join('')).toBe(Object.keys(CHALDEAN_VALUES).sort().join(''));
    expect(Object.values(CHALDEAN_VALUES)).not.toContain(9);
  });

  it('works Mahesh through the engine', () => {
    const w = chaldeanName('Mahesh')!;
    expect(w.compound).toBe(23);
    const facts = page.sections.find((s) => s.id === 'working')!.blocks.find((b) => b.kind === 'facts') as Extract<RefBlock, { kind: 'facts' }>;
    expect(facts.rows[0].value).toBe('M 4 + A 1 + H 5 + E 5 + S 3 + H 5 = 23');
    expect(facts.rows[2].value).toContain('= 5');
    expect(compoundKeyOf(64)).toBe(10);
  });

  it('has one row for each of the 43 numbers: root, planet and the reading, each linking to its page', () => {
    const t = tableOf(page, /Compound numbers 10 to 52/);
    expect(t.rows).toHaveLength(43);
    t.rows.forEach(([n, root, planet, line], i) => {
      const num = Number(n);
      expect(num).toBe(10 + i);
      expect(root).toBe(String(rootOf(num)));
      expect(planet).toBe(PLANET_OF[rootOf(num)]);
      const r = compoundReading(num)!;
      expect(line).toContain(r.text);
      if (r.symbol) expect(line).toContain(r.symbol);
      if (r.sameAs) expect(line).toContain(`Same reading as ${r.sameAs}`);
      expect(t.links![i]).toBe(PATHS.nameNumber(num));
    });
  });

  it('lists the numbers that are read as another exactly as the data gives them', () => {
    const list = page.sections.find((s) => s.id === 'shared')!.blocks.find((b) => b.kind === 'list') as Extract<RefBlock, { kind: 'list' }>;
    const expected = COMPOUNDS.filter((n) => compoundReading(n)!.sameAs).map((n) => `${n} is read as ${compoundReading(n)!.sameAs}`);
    expect(list.items).toEqual(expected);
    expect(expected).toHaveLength(17);
  });
});

describe('the name-number pages', () => {
  it('give each number’s own reading and root in the lede and the glance', () => {
    for (const n of COMPOUNDS) {
      const p = byPath.get(PATHS.nameNumber(n))!;
      const r = compoundReading(n)!;
      // A whole sentence that answers the question at once: it opens with the name number, ends in a full stop and carries the reading.
      expect(p.lede).toMatch(/^In Chaldean numerology the name number \(Namank नामांक\) \d+/);
      expect(p.lede.endsWith('.')).toBe(true);
      expect(p.lede.toLowerCase()).toContain(r.text.toLowerCase());
      expect(p.lede).toContain(`adds down to ${rootOf(n)}`);
      expect(p.glance!.find((g) => g.label === 'Root')!.value).toBe(`${rootOf(n)}, ${PLANET_OF[rootOf(n)]}`);
      expect(p.faqs.every((f) => f.id.startsWith(`nn${n}-`) && f.header.includes(String(n)))).toBe(true);
      expect(p.title).toContain(String(n));
    }
  });

  it('state the pairs that list the number exactly as the tables hold them', () => {
    for (const n of COMPOUNDS) {
      const brute: [number, number][] = [];
      for (const m of DIGITS) for (const b of DIGITS) if (PAIR_TIPS[m][b].names.includes(n)) brute.push([m, b]);
      expect(pairsListing(n)).toEqual(brute);
      const p = byPath.get(PATHS.nameNumber(n))!;
      expect(p.glance!.find((g) => g.label === 'Pairs that list it')!.value).toBe(`${brute.length} of 81`);
      const section = p.sections.find((s) => s.id === 'pairs');
      // A number no pair lists gets no empty "pairs that list" section; the glance and the questions say so.
      if (!brute.length) { expect(section, `name number ${n}`).toBeUndefined(); continue; }
      const facts = section!.blocks.find((b) => b.kind === 'facts') as Extract<RefBlock, { kind: 'facts' }> | undefined;
      {
        const rows = facts!.rows.map((r) => r.label + ' ' + r.value);
        const flat = rows.join(' ');
        for (const [m, b] of brute) {
          const row = facts!.rows.find((r) => r.label === `Mulank ${m}`)!;
          expect(row.value.replace(/^Bhagyank /, '').split(/, | and /).map(Number)).toContain(b);
        }
        expect(flat.length).toBeGreaterThan(0);
        const links = section!.blocks.find((b) => b.kind === 'links') as Extract<RefBlock, { kind: 'links' }>;
        for (const l of links.items) {
          const [, m, b] = /mulank-(\d)-bhagyank-(\d)$/.exec(l.to)!;
          expect(PAIR_TIPS[Number(m) as Digit][Number(b) as Digit].names).toContain(n);
        }
      }
    }
  });

  it('give names whose total the engine confirms, and leave the block out where none add up', () => {
    let withNames = 0;
    for (const n of COMPOUNDS) {
      const p = byPath.get(PATHS.nameNumber(n))!;
      const names = namesAdding(n);
      for (const x of names) expect(chaldeanName(x.name)!.compound).toBe(n);
      const section = p.sections.find((s) => s.id === 'names');
      if (!names.length) { expect(section).toBeUndefined(); continue; }
      withNames++;
      const facts = section!.blocks.find((b) => b.kind === 'facts') as Extract<RefBlock, { kind: 'facts' }>;
      for (const row of facts.rows) {
        expect(row.value.endsWith(`= ${n}`)).toBe(true);
        expect(chaldeanName(row.label)!.compound).toBe(n);
      }
    }
    console.log(`name numbers with a names block: ${withNames} of 43; without: ${COMPOUNDS.filter((n) => !namesAdding(n).length).join(', ')}`);
  });

  it('keep the example names to single given names', () => {
    for (const name of [...INDIAN_NAMES, ...WORLD_NAMES]) expect(name).toMatch(/^[A-Z][a-z]+$/);
  });

  it('say which totals above 52 reach the number, as the engine adds them down', () => {
    for (const n of COMPOUNDS) {
      const brute = Array.from({ length: 47 }, (_, i) => 53 + i).filter((t) => compoundKeyOf(t) === n);
      expect(reachingFromAbove(n)).toEqual(brute);
    }
    expect(reachingFromAbove(10)).toEqual([55, 64, 73, 82, 91]);
  });

  it('describe the numbers read as another with that number’s reading', () => {
    const p = nameNumberPage(46);
    expect(p.lede).toContain('has no reading of its own in Cheiro’s list and takes that of 37');
    expect(p.lede.toLowerCase()).toContain(compoundReading(37)!.text.toLowerCase());
    expect(nameNumberPage(23).sub).toContain('The Royal Star of the Lion');
  });
});

describe('the mobile pair chart', () => {
  const page = mobilePairChartPage();

  it('lists every pair with the class, yoga and reading the engine gives', () => {
    const rows = tables(page).filter((t) => t.head[0] === 'Pair' && t.head.length === 5).flatMap((t) => t.rows);
    expect(rows).toHaveLength(PAIR_KEYS.length + 1);
    for (const [label, planets, cls, yoga] of rows) {
      const a = Number(label[0]); const b = Number(label[1]);
      expect(cls.toLowerCase()).toBe(pairImpact(a, b));
      expect(yoga === 'None' ? null : yoga).toBe(pairYoga(a, b) ? { raj: 'Raj yog', bandhan: 'Bandhan yog', budhaditya: 'Budhaditya yog', gajakesari: 'Gajakesari yog', 'chandra-mangal': 'Chandra-Mangal yog', 'lakshmi-narayan': 'Lakshmi-Narayan yog', grahan: 'Grahan yog', 'guru-chandal': 'Guru-Chandal yog', vish: 'Vish yog', shrapit: 'Shrapit yog', angarak: 'Angarak yog' }[pairYoga(a, b)!] : null);
      expect(planets.length).toBeGreaterThan(3);
    }
    expect(PAIR_KEYS.every((k) => PAIR_IMPACT[k])).toBe(true);
    expect(Object.keys(PAIR_YOGA).every((k) => PAIR_KEYS.includes(k))).toBe(true);
  });

  it('works the 98765 43210 example through the engine', () => {
    const r = analyseMobile('9876543210')!;
    const t = tableOf(page, /nine pairs/);
    expect(t.rows).toHaveLength(9);
    r.sequence.forEach((p, i) => expect(t.rows[i][1]).toBe(p.pair.join('')));
    const p = page.sections.find((s) => s.id === 'example')!.blocks[0] as { text: string };
    expect(p.text).toContain(`add to ${r.total}`);
    expect(p.text).toContain(`root ${r.root}`);
  });
});

describe('the compatibility chart', () => {
  const page = compatibilityChartPage();
  const word = { friend: 'Friend', neutral: 'Neutral', enemy: 'Unfriendly' } as const;

  it('shows the 9 by 9 table from RELATION_TABLE and the per-number lists from relationsOf', () => {
    const t = tableOf(page, /regards the planet/);
    expect(t.rows).toHaveLength(9);
    DIGITS.forEach((a, i) => DIGITS.forEach((b, j) => {
      expect(t.rows[i][j + 1]).toBe(a === b ? 'Same' : word[RELATION_TABLE[a][b]]);
    }));
    const facts = page.sections.find((s) => s.id === 'by-number')!.blocks.find((b) => b.kind === 'facts') as Extract<RefBlock, { kind: 'facts' }>;
    DIGITS.forEach((n, i) => {
      const r = relationsOf(n);
      const tag = (ds: Digit[]) => (ds.length ? ds.map((d) => `${d} ${PLANET_OF[d]}`).join(', ') : 'none');
      expect(facts.rows[i].value).toBe(`Friends: ${tag(r.friends)}. Neutral: ${tag(r.neutral)}. Unfriendly: ${tag(r.enemies)}.`);
    });
  });

  it('counts the six mutual readings over the 36 pairs and uses the tool’s own words', () => {
    const t = tableOf(page, /six readings/);
    const by = pairsByMutual();
    const keys = ['mutual-friends', 'friendly', 'neutral', 'mixed', 'strained', 'opposed'] as const;
    keys.forEach((k, i) => {
      expect(t.rows[i][0]).toBe(RELATION_TEXT[k].label);
      expect(t.rows[i][1]).toBe(RELATION_TEXT[k].text);
      expect(Number(t.rows[i][2])).toBe(by[k].length);
      for (const [a, b] of by[k]) expect(pairRelation(a, b).mutual).toBe(k);
    });
    expect(keys.reduce((n, k) => n + by[k].length, 0)).toBe(36);
  });

  it('links all 81 pair pages in the matrix', () => {
    const m = page.sections.flatMap((s) => s.blocks).find((b) => b.kind === 'matrix') as Extract<RefBlock, { kind: 'matrix' }>;
    for (const r of DIGITS) for (const c of DIGITS) expect(m.href(r, c)).toBe(PATHS.pair(r, c));
  });
});

describe('Personal Year 2027', () => {
  const page = personalYear2027Page();

  it('gives, for every birth month and day, the personal year the engine gives', () => {
    const t = tableOf(page, /every birth month and day/);
    expect(t.rows).toHaveLength(12);
    for (let m = 1; m <= 12; m++) {
      for (let d = 1; d <= daysInMonth(2024, m); d++) {
        const cell = Number(t.rows[m - 1][rootOf(d)]);
        expect(cell, `${d}/${m}`).toBe(personalCycles({ y: 1980, m, d }, { y: 2027, m: 1, d: 1 }).year);
        expect(cell).toBe(personalCycles({ y: 1980, m, d }, { y: 2027, m: 12, d: 31 }).year);
        expect(cell).toBe(rootOf(rootOf(m) + rootOf(d) + rootOf(digitSum(2027))));
      }
    }
    expect(personalYearOf(8, 15)).toBe(7);
  });

  it('takes each theme from CYCLE_TEXT and calls 2027 a universal year of 2', () => {
    const t = tableOf(page, /themes/);
    DIGITS.forEach((n, i) => expect(t.rows[i]).toEqual([String(n), CYCLE_TEXT[n].keyword, CYCLE_TEXT[n].year]));
    expect(page.glance![0].value).toBe('2027 adds down to 2');
    expect(page.title).toContain('Personal Year');
  });
});

describe('the Kua number', () => {
  const page = kuaNumberPage();
  const classic = (y: number, g: Gender): number => {
    const yy = y % 100;
    const raw = g === 'male' ? (y < 2000 ? 100 - yy : 99 - yy) : (y < 2000 ? yy + 5 : yy + 6);
    return raw === 0 ? 9 : rootOf(raw);
  };

  it('tabulates every year from 1950 to 2030 for men and women, as the engine and the classic rules give it', () => {
    const rows = tables(page).filter((t) => t.head[0] === 'Year of birth').flatMap((t) => t.rows);
    expect(rows).toHaveLength(81);
    rows.forEach(([year, man, woman], i) => {
      const y = 1950 + i;
      expect(year).toBe(String(y));
      for (const [cell, g] of [[man, 'male'], [woman, 'female']] as const) {
        const raw = classic(y, g);
        const mansion = raw === 5 ? (g === 'male' ? 2 : 8) : raw;
        expect(cell).toBe(raw === 5 ? `${mansion} (from 5)` : String(mansion));
        expect(kua({ y, m: 7, d: 1 }, g).mansion).toBe(mansion);
        expect(kuaFor(y, g).raw).toBe(raw);
      }
    });
    expect(KUA_YEARS).toHaveLength(81);
  });

  it('agrees with the digit-sum rule for every year from 1900 to 2099', () => {
    for (let y = 1900; y <= 2099; y++) for (const g of ['male', 'female'] as const) {
      const root = rootOf(digitSum(y));
      expect(kuaFor(y, g).raw).toBe(rootOf(g === 'male' ? 11 - root : 4 + root));
      expect(kuaFor(y, g).raw).toBe(classic(y, g));
    }
  });

  it('shows that January and early February births can differ under the solar-year rule', () => {
    const early = kua({ y: 1990, m: 1, d: 20 }, 'male');
    expect(early.solarYearAlternative!.mansion).not.toBe(early.mansion);
    expect(kua({ y: 1990, m: 2, d: 3 }, 'male').solarYearAlternative).not.toBeNull();
    expect(kua({ y: 1990, m: 2, d: 4 }, 'male').solarYearAlternative).toBeNull();
    expect(early.solarYearAlternative!.mansion).toBe(kuaFor(1989, 'male').mansion);
  });
});

describe('the hub', () => {
  const page = hubPage();

  it('links every page of the family', () => {
    const links = new Set(linksOf(page));
    const expected = [
      ...DIGITS.flatMap((n) => [PATHS.mulank(n), PATHS.bhagyank(n), PATHS.missing(n), PATHS.repeated(n)]),
      ...DIGITS.flatMap((m) => DIGITS.map((b) => PATHS.pair(m, b))),
      PATHS.compoundChart, ...COMPOUNDS.map((n) => PATHS.nameNumber(n)),
      PATHS.mobilePairs, PATHS.compatibility, PATHS.personalYear, PATHS.kua,
      '/tools/numerology', '/tools/chaldean', '/tools/mobile-numerology', '/tools/life-path',
    ];
    for (const to of expected) expect(links.has(to), to).toBe(true);
    for (const p of pages.filter((x) => x.path !== PATHS.hub)) expect(links.has(p.path), p.path).toBe(true);
  });
});
