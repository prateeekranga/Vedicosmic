// Writes dist/feed.xml: an RSS 2.0 feed of every published article (static posts plus database
// posts, merged the same way scripts/generate-seo-files.mjs does). Runs in `postbuild` straight
// after generate-seo-files. The builder is a pure function so it can be tested without a build.
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';

/** No cap: a reader or aggregator gets the whole archive. Pass `limit` to buildFeedXml to cut it. */
export const FEED_LIMIT = Infinity;

/** XML 1.0 cannot carry control characters other than tab, line feed and carriage return, even escaped. */
const xmlChars = (s) => Array.from(s).filter((ch) => {
  const code = ch.codePointAt(0);
  return code >= 0x20 || code === 0x09 || code === 0x0a || code === 0x0d;
}).join('');

export const escapeXml = (s) =>
  xmlChars(String(s ?? ''))
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

/** RFC 822 date ("Thu, 15 Jan 2026 00:00:00 GMT"), or '' for an unparseable value. */
export function rfc822(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toUTCString();
}

/**
 * posts: [{ slug, title, excerpt, category, publishedAt }]; categories: [{ id, label }]; today: YYYY-MM-DD,
 * when given, leaves out posts dated after it.
 * Returns the feed as an XML string. No clock is read: lastBuildDate is the newest post's date.
 */
export function buildFeedXml(posts, { siteUrl, siteName, description, categories = [], limit = FEED_LIMIT, today }) {
  const base = siteUrl.replace(/\/$/, '');
  const label = (id) => categories.find((c) => c.id === id)?.label ?? id;
  const newest = [...posts]
    .filter((p) => rfc822(p.publishedAt))
    // A post dated after `today` is scheduled (src/lib/blogSchedule.ts) and not yet public.
    .filter((p) => !today || p.publishedAt.slice(0, 10) <= today)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || (a.slug < b.slug ? -1 : 1))
    .slice(0, limit);
  const items = newest.map((p) => {
    const link = `${base}/blog/${p.slug}`;
    return [
      '    <item>',
      `      <title>${escapeXml(p.title)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${rfc822(p.publishedAt)}</pubDate>`,
      `      <description>${escapeXml(p.excerpt)}</description>`,
      `      <category>${escapeXml(label(p.category))}</category>`,
      '    </item>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(siteName)} articles</title>`,
    `    <link>${escapeXml(base + '/blog')}</link>`,
    `    <description>${escapeXml(description)}</description>`,
    '    <language>en-in</language>',
    ...(newest.length ? [`    <lastBuildDate>${rfc822(newest[0].publishedAt)}</lastBuildDate>`] : []),
    `    <atom:link href="${escapeXml(base + '/feed.xml')}" rel="self" type="application/rss+xml" />`,
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { createServer } = await import('vite');
  const { fetchDbPosts } = await import('./lib/fetchDbPosts.mjs');
  const vite = await createServer({
    root,
    configFile: path.join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  const { PUBLISHED_BLOG_POSTS } = await vite.ssrLoadModule('/src/data/blog/index.ts');
  const { BLOG_CATEGORIES } = await vite.ssrLoadModule('/src/data/blogCategories.ts');
  const { SITE_URL, SITE_NAME, SITE_DESCRIPTION } = await vite.ssrLoadModule('/src/config/site.ts');
  await vite.close();
  const posts = [...PUBLISHED_BLOG_POSTS, ...(await fetchDbPosts())];
  const xml = buildFeedXml(posts, { siteUrl: SITE_URL, siteName: SITE_NAME, description: SITE_DESCRIPTION, categories: BLOG_CATEGORIES });
  const distDir = path.join(root, 'dist');
  await fs.mkdir(distDir, { recursive: true });
  await fs.writeFile(path.join(distDir, 'feed.xml'), xml);
  console.log(`[feed] wrote feed.xml (${posts.length} posts) to dist/`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => { console.error(err); process.exitCode = 1; });
}
