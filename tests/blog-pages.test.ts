import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { BlogContentRenderer } from '@/components/blog/BlogContentRenderer';
import { BlogSources } from '@/components/blog/BlogSources';
import { PUBLISHED_BLOG_POSTS } from '@/data/blog';
import { BLOG_CATEGORIES } from '@/data/blogCategories';
import { formatPostDate } from '@/lib/postDate';
import { rankRelated, relatedMap, linkedSlugs } from '@/components/blog/related';
import { blogPostingSchema, collectionPageSchema, laterDate, webPageSchema } from '@/lib/schema';
import { buildHead, headToHtml, INDEX_ROBOTS } from '@/lib/seoHead';
import { SITE_SCHEMA } from '@/components/seo/SiteJsonLd';
import { SITE_URL, ORGANIZATION_ID, WEBSITE_ID } from '@/config/site';
import { CONTACT_CONTENT } from '@/data/contactContent';
// @ts-expect-error plain ES module without types
import { buildFeedXml, rfc822, escapeXml } from '../scripts/generate-feed.mjs';
import type { BlogPost } from '@/types/blog.types';

// These tests are about public pages and lists, so they read the posts that are public on the build's date;
// scheduled posts are checked by tests/blog-content.test.ts and tests/blog-schedule.test.ts.
const BLOG_POSTS = PUBLISHED_BLOG_POSTS;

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
  it('spreads unrelated fill-ins over a batch published on the same day', () => {
    // Each lonely post already links its only peers in its body, so all three of its slots are unrelated posts.
    const lonely = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'];
    const batch = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
    const all = [
      ...lonely.map((s) => mk(s, 'numerology', [], '2025-01-01', lonely.filter((x) => x !== s))),
      ...batch.map((s) => mk(s, 'astrology', ['batch'], '2026-12-08')),
    ];
    const map = relatedMap(all);
    const picks = lonely.flatMap((s) => map.get(s) ?? []);
    expect(picks).toHaveLength(18);
    const counts = batch.map((s) => picks.filter((x) => x === s).length);
    expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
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
    expect(org.url).toBe(SITE_URL + '/');
    expect(org.founder).toMatchObject({ '@type': 'Person', '@id': SITE_URL + '/#parikshiva', name: 'Parikshiva', url: SITE_URL + '/about' });
    expect((SITE_SCHEMA[1] as Rec)['@id']).toBe(WEBSITE_ID);
    noUndefined(SITE_SCHEMA);
  });
  it('every BlogPosting points at its own share card and the shared ids', () => {
    for (const p of BLOG_POSTS) {
      const s = blogPostingSchema(p) as Rec;
      expect(s.image).toBe(`${SITE_URL}/og/blog/${p.slug}.jpg`);
      expect(s.inLanguage).toBe('en-IN');
      expect(s.publisher).toMatchObject({ '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'VediCosmic', logo: { '@type': 'ImageObject', width: 512, height: 512 } });
      expect(s.isPartOf).toEqual({ '@id': WEBSITE_ID });
      expect(s.mainEntityOfPage['@id']).toBe(`${SITE_URL}/blog/${p.slug}`);
      expect(Date.parse(s.dateModified)).toBeGreaterThanOrEqual(Date.parse(s.datePublished));
      expect(s.datePublished).toMatch(/^\d{4}-\d{2}-\d{2}T00:00:00\+05:30$/);
      expect(s.wordCount).toBeGreaterThan(0);
      if (p.authorId === 'parikshiva') expect(s.author['@id']).toBe(SITE_URL + '/#parikshiva');
      noUndefined(s);
    }
  });
  it('a BlogPosting cites its sources and names its topic, and says nothing of either when the post has none', () => {
    const post: BlogPost = {
      id: 'x', slug: 'x', title: 'X', excerpt: 'x', category: 'cosmology', tags: ['a'], publishedAt: '2026-12-08',
      content: [{ type: 'paragraph', text: 'one two three' }],
      topic: { name: 'Rahukaalam', sameAs: 'https://en.wikipedia.org/wiki/Rahukaalam' },
      sources: [
        { title: 'A work with an address', by: 'An author', url: 'https://example.org/work' },
        { title: 'A printed work', note: 'chapter 2' },
      ],
    };
    const s = blogPostingSchema(post) as Rec;
    expect(s.about).toEqual({ '@type': 'Thing', name: 'Rahukaalam', sameAs: 'https://en.wikipedia.org/wiki/Rahukaalam' });
    expect(s.citation).toEqual([
      { '@type': 'CreativeWork', name: 'A work with an address', creditText: 'An author', url: 'https://example.org/work' },
      { '@type': 'CreativeWork', name: 'A printed work' },
    ]);
    noUndefined(s);
    const bare = blogPostingSchema({ ...post, topic: undefined, sources: [] }) as Rec;
    expect(bare).not.toHaveProperty('about');
    expect(bare).not.toHaveProperty('citation');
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
  it('lists every post and works for the real posts', () => {
    const xml: string = buildFeedXml(BLOG_POSTS, opts);
    expect((xml.match(/<item>/g) ?? []).length).toBe(BLOG_POSTS.length);
    expect(rfc822('2026-01-15')).toMatch(/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/);
    expect(escapeXml("a&b'")).toBe('a&amp;b&apos;');
  });
});

describe('article blocks on the page', () => {
  const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(createElement(MemoryRouter, null, el));

  it('draws a table with its caption, column headings and a heading cell for each row', () => {
    const out = html(createElement(BlogContentRenderer, { blocks: [
      { type: 'table', caption: 'Rahu Kaal in New Delhi, IST', head: ['Weekday', 'Part', 'Time'], rows: [['Monday', '2nd', '**7:30** to 9:00 am']] },
    ] }));
    expect(out).toContain('<caption');
    expect(out).toContain('Rahu Kaal in New Delhi, IST</caption>');
    expect(out.match(/<th scope="col"/g)).toHaveLength(3);
    expect(out).toMatch(/<th scope="row"[^>]*>Monday<\/th>/);
    expect(out).toContain('<strong class="font-semibold text-white">7:30</strong> to 9:00 am');
    // Three columns fit a phone: no scrolling region is needed.
    expect(out).not.toContain('role="region"');
    const wide = html(createElement(BlogContentRenderer, { blocks: [
      { type: 'table', caption: 'Wide', head: ['a', 'b', 'c', 'd', 'e'], rows: [['1', '2', '3', '4', '5']] },
    ] }));
    expect(wide).toContain('role="region"');
    expect(wide).toContain('aria-label="Wide"');
    expect(wide).toContain('min-w-[36rem]');
  });

  it('lists the sources, opens outside addresses in a new tab and links the method section', () => {
    const out = html(createElement(BlogSources, { method: 'panchang', sources: [
      { title: 'A work with an address', by: 'An author et al.', note: 'chapter 2', url: 'https://example.org/work' },
      { title: 'A printed work', note: 'on the eighth part of the day' },
    ] }));
    expect(out).toContain('id="sources"');
    expect(out).toContain('href="/how-we-calculate#panchang"');
    expect(out).toContain('href="https://example.org/work" target="_blank" rel="noopener noreferrer"');
    expect(out).toContain('An author et al. chapter 2');
    expect(out).toContain('A printed work</cite>. on the eighth part of the day');
    expect(renderToStaticMarkup(createElement(BlogSources, { sources: [] }))).toBe('');
  });
});
