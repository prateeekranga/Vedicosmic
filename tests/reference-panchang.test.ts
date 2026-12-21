/**
 * The "panchang today" pages (src/content/reference/panchang): the city list against the place
 * files the tool's own search reads, every figure on a page against the engine for a pinned date,
 * the limits every reference page must pass, and every link.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { dayOverview } from '@/engine/day';
import { addDays } from '@/engine/panchang';
import { CHOGHADIYA_QUALITY } from '@/engine/muhurta';
import { CHOGHADIYA_LABEL, WEEKDAYS } from '@/data/panchangText';
import { clockLabel, clockLabelOn, formatLongDate } from '@/lib/format';
import { STATIC_ROUTES, liveTools } from '@/content/routes';
import { REFERENCE_ENTRIES, REFERENCE_HUBS, getRefPage } from '@/content/reference';
import { PANCHANG_CITIES, cityBySlug, cityPlace } from '@/content/reference/panchang/cities';
import { HUB_PATH, cityPage, cityPath, hubPage, toolFor } from '@/content/reference/panchang/build';
import type { PlainRefPage, RefBlock, RefPage } from '@/types/reference.types';
import { checkPage, checkTogether, linksOf } from './helpers/referenceChecks';

/** A Monday, and a Wednesday (Abhijit is left unused), both in the build year. */
const MONDAY = '2026-12-21';
const WEDNESDAY = '2026-12-23';
/**
 * A Wednesday in September with a two-figure day: the longest weekday and month a page can be dated with, so
 * the longest description it can carry. A one-off run built every page for each of 800 days from 21 Dec 2026
 * and passed them all (longest description 149 characters, on this date); this date keeps that limit under test.
 */
const LONGEST = '2027-09-15';

type Row = [string, string, string, string, string, number, string[]?];
const shardOf = (name: string): { zones: string[]; places: Row[] } =>
  JSON.parse(fs.readFileSync(path.resolve('public/places', `${name[0].toLowerCase()}.json`), 'utf8'));

describe('the city list', () => {
  it('has the 24 cities, each with its own address', () => {
    expect(PANCHANG_CITIES).toHaveLength(24);
    expect(new Set(PANCHANG_CITIES.map((c) => c.slug)).size).toBe(24);
    for (const c of PANCHANG_CITIES) expect(c.slug, c.name).toBe(c.name.toLowerCase());
  });

  it('matches the place files the tool reads, name, state, coordinates and zone', () => {
    for (const c of PANCHANG_CITIES) {
      const shard = shardOf(c.name);
      const hits = shard.places.filter((r) => r[0] === c.name && r[1] === c.state && r[2] === 'IN');
      expect(hits, `${c.name}, ${c.state} in the place files`).toHaveLength(1);
      const [, , , lat, lon, zone] = hits[0];
      expect({ lat: c.lat, lon: c.lon, zone: c.zone }, c.name).toEqual({ lat, lon, zone: shard.zones[zone as unknown as number] });
    }
  });

  it('opens a city in the tool by its address part, and ignores anything else', () => {
    expect(cityBySlug('delhi')?.name).toBe('Delhi');
    expect(cityBySlug(' Delhi ')?.name).toBe('Delhi');
    expect(cityBySlug('atlantis')).toBeUndefined();
    expect(cityBySlug(null)).toBeUndefined();
    expect(cityPlace(cityBySlug('chandigarh')!).label).toBe('Chandigarh, India');
    expect(cityPlace(cityBySlug('delhi')!).label).toBe('Delhi, India');
    expect(cityPlace(cityBySlug('mumbai')!).label).toBe('Mumbai, Maharashtra, India');
  });
});

/** Every table of a page, by its caption's start. */
function tables(page: RefPage): Extract<RefBlock, { kind: 'table' }>[] {
  return page.sections.flatMap((s) => s.blocks).filter((b): b is Extract<RefBlock, { kind: 'table' }> => b.kind === 'table');
}
const factsOf = (page: RefPage): Map<string, string> =>
  new Map(page.sections.flatMap((s) => s.blocks).flatMap((b) => (b.kind === 'facts' ? b.rows.map((r) => [r.label, r.value] as const) : [])));

