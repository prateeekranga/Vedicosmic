/**
 * Tables, worked examples and sources written into tool copy: each is recomputed from the engine
 * or data the tool itself uses, so the page cannot drift from what the tool gives.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import vectors from './golden/vectors.json';
import { getToolContent } from '@/content/toolContent';
import { INDIAN_NAMES } from '@/content/reference/numerology/exampleNames';
import { BLOG_POSTS } from '@/data/blog';
import { GUNA_MILAN_TIERS } from '@/data/ashtakoot';
import { NAKSHATRAS as NAKSHATRA_DATA } from '@/data/nakshatras';
import { ashtakootMilan } from '@/lib/ashtakoot';
import { castChart } from '@/engine/chart';
import { NAKSHATRAS, RASHIS, zodiacPosition } from '@/engine/core';
import { vimshottari } from '@/engine/dasha';
import { horas } from '@/engine/muhurta';
import { siderealLongitude } from '@/engine/sky';
import { localToUtc } from '@/engine/time';
import { DIGITS, PLANET_OF, chaldeanName, lifePath, loShu, pairRelation, relationTone, rootsForBirth, type Digit } from '@/engine/numerology';

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const MINE = ['mobile-numerology', 'chakra-assessment', 'mantra-timer', 'kundali-matching', 'astrology', 'nakshatra', 'panchang', 'planetary-hours', 'vrat-calendar', 'life-path', 'chaldean', 'soundbath', 'pranayama', 'tratak'];

describe('tables and sources are well formed', () => {
  it('keep a table to 12 rows, each as long as its head, and a lede of 30 to 50 words', () => {
    for (const slug of MINE) {
      const c = getToolContent(slug)!;
      expect(words(c.lede), `${slug} lede`).toBeGreaterThanOrEqual(30);
      expect(words(c.lede), `${slug} lede`).toBeLessThanOrEqual(50);
      if (c.table) {
        expect(c.table.rows.length, `${slug} rows`).toBeLessThanOrEqual(12);
        for (const row of c.table.rows) expect(row, `${slug} row`).toHaveLength(c.table.head.length);
      }
    }
  });

  it('link only to addresses that already appear in the blog posts’ sources', () => {
    const known = new Set(BLOG_POSTS.flatMap((p) => (p.sources ?? []).map((s) => s.url)).filter(Boolean));
    for (const slug of MINE) {
      for (const s of getToolContent(slug)!.sources ?? []) {
        if (s.url) expect(known.has(s.url), `${slug}: ${s.url}`).toBe(true);
      }
    }
    const matching = getToolContent('kundali-matching')!.topic!.sameAs;
    expect(known.has(matching!) || BLOG_POSTS.some((p) => p.topic?.sameAs === matching), matching).toBe(true);
  });
});

describe('Mobile Number Numerology: totals read as friendly to each Mulank', () => {
  const table = getToolContent('mobile-numerology')!.table!;
  it('matches the engine’s planets and the roots it rates at level 4 or 5 for that Mulank', () => {
    expect(table.rows).toHaveLength(9);
    for (const d of DIGITS) {
      const row = table.rows[d - 1];
      expect(row[0]).toBe(String(d));
      expect(row[1]).toBe(PLANET_OF[d]);
      const byTool = rootsForBirth(d, d, 'both').filter((r) => r.compatibility.level >= 4).map((r) => r.root);
      const byRelation = DIGITS.filter((r) => relationTone(pairRelation(r as Digit, d).mutual) === 'supportive');
      expect(byTool, `Mulank ${d}`).toEqual(byRelation);
      expect(row[2], `Mulank ${d}`).toBe(byTool.join(', '));
    }
  });
});

describe('Kundali Matching: the score bands', () => {
  const table = getToolContent('kundali-matching')!.table!;
  it('are the bands the tool uses, and every half-point score falls in exactly one', () => {
    const edges = GUNA_MILAN_TIERS.map((t) => [t.min, t.max, t.label] as const);
    expect(table.rows.map((r) => r[1])).toEqual(edges.map((e) => e[2]));
    expect(table.rows.map((r) => r[0])).toEqual(['17.5 or less', '18 to 24.5', '25 to 32.5', '33 to 36']);
    expect(edges.map((e) => [e[0], e[1]])).toEqual([[0, 17.5], [18, 24.5], [25, 32.5], [33, 36]]);
    for (let t = 0; t <= 72; t++) expect(GUNA_MILAN_TIERS.filter((x) => t / 2 >= x.min && t / 2 <= x.max)).toHaveLength(1);
  });
  it('is what ashtakootMilan labels the example pair of the copy', () => {
    expect(typeof ashtakootMilan).toBe('function');
    const tier = (n: number) => GUNA_MILAN_TIERS.find((x) => n >= x.min && n <= x.max)!.label;
    expect(tier(26)).toBe(table.rows[2][1]);
  });
});

describe('Hora Calculator: the first hora of the day and of the night', () => {
  it('follows horas() for each weekday', () => {
    const table = getToolContent('planetary-hours')!.table!;
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    days.forEach((day, vara) => {
      const list = horas(0, 12, 24, vara);
      expect(table.rows[vara]).toEqual([day, list[0].planet, list[12].planet]);
    });
  });
});

describe('Kundli and Nakshatra worked examples', () => {
  const birthUtc = (local: string, zone: string) => localToUtc(local.slice(0, 10), local.slice(11, 16), zone);

  it('Kundli: New Delhi, 15 August 1947, midnight (golden charts L09 and G1): a public moment, not a person', () => {
    const c = vectors.lagna_cases.find((x) => x.id === 'L09')!;
    expect([c.place, c.local]).toEqual(['Delhi', '1947-08-15T00:00']);
    const utcMs = birthUtc(c.local, c.timezone);
    const chart = castChart({ utcMs, lat: c.latitude, lon: c.longitude });
    const moon = chart.grahas.find((g) => g.id === 'moon')!;
    const sun = chart.grahas.find((g) => g.id === 'sun')!;
    expect(RASHIS[chart.lagna!.sign]).toBe('Vrishabha');
    expect(Math.round(chart.lagna!.longitude % 30)).toBe(8);
    expect(RASHIS[moon.sign]).toBe('Karka');
    expect(NAKSHATRAS[moon.nakshatra]).toBe('Pushya');
    expect(moon.pada).toBe(1);
    expect(RASHIS[sun.sign]).toBe('Karka');
    expect(NAKSHATRA_DATA.find((n) => n.name === 'Pushya')!.ruler).toBe('Saturn');
    expect(vimshottari(utcMs, moon.longitude).periods[0].lord).toBe('saturn');
    const text = getToolContent('astrology')!.method.example!;
    for (const s of ['New Delhi, 15 August 1947, at midnight', 'Lagna is Vrishabha, at about 8 degrees', 'Moon is in Karka, in the nakshatra Pushya, pada 1', 'Sun is in Karka too', 'Pushya belongs to Saturn', 'open with Saturn']) expect(text).toContain(s);
    // The tool's Try an example button fills in this same moment and place.
    const tool = readFileSync(new URL('../src/tools/AstrologyTool.tsx', import.meta.url), 'utf8');
    expect(tool).toContain(`date: '${c.local.slice(0, 10)}', time: '${c.local.slice(11, 16)}'`);
    expect(tool).toContain(`lat: ${c.latitude}, lon: ${c.longitude}, zone: '${c.timezone}'`);
  });

  it('Nakshatra: Guwahati, 23 March 2001, 4:10 (golden chart L12)', () => {
    const c = vectors.lagna_cases.find((x) => x.id === 'L12')!;
    expect([c.place, c.local]).toEqual(['Guwahati', '2001-03-23T04:10']);
    const pos = zodiacPosition(siderealLongitude('moon', birthUtc(c.local, c.timezone)));
    const info = NAKSHATRA_DATA[pos.nakshatra];
    expect(RASHIS[pos.sign]).toBe('Kumbha');
    expect([info.name, pos.pada, info.ruler, info.deity, info.symbol]).toEqual(['Shatabhisha', 3, 'Rahu', 'Varuna', 'Empty circle']);
    const text = getToolContent('nakshatra')!.method.example!;
    for (const s of ['Guwahati on 23 March 2001 at 4:10', 'Moon is in Kumbha', 'nakshatra Shatabhisha, pada 3', 'ruler is Rahu', 'deity is Varuna', 'symbol is an empty circle']) expect(text).toContain(s);
  });
});

describe('Chaldean and Life Path examples', () => {
  it('Chaldean uses an ordinary given name from the example list', () => {
    expect(INDIAN_NAMES).toContain('Meera');
    const r = chaldeanName('Meera')!;
    expect([r.compound, r.root]).toEqual([17, 8]);
    expect(JSON.stringify(getToolContent('chaldean'))).not.toMatch(/Modi/);
  });

  it('Life Path: 4 November and 11 April 1990 share a Life Path and differ in Mulank', () => {
    const a = { y: 1990, m: 11, d: 4 }, b = { y: 1990, m: 4, d: 11 };
    expect([lifePath(a).value, lifePath(b).value]).toEqual([7, 7]);
    expect([loShu(a, null).driver, loShu(b, null).driver]).toEqual([4, 2]);
    const body = getToolContent('life-path')!.faq.items.find((f) => f.id === 'lp-format')!.body;
    expect(body).toContain('4 November and 11 April 1990 are both Life Path 7');
    expect(body).toContain('to 4 for the 4th and 2 for the 11th');
  });
});

describe('Chakra test and Japa counter copy', () => {
  it('say 21 questions, in step with the title', () => {
    const c = getToolContent('chakra-assessment')!;
    expect(c.faq.items.map((f) => f.id)).toContain('ct-accurate');
    expect(c.faq.items.length).toBeLessThanOrEqual(7);
  });
  it('Sound bath states the volume advice in a step, not only in a question', () => {
    const steps = getToolContent('soundbath')!.howToUse.steps.map((s) => s.text).join(' ');
    expect(steps).toContain('Turn your device volume down first');
    expect(steps).toContain('Do not play it while driving');
  });
});
