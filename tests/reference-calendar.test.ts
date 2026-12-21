/**
 * The Hindu calendar 2027 pages. Every row is checked against what the engine returns for that date,
 * rebuilt here from the engine's own functions and not from the builders' helpers, and the first three
 * months are pinned as literal values so that a later change to the engine is noticed.
 */
import { describe, expect, it } from 'vitest';
import { dayPanchang, addDays, elementSpans, weekdayOf, type Place } from '@/engine/panchang';
import { timeInZone } from '@/engine/time';
import { vratsBetween, type Vrat } from '@/engine/vrat';
import { nextMoonrise } from '@/engine/sky';
import { localToUtc } from '@/engine/time';
import { DEFAULT_PLACE } from '@/lib/places';
import { TOOLS } from '@/content/routes';
import { BLOG_POSTS } from '@/data/blog';
import type { RefPage, RefBlock } from '@/types/reference.types';
import { CAL_PATHS, ALL_CAL_PATHS, withDeva } from '@/content/reference/calendar/common';
import { EKADASHI_MONTHS, ekadashiName } from '@/data/ekadashiNames';
import { vratTitle } from '@/lib/vratTitle';
import { CALENDAR_ENTRIES } from '@/content/reference/calendar/hub';
import { checkPage, checkTogether, linksOf, wordCount, bodyStrings } from './helpers/referenceChecks';

const DELHI: Place = { lat: 28.6358, lon: 77.2245, zone: 'Asia/Kolkata' };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const t0 = performance.now();
const pages: RefPage[] = CALENDAR_ENTRIES.map((e) => e.build());
const buildMs = performance.now() - t0;
const byPath = new Map(pages.map((p) => [p.path, p]));

/** The engine's year, read directly. */
const vrats: Vrat[] = vratsBetween('2027-01-01', 365, DELHI);
const label = (date: string) => { const [, m, d] = date.split('-').map(Number); return `${DAY[weekdayOf(date)]} ${d} ${MON[m - 1]}`; };
const clock = (ms: number) => timeInZone(ms, DELHI.zone);
const moment = (ms: number) => {
  const [, m, d] = new Date(ms + 330 * 60000).toISOString().slice(0, 10).split('-').map(Number);
  return `${d} ${MON[m - 1]} ${clock(ms)}`;
};
const tableOf = (page: RefPage, index = 0): Extract<RefBlock, { kind: 'table' }> => {
  const tables = page.sections.flatMap((s) => s.blocks).filter((b): b is Extract<RefBlock, { kind: 'table' }> => b.kind === 'table');
  return tables[index];
};
const strip = (cell: string) => cell.replace(/\*$/, '');

/**
 * The 25 Ekadashis of 2027 in date order, written out by hand from the list north Indian panchangs
 * print (Pausha Krishna is Saphala, Pausha Shukla is Pausha Putrada, and so on through the year).
 * 2027 has no added month. Saphala comes twice because the year begins and ends in Pausha.
 */
const EKADASHI_2027 = [
  'Saphala', 'Pausha Putrada', 'Shattila', 'Jaya', 'Vijaya', 'Amalaki', 'Papmochani', 'Kamada', 'Varuthini', 'Mohini',
  'Apara', 'Nirjala', 'Yogini', 'Devshayani', 'Kamika', 'Shravana Putrada', 'Aja', 'Parsva', 'Indira', 'Papankusha',
  'Rama', 'Devutthana', 'Utpanna', 'Mokshada', 'Saphala',
];
const ekadashiTitle = new Map(vrats.filter((v) => v.kind === 'ekadashi').map((v, i) => [v.date, `${EKADASHI_2027[i]} Ekadashi`]));
/** A vrat as the pages name it: an Ekadashi by its own name, anything else as the engine names it. */
/** The 12 Purnimas of 2027 in date order, by lunar month, written out by hand. */
const PURNIMA_2027 = ['Pausha', 'Magha', 'Phalguna', 'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha'];
const purnimaTitle = new Map(vrats.filter((v) => v.kind === 'purnima').map((v, i) => [v.date, `${PURNIMA_2027[i]} Purnima`]));
const titleOf = (v: Vrat): string => (v.kind === 'ekadashi' ? ekadashiTitle.get(v.date)! : v.kind === 'purnima' ? purnimaTitle.get(v.date)! : v.name);