describe('a city page against the engine', () => {
  for (const [slug, date] of [['delhi', MONDAY], ['guwahati', MONDAY], ['mumbai', WEDNESDAY]] as const) {
    it(`${slug} on ${date}: every time on the page is dayOverview's`, () => {
      const city = cityBySlug(slug)!;
      const page = cityPage(city, date);
      const place = cityPlace(city);
      const day = dayOverview(date, place)!;
      const p = day.panchang;
      const at = (ms: number) => clockLabelOn(ms, city.zone, date);

      expect(page.h1).toContain(`${WEEKDAYS[p.vara]}, ${formatLongDate(date)}`);
      expect(page.lede).toContain(`${WEEKDAYS[p.vara]}, ${formatLongDate(date)}`);
      expect(page.lede).toContain(clockLabel(p.sunrise, city.zone));
      expect(page.lede).toContain(clockLabel(p.sunset, city.zone));
      expect(page.lede).toContain(`${p.tithi[0].name}, until ${at(p.tithi[0].ends)}`);
      expect(page.lede).toContain(`${p.nakshatra[0].name}, until ${at(p.nakshatra[0].ends)}`);
      expect(page.lede).toContain(`${at(day.rahuKaal.start)} to ${at(day.rahuKaal.end)}`);
      expect(page.lastReviewed).toBe(date);
      expect(page.dated).toEqual({ date, zone: 'Asia/Kolkata', to: `/tools/panchang?city=${slug}`, label: `Panchang for ${city.name} today` });

      const facts = factsOf(page);
      expect(facts.get('Sunrise and sunset')).toBe(`${clockLabel(p.sunrise, city.zone)} and ${clockLabel(p.sunset, city.zone)}`);
      for (const [label, spans] of [['Tithi', p.tithi], ['Nakshatra', p.nakshatra], ['Yoga', p.yoga], ['Karana', p.karana]] as const) {
        const value = facts.get(label)!;
        expect(value.startsWith(`${spans[0].name}, until ${at(spans[0].ends)}`), `${label}: ${value}`).toBe(true);
      }
      expect(facts.get('Moonrise and moonset')).toBe(`${day.moon.moonrise === null ? 'None this day' : at(day.moon.moonrise)} and ${day.moon.moonset === null ? 'None this day' : at(day.moon.moonset)}`);
      expect(facts.get('Paksha')).toContain(p.paksha);

      const [windows, dayCho, nightCho] = tables(page);
      const expectedWindows: [string, { start: number; end: number }][] = [
        ['Rahu Kaal', day.rahuKaal], ['Yamaganda', day.yamaganda], ['Gulika Kaal', day.gulikaKaal],
        ['Abhijit Muhurta', day.abhijit], ['Brahma Muhurta', day.brahmaMuhurta],
      ];
      expect(windows.rows.map((r) => r.slice(0, 3))).toEqual(expectedWindows.map(([n, w]) => [n, at(w.start), at(w.end)]));
      const cho = (night: boolean) => day.choghadiya.filter((c) => c.night === night)
        .map((c) => [c.name, at(c.start), at(c.end), CHOGHADIYA_LABEL[CHOGHADIYA_QUALITY[c.name]]]);
      expect(dayCho.rows).toEqual(cho(false));
      expect(nightCho.rows).toEqual(cho(true));
      expect(dayCho.rows).toHaveLength(8);
      expect(nightCho.rows).toHaveLength(8);
      if (date === WEDNESDAY) expect(JSON.stringify(page.sections)).toContain('leaves Abhijit unused');
    });

    it(`${slug} on ${date}: the seven-day table is the next seven days of the engine`, () => {
      const city = cityBySlug(slug)!;
      const page = cityPage(city, date);
      const week = tables(page)[3];
      expect(week.rows).toHaveLength(7);
      week.rows.forEach((row, i) => {
        const d = addDays(date, i + 1);
        const o = dayOverview(d, cityPlace(city))!;
        expect(row.slice(1), d).toEqual([
          clockLabel(o.panchang.sunrise, city.zone), clockLabel(o.panchang.sunset, city.zone), o.panchang.tithi[0].name,
          `${clockLabelOn(o.rahuKaal.start, city.zone, d)} to ${clockLabelOn(o.rahuKaal.end, city.zone, d)}`,
        ]);
        expect(week.links![i]).toBe(toolFor(city, d));
      });
    });
  }

  it('the index table is sunrise, sunset and Rahu Kaal of each city', () => {
    const page = hubPage(MONDAY);
    const [table] = tables(page);
    expect(table.rows).toHaveLength(24);
    table.rows.forEach((row, i) => {
      const c = PANCHANG_CITIES[i];
      const d = dayOverview(MONDAY, cityPlace(c))!;
      expect(row).toEqual([c.name, clockLabel(d.panchang.sunrise, c.zone), clockLabel(d.panchang.sunset, c.zone),
        `${clockLabelOn(d.rahuKaal.start, c.zone, MONDAY)} to ${clockLabelOn(d.rahuKaal.end, c.zone, MONDAY)}`]);
      expect(table.links![i]).toBe(cityPath(c));
    });
  });
});

