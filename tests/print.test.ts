/**
 * Printed reports: each one carries the same numbers as its tool, keeps to the tradition's
 * wording, and renders the sections, cover, notes and arrows the print options ask for. The
 * browser smoke test (scripts/smoke.mjs) prints real PDFs and counts their pages.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  analyseMobile, birthdayNumber, chaldeanName, compareYMD, dashaOn, expression, lifePath, loShu, nameReading, normalizeName, personalCycles,
  pinnacles, profile, type Gender, type YMD,
} from '@/engine/numerology';
import {
  chaldeanPrint, groupedNumber, lifePathPrint, mobilePrint, numerologyPrint,
} from '@/lib/print/numerologyPrint';
import { DEFAULT_PRINT_OPTIONS, cssString, pageCss, pdfTitle, type PrintOptions } from '@/lib/print/printSettings';
import type { PrintBlock, PrintReportData } from '@/lib/print/types';
import { PrintDocumentBody } from '@/components/print/PrintDocument';
import { qrPath } from '@/components/print/PrintGraphics';
import { SITE_URL } from '@/config/site';
import { coreLabel } from '@/lib/numerologyReport';
import { encode } from 'uqr';
import { claimHits } from './helpers/claims';

const today: YMD = { y: 2026, m: 11, d: 15 };
const ymd = (y: number, m: number, d: number): YMD => ({ y, m, d });

/** The merged report as the tool builds it: a date of birth, and optionally a gender, a name and a mobile number. */
const numerologyReport = (date: YMD, gender: Gender | null, more: { name?: string; mobile?: string } = {}, on: YMD = today) => {
  const prof = profile({ date, gender, name: more.name });
  return numerologyPrint({
    profile: prof, now: compareYMD(on, date) >= 0 ? dashaOn(date, on) : null, today: on, cycles: personalCycles(date, on),
    named: more.name ? nameReading(more.name, prof.loShu) : null,
    mobile: more.mobile ? analyseMobile(more.mobile, { date, gender, name: more.name }) : null,
  });
};
const loShuReport = (date: YMD, gender: Gender | null) => numerologyReport(date, gender);
const lifePathReport = (date: YMD) => lifePathPrint({
  date, today, lifePath: lifePath(date), birthday: birthdayNumber(date), grid: loShu(date, null),
  pinnacles: pinnacles(date), cycles: personalCycles(date, today), steps: [],
});
const chaldeanReport = (entry: string, secondEntry = '') => chaldeanPrint({
  entry, result: chaldeanName(entry)!, second: secondEntry ? chaldeanName(secondEntry) : null, secondEntry,
  western: expression(normalizeName(entry)), today,
});

/** Every block in a report, including those inside grids and columns. */
function blocks(report: PrintReportData): PrintBlock[] {
  const out: PrintBlock[] = [];
  const walk = (b: PrintBlock) => {
    out.push(b);
    if (b.kind === 'grid') b.aside?.forEach(walk);
    if (b.kind === 'columns') b.columns.flat().forEach(walk);
  };
  report.sections.forEach((s) => s.blocks.forEach(walk));
  return out;
}

/** Every piece of text in a report, for the wording check. */
function strings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value);
  else if (Array.isArray(value)) value.forEach((v) => strings(v, out));
  else if (value && typeof value === 'object') Object.values(value).forEach((v) => strings(v, out));
  return out;
}

const glance = (r: PrintReportData) => Object.fromEntries(r.glance.map((t) => [t.label, t.value]));
const ids = (r: PrintReportData) => r.sections.map((s) => s.id);

