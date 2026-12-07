import { describe, expect, it } from 'vitest';
import { BLOG_POSTS } from '@/data/blog';
import { BLOG_CATEGORIES } from '@/data/blogCategories';
import { formatPostDate } from '@/lib/postDate';
import { rankRelated, relatedMap, linkedSlugs } from '@/components/blog/related';
import { blogPostingSchema, collectionPageSchema, laterDate, webPageSchema } from '@/lib/schema';
import { buildHead, headToHtml, INDEX_ROBOTS } from '@/lib/seoHead';
import { SITE_SCHEMA } from '@/components/seo/SiteJsonLd';
import { SITE_URL, ORGANIZATION_ID, WEBSITE_ID } from '@/config/site';
import { CONTACT_CONTENT } from '@/data/contactContent';
import { HOW_WE_CALCULATE_JSON_LD } from '@/pages/HowWeCalculate';
// @ts-expect-error plain ES module without types
import { buildFeedXml, rfc822, escapeXml } from '../scripts/generate-feed.mjs';
import type { BlogPost } from '@/types/blog.types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rec = Record<string, any>;

const noUndefined = (v: unknown, where = 'root'): void => {
  if (v === undefined) throw new Error(`undefined at ${where}`);
  if (Array.isArray(v)) v.forEach((x, i) => noUndefined(x, `${where}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) noUndefined(x, `${where}.${k}`);
};

describe('formatPostDate', () => {
  it('prints the stored day in every time zone', () => {
    const was = process.env.TZ;
    for (const tz of ['Asia/Kolkata', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      process.env.TZ = tz;
      expect(formatPostDate('2026-01-15', 'long')).toBe('January 15, 2026');
      expect(formatPostDate('2026-01-15', 'short')).toBe('Jan 15, 2026');
    }
    process.env.TZ = was;
  });
  it('handles full timestamps and bad input', () => {
    expect(formatPostDate('2026-03-01T00:30:00.000Z')).toBe('March 1, 2026');
    expect(formatPostDate('nonsense')).toBe('');
  });
});

describe('related posts', () => {
  const mk = (slug: string, category: BlogPost['category'], tags: string[], publishedAt: string, links: string[] = []): BlogPost => ({
    id: slug, slug, title: slug, excerpt: slug, category, tags, publishedAt,
    content: links.map((postSlug) => ({ type: 'internal-link' as const, postSlug })),
  });
  it('ranks shared tags, then category, then recency, and skips body links', () => {
    const me = mk('me', 'numerology', ['a', 'b'], '2026-01-01', ['linked']);
    const all = [
      me,
      mk('linked', 'numerology', ['a', 'b'], '2026-02-01'),
      mk('two-tags', 'astrology', ['a', 'b'], '2025-01-01'),
      mk('same-cat-new', 'numerology', [], '2026-06-01'),
      mk('same-cat-old', 'numerology', [], '2025-06-01'),
      mk('one-tag', 'astrology', ['a'], '2025-02-01'),
    ];
    expect(linkedSlugs(me)).toEqual(new Set(['linked']));
    const slugs = rankRelated(me, all).map((p) => p.slug);
    expect(slugs[0]).toBe('two-tags');
    expect(slugs).not.toContain('linked');
    expect(slugs).not.toContain('me');
    expect(slugs).toHaveLength(3);
  });
  it('is deterministic for a given list', () => {
    const a = JSON.stringify([...relatedMap(BLOG_POSTS)]);
    const b = JSON.stringify([...relatedMap([...BLOG_POSTS].reverse())]);
    expect(a).toBe(b);
  });
  it('spreads inbound links across the posts', () => {
    const inbound = new Map<string, number>();
    for (const p of BLOG_POSTS) {
      const r = rankRelated(p, BLOG_POSTS);
      expect(r.length).toBeGreaterThan(0);
      for (const x of r) inbound.set(x.slug, (inbound.get(x.slug) ?? 0) + 1);
    }
    const counts = BLOG_POSTS.map((p) => inbound.get(p.slug) ?? 0);
    console.log('related inbound distribution', JSON.stringify([...counts].sort((x, y) => x - y)));
    expect(Math.max(...counts)).toBeLessThanOrEqual(10);
    // A post nobody relates to must still be linked from another post's body or have no related peers at all.
    const bodyLinked = new Set(BLOG_POSTS.flatMap((p) => [...linkedSlugs(p)]));
    for (const p of BLOG_POSTS) {
      if ((inbound.get(p.slug) ?? 0) > 0 || bodyLinked.has(p.slug)) continue;
      expect(BLOG_POSTS.some((q) => q.slug !== p.slug && q.category === p.category)).toBe(false);
    }
  });
});

describe('structured data', () => {
  it('Organization has the logo image, contact point and founder', () => {
    const org = SITE_SCHEMA[0] as Rec;
    expect(org['@id']).toBe(SITE_URL + '/#organization');
    expect(org.logo).toEqual({ '@type': 'ImageObject', url: SITE_URL + '/icon-512.png', width: 512, height: 512 });
    expect(org.contactPoint.email).toBe(CONTACT_CONTENT.email);
    expect(org.founder).toMatchObject({ '@type': 'Person', '@id': SITE_URL + '/#parikshiva', name: 'Parikshiva', url: SITE_URL + '/about' });
    expect((SITE_SCHEMA[1] as Rec)['@id']).toBe(WEBSITE_ID);
    noUndefined(SITE_SCHEMA);
  });
  it('every BlogPosting points at its own share card and the shared ids', () => {
    for (const p of BLOG_POSTS) {
      const s = blogPostingSchema(p) as Rec;
      expect(s.image).toBe(`${SITE_URL}/og/blog/${p.slug}.jpg`);
      expect(s.inLanguage).toBe('en-IN');
      expect(s.publisher).toEqual({ '@id': ORGANIZATION_ID });
      expect(s.isPartOf).toEqual({ '@id': WEBSITE_ID });
      expect(s.mainEntityOfPage['@id']).toBe(`${SITE_URL}/blog/${p.slug}`);
      expect(Date.parse(s.dateModified)).toBeGreaterThanOrEqual(Date.parse(s.datePublished));
      expect(s.wordCount).toBeGreaterThan(0);
      if (p.authorId === 'parikshiva') expect(s.author['@id']).toBe(SITE_URL + '/#parikshiva');
      noUndefined(s);
    }
  });
  it('dateModified is never earlier than datePublished', () => {
    expect(laterDate('2026-05-01', '2026-01-01')).toBe('2026-05-01');
    expect(laterDate('2026-05-01', '2026-06-01')).toBe('2026-06-01');
    expect(laterDate('2026-05-01')).toBe('2026-05-01');
  });
  it('collection, about and method pages', () => {
    const c = collectionPageSchema({ path: '/blog', name: 'Blog', description: 'd' }, BLOG_POSTS) as Rec;
    expect(c['@type']).toBe('CollectionPage');
    expect(c.mainEntity.numberOfItems).toBe(BLOG_POSTS.length);
    expect(c.mainEntity.itemListElement[0].url).toBe(`${SITE_URL}/blog/${BLOG_POSTS[0].slug}`);
    noUndefined(c);
    expect((webPageSchema({ path: '/about', type: 'AboutPage', name: 'n', description: 'd' }) as Rec)['@type']).toBe('AboutPage');
    expect((HOW_WE_CALCULATE_JSON_LD as Rec).dateModified).toBe('2026-11-14');
  });
});

describe('head tags', () => {
  it('indexable pages allow large previews, noindex pages keep their value', () => {
    const robots = (noindex: boolean) =>
      buildHead({ key: 'k', path: '/x', title: 't', description: 'd', noindex }).meta.find((m) => m[1] === 'robots')?.[2];
    expect(robots(false)).toBe(INDEX_ROBOTS);
    expect(INDEX_ROBOTS).toBe('index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    expect(robots(true)).toBe('noindex, follow');
  });
  it('every page advertises the RSS feed', () => {
    const html = headToHtml(buildHead({ key: 'k', path: '/x', title: 't', description: 'd' }));
    expect(html).toContain(`<link rel="alternate" type="application/rss+xml" title="`);
    expect(html).toContain(`href="${SITE_URL}/feed.xml"`);
  });
});

