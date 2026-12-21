import { describe, expect, it } from 'vitest';
import { GONE_PREFIXES, REDIRECTS } from '@/content/redirects';
import { STATIC_ROUTES, TOOLS } from '@/content/routes';
import { TOOL_HUBS } from '@/content/toolHubs';
import { BLOG_POSTS } from '@/data/blog';
import { BLOG_CATEGORIES } from '@/data/blogCategories';
import { ALL_TOOL_CONTENT } from '@/content/toolContent';
import { TOOL_GUIDES } from '@/content/toolGuides';
import { TOOL_REFERENCE } from '@/content/siteReference';
import { REFERENCE_ENTRIES } from '@/content/reference';
import { linksOf } from './helpers/referenceChecks';

const LIVE = new Set([
  ...STATIC_ROUTES.map((r) => r.path),
  ...TOOLS.filter((t) => t.status === 'live').map((t) => `/tools/${t.slug}`),
  ...TOOL_HUBS.map((h) => h.path),
  ...BLOG_POSTS.map((p) => `/blog/${p.slug}`),
  ...BLOG_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `/blog/category/${c.id}`),
]);

describe('redirect map', () => {
  it('sends every old URL to a live page in a single hop', () => {
    const froms = new Set(REDIRECTS.map((r) => r.from));
    for (const { from, to } of REDIRECTS) {
      expect(LIVE.has(to), `${from} → ${to} is not a live page`).toBe(true);
      expect(froms.has(to), `${from} → ${to} chains into another redirect`).toBe(false);
      expect(LIVE.has(from), `${from} is still a live page`).toBe(false);
      expect(from).toMatch(/^\/[^?#]*[^/]$/);
    }
  });

  it('lists each old URL once', () => {
    expect(new Set(REDIRECTS.map((r) => r.from)).size).toBe(REDIRECTS.length);
  });

  it('keeps tool slugs clear of the hub path', () => {
    // /tools/category/<id> is the hub route, so no tool may be called "category".
    expect(TOOLS.map((t) => t.slug)).not.toContain('category');
    expect(TOOL_HUBS.map((h) => h.path)).toEqual(TOOL_HUBS.map((h) => `/tools/category/${h.id}`));
  });

  it('never marks a live page as gone', () => {
    for (const prefix of GONE_PREFIXES) {
      expect([...LIVE].filter((p) => p.startsWith(prefix))).toEqual([]);
    }
  });
});

describe('the merged Lo Shu Grid Calculator', () => {
  it('sends the old address to the Numerology Calculator with one redirect', () => {
    expect(REDIRECTS).toContainEqual({ from: '/tools/loshu-grid', to: '/tools/numerology' });
    expect(TOOLS.map((t) => t.slug)).not.toContain('loshu-grid');
    expect(TOOLS.find((t) => t.slug === 'numerology')?.status).toBe('live');
  });

  it('is linked by no page content under an address that now redirects', () => {
    const moved = new Set(REDIRECTS.map((r) => r.from));
    const found: string[] = [];
    const scan = (where: string, text: string) => {
      for (const m of text.matchAll(/\/(?:tools|blog|numerology|calendar)(?:\/[a-z0-9-]+)*/g)) if (moved.has(m[0])) found.push(`${where}: ${m[0]}`);
    };
    for (const c of ALL_TOOL_CONTENT) {
      scan(`tool copy ${c.slug}`, JSON.stringify(c));
      for (const r of c.relatedTools) if (moved.has(`/tools/${r.slug}`)) found.push(`${c.slug} relates to ${r.slug}`);
    }
    for (const hub of TOOL_HUBS) {
      scan(`hub ${hub.id}`, JSON.stringify(hub));
      for (const i of hub.guide.items) if (moved.has(`/tools/${i.toolSlug}`)) found.push(`hub ${hub.id} guides to ${i.toolSlug}`);
    }
    for (const [slug, links] of Object.entries(TOOL_REFERENCE)) {
      if (moved.has(`/tools/${slug}`)) found.push(`reference list for ${slug}`);
      scan(`reference list ${slug}`, JSON.stringify(links));
    }
    for (const slug of Object.keys(TOOL_GUIDES)) if (moved.has(`/tools/${slug}`)) found.push(`guide list for ${slug}`);
    for (const post of BLOG_POSTS) {
      scan(`blog ${post.slug}`, JSON.stringify(post));
      for (const t of post.relatedToolSlugs ?? []) if (moved.has(`/tools/${t}`)) found.push(`blog ${post.slug} names tool ${t}`);
      for (const b of post.content as { type: string; toolSlug?: string }[]) {
        if (b.type === 'cta-tool' && b.toolSlug && moved.has(`/tools/${b.toolSlug}`)) found.push(`blog ${post.slug} call to action for ${b.toolSlug}`);
      }
    }
    for (const entry of REFERENCE_ENTRIES) for (const to of linksOf(entry.build())) if (moved.has(to)) found.push(`${entry.path}: ${to}`);
    expect(found).toEqual([]);
  });
});
