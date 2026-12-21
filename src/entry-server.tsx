/**
 * Server entry for the static build (scripts/ssg.mjs): renders one URL to HTML in Node, with
 * no browser, after every lazy page has loaded, and reports the page's head data.
 */
import { StrictMode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Writable } from 'node:stream';
import App from './App';
import { HeadContext, buildHead, headToHtml, jsonForScript, type HeadCollector, type SEOInput } from '@/lib/seoHead';
import { SITE_SCHEMA } from '@/components/seo/SiteJsonLd';
import { STATIC_ROUTES, TOOLS, TOOL_CATEGORIES } from '@/content/routes';
import { TOOL_HUBS } from '@/content/toolHubs';
import { getToolContent } from '@/content/toolContent';
import { BLOG_POSTS, getBlogPost } from '@/data/blog';
import { BUILD_TODAY, publishedOnly } from '@/lib/blogSchedule';
import { BLOG_CATEGORIES } from '@/data/blogCategories';
import { REFERENCE_ENTRIES, getRefPage, hasOwnCard } from '@/content/reference';
import { RefDataContext } from '@/lib/refData';
import { ToolContentContext } from '@/lib/toolContentSource';
import { BlogPostContext } from '@/lib/blogPostSource';
import { streamText } from '@/lib/streamText';

export { REDIRECTS, GONE_PREFIXES } from '@/content/redirects';

export interface Rendered {
  /** The app's markup for <div id="root">. */
  html: string;
  /** Head tags for the page, or null if the page set none. */
  head: string | null;
  noindex: boolean;
}

export function render(url: string): Promise<Rendered> {
  const collector: HeadCollector = {};
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const sink = new Writable({
      write(chunk: Buffer | string, _enc, done) { chunks.push(Buffer.from(chunk)); done(); },
    });
    sink.on('finish', () => {
      const seo = collector.seo;
      resolve({ html: streamText(chunks), head: seo ? headFor(seo) : null, noindex: !!seo?.noindex });
    });
    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <HeadContext.Provider value={collector}>
          <RefDataContext.Provider value={getRefPage}>
            <ToolContentContext.Provider value={getToolContent}>
              <BlogPostContext.Provider value={getBlogPost}>
                <StaticRouter location={url}>
                  <App />
                </StaticRouter>
              </BlogPostContext.Provider>
            </ToolContentContext.Provider>
          </RefDataContext.Provider>
        </HeadContext.Provider>
      </StrictMode>,
      {
        onAllReady() { pipe(sink); },
        onShellError: reject,
        onError(err) { reject(err); },
      },
    );
  });
}

/** Head tags for a page, plus the site-wide JSON-LD. Also used for pages that render only in the browser. */
export function headFor(seo: SEOInput): string {
  return headToHtml(buildHead(seo)) +
    `\n    <script type="application/ld+json" data-site-jsonld="1">${jsonForScript(SITE_SCHEMA)}</script>`;
}

const PAGE_EYEBROW: Record<string, string> = { '/': 'Free Vedic tools', '/tools': 'Free tools', '/blog': 'Articles' };
const toolCategory = (id: string) => TOOL_CATEGORIES.find((c) => c.id === id)?.label ?? 'Tool';
const blogCategory = (id: string) => BLOG_CATEGORIES.find((c) => c.id === id)?.label ?? 'Article';

/** The most recent review date among a category's tools, if any of them has page copy yet. */
function newestReview(category: string): string | undefined {
  const dates = TOOLS.filter((t) => t.category === category)
    .map((t) => getToolContent(t.slug)?.lastReviewed)
    .filter((d): d is string => !!d)
    .sort();
  return dates[dates.length - 1];
}

/** The newest of some YYYY-MM-DD dates, or undefined if there are none. */
function newestOf(dates: (string | undefined)[]): string | undefined {
  return dates.filter((d): d is string => !!d).map((d) => d.slice(0, 10)).sort().pop();
}
const postDate = (p: { updatedAt?: string; publishedAt: string }) => p.updatedAt ?? p.publishedAt;

/**
 * Every URL the static build writes, in sitemap groups, with the label its share card carries. A post
 * scheduled after `today` (src/lib/blogSchedule.ts) has no page, so it is in no sitemap either.
 */
export function routesToRender(today: string = BUILD_TODAY) {
  const published = publishedOnly(BLOG_POSTS, today);
  return {
    // A page's date is the day its content last changed (StaticRoute.lastmod). /tools and /blog list dated
    // things, so theirs is the newest date among those: the daily rebuild never bumps any of them.
    pages: STATIC_ROUTES.map((r) => ({
      path: r.path, indexable: r.indexable, eyebrow: PAGE_EYEBROW[r.path] ?? 'VediCosmic',
      lastmod: r.lastmod ?? (r.path === '/tools' ? newestOf(TOOLS.map((t) => getToolContent(t.slug)?.lastReviewed)) : r.path === '/blog' ? newestOf(published.map(postDate)) : undefined),
    })),
    tools: [
      // A tool's date is the day its page copy was last reviewed, so the daily rebuild never bumps it.
      ...TOOLS.map((t) => ({
        path: `/tools/${t.slug}`, indexable: t.indexable && t.status === 'live', lastmod: getToolContent(t.slug)?.lastReviewed,
        eyebrow: `Free tool · ${toolCategory(t.category)}`, sub: t.subtitle,
      })),
      ...TOOL_HUBS.map((h) => ({
        path: h.path, indexable: true, lastmod: newestReview(h.id), eyebrow: 'Free tools', sub: h.label,
      })),
    ],
    blog: [
      ...published.map((p) => ({
        path: `/blog/${p.slug}`, indexable: true, lastmod: postDate(p), eyebrow: `Article · ${blogCategory(p.category)}`,
      })),
      ...BLOG_CATEGORIES.filter((c) => c.id !== 'all').map((c) => ({
        path: `/blog/category/${c.id}`, indexable: true, eyebrow: 'Articles',
        lastmod: newestOf(published.filter((p) => p.category === c.id).map(postDate)),
      })),
    ],
    // Reference pages: their date is the day the family's data was last checked, so the daily rebuild never bumps it.
    reference: REFERENCE_ENTRIES.map((e) => {
      const page = getRefPage(e.path)!;
      return { path: e.path, indexable: true, lastmod: page.lastReviewed, eyebrow: page.eyebrow, sub: page.sub, card: hasOwnCard(e) };
    }),
  };
}

/** A reference page's data as the browser fetches it when a visitor moves between pages inside the app. */
export function refDataJson(path: string): string | null {
  const page = getRefPage(path);
  return page ? JSON.stringify(page) : null;
}