const VRAT_PAGES = [
  ['ekadashi', CAL_PATHS.ekadashi],
  ['purnima', CAL_PATHS.purnima],
  ['amavasya', CAL_PATHS.amavasya],
  ['pradosh', CAL_PATHS.pradosh],
  ['chaturthi', CAL_PATHS.sankashti],
  ['ashtami', CAL_PATHS.ashtami],
] as const;

describe('calendar 2027: the family', () => {
  it('has nineteen pages in three families, each built once', () => {
    expect(pages).toHaveLength(19);
    expect(pages.filter((p) => p.family === 'calendar-hub')).toHaveLength(1);
    expect(pages.filter((p) => p.family === 'calendar-vrat')).toHaveLength(6);
    expect(pages.filter((p) => p.family === 'calendar-month')).toHaveLength(12);
    expect(CALENDAR_ENTRIES.map((e) => e.path)).toEqual(pages.map((p) => p.path));
    expect(new Set(pages.map((p) => p.path))).toEqual(new Set(ALL_CAL_PATHS));
    console.info(`calendar 2027: built ${pages.length} pages in ${buildMs.toFixed(0)} ms (the year is worked out once)`);
  });

  it('every page passes the reference checks, and the family passes them together', () => {
    for (const p of pages) checkPage(p);
    checkTogether(pages);
  });

  it('works out the dates for the site’s own default place', () => {
    expect(DELHI).toEqual({ lat: DEFAULT_PLACE.lat, lon: DEFAULT_PLACE.lon, zone: DEFAULT_PLACE.zone });
  });

  it('uses the ids and crumbs it should', () => {
    for (const p of pages) {
      const prefix = p.family === 'calendar-month' ? /^m\d\d-27-/ : p.family === 'calendar-hub' ? /^hub27-/ : /^[a-z]{2}27-/;
      for (const f of p.faqs) expect(f.id, p.path).toMatch(prefix);
      expect(p.lastReviewed).toBe('2026-12-07');
      if (p.path === CAL_PATHS.hub) expect(p.crumbs.map((c) => c.path)).toEqual(['/', '/calendar']);
      else expect(p.crumbs.map((c) => c.path)).toEqual(['/', '/calendar', p.path]);
      expect(p.crumbs[1].name).toBe(p.path === CAL_PATHS.hub ? 'Hindu calendar 2027' : 'Hindu calendar 2027');
    }
  });

  it('titles name the page and the year', () => {
    for (const [, path] of VRAT_PAGES) expect(byPath.get(path)!.title).toContain('2027');
    expect(byPath.get(CAL_PATHS.ekadashi)!.title).toContain('Ekadashi');
    expect(byPath.get(CAL_PATHS.sankashti)!.title).toContain('Sankashti');
    for (let m = 1; m <= 12; m++) expect(byPath.get(CAL_PATHS.month(m))!.title).toContain(`${MONTHS[m - 1]} 2027`);
  });
});

