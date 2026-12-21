/**
 * The nakshatra reference pages (src/content/reference/nakshatra): the hub and one page for each of
 * the 27 stars. Every number on them is checked here against the engine or the formula behind it,
 * not against the builder's own helpers.
 */
import { describe, expect, it } from 'vitest';
import { REFERENCE_ENTRIES, getRefPage, hasOwnCard } from '@/content/reference';
import { NAKSHATRAS } from '@/data/nakshatras';
import { NAKSHATRA_SPAN, PADA_SPAN, RASHIS, zodiacPosition } from '@/engine/core';
import { vimshottari } from '@/engine/dasha';
import { elementIndex } from '@/engine/panchang';
import { liveTools, STATIC_ROUTES } from '@/content/routes';
import {
  PADA_MIN, STAR_MIN, momentText, pathOf, signLabel, spanText, spansOf, yearSpans, yearWindow,
} from '@/content/reference/nakshatra/common';
import type { RefPage } from '@/types/reference.types';
import { checkPage, checkTogether, linksOf, withoutSignName } from './helpers/referenceChecks';
import { claimHits } from './helpers/claims';

const entries = REFERENCE_ENTRIES.filter((e) => e.family === 'nakshatra' || e.family === 'nakshatra-hub');
const pages: RefPage[] = entries.map((e) => e.build());
const hub = pages.find((p) => p.path === '/nakshatra')!;
const stars = pages.filter((p) => p.family === 'nakshatra');

const tableOf = (page: RefPage, id: string) => {
  const block = page.sections.find((s) => s.id === id)!.blocks.find((b) => b.kind === 'table');
  if (!block || block.kind !== 'table') throw new Error(`${page.path}: no table in #${id}`);
  return block;
};
const factsOf = (page: RefPage): Record<string, string> => {
  const block = page.sections.find((s) => s.id === 'glance')!.blocks[0];
  if (block.kind !== 'facts') throw new Error('glance is not facts');
  return Object.fromEntries(block.rows.map((r) => [r.label, r.value]));
};