describe('the 25 pages', () => {
  const pagesFor = (date: string): RefPage[] => [hubPage(date), ...PANCHANG_CITIES.map((c) => cityPage(c, date))];

  for (const date of [MONDAY, WEDNESDAY, LONGEST]) {
    it(`pass the page checks and share no title, description or question on ${date}`, () => {
      const pages = pagesFor(date);
      expect(pages).toHaveLength(25);
      for (const page of pages) {
        checkPage(page);
        expect(page.title.length, page.title).toBeGreaterThanOrEqual(30);
        expect(page.title.length, page.title).toBeLessThanOrEqual(60);
        expect(page.description.length, page.description).toBeGreaterThanOrEqual(70);
        expect(page.description.length, page.description).toBeLessThanOrEqual(160);
        // The title is true on any day; only the heading and the lede carry the date.
        expect(page.title, page.path).not.toMatch(/\d{4}/);
        expect(page.faqs.length).toBeLessThanOrEqual(8);
      }
      checkTogether(pages);
    });
  }

  it('are the family the reference index lists, with the hub registered', () => {
    expect(REFERENCE_HUBS).toContain(HUB_PATH);
    const paths = REFERENCE_ENTRIES.filter((e) => e.family.startsWith('panchang')).map((e) => e.path);
    expect(paths).toEqual([HUB_PATH, ...PANCHANG_CITIES.map(cityPath)]);
    for (const p of paths) {
      const plain = getRefPage(p) as PlainRefPage;
      expect(plain.crumbs[1].path).toBe(HUB_PATH);
      // The hub has a share card of its own and the 24 cities share it.
      expect(plain.image).toBe(`/og${HUB_PATH}.jpg`);
      expect(JSON.parse(JSON.stringify(plain))).toEqual(plain);
    }
  });

  it('link only to pages that exist, and to the tool with a real city and date', () => {
    const known = new Set<string>([
      ...REFERENCE_ENTRIES.map((e) => e.path), ...STATIC_ROUTES.map((r) => r.path), ...liveTools().map((t) => `/tools/${t.slug}`),
    ]);
    const broken: string[] = [];
    for (const page of pagesFor(MONDAY)) {
      for (const to of linksOf(page)) {
        const [target, query = ''] = to.split('?');
        if (!known.has(target)) broken.push(`${page.path} -> ${to}`);
        const q = new URLSearchParams(query);
        if (q.has('city') && !cityBySlug(q.get('city'))) broken.push(`${page.path} -> ${to} (city)`);
        if (q.has('date') && !/^\d{4}-\d{2}-\d{2}$/.test(q.get('date')!)) broken.push(`${page.path} -> ${to} (date)`);
      }
    }
    expect(broken).toEqual([]);
  });

  it('are each linked from the hub and from at least two neighbouring cities', () => {
    const pages = pagesFor(MONDAY);
    for (const c of PANCHANG_CITIES) {
      const from = pages.filter((p) => p.path !== cityPath(c) && linksOf(p).some((to) => to.split('?')[0] === cityPath(c))).map((p) => p.path);
      expect(from, c.name).toContain(HUB_PATH);
      expect(from.length, `${c.name}: ${from.join(', ')}`).toBeGreaterThanOrEqual(3);
    }
  });
});