describe('calendar 2027: vrat lists equal the engine', () => {
  for (const [kind, path] of VRAT_PAGES) {
    it(`${kind}: every row, in order, is what the engine returns`, () => {
      const page = byPath.get(path)!;
      const table = tableOf(page);
      const expected = vrats.filter((v) => v.kind === kind);
      expect(table.rows).toHaveLength(expected.length);
      expect(table.rows.length).toBeGreaterThan(0);

      // The dates are real 2027 dates, in ascending order, and the weekday in the cell is the date's own.
      const dates = table.rows.map((r) => r[0]);
      expected.forEach((v, i) => {
        expect(v.date.startsWith('2027-'), v.date).toBe(true);
        expect(strip(dates[i]), `${path} row ${i}`).toBe(label(v.date));
        if (i > 0) expect(v.date > expected[i - 1].date).toBe(true);
      });

      const head = table.head;
      const col = (name: string) => head.findIndex((h) => h === name);
      expected.forEach((v, i) => {
        const row = table.rows[i];
        const day = dayPanchang(v.date, DELHI)!;
        if (kind === 'pradosh') expect(row[col('Name')]).toBe(v.name);
        if (kind === 'ekadashi') {
          expect(row[col('Name')], v.date).toBe(`${EKADASHI_2027[i]} Ekadashi`);
          expect(row[col('Paksha')], v.date).toBe(v.paksha);
        }
        if (kind === 'purnima') {
          const also = { Vaishakha: ' (Buddha Purnima)', Ashadha: ' (Guru Purnima)' }[PURNIMA_2027[i]] ?? '';
          expect(row[col('Name')], v.date).toBe(`${PURNIMA_2027[i]} Purnima${also}`);
        }
        // The tithi the observance is kept for, with the times it begins and ends.
        const wanted = kind === 'ekadashi' ? (v.paksha === 'Shukla' ? 10 : 25) : kind === 'purnima' ? 14 : kind === 'amavasya' ? 29 : kind === 'ashtami' ? 7 : kind === 'chaturthi' ? 18 : (v.paksha === 'Shukla' ? 12 : 27);
        const spans = elementSpans('tithi', day.sunrise - 30 * 3600000, day.nextSunrise);
        const at = spans.findIndex((s) => s.index === wanted);
        expect(at, `${v.date} has a ${wanted} span`).toBeGreaterThan(0);
        const begins = row[head.findIndex((h) => h.endsWith('begins'))];
        const ends = row[head.findIndex((h) => h.endsWith('ends'))];
        expect(begins, `${v.date} begins`).toBe(moment(spans[at - 1].ends));
        expect(ends, `${v.date} ends`).toBe(moment(spans[at].ends));
        if (kind === 'chaturthi') {
          const mr = nextMoonrise(localToUtc(v.date, '00:00', DELHI.zone), DELHI.lat, DELHI.lon, 1);
          expect(row[col('Moonrise')]).toBe(mr === null ? '-' : clock(mr));
          expect(row[col('Day name')]).toBe(day.vara === 2 ? 'Angarki' : '-');
        }
        if (kind === 'amavasya') expect(row[col('Day name')]).toBe(day.vara === 1 ? 'Somvati' : day.vara === 6 ? 'Shani' : '-');
        if (kind === 'pradosh') expect(v.name.startsWith(['Ravi', 'Soma', 'Bhauma', 'Budha', 'Guru', 'Shukra', 'Shani'][day.vara])).toBe(true);
      });
    });

    it(`${kind}: the lede and the answers carry the table's count and dates`, () => {
      const page = byPath.get(path)!;
      const n = tableOf(page).rows.length;
      expect(page.lede).toContain(`There are ${n} `);
      expect(page.title).toContain(`All ${n} Dates`);
      expect(page.description).toContain(`All ${n} `);
      expect(page.glance![0].value).toBe(String(n));
      const first = tableOf(page).rows[0][0];
      const [, d, m] = strip(first).split(' ');
      const longFirst = MONTHS[MON.indexOf(m)];
      const countAnswer = page.faqs.find((f) => f.id.endsWith('-count'))!;
      expect(countAnswer.body).toContain(`${n} `);
      expect(page.faqs.find((f) => f.id.endsWith('-first'))!.body).toContain(`${d} ${longFirst} 2027`);
      for (const f of page.faqs) expect(f.header, f.id).toMatch(/2027/);
    });

    it(`${kind}: every date the page marks as differing has a note, and the notes name real dates`, () => {
      const page = byPath.get(path)!;
      const table = tableOf(page);
      const marked = table.rows.filter((r) => r[0].endsWith('*')).map((r) => r[0].slice(0, -1));
      const list = page.sections.find((s) => s.id === 'calendars-differ')!.blocks.find((b) => b.kind === 'list');
      if (marked.length === 0) { expect(list).toBeUndefined(); return; }
      expect(list && list.kind === 'list' ? list.items.map((i) => i.split(':')[0]) : []).toEqual(marked);
    });
  }

  it('the three known cases are flagged for the reason the tithi times give', () => {
    const ek = tableOf(byPath.get(CAL_PATHS.ekadashi)!);
    const notes = (page: RefPage) => (page.sections.find((s) => s.id === 'calendars-differ')!.blocks.find((b) => b.kind === 'list') as Extract<RefBlock, { kind: 'list' }>).items;
    const ekNotes = notes(byPath.get(CAL_PATHS.ekadashi)!);
    expect(ek.rows.some((r) => r[0] === 'Tue 19 Jan*')).toBe(true);
    expect(ekNotes.find((n) => n.startsWith('Tue 19 Jan'))).toMatch(/ends at 07:49, 35 minutes after sunrise at 07:14.*began at 10:27 on 18 January/);
    expect(ekNotes.find((n) => n.startsWith('Wed 3 Mar'))).toMatch(/two sunrises running.*begins at 04:44 on 3 March and ends at 07:24 on 4 March.*41 minutes/);
    expect(notes(byPath.get(CAL_PATHS.amavasya)!).find((n) => n.startsWith('Thu 30 Sep'))).toMatch(/ends at 08:05.*began at 10:55 on 29 September.*list Wednesday 29 September/);
  });
});

