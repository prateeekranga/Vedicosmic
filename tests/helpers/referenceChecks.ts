/**
 * Checks every reference page has to pass, whichever family it belongs to: lengths search engines
 * show in full, an answer before anything else, questions asked once, links that start at the site
 * root, and no sentence that turns a reading into a promise.
 */
import { expect } from 'vitest';
import type { RefBlock, RefPage } from '@/types/reference.types';
import { claimHits } from './claims';

const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * The fourth sign of the zodiac shares its English name with a disease, a word the claims list rejects.
 * Named as a sign it is astronomy and says nothing about a person, so exactly two forms are let through
 * before the claims check: the pair "Karka (Cancer)" and a degree written before the sign, as in
 * "3°20′ to 16°40′ Cancer". Every other use of the word still fails.
 */
const SIGN_NAME = /\bKarka \(Cancer\)|(?<=\d°\d{2}′ )Cancer\b/g;
export const withoutSignName = (text: string): string => text.replace(SIGN_NAME, 'Karka');

/** The strings of one block a visitor reads. */
export function blockStrings(b: RefBlock): string[] {
  switch (b.kind) {
    case 'p': case 'note': return [b.text];
    case 'list': return [...b.items];
    case 'facts': return b.rows.flatMap((r) => [r.label, r.value]);
    case 'table': return [b.caption, ...b.head, ...b.rows.flat()];
    case 'links': return b.items.flatMap((l) => (l.note ? [l.label, l.note] : [l.label]));
    case 'square': return [b.caption];
    case 'matrix': return [b.caption, b.rowLabel, b.colLabel];
  }
}

/** Every string a visitor reads on the page, head tags included. */
export function stringsOf(page: RefPage): string[] {
  return [
    page.title, page.description, page.h1, page.eyebrow, page.sub, page.lede, page.faqHeading, page.source,
    ...(page.glance ?? []).flatMap((g) => [g.label, g.value]),
    ...(page.cta ? [page.cta.label, page.cta.text] : []),
    ...page.sections.flatMap((s) => [s.heading, ...(s.menu ? [s.menu] : []), ...s.blocks.flatMap(blockStrings)]),
    ...page.faqs.flatMap((f) => [f.header, f.body]),
    ...page.related.flatMap((l) => (l.note ? [l.label, l.note] : [l.label])),
  ];
}

/** The running text of the page: the answer, the sections and the questions. */
export function bodyStrings(page: RefPage): string[] {
  return [page.lede, ...page.sections.flatMap((s) => [s.heading, ...s.blocks.flatMap(blockStrings)]), ...page.faqs.flatMap((f) => [f.header, f.body])];
}

export const wordCount = (texts: readonly string[]): number => texts.join(' ').split(/\s+/).filter(Boolean).length;

/** Every address the page links to. */
export function linksOf(page: RefPage): string[] {
  const out = [...page.crumbs.map((c) => c.path), ...page.related.map((l) => l.to)];
  if (page.cta) out.push(page.cta.to);
  for (const s of page.sections) for (const b of s.blocks) {
    if (b.kind === 'links') out.push(...b.items.map((l) => l.to));
    if (b.kind === 'table') out.push(...(b.links ?? []).filter((l): l is string => !!l));
    if (b.kind === 'matrix') for (const r of NINE) for (const c of NINE) out.push(b.href(r, c));
  }
  return out;
}