describe('RSS feed', () => {
  const opts = { siteUrl: 'https://example.test/', siteName: 'Site & Co', description: 'About <things>', categories: BLOG_CATEGORIES };
  const sample = [
    { slug: 'a', title: 'Fish & "Chips"', excerpt: 'Tom <b>& Jerry</b>', category: 'numerology', publishedAt: '2026-01-15' },
    { slug: 'b', title: 'Newer', excerpt: 'x', category: 'astrology', publishedAt: '2026-03-01T10:00:00.000Z' },
  ];
  it('is well formed with escaped text, absolute links and RFC 822 dates', () => {
    const xml: string = buildFeedXml(sample, opts);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<title>Fish &amp; &quot;Chips&quot;</title>');
    expect(xml).toContain('<description>Tom &lt;b&gt;&amp; Jerry&lt;/b&gt;</description>');
    expect(xml).toContain('<link>https://example.test/blog/a</link>');
    expect(xml).toContain('<pubDate>Thu, 15 Jan 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<category>Numerology</category>');
    // newest first
    expect(xml.indexOf('/blog/b<')).toBeLessThan(xml.indexOf('/blog/a<'));
    // no bare ampersand or angle bracket outside entities/tags
    const textNodes = [...xml.matchAll(/>([^<]+)</g)].map((m) => m[1]);
    for (const t of textNodes) expect(t).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);
    const opens = (xml.match(/<item>/g) ?? []).length;
    expect(opens).toBe((xml.match(/<\/item>/g) ?? []).length);
  });
  it('lists at most 30 posts and works for the real posts', () => {
    const xml: string = buildFeedXml(BLOG_POSTS, opts);
    expect((xml.match(/<item>/g) ?? []).length).toBe(Math.min(30, BLOG_POSTS.length));
    expect(rfc822('2026-01-15')).toMatch(/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/);
    expect(escapeXml("a&b'")).toBe('a&amp;b&apos;');
  });
});