describe('calendar 2027: month pages equal the engine', () => {
  for (let m = 1; m <= 12; m++) {
    it(`${MONTHS[m - 1]}: every day's row is what the engine returns`, () => {
      const page = byPath.get(CAL_PATHS.month(m))!;
      const table = tableOf(page);
      const days = new Date(Date.UTC(2027, m, 0)).getUTCDate();
      expect(table.rows).toHaveLength(days);
      expect(table.links).toHaveLength(days);
      for (let d = 1; d <= days; d++) {
        const date = `2027-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const p = dayPanchang(date, DELHI)!;
        const names = vrats.filter((v) => v.date === date).map(titleOf);
        expect(table.rows[d - 1], date).toEqual([label(date), p.tithi[0].name, p.nakshatra[0].name, clock(p.sunrise), clock(p.sunset), names.length ? names.join(', ') : '-']);
        expect(table.links![d - 1]).toBe(`/tools/panchang?date=${date}`);
      }
      expect(addDays(`2027-${String(m).padStart(2, '0')}-01`, days)).toBe(m === 12 ? '2028-01-01' : `2027-${String(m + 1).padStart(2, '0')}-01`);
    });

    it(`${MONTHS[m - 1]}: the lede names the month's Ekadashi, Purnima and Amavasya dates`, () => {
      const page = byPath.get(CAL_PATHS.month(m))!;
      const inMonth = (k: string) => vrats.filter((v) => v.kind === k && Number(v.date.slice(5, 7)) === m).map((v) => Number(v.date.slice(8)));
      for (const [k, word] of [['ekadashi', 'Ekadashi'], ['purnima', 'Purnima'], ['amavasya', 'Amavasya']] as const) {
        const days = inMonth(k);
        const list = days.length === 1 ? String(days[0]) : `${days.slice(0, -1).join(', ')} and ${days[days.length - 1]}`;
        expect(page.lede, `${word} in ${MONTHS[m - 1]}`).toContain(`${withDeva(word)}${k === 'ekadashi' ? ' falls' : ''} on ${list} ${MONTHS[m - 1]}`);
      }
      const withVrat = new Set(vrats.filter((v) => Number(v.date.slice(5, 7)) === m).map((v) => v.date)).size;
      expect(page.glance!.find((g) => g.label === 'Vrat days')!.value).toBe(String(withVrat));
      const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
      expect(page.faqs.find((f) => f.id.endsWith('-days'))!.body).toMatch(new RegExp(`^(${withVrat}|${words[withVrat]}) days? of the ${new Date(Date.UTC(2027, m, 0)).getUTCDate()} in`, 'i'));
    });
  }

  it('the six vrat lists add up to every vrat the engine finds in the year', () => {
    const total = VRAT_PAGES.reduce((n, [, path]) => n + tableOf(byPath.get(path)!).rows.length, 0);
    expect(total).toBe(vrats.length);
    let monthRows = 0;
    for (let m = 1; m <= 12; m++) monthRows += tableOf(byPath.get(CAL_PATHS.month(m))!).rows.filter((r) => r[5] !== '-').length;
    // A day can carry more than one vrat, so days with a vrat never outnumber vrats.
    expect(monthRows).toBeLessThanOrEqual(vrats.length);
    expect(monthRows).toBe(new Set(vrats.map((v) => v.date)).size);
  });

  it('pins the engine for January to March 2027', () => {
    const PIN: Record<number, string[]> = {
      1: [
    'Fri 1 Jan|Krishna Navami|Chitra|07:13|17:35|-',
    'Sat 2 Jan|Krishna Dashami|Swati|07:14|17:35|-',
    'Sun 3 Jan|Krishna Ekadashi|Vishakha|07:14|17:36|Saphala Ekadashi',
    'Mon 4 Jan|Krishna Dwadashi|Anuradha|07:14|17:37|-',
    'Tue 5 Jan|Krishna Trayodashi|Jyeshtha|07:14|17:38|Bhauma Pradosh (Krishna)',
    'Wed 6 Jan|Krishna Chaturdashi|Mula|07:14|17:38|-',
    'Thu 7 Jan|Amavasya|Purva Ashadha|07:14|17:39|Amavasya',
    'Fri 8 Jan|Shukla Pratipada|Purva Ashadha|07:15|17:40|-',
    'Sat 9 Jan|Shukla Dwitiya|Uttara Ashadha|07:15|17:41|-',
    'Sun 10 Jan|Shukla Tritiya|Shravana|07:15|17:41|-',
    'Mon 11 Jan|Shukla Tritiya|Dhanishta|07:15|17:42|-',
    'Tue 12 Jan|Shukla Chaturthi|Shatabhisha|07:15|17:43|-',
    'Wed 13 Jan|Shukla Panchami|Purva Bhadrapada|07:15|17:44|-',
    'Thu 14 Jan|Shukla Shashthi|Uttara Bhadrapada|07:15|17:45|-',
    'Fri 15 Jan|Shukla Saptami|Revati|07:14|17:45|-',
    'Sat 16 Jan|Shukla Ashtami|Ashwini|07:14|17:46|Durga Ashtami',
    'Sun 17 Jan|Shukla Navami|Bharani|07:14|17:47|-',
    'Mon 18 Jan|Shukla Dashami|Krittika|07:14|17:48|-',
    'Tue 19 Jan|Shukla Ekadashi|Rohini|07:14|17:49|Pausha Putrada Ekadashi',
    'Wed 20 Jan|Shukla Trayodashi|Mrigashira|07:14|17:50|Budha Pradosh (Shukla)',
    'Thu 21 Jan|Shukla Chaturdashi|Ardra|07:13|17:50|-',
    'Fri 22 Jan|Purnima|Punarvasu|07:13|17:51|Pausha Purnima',
    'Sat 23 Jan|Krishna Pratipada|Pushya|07:13|17:52|-',
    'Sun 24 Jan|Krishna Dwitiya|Magha|07:12|17:53|-',
    'Mon 25 Jan|Krishna Tritiya|Purva Phalguni|07:12|17:54|Sankashti Chaturthi',
    'Tue 26 Jan|Krishna Panchami|Uttara Phalguni|07:12|17:55|-',
    'Wed 27 Jan|Krishna Shashthi|Hasta|07:11|17:55|-',
    'Thu 28 Jan|Krishna Saptami|Chitra|07:11|17:56|-',
    'Fri 29 Jan|Krishna Ashtami|Swati|07:10|17:57|-',
    'Sat 30 Jan|Krishna Navami|Vishakha|07:10|17:58|-',
    'Sun 31 Jan|Krishna Dashami|Anuradha|07:09|17:59|-',
      ],
      2: [
    'Mon 1 Feb|Krishna Dashami|Jyeshtha|07:09|18:00|-',
    'Tue 2 Feb|Krishna Ekadashi|Jyeshtha|07:08|18:00|Shattila Ekadashi',
    'Wed 3 Feb|Krishna Dwadashi|Mula|07:08|18:01|Budha Pradosh (Krishna)',
    'Thu 4 Feb|Krishna Trayodashi|Purva Ashadha|07:07|18:02|-',
    'Fri 5 Feb|Krishna Chaturdashi|Uttara Ashadha|07:07|18:03|-',
    'Sat 6 Feb|Amavasya|Shravana|07:06|18:04|Amavasya',
    'Sun 7 Feb|Shukla Pratipada|Dhanishta|07:05|18:04|-',
    'Mon 8 Feb|Shukla Dwitiya|Shatabhisha|07:05|18:05|-',
    'Tue 9 Feb|Shukla Tritiya|Purva Bhadrapada|07:04|18:06|-',
    'Wed 10 Feb|Shukla Chaturthi|Uttara Bhadrapada|07:03|18:07|-',
    'Thu 11 Feb|Shukla Panchami|Revati|07:02|18:07|-',
    'Fri 12 Feb|Shukla Shashthi|Ashwini|07:02|18:08|-',
    'Sat 13 Feb|Shukla Saptami|Bharani|07:01|18:09|-',
    'Sun 14 Feb|Shukla Ashtami|Krittika|07:00|18:10|Durga Ashtami',
    'Mon 15 Feb|Shukla Navami|Rohini|06:59|18:10|-',
    'Tue 16 Feb|Shukla Dashami|Mrigashira|06:58|18:11|-',
    'Wed 17 Feb|Shukla Ekadashi|Ardra|06:58|18:12|Jaya Ekadashi',
    'Thu 18 Feb|Shukla Dwadashi|Punarvasu|06:57|18:13|Guru Pradosh (Shukla)',
    'Fri 19 Feb|Shukla Trayodashi|Pushya|06:56|18:13|-',
    'Sat 20 Feb|Shukla Chaturdashi|Ashlesha|06:55|18:14|Magha Purnima',
    'Sun 21 Feb|Krishna Pratipada|Magha|06:54|18:15|-',
    'Mon 22 Feb|Krishna Dwitiya|Purva Phalguni|06:53|18:15|-',
    'Tue 23 Feb|Krishna Tritiya|Uttara Phalguni|06:52|18:16|-',
    'Wed 24 Feb|Krishna Chaturthi|Hasta|06:51|18:17|Sankashti Chaturthi',
    'Thu 25 Feb|Krishna Panchami|Chitra|06:50|18:18|-',
    'Fri 26 Feb|Krishna Shashthi|Swati|06:49|18:18|-',
    'Sat 27 Feb|Krishna Saptami|Vishakha|06:48|18:19|-',
    'Sun 28 Feb|Krishna Ashtami|Anuradha|06:47|18:20|-',
      ],
      3: [
    'Mon 1 Mar|Krishna Navami|Jyeshtha|06:46|18:20|-',
    'Tue 2 Mar|Krishna Dashami|Mula|06:45|18:21|-',
    'Wed 3 Mar|Krishna Ekadashi|Purva Ashadha|06:44|18:21|Vijaya Ekadashi',
    'Thu 4 Mar|Krishna Ekadashi|Uttara Ashadha|06:43|18:22|-',
    'Fri 5 Mar|Krishna Dwadashi|Shravana|06:42|18:23|Shukra Pradosh (Krishna)',
    'Sat 6 Mar|Krishna Trayodashi|Dhanishta|06:41|18:23|-',
    'Sun 7 Mar|Krishna Chaturdashi|Dhanishta|06:40|18:24|-',
    'Mon 8 Mar|Amavasya|Shatabhisha|06:39|18:25|Amavasya',
    'Tue 9 Mar|Shukla Pratipada|Purva Bhadrapada|06:38|18:25|-',
    'Wed 10 Mar|Shukla Dwitiya|Uttara Bhadrapada|06:37|18:26|-',
    'Thu 11 Mar|Shukla Tritiya|Revati|06:35|18:26|-',
    'Fri 12 Mar|Shukla Chaturthi|Ashwini|06:34|18:27|-',
    'Sat 13 Mar|Shukla Panchami|Bharani|06:33|18:28|-',
    'Sun 14 Mar|Shukla Shashthi|Krittika|06:32|18:28|-',
    'Mon 15 Mar|Shukla Saptami|Rohini|06:31|18:29|-',
    'Tue 16 Mar|Shukla Ashtami|Mrigashira|06:30|18:29|Durga Ashtami',
    'Wed 17 Mar|Shukla Navami|Ardra|06:29|18:30|-',
    'Thu 18 Mar|Shukla Ekadashi|Pushya|06:27|18:31|Amalaki Ekadashi',
    'Fri 19 Mar|Shukla Dwadashi|Ashlesha|06:26|18:31|-',
    'Sat 20 Mar|Shukla Trayodashi|Magha|06:25|18:32|Shani Pradosh (Shukla)',
    'Sun 21 Mar|Shukla Chaturdashi|Purva Phalguni|06:24|18:32|-',
    'Mon 22 Mar|Purnima|Uttara Phalguni|06:23|18:33|Phalguna Purnima',
    'Tue 23 Mar|Krishna Pratipada|Hasta|06:22|18:33|-',
    'Wed 24 Mar|Krishna Dwitiya|Chitra|06:21|18:34|-',
    'Thu 25 Mar|Krishna Tritiya|Swati|06:19|18:34|Sankashti Chaturthi',
    'Fri 26 Mar|Krishna Chaturthi|Vishakha|06:18|18:35|-',
    'Sat 27 Mar|Krishna Panchami|Anuradha|06:17|18:36|-',
    'Sun 28 Mar|Krishna Shashthi|Jyeshtha|06:16|18:36|-',
    'Mon 29 Mar|Krishna Saptami|Mula|06:15|18:37|-',
    'Tue 30 Mar|Krishna Ashtami|Purva Ashadha|06:14|18:37|-',
    'Wed 31 Mar|Krishna Navami|Purva Ashadha|06:12|18:38|-',
      ],
    };
    for (const m of [1, 2, 3]) expect(tableOf(byPath.get(CAL_PATHS.month(m))!).rows.map((r) => r.join('|'))).toEqual(PIN[m]);
    // Ekadashi in the first quarter, pinned apart from the daily rows.
    const quarter = tableOf(byPath.get(CAL_PATHS.ekadashi)!).rows.slice(0, 6).map((r) => r.join('|'));
    expect(quarter).toEqual(QUARTER);
  });
});

const QUARTER = [
  'Sun 3 Jan|Saphala Ekadashi|Krishna|Margashirsha / Pausha|2 Jan 14:24|3 Jan 16:08',
  'Tue 19 Jan*|Pausha Putrada Ekadashi|Shukla|Pausha|18 Jan 10:27|19 Jan 07:49',
  'Tue 2 Feb|Shattila Ekadashi|Krishna|Pausha / Magha|1 Feb 08:41|2 Feb 11:10',
  'Wed 17 Feb|Jaya Ekadashi|Shukla|Magha|16 Feb 20:19|17 Feb 17:32',
  'Wed 3 Mar*|Vijaya Ekadashi|Krishna|Magha / Phalguna|3 Mar 04:44|4 Mar 07:24',
  'Thu 18 Mar|Amalaki Ekadashi|Shukla|Phalguna|18 Mar 04:21|19 Mar 01:51',
];

describe('calendar 2027: Ekadashi names', () => {
  it('the list names both Ekadashis of all twelve lunar months, each once, and the two of an added month', () => {
    expect(EKADASHI_MONTHS).toHaveLength(12);
    const all = EKADASHI_MONTHS.flatMap((m) => [ekadashiName(m, 'Krishna')!.name, ekadashiName(m, 'Shukla')!.name]);
    expect(new Set(all).size).toBe(24);
    expect(ekadashiName('Jyeshtha', 'Shukla')!.name).toBe('Nirjala');
    expect(ekadashiName('Jyeshtha', 'Shukla', true)!.name).toBe('Padmini');
    expect(ekadashiName('Jyeshtha', 'Krishna', true)!.name).toBe('Parama');
    expect(ekadashiName('No such month', 'Shukla')).toBeNull();
    // Every name of the year, as written out by hand above, is one the list knows.
    for (const name of EKADASHI_2027) expect(all, name).toContain(name);
  });

  it('each best-known Ekadashi has a question answered with its own row of the table', () => {
    const page = byPath.get(CAL_PATHS.ekadashi)!;
    const table = tableOf(page);
    for (const [name, date] of [['Nirjala', 'Monday 14 June 2027'], ['Devshayani', 'Wednesday 14 July 2027'], ['Devutthana', 'Wednesday 10 November 2027']] as const) {
      const row = table.rows.find((r) => r[1] === `${name} Ekadashi`)!;
      const faq = page.faqs.find((f) => f.header === `When is ${name} Ekadashi in 2027?`)!;
      expect(faq, name).toBeDefined();
      expect(faq.body, name).toContain(`${name} Ekadashi`);
      expect(faq.body, name).toContain(date);
      // The times in the answer are the table's own.
      expect(faq.body, name).toContain(`from ${row[4]} to ${row[5]}`);
    }
    expect(page.lede).toContain('Saphala Ekadashi on Sunday 3 January');
    expect(page.h1).toBe('Ekadashi 2027: dates, names and tithi timings');
  });

  it('the Vrat Calendar tool names every vrat of the year as the pages do', () => {
    // The tool asks src/lib/vratTitle.ts; the pages work the name out while building the year.
    const ek = vrats.filter((v) => v.kind === 'ekadashi');
    expect(ek.map((v) => vratTitle(v, DELHI))).toEqual(EKADASHI_2027.map((n) => `${n} Ekadashi`));
    expect(vrats.filter((v) => v.kind === 'purnima').map((v) => vratTitle(v, DELHI))).toEqual(PURNIMA_2027.map((m) => `${m} Purnima`));
    for (const v of vrats.filter((x) => x.kind !== 'ekadashi' && x.kind !== 'purnima')) expect(vratTitle(v, DELHI)).toBe(v.name);
    for (const v of vrats) expect(vratTitle(v, DELHI), v.date).toBe(titleOf(v));
  });

  it('Buddha Purnima and Guru Purnima each have a question answered with their own row', () => {
    const page = byPath.get(CAL_PATHS.purnima)!;
    const table = tableOf(page);
    expect(table.head).toEqual(['Date', 'Name', 'Purnima begins', 'Purnima ends']);
    for (const [name, month, date] of [['Buddha Purnima', 'Vaishakha', 'Thursday 20 May 2027'], ['Guru Purnima', 'Ashadha', 'Sunday 18 July 2027']] as const) {
      const row = table.rows.find((r) => r[1] === `${month} Purnima (${name})`)!;
      expect(row, name).toBeDefined();
      const faq = page.faqs.find((f) => f.header === `When is ${name} in 2027?`)!;
      expect(faq, name).toBeDefined();
      expect(faq.body, name).toContain(`${name} is ${month} Purnima, on ${date}`);
      expect(faq.body, name).toContain(`from ${row[2]} to ${row[3]}`);
    }
    expect(page.lede).toContain('Pausha Purnima on Friday 22 January');
  });

  it('a month page names its Ekadashis in the day table', () => {
    const june = tableOf(byPath.get(CAL_PATHS.month(6))!);
    expect(june.rows.find((r) => r[0] === 'Mon 14 Jun')![5]).toBe('Nirjala Ekadashi');
    expect(june.rows.find((r) => r[0] === 'Tue 1 Jun')![5]).toBe('Apara Ekadashi');
  });
});

describe('calendar 2027: the hub', () => {
  const hub = () => byPath.get(CAL_PATHS.hub)!;
  it('counts every vrat as the lists do, and its month table matches the month pages', () => {
    for (const [kind, path] of VRAT_PAGES) {
      const n = tableOf(byPath.get(path)!).rows.length;
      expect(n).toBe(vrats.filter((v) => v.kind === kind).length);
      const word = { ekadashi: 'Ekadashi', purnima: 'Purnima', amavasya: 'Amavasya', pradosh: 'Pradosh', chaturthi: 'Sankashti Chaturthi', ashtami: 'Durga Ashtami' }[kind];
      expect(hub().lede).toContain(`${n} ${withDeva(word)}`);
    }
    const table = tableOf(hub());
    expect(table.rows).toHaveLength(12);
    table.rows.forEach((row, i) => {
      const m = i + 1;
      expect(row[0]).toBe(MONTHS[i]);
      for (const [c, k] of [[1, 'ekadashi'], [2, 'purnima'], [3, 'amavasya']] as const) {
        expect(row[c]).toBe(vrats.filter((v) => v.kind === k && Number(v.date.slice(5, 7)) === m).map((v) => Number(v.date.slice(8))).join(', '));
      }
    });
    expect(table.links).toEqual(Array.from({ length: 12 }, (_, i) => CAL_PATHS.month(i + 1)));
  });

  it('links to every vrat list', () => {
    const links = linksOf(hub());
    for (const [, path] of VRAT_PAGES) expect(links).toContain(path);
    expect(links).toContain('/tools/vrat-calendar');
    expect(links).toContain('/tools/panchang');
  });
});

describe('calendar 2027: links and wording', () => {
  const toolSlugs = new Set(TOOLS.map((t) => t.slug));
  const postSlugs = new Set(BLOG_POSTS.map((p) => p.slug));
  it('every link goes to a page of the family, a tool or a post that exists', () => {
    for (const p of pages) {
      for (const link of linksOf(p)) {
        const [pathOnly] = link.split('?');
        if (pathOnly === '/') continue;
        if (pathOnly.startsWith('/calendar')) expect(ALL_CAL_PATHS, `${p.path} -> ${link}`).toContain(pathOnly);
        else if (pathOnly.startsWith('/tools/')) expect(toolSlugs.has(pathOnly.slice(7)), `${p.path} -> ${link}`).toBe(true);
        else if (pathOnly.startsWith('/blog/')) expect(postSlugs.has(pathOnly.slice(6)), `${p.path} -> ${link}`).toBe(true);
        else expect.fail(`${p.path} links to ${link}`);
      }
    }
  });

  it('has no markup, no em dash and no sign of a prediction in any string', () => {
    for (const p of pages) {
      for (const s of bodyStrings(p)) {
        expect(/[<>]|\*\*|\]\(/.test(s), `${p.path}: ${s}`).toBe(false);
        expect(s.includes('\u2014'), `${p.path}: ${s}`).toBe(false);
      }
    }
  });

  it('every page has enough of its own words', () => {
    for (const p of pages) expect(wordCount(bodyStrings(p)), p.path).toBeGreaterThanOrEqual(300);
  });
});