const KEBAB_PATH = /^\/[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Text a template can leave behind when a value is missing or two pieces are joined badly. */
const BROKEN = /\bundefined\b|\bNaN\b|\[object|\bnull\b| {2}|\s[,.;:!?]|,,|\.\.(?!\.)|^\s|\s$/;
/** American spellings; the site is written in British English. */
const AMERICAN = /\b(colors?|colored|favor(s|ed|able|ite)?|centers?|centered|behaviors?|organiz\w+|recogniz\w+|realiz\w+|visualiz\w+|energiz\w+|emphasiz\w+|harmoniz\w+|memoriz\w+|summariz\w+|specializ\w+|practic(ed|ing)|gray|travelers?|jewelry|fulfill)\b/i;

/** The checks one page must pass by itself. */
export function checkPage(page: RefPage): void {
  const at = page.path;
  expect(page.path, `${at}: path`).toMatch(KEBAB_PATH);
  expect(page.title.length, `${at}: title "${page.title}"`).toBeGreaterThanOrEqual(30);
  expect(page.title.length, `${at}: title "${page.title}"`).toBeLessThanOrEqual(60);
  expect(page.description.length, `${at}: description "${page.description}"`).toBeGreaterThanOrEqual(70);
  expect(page.description.length, `${at}: description "${page.description}"`).toBeLessThanOrEqual(160);
  expect(page.h1.length, `${at}: h1`).toBeGreaterThanOrEqual(10);
  expect(page.h1.length, `${at}: h1`).toBeLessThanOrEqual(70);
  expect(page.lastReviewed, `${at}: lastReviewed`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const ledeWords = wordCount([page.lede]);
  expect(ledeWords, `${at}: lede is ${ledeWords} words`).toBeGreaterThanOrEqual(25);
  expect(ledeWords, `${at}: lede is ${ledeWords} words`).toBeLessThanOrEqual(80);

  expect(page.sections.length, `${at}: sections`).toBeGreaterThanOrEqual(3);
  const ids = page.sections.map((s) => s.id);
  expect(new Set(ids).size, `${at}: section ids repeat`).toBe(ids.length);
  for (const s of page.sections) {
    expect(s.id, `${at}: section id`).toMatch(KEBAB);
    expect(['faq', 'related', 'source'], `${at}: section id "${s.id}" is taken by the template`).not.toContain(s.id);
    expect(s.heading.trim().length, `${at}#${s.id}: heading`).toBeGreaterThan(0);
    expect(s.blocks.length, `${at}#${s.id}: blocks`).toBeGreaterThan(0);
    for (const b of s.blocks) {
      if (b.kind === 'table') {
        expect(b.rows.length, `${at}#${s.id}: table rows`).toBeGreaterThan(0);
        for (const row of b.rows) expect(row.length, `${at}#${s.id}: table "${b.caption}" row width`).toBe(b.head.length);
        if (b.links) expect(b.links.length, `${at}#${s.id}: table "${b.caption}" links`).toBe(b.rows.length);
      }
      if (b.kind === 'facts' || b.kind === 'list' || b.kind === 'links') {
        expect((b.kind === 'facts' ? b.rows : b.items).length, `${at}#${s.id}: empty ${b.kind}`).toBeGreaterThan(0);
      }
      if (b.kind === 'square') for (const n of [...b.mark, ...(b.soft ?? [])]) expect(NINE, `${at}#${s.id}: square number`).toContain(n);
    }
  }

  expect(page.faqs.length, `${at}: questions`).toBeGreaterThanOrEqual(4);
  expect(page.faqs.length, `${at}: questions`).toBeLessThanOrEqual(8);
  expect(new Set(page.faqs.map((f) => f.id)).size, `${at}: question ids repeat`).toBe(page.faqs.length);
  for (const f of page.faqs) {
    expect(f.header.endsWith('?'), `${at}: "${f.header}" is not a question`).toBe(true);
    const n = wordCount([f.body]);
    expect(n, `${at}: answer to "${f.header}" is ${n} words`).toBeGreaterThanOrEqual(15);
    expect(n, `${at}: answer to "${f.header}" is ${n} words`).toBeLessThanOrEqual(95);
  }

  expect(page.crumbs[0], `${at}: first crumb`).toEqual({ name: 'Home', path: '/' });
  expect(page.crumbs[page.crumbs.length - 1].path, `${at}: last crumb`).toBe(page.path);
  expect(page.related.length, `${at}: related`).toBeGreaterThanOrEqual(3);
  expect(page.related.length, `${at}: related`).toBeLessThanOrEqual(6);
  expect(page.related.map((l) => l.to), `${at}: a page does not relate to itself`).not.toContain(page.path);
  for (const to of linksOf(page)) expect(to.startsWith('/'), `${at}: link "${to}"`).toBe(true);

  const strings = stringsOf(page);
  for (const s of strings) {
    expect(BROKEN.test(s), `${at}: broken text "${s}"`).toBe(false);
    expect(AMERICAN.exec(s)?.[0], `${at}: American spelling in "${s}"`).toBeUndefined();
  }
  expect(claimHits(strings.map(withoutSignName)), `${at}: claims`).toEqual([]);
  const words = wordCount(bodyStrings(page));
  expect(words, `${at}: only ${words} words`).toBeGreaterThanOrEqual(300);
}

/** What a set of pages must not share: an address, a title, a description, a heading or a question. */
export function checkTogether(pages: readonly RefPage[]): void {
  const once = (label: string, values: string[]) => {
    const seen = new Map<string, number>();
    for (const v of values) seen.set(v.toLowerCase(), (seen.get(v.toLowerCase()) ?? 0) + 1);
    expect([...seen].filter(([, n]) => n > 1).map(([v]) => v), `${label} used more than once`).toEqual([]);
  };
  once('path', pages.map((p) => p.path));
  once('title', pages.map((p) => p.title));
  once('description', pages.map((p) => p.description));
  once('h1', pages.map((p) => p.h1));
  once('question', pages.flatMap((p) => p.faqs.map((f) => f.header)));
  once('question id', pages.flatMap((p) => p.faqs.map((f) => f.id)));
}

const sentencesOf = (texts: readonly string[]): string[] =>
  texts.flatMap((t) => t.split(/(?<=[.!?])\s+/)).map((s) => s.trim().toLowerCase()).filter((s) => s.split(/\s+/).length >= 6);

/**
 * For each page, the share of its running words that sit in sentences no other page of the set
 * uses. Pages made from one template share their frame; this measures how much of each page is its own.
 */
export function ownShare(pages: readonly RefPage[]): Map<string, number> {
  const perPage = pages.map((p) => sentencesOf(bodyStrings(p)));
  const uses = new Map<string, number>();
  for (const list of perPage) for (const s of new Set(list)) uses.set(s, (uses.get(s) ?? 0) + 1);
  const out = new Map<string, number>();
  pages.forEach((p, i) => {
    const total = perPage[i].reduce((n, s) => n + s.split(/\s+/).length, 0);
    const own = perPage[i].filter((s) => uses.get(s) === 1).reduce((n, s) => n + s.split(/\s+/).length, 0);
    out.set(p.path, total ? own / total : 0);
  });
  return out;
}