describe('the nakshatra pages', () => {
  it('are 28: the hub and one for each star, at the address the star’s name gives', () => {
    expect(pages.length).toBe(28);
    expect(stars.length).toBe(27);
    NAKSHATRAS.forEach((s, i) => {
      expect(stars[i].path).toBe(`/nakshatra/${s.name.toLowerCase().replace(/ /g, '-')}`);
      expect(stars[i].path).toBe(pathOf(s));
    });
  });

  it('pass the shared page checks, with no title, description, heading or question shared', () => {
    for (const page of pages) checkPage(page);
    checkTogether(pages);
  });

  it('give the hub its own share card and the 27 stars the hub’s', () => {
    expect(hasOwnCard(entries[0])).toBe(true);
    for (const e of entries.slice(1)) expect(hasOwnCard(e), e.path).toBe(false);
    for (const e of entries.slice(1)) expect(getRefPage(e.path)!.image).toBe('/og/nakshatra.jpg');
    expect(getRefPage('/nakshatra')!.image).toBe('/og/nakshatra.jpg');
  });

  it('tile the zodiac exactly: 27 spans of 13°20′ from 0° to 360°, each pada 3°20′', () => {
    expect(STAR_MIN * 27).toBe(360 * 60);
    expect(PADA_MIN * 4).toBe(STAR_MIN);
    expect(spanText(0, STAR_MIN)).toBe('0°00′ to 13°20′ Aries');
    // Each span starts where the one before ends, and the last ends at the end of Pisces.
    const table = tableOf(hub, 'all-27');
    expect(table.rows.length).toBe(27);
    expect(table.rows[0][2]).toBe('0°00′ to 13°20′ Aries');
    expect(table.rows[26][2]).toBe('16°40′ to 30°00′ Pisces');
    NAKSHATRAS.forEach((s, i) => {
      // The span in degrees, as the engine reads a point just inside each end of it.
      const lo = NAKSHATRA_SPAN * i;
      expect(zodiacPosition(lo + 0.001).nakshatra).toBe(i);
      expect(zodiacPosition(lo + NAKSHATRA_SPAN - 0.001).nakshatra).toBe(i);
      expect(table.rows[i][0]).toContain(s.name);
      expect(table.links![i]).toBe(pathOf(s));
    });
  });

  it('give every pada the navamsa sign the formula gives', () => {
    NAKSHATRAS.forEach((s, i) => {
      const rows = tableOf(stars[i], 'padas').rows;
      expect(rows.length).toBe(4);
      rows.forEach((row, p) => {
        const mid = i * NAKSHATRA_SPAN + p * PADA_SPAN + PADA_SPAN / 2;
        expect(zodiacPosition(mid).pada, `${s.name} pada ${p + 1}`).toBe(p + 1);
        // A navamsa is a ninth of a sign: 3°20′ counted from 0° Aries, twelve signs repeating.
        const navamsa = Math.floor(mid / (30 / 9)) % 12;
        expect(row[2], `${s.name} pada ${p + 1}`).toBe(signLabel(navamsa));
        expect(row[2]).toContain(RASHIS[navamsa]);
      });
    });
  });

  it('name the dasha lord the engine gives for a birth in the star', () => {
    NAKSHATRAS.forEach((s, i) => {
      const lon = i * NAKSHATRA_SPAN + NAKSHATRA_SPAN / 2;
      const lord = vimshottari(0, lon).periods[0].lord;
      const years = { ketu: 7, venus: 20, sun: 6, moon: 10, mars: 7, rahu: 18, jupiter: 16, saturn: 19, mercury: 17 }[lord];
      const value = factsOf(stars[i])['Dasha at birth'];
      expect(value, s.name).toBe(`${lord.charAt(0).toUpperCase()}${lord.slice(1)}, a Vimshottari period of ${years} years`);
      // The star's ruling planet in the data is the same planet.
      expect(s.ruler.toLowerCase(), s.name).toBe(lord);
      expect(factsOf(stars[i])['Ruling planet']).toBe(s.ruler);
    });
  });

  it('give each star’s own data in its facts', () => {
    NAKSHATRAS.forEach((s, i) => {
      const f = factsOf(stars[i]);
      expect(f.Number).toBe(`${s.n} of 27`);
      expect(f.Deity).toBe(s.deity);
      expect(f.Symbol).toBe(s.symbol);
      expect(f.Gana).toBe(s.gana);
      expect(f.Nadi).toBe(s.nadi);
      expect(stars[i].lede).toContain(s.dev);
      expect(stars[i].lede.split(s.dev).length - 1, `${s.name}: Devanagari once in the lede`).toBe(1);
    });
  });
});

