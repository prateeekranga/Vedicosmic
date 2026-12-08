/**
 * The blog's own content: link cards that point somewhere real, no post competing with its merged
 * twin, lengths search results show, and British spelling in the visible text.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOG_POSTS } from '@/data/blog';
import { TOOLS } from '@/content/routes';
import { REDIRECTS } from '@/content/redirects';
import { METHOD_SECTIONS } from '@/content/methodSections';
import type { BlogContentBlock, BlogPost } from '@/types/blog.types';

/** Posts merged into another in December 2026. Their old addresses are 301s; nothing may link to them. */
const REMOVED_SLUGS = [
  'chakras-101-complete-guide',
  'what-are-the-7-chakras-simple-definitions',
  'chakra-information-reference-guide',
];

const MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december';
const PAGE_PATTERNS: RegExp[] = [
  /^\/numerology$/,
  /^\/numerology\/mulank-[1-9]$/,
  /^\/numerology\/bhagyank-[1-9]$/,
  /^\/numerology\/mulank-[1-9]-bhagyank-[1-9]$/,
  /^\/numerology\/missing-number-[1-9]$/,
  /^\/numerology\/repeated-number-[1-9]$/,
  /^\/numerology\/chaldean-compound-numbers$/,
  /^\/numerology\/name-number-(1[0-9]|[2-4][0-9]|5[0-2])$/,
  /^\/numerology\/(mobile-number-pair-chart|number-compatibility-chart|personal-year-2027|kua-number)$/,
  /^\/calendar$/,
  /^\/calendar\/(ekadashi|purnima|amavasya|pradosh-vrat|sankashti-chaturthi)-2027$/,
  new RegExp(`^/calendar/(${MONTHS})-2027$`),
];

const slugs = new Set(BLOG_POSTS.map((p) => p.slug));
const liveToolSlugs = new Set(TOOLS.filter((t) => t.status === 'live').map((t) => t.slug));

function blocksOf(post: BlogPost): BlogContentBlock[] { return post.content; }

/** Every piece of text a reader sees on the post, without slugs, ids, image paths or addresses. */
function visibleText(post: BlogPost): string[] {
  const out: string[] = [post.title, post.seoTitle ?? '', post.excerpt, ...(post.keyTakeaways ?? [])];
  for (const b of blocksOf(post)) {
    switch (b.type) {
      case 'heading': case 'paragraph': out.push(b.text); break;
      case 'list': out.push(...b.items); break;
      case 'quote': out.push(b.text, b.attribution ?? ''); break;
      case 'callout': out.push(b.title ?? '', b.text); break;
      case 'image': out.push(b.alt, b.caption ?? ''); break;
      case 'diagram': out.push(b.caption ?? ''); break;
      case 'cta-tool': case 'internal-link': out.push(b.label ?? ''); break;
      case 'internal-page': out.push(b.label, b.description); break;
      case 'table': out.push(b.caption, ...b.head, ...b.rows.flat()); break;
      case 'divider': break;
    }
  }
  for (const f of post.faqs ?? []) out.push(f.header, f.body);
  for (const s of post.howToSteps ?? []) out.push(s.name, s.text);
  if (post.howToName) out.push(post.howToName);
  // A source's title and credit are given as published; only our own note about it is our text.
  for (const s of post.sources ?? []) out.push(s.note ?? '');
  return out.filter(Boolean);
}

const cards = (post: BlogPost) => blocksOf(post).filter((b) => b.type === 'internal-link' || b.type === 'internal-page');

