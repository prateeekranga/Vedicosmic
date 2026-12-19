/**
 * The list record of every static post (title, summary, date, reading time), without any article's
 * text. This is what the home page, the blog index, a category page and the "Related articles" of
 * an article read.
 *
 * Each record is made from its post file while building: vite.config.ts answers "<post file>?meta"
 * with toMeta(post) (src/lib/blogMeta.ts) and nothing else, so the article itself stays out.
 */
import type { BlogPostMeta } from '@/types/blog.types';
import { POST_SLUGS } from './order';
import { publishedOnly } from '@/lib/blogSchedule';

const FILES = import.meta.glob<BlogPostMeta>('./posts/*.ts', { eager: true, query: '?meta', import: 'default' });

/**
 * In the order of ./order.ts, the same as PUBLISHED_BLOG_POSTS in ./index.ts. A post scheduled for a
 * later day (src/lib/blogSchedule.ts) is not here: every list, related-articles line, link card and
 * tool-page guide reads this, so none of them shows it before its day. A production build does not
 * even carry its record (vite.config.ts); the dev server and the tests do, and this filters it out.
 */
export const BLOG_POST_META: BlogPostMeta[] = publishedOnly(POST_SLUGS.flatMap((slug) => {
  const key = `./posts/${slug}.ts`;
  if (!(key in FILES)) throw new Error(`src/data/blog/order.ts lists "${slug}", but src/data/blog/posts/${slug}.ts does not exist.`);
  return FILES[key] ? [FILES[key]] : [];
}));

const BY_SLUG = new Map(BLOG_POST_META.map((p) => [p.slug, p]));

/** The list record of a static post, or undefined for any other slug (a database post, a typo). */
export const getBlogPostMeta = (slug: string): BlogPostMeta | undefined => BY_SLUG.get(slug);
