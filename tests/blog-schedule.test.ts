/**
 * Scheduled publishing (src/lib/blogSchedule.ts): a post dated after today (Asia/Kolkata) is written
 * and checked, but appears in no public list, page, sitemap, feed or guide until its day. The real
 * posts' content rules stay in tests/blog-content.test.ts and cover scheduled posts too.
 *
 * The build's "today" is one fixed value, so most checks pass the date in. A post is scheduled
 * here by asking for a day before its date, which needs no fixture file.
 */
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { BLOG_POSTS, PUBLISHED_BLOG_POSTS } from '@/data/blog';
import { BLOG_POST_META, getBlogPostMeta } from '@/data/blog/meta';
import { BlogContentRenderer } from '@/components/blog/BlogContentRenderer';
import { relatedMap } from '@/components/blog/related';
import { BLOG_CATEGORIES } from '@/data/blogCategories';
import { TOOL_GUIDES, guidesFor } from '@/content/toolGuides';
import { routesToRender } from '@/entry-server';
import { BUILD_TODAY, blogToday, isPublished, publishedOnly, todayInKolkata } from '@/lib/blogSchedule';
import { buildFeedXml } from '../scripts/generate-feed.mjs';

const dayBefore = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
const newest = [...BLOG_POSTS].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))[0];
const FEED = { siteUrl: 'https://example.test', siteName: 'S', description: 'd', categories: BLOG_CATEGORIES };

describe('today in India', () => {
  it('is the Kolkata calendar date, not the machine zone: the day turns at 18:30 UTC', () => {
    expect(todayInKolkata(new Date('2026-12-19T18:29:59Z'))).toBe('2026-12-19');
    expect(todayInKolkata(new Date('2026-12-19T18:30:00Z'))).toBe('2026-12-20');
    expect(todayInKolkata(new Date('2026-12-31T20:00:00Z'))).toBe('2027-01-01');
  });
  it('can be set with BLOG_TODAY, which must be a date', () => {
    expect(blogToday({ BLOG_TODAY: '2027-01-05' })).toBe('2027-01-05');
    expect(blogToday({}, new Date('2026-12-19T00:00:00Z'))).toBe('2026-12-19');
    expect(blogToday({ BLOG_TODAY: '  ' }, new Date('2026-12-19T00:00:00Z'))).toBe('2026-12-19');
    expect(() => blogToday({ BLOG_TODAY: 'tomorrow' })).toThrow(/BLOG_TODAY/);
    expect(BUILD_TODAY).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('isPublished', () => {
  it('is true on the post\'s own day and after, false before; a timestamp counts by its date', () => {
    const post = { publishedAt: '2027-01-10' };
    expect(isPublished(post, '2027-01-09')).toBe(false);
    expect(isPublished(post, '2027-01-10')).toBe(true);
    expect(isPublished(post, '2027-02-01')).toBe(true);
    expect(isPublished({ publishedAt: '2027-01-10T09:00:00.000Z' }, '2027-01-10')).toBe(true);
    expect(isPublished({ publishedAt: '2027-01-10T09:00:00.000Z' }, '2027-01-09')).toBe(false);
  });
  it('filters a list and keeps its order', () => {
    const list = [{ publishedAt: '2027-01-12', n: 1 }, { publishedAt: '2027-01-01', n: 2 }, { publishedAt: '2027-01-10', n: 3 }];
    expect(publishedOnly(list, '2027-01-10').map((p) => p.n)).toEqual([2, 3]);
    expect(publishedOnly(list, '2026-12-31')).toEqual([]);
  });
  it('the build\'s own lists hold exactly the posts that are public today', () => {
    expect(PUBLISHED_BLOG_POSTS.every((p) => isPublished(p))).toBe(true);
    expect(BLOG_POST_META.map((m) => m.slug)).toEqual(PUBLISHED_BLOG_POSTS.map((p) => p.slug));
    for (const p of BLOG_POSTS) expect(!!getBlogPostMeta(p.slug), p.slug).toBe(isPublished(p));
  });
});

describe('sitemap routes and feed', () => {
  const blogPath = `/blog/${newest.slug}`;
  const paths = (today: string) => routesToRender(today).blog.map((r) => r.path);

  it('leave a post out before its date and include it from that date', () => {
    expect(paths(dayBefore(newest.publishedAt))).not.toContain(blogPath);
    expect(paths(newest.publishedAt)).toContain(blogPath);
    expect(paths('2099-01-01')).toContain(blogPath);
  });
  it('keep a post out of the feed until its date', () => {
    const before = buildFeedXml(BLOG_POSTS, { ...FEED, today: dayBefore(newest.publishedAt) });
    const on = buildFeedXml(BLOG_POSTS, { ...FEED, today: newest.publishedAt });
    expect(before).not.toContain(`/blog/${newest.slug}<`);
    expect(on).toContain(`/blog/${newest.slug}<`);
    // Without a date the builder trusts its caller's list (the build passes only public posts).
    expect(buildFeedXml(BLOG_POSTS, FEED)).toContain(`/blog/${newest.slug}<`);
  });
  it('a day with no posts yet leaves no article routes at all', () => {
    expect(paths('2000-01-01')).toEqual(BLOG_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `/blog/category/${c.id}`));
  });
});

describe('related posts and tool guides', () => {
  it('never pick a scheduled post: related lists are made from the public list only', () => {
    const before = dayBefore(newest.publishedAt);
    const visible = publishedOnly(BLOG_POSTS, before);
    expect(visible.map((p) => p.slug)).not.toContain(newest.slug);
    for (const slugs of relatedMap(visible).values()) expect(slugs).not.toContain(newest.slug);
  });
  it('a tool page lists only public guides, and the next one takes the place of a hidden one', () => {
    const tool = Object.keys(TOOL_GUIDES).find((t) => TOOL_GUIDES[t].length > 4)!;
    const all = TOOL_GUIDES[tool];
    const hidden = all[0];
    const titleOf = (s: string) => (s === hidden ? undefined : `Title of ${s}`);
    const shown = guidesFor(tool, 4, titleOf);
    expect(shown.map((g) => g.slug)).toEqual(all.slice(1, 5));
    expect(shown[0].title).toBe(`Title of ${all[1]}`);
    expect(guidesFor(tool, 4, () => undefined)).toEqual([]);
    // By default "public" means present in the build's lists, and the title is the article's own.
    for (const g of guidesFor(tool, 99)) expect(getBlogPostMeta(g.slug)?.title, g.slug).toBe(g.title);
  });
  it('the table holds slugs only, so no title sits in a script before its post is public', () => {
    for (const list of Object.values(TOOL_GUIDES)) for (const g of list) expect(typeof g).toBe('string');
  });
  it('the table still names every article, scheduled ones included, so a new post cannot be forgotten', () => {
    const named = new Set(Object.values(TOOL_GUIDES).flat());
    for (const p of BLOG_POSTS) if (p.relatedToolSlugs?.length) expect(named.has(p.slug), p.slug).toBe(true);
  });
});

describe('a link card to a post that is not public', () => {
  it('draws nothing, so the page has no link to a page that does not exist', () => {
    const html = renderToStaticMarkup(createElement(MemoryRouter, null,
      createElement(BlogContentRenderer, { blocks: [{ type: 'internal-link', postSlug: 'a-post-scheduled-for-later' }] })));
    expect(html).not.toContain('a-post-scheduled-for-later');
    expect(html).not.toContain('href');
  });
});