describe('link cards', () => {
  it('internal-link cards name a post that exists, and never the post itself', () => {
    for (const p of BLOG_POSTS) {
      for (const b of blocksOf(p)) {
        if (b.type !== 'internal-link') continue;
        expect(slugs.has(b.postSlug), `${p.slug} links to unknown post ${b.postSlug}`).toBe(true);
        expect(b.postSlug, `${p.slug} links to itself`).not.toBe(p.slug);
      }
    }
  });

  it('cta-tool cards name a live tool', () => {
    for (const p of BLOG_POSTS) {
      for (const b of blocksOf(p)) {
        if (b.type === 'cta-tool') expect(liveToolSlugs.has(b.toolSlug), `${p.slug} names tool ${b.toolSlug}`).toBe(true);
      }
    }
  });

  it('internal-page cards use one of the reference page addresses, with a plain 4 to 9 word label', () => {
    for (const p of BLOG_POSTS) {
      for (const b of blocksOf(p)) {
        if (b.type !== 'internal-page') continue;
        expect(PAGE_PATTERNS.some((re) => re.test(b.path)), `${p.slug}: ${b.path} is not a reference page address`).toBe(true);
        const words = b.label.trim().split(/\s+/).length;
        expect(words, `${p.slug}: label "${b.label}"`).toBeGreaterThanOrEqual(4);
        expect(words, `${p.slug}: label "${b.label}"`).toBeLessThanOrEqual(9);
        expect(b.description.length, `${p.slug}: description`).toBeGreaterThan(20);
      }
    }
  });

  it('every post has at least two outbound link cards', () => {
    for (const p of BLOG_POSTS) expect(cards(p).length, `${p.slug} has ${cards(p).length} link cards`).toBeGreaterThanOrEqual(2);
  });

  it('no post links to the same post twice', () => {
    for (const p of BLOG_POSTS) {
      const to = blocksOf(p).flatMap((b) => (b.type === 'internal-link' ? [b.postSlug] : []));
      expect(new Set(to).size, `${p.slug} repeats a link card`).toBe(to.length);
    }
  });

  it('reports inbound link-card counts per post', () => {
    const inbound = new Map<string, number>(BLOG_POSTS.map((p) => [p.slug, 0]));
    for (const p of BLOG_POSTS) for (const b of blocksOf(p)) if (b.type === 'internal-link') inbound.set(b.postSlug, (inbound.get(b.postSlug) ?? 0) + 1);
    const table = [...inbound.entries()].sort((a, b) => a[1] - b[1]).map(([s, n]) => `${String(n).padStart(2)}  ${s}`).join('\n');
    console.info(`Inbound link cards per post:\n${table}`);
    for (const [slug, n] of inbound) expect(n, `${slug} has no inbound link card`).toBeGreaterThanOrEqual(1);
  });
});

describe('merged posts', () => {
  it('are gone from the blog and answer with a 301 to a live post', () => {
    for (const slug of REMOVED_SLUGS) {
      expect(slugs.has(slug)).toBe(false);
      const r = REDIRECTS.find((x) => x.from === `/blog/${slug}`);
      expect(r, `no redirect for ${slug}`).toBeDefined();
      expect(slugs.has(r!.to.replace('/blog/', ''))).toBe(true);
    }
  });

  it('are not referenced anywhere in src, tests or scripts', () => {
    const allowed = new Set([
      path.join('src', 'content', 'redirects.ts'),
      path.join('tests', 'blog-content.test.ts'),
    ]);
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) { if (!['node_modules', 'dist', 'dist-ssr', '.git'].includes(e.name)) walk(full); continue; }
        if (!/\.(ts|tsx|mjs|js|json|txt|md)$/.test(e.name) || allowed.has(full)) continue;
        const text = fs.readFileSync(full, 'utf8');
        for (const slug of REMOVED_SLUGS) if (text.includes(slug)) hits.push(`${full}: ${slug}`);
      }
    };
    for (const dir of ['src', 'tests', 'scripts']) walk(dir);
    expect(hits).toEqual([]);
  });
});

describe('search result text', () => {
  it('keeps seoTitle at 30 to 60 characters and the excerpt at 70 to 160', () => {
    for (const p of BLOG_POSTS) {
      if (p.seoTitle) {
        expect(p.seoTitle.length, `${p.slug} seoTitle "${p.seoTitle}"`).toBeGreaterThanOrEqual(30);
        expect(p.seoTitle.length, `${p.slug} seoTitle "${p.seoTitle}"`).toBeLessThanOrEqual(60);
      }
      expect(p.excerpt.length, `${p.slug} excerpt (${p.excerpt.length})`).toBeGreaterThanOrEqual(70);
      expect(p.excerpt.length, `${p.slug} excerpt (${p.excerpt.length})`).toBeLessThanOrEqual(160);
    }
  });

  it('gives every merged survivor an update date no earlier than the merge (7 December 2026)', () => {
    for (const slug of ['seven-chakras-beginners-guide', 'seven-chakras-chart-colors-symbols-mantras']) {
      const updated = BLOG_POSTS.find((p) => p.slug === slug)!.updatedAt ?? '';
      expect(updated >= '2026-12-07', `${slug} updatedAt ${updated}`).toBe(true);
    }
  });
});

/** Posts from the December 2026 batch on are held to the full checklist; older posts keep their own shape. */
const CHECKLIST_FROM = '2026-12-08';
/** Letters the heading font cannot draw (its transliteration subset was cut for the posts before December 2026). */
const NOT_IN_HEADING_FONT = /[\u0100-\u024F\u1E00-\u1EFF]|\p{M}|\p{Script=Devanagari}/u;