describe('the Moon’s spans in 2027', () => {
  const spans = yearSpans();
  const [from, to] = yearWindow();

  it('follow one another with no gap and cover the whole year', () => {
    expect(spans[0].begins).toBeLessThanOrEqual(from);
    expect(spans[spans.length - 1].ends).toBeGreaterThanOrEqual(to);
    for (let i = 1; i < spans.length; i++) {
      expect(spans[i].begins, `span ${i}`).toBe(spans[i - 1].ends);
      expect(spans[i].star, `span ${i}`).toBe((spans[i - 1].star + 1) % 27);
    }
    // About 13.4 visits to each of 27 stars in a year.
    expect(spans.length).toBeGreaterThan(27 * 13);
    expect(spans.length).toBeLessThan(27 * 15);
  });

  it('equal what the engine returns at and around each boundary', () => {
    const MIN = 60000;
    for (const sp of spans) {
      expect(elementIndex('nakshatra', sp.begins + MIN), 'inside, after the start').toBe(sp.star);
      expect(elementIndex('nakshatra', sp.ends - MIN), 'inside, before the end').toBe(sp.star);
      expect(elementIndex('nakshatra', sp.ends + MIN), 'just after the end').toBe((sp.star + 1) % 27);
      expect(elementIndex('nakshatra', sp.begins - MIN), 'just before the start').toBe((sp.star + 26) % 27);
    }
  });

  it('never overlap within one star, and are listed on that star’s page exactly', () => {
    let rows = 0;
    NAKSHATRAS.forEach((s, i) => {
      const own = spansOf(s);
      for (let k = 1; k < own.length; k++) expect(own[k].begins, s.name).toBeGreaterThan(own[k - 1].ends);
      const table = tableOf(stars[i], 'dates');
      expect(table.rows.length, s.name).toBe(own.length);
      own.forEach((sp, k) => {
        expect(own[k].star).toBe(i);
        expect(table.rows[k][0]).toBe(momentText(sp.begins));
        expect(table.rows[k][1]).toBe(momentText(sp.ends));
        // The tables hold only spans that touch the year.
        expect(sp.ends).toBeGreaterThan(from);
        expect(sp.begins).toBeLessThan(to);
      });
      rows += table.rows.length;
    });
    expect(rows).toBe(spans.length);
  });

  it('across the 27 pages leave no gap in the year', () => {
    const all = NAKSHATRAS.flatMap((s) => spansOf(s)).sort((a, b) => a.begins - b.begins);
    expect(all.length).toBe(spans.length);
    for (let i = 1; i < all.length; i++) expect(all[i].begins).toBe(all[i - 1].ends);
  });
});

describe('the links on the nakshatra pages', () => {
  it('all lead to pages that exist', () => {
    const known = new Set<string>([
      ...REFERENCE_ENTRIES.map((e) => e.path),
      ...STATIC_ROUTES.map((r) => r.path),
      ...liveTools().map((t) => `/tools/${t.slug}`),
    ]);
    const broken: string[] = [];
    for (const page of pages) for (const to of linksOf(page)) if (!known.has(to.split(/[?#]/)[0])) broken.push(`${page.path} → ${to}`);
    expect(broken).toEqual([]);
  });

  it('put each star beside its neighbours, and the hub beside all 27', () => {
    NAKSHATRAS.forEach((s, i) => {
      const links = linksOf(stars[i]);
      expect(links).toContain(pathOf(NAKSHATRAS[(i + 26) % 27]));
      expect(links).toContain(pathOf(NAKSHATRAS[(i + 1) % 27]));
      expect(links).toContain('/nakshatra');
      expect(links).toContain('/tools/kundali-matching');
      expect(links).toContain('/tools/nakshatra');
      expect(linksOf(hub)).toContain(pathOf(s));
    });
  });

  it('keep to the facts: no verdict about a person and no reading of the star beyond the tool’s own line', () => {
    for (const page of stars) {
      const text = JSON.stringify(page);
      expect(text).not.toMatch(/inauspicious|unlucky|your (career|marriage|health)/i);
      expect(text).toContain('traditional association');
    }
  });

  it('name the fourth sign in English beside Karka, and let that word through in no other form', () => {
    const pushya = stars.find((p) => p.path === '/nakshatra/pushya')!;
    expect(JSON.stringify(pushya)).toContain('Karka (Cancer)');
    expect(claimHits(['Mithuna (Gemini) and Karka (Cancer)', '3°20′ to 16°40′ Cancer', '20°00′ Gemini to 3°20′ Cancer'].map(withoutSignName))).toEqual([]);
    // The claims list still catches the word anywhere it is not plainly the sign.
    for (const bad of ['a remedy for cancer', 'Cancer is the sign of the Moon', 'cancer risk', 'Karka (cancer)', 'Karka (Cancer risk)']) {
      expect(claimHits([withoutSignName(bad)]).length, bad).toBeGreaterThan(0);
    }
  });
});