describe('Numerology report: the Lo Shu parts', () => {
  // 14 June 1985, male: Driver 5, Conductor 7, Kua 6; 2 and 3 missing; on 15 November 2026 the
  // Maha Dasha is 4 and the Antar Dasha 2 (see tests/numerology-depth.test.ts for the method).
  const report = loShuReport(ymd(1985, 6, 14), 'male');

  it('carries the numbers the tool shows', () => {
    expect(glance(report)).toMatchObject({
      'Driver · Mulank': '5', 'Conductor · Bhagyank': '7', 'Kua number': '6', 'Missing numbers': '2, 3', 'Complete lines': '3', 'Antar Dasha now': '2',
    });
    // The foundation (lines, number by number) comes before what is built on it (areas, periods, remedies).
    expect(ids(report)).toEqual(['grid', 'core', 'karmic', 'year', 'lines', 'numbers', 'areas', 'dasha', 'outlook', 'marriage', 'remedies', 'repeats', 'favourable', 'careful', 'directions', 'working']);
    expect(report.sections.filter((s) => s.summary).map((s) => s.id)).toEqual(['grid']);
    expect(report.subject).toEqual({ label: 'Date of birth', value: '14 June 1985' });
  });

  it('draws the grid with the added numbers marked and the complete lines named', () => {
    const grid = blocks(report).find((b) => b.kind === 'grid')!;
    if (grid.kind !== 'grid') throw new Error('no grid');
    expect([...grid.grid.complete].sort()).toEqual(['golden', 'practical', 'will']);
    expect(grid.grid.marks).toEqual({ 5: ['D'], 7: ['C'], 6: ['K'] });
    expect(grid.grid.counts[5]).toBe(2);
    expect(grid.grid.key).toContain('D, C and K');
  });

  it('shows the grid for the running dasha with its extra lines', () => {
    const period = blocks(report).filter((b) => b.kind === 'grid')[1];
    if (period?.kind !== 'grid') throw new Error('no period grid');
    expect(period.grid.marks[4]).toContain('M');
    expect(period.grid.marks[2]).toContain('A');
    expect([...period.grid.complete].sort()).toEqual(['action', 'golden', 'mental', 'practical', 'silver', 'will']);
    const table = blocks(report).find((b) => b.kind === 'table' && b.head[0].startsWith('Year from'));
    expect(table && table.kind === 'table' && table.rows.filter((r) => r.highlight)).toHaveLength(1);
  });

  it('says each thing once: one year table in words, each missing number read in one place, no scores', () => {
    const yearTables = blocks(report).filter((b) => b.kind === 'table' && b.head[0].startsWith('Year from'));
    expect(yearTables).toHaveLength(1);
    // The one table gives how the year's planet sits beside the person's numbers, and the lines the year completes.
    expect(yearTables[0].kind === 'table' && yearTables[0].head).toEqual(['Year from 14 June', 'Maha · Antar', 'How your Driver’s and Conductor’s planets regard the year’s planet', 'Lines added']);
    // A missing number's meaning is in "Number by number"; the remedies give the habit and customs without repeating it.
    const numbers = strings(report.sections.find((s) => s.id === 'numbers')!).join(' ');
    expect(numbers).toContain('A missing 2 is read as');
    expect(numbers).toContain('A missing 3 is read as');
    const remedies = strings(report.sections.find((s) => s.id === 'remedies')!).join(' ');
    expect(remedies).not.toContain('A missing 2 is read as');
    expect(remedies).toContain('Daily life:');
    // Scores belong to the screen's fold, not to the printed report.
    const outlook = strings(report.sections.find((s) => s.id === 'outlook')!).join(' ');
    expect(outlook).not.toMatch(/[+−]\d|Needs care|Favourable|Even\b/);
  });

  it('gives numbers held more than once their own section, with the balancing customs', () => {
    // 14 June 1985: 1, 5 and 6 each appear twice, so each gets a card, and none is yet "worth balancing".
    const repeats = report.sections.find((s) => s.id === 'repeats')!;
    const text = strings(repeats).join(' ');
    for (const planetName of ['Sun', 'Mercury', 'Venus']) expect(text).toContain(`${planetName} held twice`);
    // The customs are labelled rows on each card.
    const rowLabels = repeats.blocks.flatMap((b) => (b.kind === 'cards' ? b.cards.flatMap((c) => (c.rows ?? []).map((r) => r.label)) : []));
    for (const label of ['Balance', 'Colours', 'Speak and act', 'Home']) expect(rowLabels).toContain(label);
    expect(text).toContain('go lighter on 1 in a phone, house or vehicle number');
    // A grid with no number held twice has no such section.
    const none = loShuReport(ymd(1953, 6, 28), 'female');
    expect(ids(none).includes('repeats')).toBe(loShu(ymd(1953, 6, 28), 'female').full.repeated.length > 0);
  });

  it('names the planets by their friendship to the Driver and Conductor, for 14 June 1985 (Mercury and Ketu)', () => {
    const outlook = report.sections.find((s) => s.id === 'outlook')!;
    const table = outlook.blocks.find((b) => b.kind === 'table');
    if (table?.kind !== 'table') throw new Error('no table');
    // Antar 2 (Moon): both Mercury (Driver 5) and Ketu (Conductor 7) regard the Moon as unfriendly, said in that direction.
    expect(table.rows[0].cells[2]).toBe('Mercury (Driver) and Ketu (Conductor) both regard the Moon as unfriendly');
  });

  it('leaves out the Kua when no gender is given', () => {
    const r = loShuReport(ymd(1985, 6, 14), null);
    expect(glance(r)['Kua number']).toBe('–');
    expect(r.sections.find((s) => s.id === 'directions')!.title).toBe('Lo Shu directions');
    // Only the Life Path, from the date alone: no name, no gender.
    expect(r.details).toEqual([`Life Path ${coreLabel(lifePath(ymd(1985, 6, 14)))}`]);
  });

  it('adds the marriage years, money, and the name and mobile number when given', () => {
    // Born 14 June 1985: Mulank 5, Mulank Maha 5 + 6 = 11, then 2. 2026 + 2 = 2028, which adds down to 3: a marriage year for Mulank 5 (2, 3, 5, 7, 9).
    const marriage = report.sections.find((s) => s.id === 'marriage')!;
    const table = marriage.blocks.find((b) => b.kind === 'table');
    if (table?.kind !== 'table') throw new Error('no table');
    expect(table.rows[0].cells.slice(0, 4)).toEqual(['2026', '41', '2026 + 2 = 2028, then 2 + 0 + 2 + 8 = 12, then 1 + 2 = 3', '3']);
    expect(table.rows[0].highlight).toBe(true);
    expect(glance(report)['Next marriage year']).toBe('2026');
    expect(strings(report.sections.find((s) => s.id === 'areas')!).join(' ')).toContain('Money');
    const r = numerologyReport(ymd(1985, 6, 14), 'male', { name: 'Asha Rao', mobile: '98765 43210' });
    expect(r.subject).toEqual({ label: 'Name', value: 'Asha Rao' });
    expect(r.details.slice(0, 2)).toEqual(['Born 14 June 1985', 'Male']);
    expect(r.details[2]).toMatch(/^Life Path \d+, Expression \d+$/);
    expect(r.details[3]).toMatch(/^Name number \d+\/\d \(/);
    expect(r.details[4]).toMatch(/^Mobile fit [1-5] of 5, score \d+ of 100$/);
    expect(r.glance.length).toBeLessThanOrEqual(8);
    expect(ids(r)).toContain('person');
    expect(ids(report)).not.toContain('person');
    // The QR code never carries the name or the number.
    expect(r.qr.url).not.toMatch(/Asha|98765/);
  });

  it('has no dasha section for a date of birth after the day it is printed', () => {
    const date = ymd(2026, 12, 1);
    expect(ids(numerologyReport(date, null))).not.toContain('dasha');
  });
});

describe('Numerology report: the Western parts', () => {
  const date = ymd(1990, 8, 15);
  const full = numerologyReport(date, 'female', { name: 'Asha Rao', mobile: '98171 45678' });
  const dateOnly = numerologyReport(date, null);

  it('adds core numbers, karmic numbers, what the name gives and the personal year to the Lo Shu sections, in tab order', () => {
    expect(full.title).toBe('Numerology Report');
    expect(full.toolSlug).toBe('numerology');
    expect(ids(full)).toEqual(['grid', 'core', 'karmic', 'name', 'year', 'lines', 'numbers', 'areas', 'dasha', 'outlook', 'marriage', 'remedies', 'repeats', 'person', 'favourable', 'careful', 'directions', 'working']);
    // Each is a section of its own, so the print dialog can leave it out.
    expect(full.sections.find((s) => s.id === 'core')!.title).toBe('Core numbers (Western)');
    expect(full.sections.find((s) => s.id === 'name')!.title).toBe('More from your name');
    expect(full.sections.find((s) => s.id === 'year')!.title).toBe('Personal year 2026');
  });

  it('carries every Western number with a name: six core numbers, planes of expression and the letter cards', () => {
    const w = profile({ date, gender: 'female', name: 'Asha Rao' }).western;
    const core = full.sections.find((s) => s.id === 'core')!.blocks[0];
    if (core.kind !== 'cards') throw new Error('no cards');
    expect(core.cards.map((c) => c.title)).toEqual(['Life Path 6', 'Expression 9', 'Soul Urge 9', 'Personality 9', 'Birthday 6', 'Maturity 6'].map((t, i) => {
      const n = [w.lifePath, w.expression, w.soulUrge, w.personality, w.birthday, w.maturity][i]!;
      return `${t.split(' ').slice(0, -1).join(' ')} ${coreLabel(n)}`;
    }));
    const name = full.sections.find((s) => s.id === 'name')!;
    expect(name.blocks.some((b) => b.kind === 'bars')).toBe(true);
    const letterTitles = name.blocks.flatMap((b) => (b.kind === 'cards' ? b.cards.map((c) => c.title) : []));
    for (const t of ['Hidden Passion', 'Subconscious Self', 'Balance', 'Rational Thought', 'Cornerstone', 'Capstone']) expect(letterTitles).toContain(t);
  });

  it('keeps the one-page summary to the grid, and says the Western headline numbers in the line under the name', () => {
    expect(full.sections.filter((s) => s.summary).map((s) => s.id)).toEqual(['grid']);
    expect(full.glance.length).toBeLessThanOrEqual(8);
    expect(full.details).toEqual(['Born 15 August 1990', 'Female', 'Life Path 6, Expression 9', expect.stringMatching(/^Name number /), expect.stringMatching(/^Mobile fit /)]);
  });

  it('without a name has no name-based sections, only the date-based core numbers and a prompt', () => {
    expect(ids(dateOnly)).not.toContain('name');
    expect(ids(dateOnly)).not.toContain('person');
    expect(ids(dateOnly)).toContain('core');
    const core = dateOnly.sections.find((s) => s.id === 'core')!;
    const cards = core.blocks.flatMap((b) => (b.kind === 'cards' ? b.cards.map((c) => c.title) : []));
    expect(cards).toEqual(['Life Path 6', 'Birthday 6']);
    expect(strings(core).join(' ')).toContain('once a name is added');
    expect(dateOnly.subject).toEqual({ label: 'Date of birth', value: '15 August 1990' });
  });

  it('puts the Chaldean letters and reading in the name and mobile section, not in a section of their own', () => {
    expect(ids(full)).not.toContain('chaldean');
    const person = full.sections.find((s) => s.id === 'person')!;
    expect(person.blocks.some((b) => b.kind === 'letters')).toBe(true);
    const card = person.blocks.flatMap((b) => (b.kind === 'cards' ? b.cards : [])).find((c) => c.title.startsWith('Name number'))!;
    expect(card.rows?.[0].label).toMatch(/^Compound/);
  });

  it('lists the Western steps beside the others in the working', () => {
    const working = full.sections.find((s) => s.id === 'working')!.blocks[0];
    if (working.kind !== 'steps') throw new Error('no steps');
    const keys = working.steps.map((x) => x.key);
    for (const k of ['lp', 'ex', 'su', 'pe', 'ma', 'rt', 'ba']) expect(keys).toContain(k);
    expect(new Set(keys).size).toBe(keys.length);
    const none = dateOnly.sections.find((s) => s.id === 'working')!.blocks[0];
    if (none.kind !== 'steps') throw new Error('no steps');
    expect(none.steps.map((x) => x.key)).toContain('lp');
    expect(none.steps.map((x) => x.key)).not.toContain('ex');
  });

  it('keeps to the tradition’s wording', () => {
    expect(claimHits(strings(full))).toEqual([]);
    expect(claimHits(strings(dateOnly))).toEqual([]);
  });
});

describe('the other reports', () => {

  it('Life Path Report: master numbers written 11/2 and the pinnacle in force marked', () => {
    const r = lifePathReport(ymd(1987, 11, 29));
    expect(glance(r)['Life Path']).toBe('11/2');
    const timeline = blocks(r).find((b) => b.kind === 'timeline');
    if (timeline?.kind !== 'timeline') throw new Error('no timeline');
    expect(timeline.segments).toHaveLength(4);
    expect(timeline.segments.filter((s) => s.current)).toHaveLength(1);
    expect(timeline.segments[3].to).toBeNull();
    expect(timeline.now).toBe(38);
  });

  it('Chaldean Name Report: compound, root and a second spelling side by side', () => {
    const r = chaldeanReport('Meera');
    // The numbers come from the engine (Meera is the Chaldean tool's own worked example: compound 17, root 8).
    const meera = chaldeanName('Meera')!;
    expect([meera.compound, meera.root]).toEqual([17, 8]);
    expect(glance(r)).toMatchObject({ 'Root number': String(meera.root), 'Compound number': String(meera.compound), 'Expression (Western)': String(expression(normalizeName('Meera'))!.value) });
    expect(ids(r)).toEqual(['number', 'letters', 'working']);
    const two = chaldeanReport('Meera', 'Meera Devi');
    expect(ids(two)).toContain('compare');
    expect(two.details).toEqual(['Compared with: Meera Devi']);
  });

  it('Mobile Number Report: root, level, a column per digit and a row per pair', () => {
    const m = analyseMobile('98171 45678', { date: ymd(1985, 6, 14) })!;
    const r = mobilePrint(m, ymd(1985, 6, 14), today);
    expect(glance(r)).toMatchObject({ 'Root number': '2', Compatibility: '2 of 5', 'Digit total': '56', Pairs: '4 · 0 · 5' });
    expect(r.subject.value).toBe('98171 45678');
    const histogram = blocks(r).find((b) => b.kind === 'histogram');
    if (histogram?.kind !== 'histogram') throw new Error('no histogram');
    expect(histogram.columns.reduce((a, c) => a + c.count, 0)).toBe(10);
    const table = blocks(r).find((b) => b.kind === 'table');
    expect(table?.kind === 'table' && table.rows).toHaveLength(m.pairs.length);
    expect(ids(r)).toContain('fit');
    const without = mobilePrint(analyseMobile('9876543210')!, null, today);
    expect(ids(without)).not.toContain('fit');
    expect(glance(without).Compatibility).toBe('–');
    expect(groupedNumber([9, 8, 7, 6, 5, 4, 3, 2, 1, 0])).toBe('98765 43210');
  });

  it('Mobile Number Report: the score, the ending, the grid with the number, choosing and customs', () => {
    const m = analyseMobile('98171 45678', { date: ymd(1985, 6, 14), purpose: 'personal', name: 'Asha Rao' })!;
    const r = mobilePrint(m, ymd(1985, 6, 14), today);
    expect(ids(r)).toEqual(['score', 'watch', 'root', 'fit', 'ending', 'digits', 'pairs', 'grid', 'choosing', 'customs', 'working']);
    expect(glance(r)).toMatchObject({ 'Number score': String(m.withBirth!.score.total), 'Last four digits': '8' });
    expect(r.details).toEqual(['Compared with the date of birth 14 June 1985', 'Personal phone']);
    const bars = blocks(r).find((b) => b.kind === 'bars');
    expect(bars?.kind === 'bars' && bars.bars.map((b) => b.display)).toEqual(m.withBirth!.score.parts.map((p) => `${p.points} / ${p.max}`));
    // The grid shows the phone number's digits as +1 and +2 beside the Driver and Conductor letters.
    const grid = blocks(r).find((b) => b.kind === 'grid');
    if (grid?.kind !== 'grid') throw new Error('no grid');
    for (const d of [1, 2, 3, 4, 5, 6, 7, 8, 9] as const) {
      expect(grid.grid.counts[d]).toBe(m.withBirth!.grid.withNumber.counts[d]);
      if (m.withBirth!.grid.added[d]) expect(grid.grid.marks[d]).toContain(`+${m.withBirth!.grid.added[d]}`);
    }
    const without = mobilePrint(analyseMobile('9876543210')!, null, today);
    expect(ids(without)).toEqual(['watch', 'root', 'ending', 'digits', 'pairs', 'working']);
    expect(glance(without)['Number score']).toBe('–');
  });
});

describe('every report', () => {
  const reports: PrintReportData[] = [];
  for (let y = 1931; y <= 2023; y += 4) {
    for (const [m, d] of [[1, 1], [2, 29], [6, 14], [9, 30], [12, 31]] as const) {
      if (m === 2 && d === 29 && y % 4 !== 0) continue;
      const date = ymd(y, m, d);
      reports.push(loShuReport(date, y % 8 === 3 ? 'male' : 'female'), lifePathReport(date));
    }
  }
  for (const name of ['Asha Rao', 'Prateek Kumar', 'Mohandas Karamchand Gandhi', 'Glynn', 'Lakshmi Narayanan']) {
    reports.push(numerologyReport(ymd(1990, 8, 15), 'female', { name }), chaldeanReport(name, 'Rahul Sharma'));
  }
  for (const n of ['9876543210', '98171 45678', '+91 70000 11111', '9417026530', '8888888888']) {
    reports.push(mobilePrint(analyseMobile(n, { date: ymd(1985, 6, 14) })!, ymd(1985, 6, 14), today));
  }

  it('keeps to the tradition’s wording', () => {
    expect(reports.length).toBeGreaterThan(200);
    expect(claimHits(reports.flatMap((r) => strings(r)))).toEqual([]);
  });

  it('has something for the one-page summary, at most one appendix, and no empty section', () => {
    for (const r of reports) {
      expect(r.sections.some((s) => s.summary), r.title).toBe(true);
      expect(r.sections.filter((s) => s.appendix).length, r.title).toBeLessThanOrEqual(1);
      expect(new Set(ids(r)).size, r.title).toBe(r.sections.length);
      for (const s of r.sections) expect(s.blocks.length, `${r.title} ${s.id}`).toBeGreaterThan(0);
      expect(r.glance.length).toBeGreaterThanOrEqual(3);
      expect(strings(r).some((t) => /undefined|NaN|\[object/.test(t)), r.title).toBe(false);
    }
  });
});

describe('print settings', () => {
  const report = loShuReport(ymd(1985, 6, 14), 'male');
  const options = (patch: Partial<PrintOptions>): PrintOptions => ({ ...DEFAULT_PRINT_OPTIONS, ...patch });

  it('names the PDF after the report and the person', () => {
    expect(pdfTitle(report, options({}))).toBe('Numerology Report - 14 June 1985 - VediCosmic');
    expect(pdfTitle(report, options({ preparedFor: '  Rohan / "Ro" Mehta: ' }))).toBe('Numerology Report - Rohan Ro Mehta - VediCosmic');
    // A phone number is not put in a file name unless a name is given.
    const mobile = mobilePrint(analyseMobile('9876543210')!, null, today);
    expect(pdfTitle(mobile, options({}))).toBe('Mobile Number Report - VediCosmic');
  });

  it('writes safe CSS strings and the page rules', () => {
    expect(cssString('a "b" \\ c')).toBe('"a \\"b\\" \\\\ c"');
    expect(cssString('x</style><b>')).not.toMatch(/[<>]/);
    expect(cssString('line\nbreak')).not.toContain('\n');
    const css = pageCss(report, options({ preparedFor: 'Rohan "R" Mehta' }));
    expect(css).toContain('size: A4 portrait');
    expect(css).toContain('counter(page)');
    expect(css).toContain('Numerology Report · Rohan \\"R\\" Mehta');
    expect(pageCss(report, options({ paper: 'letter' }))).toContain('size: letter portrait');
    // With a cover the first page carries no footer.
    const emptyFooter = '@bottom-left { content: ""; } @bottom-right { content: ""; }';
    expect(pageCss(report, options({ cover: true }))).toContain(emptyFooter);
    expect(pageCss(report, options({}))).not.toContain(emptyFooter);
  });
});

describe('the printed document', () => {
  const report = loShuReport(ymd(1985, 6, 14), 'male');
  const render = (patch: Partial<PrintOptions>) =>
    renderToStaticMarkup(createElement(PrintDocumentBody, { report, options: { ...DEFAULT_PRINT_OPTIONS, ...patch } }));

  it('prints every section, numbered, with an arrow for each complete line', () => {
    const html = render({});
    for (const s of report.sections) expect(html).toContain(`data-section="${s.id}"`);
    expect(html).toContain('<span class="pd-sec-num">01</span>');
    // Three arrows on the birth grid and six on the grid for the running dasha.
    expect(html.match(/data-line="/g)).toHaveLength(9);
    expect(html).not.toContain('pd-cover');
    expect(html).toContain('data-colour="colour"');
  });

  it('follows the options: cover, name, consultant, notes, sections and ink', () => {
    const html = render({
      cover: true, preparedFor: 'Rohan Mehta', preparedBy: 'Pandit A. Joshi', note: 'Check <b>East</b>', omit: ['lines', 'working'], colour: 'ink',
    });
    expect(html).toContain('pd-cover');
    expect(html.match(/Rohan Mehta/g)!.length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('Pandit A. Joshi');
    expect(html).toContain('Check &lt;b&gt;East&lt;/b&gt;');
    expect(html).not.toContain('data-section="lines"');
    expect(html).not.toContain('data-section="working"');
    expect(html).toContain('data-colour="ink"');
    // Without the appendix, the method moves to the closing line.
    expect(html).toContain(report.method);
    // The cover already carries the brand, so the first page does not repeat it.
    expect(html).not.toContain('pd-head');
  });

  it('prints a QR code unless it is turned off', () => {
    const html = render({});
    expect(html).toContain('class="pd-qr"');
    expect(html).toContain('Scan to open this result again');
    expect(html).toContain('the date stays on the phone that scans it');
    const off = render({ qr: false });
    expect(off).not.toContain('pd-qr');
    expect(off).not.toContain('the date stays on the phone');
    const mobile = renderToStaticMarkup(createElement(PrintDocumentBody, {
      report: mobilePrint(analyseMobile('9876543210')!, null, today), options: DEFAULT_PRINT_OPTIONS,
    }));
    expect(mobile).toContain('Scan to open this tool');
    expect(mobile).not.toContain('the date stays on the phone');
  });
});

describe('the QR code', () => {
  it('reopens a Lo Shu or Life Path result from the date of birth, after the "#"', () => {
    expect(loShuReport(ymd(1985, 6, 14), 'male').qr).toEqual({ url: `${SITE_URL}/tools/numerology#dob=1985-06-14&g=m`, reopens: true });
    expect(loShuReport(ymd(1990, 8, 15), null).qr.url).toBe(`${SITE_URL}/tools/numerology#dob=1990-08-15`);
    expect(lifePathReport(ymd(1992, 1, 28)).qr).toEqual({ url: `${SITE_URL}/tools/life-path#dob=1992-01-28`, reopens: true });
  });

  it('never carries a name or a phone number', () => {
    // The merged report reopens from the date of birth and gender alone, even when it was made with a name and a mobile number.
    const merged = numerologyReport(ymd(1990, 8, 15), 'female', { name: 'Asha Rao', mobile: '98171 45678' });
    expect(merged.qr).toEqual({ url: `${SITE_URL}/tools/numerology#dob=1990-08-15&g=f`, reopens: true });
    expect(merged.qr.url).not.toMatch(/Asha|Rao|98171|45678/);
    const named = [chaldeanReport('Asha Rao')];
    const phone = mobilePrint(analyseMobile('98171 45678', { date: ymd(1985, 6, 14) })!, ymd(1985, 6, 14), today);
    for (const r of [...named, phone]) {
      expect(r.qr.reopens, r.title).toBe(false);
      expect(r.qr.url, r.title).toMatch(new RegExp(`^${SITE_URL}/tools/[a-z-]+$`));
    }
  });

  it('draws every dark square of the code exactly once', () => {
    const url = `${SITE_URL}/tools/numerology#dob=1985-06-14&g=m`;
    const { size, data } = encode(url, { ecc: 'M', border: 0 });
    const { size: drawn, d } = qrPath(url);
    expect(drawn).toBe(size);
    const painted = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
    for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
      for (let i = 0; i < Number(w); i++) {
        expect(painted[Number(y)][Number(x) + i]).toBe(false);
        painted[Number(y)][Number(x) + i] = true;
      }
    }
    expect(painted).toEqual(data);
    // The three finder squares sit in the corners.
    for (const [r, c] of [[0, 0], [0, size - 7], [size - 7, 0]]) expect(data[r].slice(c, c + 7).every(Boolean)).toBe(true);
  });
});