describe('trust and structure', () => {
  it('tables have a caption, two or more columns and one cell per column in every row', () => {
    for (const p of BLOG_POSTS) {
      for (const b of blocksOf(p)) {
        if (b.type !== 'table') continue;
        expect(b.caption.trim(), `${p.slug}: a table has no caption`).not.toBe('');
        expect(b.head.length, `${p.slug}: ${b.caption}`).toBeGreaterThanOrEqual(2);
        expect(b.rows.length, `${p.slug}: ${b.caption}`).toBeGreaterThan(0);
        for (const row of b.rows) expect(row.length, `${p.slug}: ${b.caption}: ${row[0]}`).toBe(b.head.length);
      }
    }
  });

  it('sources name a work, give only https addresses and are listed once', () => {
    for (const p of BLOG_POSTS) {
      const seen = new Set<string>();
      for (const src of p.sources ?? []) {
        expect(src.title.trim(), `${p.slug}: a source has no title`).not.toBe('');
        const key = `${src.title}|${src.note ?? ''}`;
        expect(seen.has(key), `${p.slug}: ${src.title} is listed twice`).toBe(false);
        seen.add(key);
        if (src.url !== undefined) expect(new URL(src.url).protocol, `${p.slug}: ${src.url}`).toBe('https:');
      }
    }
  });

  it('every article lists at least two sources, each with a note on what it supports', () => {
    for (const p of BLOG_POSTS) {
      expect(p.sources?.length ?? 0, `${p.slug} sources`).toBeGreaterThanOrEqual(2);
      for (const src of p.sources ?? []) expect(src.note?.trim() ?? '', `${p.slug}: ${src.title} has no note`).not.toBe('');
    }
  });

  it('a method link names a section of /how-we-calculate, and a topic names its Wikipedia article', () => {
    for (const p of BLOG_POSTS) {
      if (p.method !== undefined) expect(Object.keys(METHOD_SECTIONS), `${p.slug}: method ${p.method}`).toContain(p.method);
      if (p.topic?.sameAs) expect(p.topic.sameAs, p.slug).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/);
    }
  });

  it(`posts published from ${CHECKLIST_FROM} carry key takeaways, sources, questions and a search title`, () => {
    const recent = BLOG_POSTS.filter((p) => p.publishedAt >= CHECKLIST_FROM);
    for (const p of recent) {
      expect(p.seoTitle, `${p.slug} has no seoTitle`).toBeDefined();
      expect(p.keyTakeaways?.length ?? 0, `${p.slug} key takeaways`).toBeGreaterThanOrEqual(3);
      expect(p.sources?.length ?? 0, `${p.slug} sources`).toBeGreaterThanOrEqual(2);
      expect(p.faqs?.length ?? 0, `${p.slug} questions`).toBeGreaterThanOrEqual(3);
      const headings = blocksOf(p).flatMap((b) => (b.type === 'heading' ? [b.text] : []));
      const labels = blocksOf(p).flatMap((b) => (b.type === 'internal-link' || b.type === 'cta-tool' ? [b.label ?? ''] : b.type === 'internal-page' ? [b.label] : []));
      for (const text of [p.title, p.seoTitle ?? '', ...headings, ...labels]) {
        expect(text, `${p.slug}: "${text}" has a letter the heading font cannot draw`).not.toMatch(NOT_IN_HEADING_FONT);
      }
    }
  });
});

describe('copy', () => {
  it('uses British spelling in the text a reader sees', () => {
    const AMERICAN = /\b(color|center|favor|behavior|neighbor)\w*|\w*(organiz|realiz|visualiz|analyz|recogniz)\w*|\bpractic(ed|ing)\b/i;
    // Names of institutions keep their own spelling.
    const PROPER_NAMES = /National Center for Complementary and Integrative Health/g;
    const hits: string[] = [];
    for (const p of BLOG_POSTS) {
      for (const raw of visibleText(p)) {
        const t = raw.replace(PROPER_NAMES, '');
        const m = t.match(AMERICAN);
        if (m) hits.push(`${p.slug}: "${m[0]}" in "${t.slice(Math.max(0, (m.index ?? 0) - 30), (m.index ?? 0) + 50)}"`);
      }
    }
    expect(hits).toEqual([]);
  });

  it('uses no em dashes in the labels of link cards', () => {
    for (const p of BLOG_POSTS) {
      for (const b of blocksOf(p)) {
        const label = b.type === 'internal-link' || b.type === 'cta-tool' ? b.label ?? '' : b.type === 'internal-page' ? `${b.label} ${b.description}` : '';
        expect(label, `${p.slug}: ${label}`).not.toMatch(/[—–]/);
      }
    }
  });

  it('keeps the HowTo data to a single procedure that the post spells out', () => {
    const pran = BLOG_POSTS.find((p) => p.slug === 'pranayama-for-beginners')!;
    expect(pran.howToName).toBe('How to practise Nadi Shodhana (alternate nostril breathing)');
    for (const slug of ['navagraha-remedies-mantras-gemstones-rituals']) {
      expect(BLOG_POSTS.find((p) => p.slug === slug)!.howToSteps).toBeUndefined();
    }
  });
});
