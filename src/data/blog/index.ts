/**
 * Every static post in full, text included. Only the static build (src/entry-server.tsx and the
 * build scripts), the admin screens and the tests may import this: it is the whole blog.
 *
 * Public pages use ./meta.ts for lists and ./loader.ts for the one article being read, so a visitor
 * never downloads an article they did not open. tests/blog-data.test.ts checks who imports this.
 */
import type { BlogPost } from '@/types/blog.types';
import { POST_SLUGS } from './order';
import { publishedOnly } from '@/lib/blogSchedule';

const FILES = import.meta.glob<BlogPost>('./posts/*.ts', { eager: true, import: 'default' });

/**
 * Every post, including those scheduled for a later day (src/lib/blogSchedule.ts), so the tests check
 * all of them before their date. A production build leaves a scheduled post's file empty (vite.config.ts),
 * so there the list holds only what is public. Anything that makes a public page, list, feed or
 * sitemap must use PUBLISHED_BLOG_POSTS.
 */
export const BLOG_POSTS: BlogPost[] = POST_SLUGS.flatMap((slug) => {
  const key = `./posts/${slug}.ts`;
  if (!(key in FILES)) throw new Error(`src/data/blog/order.ts lists "${slug}", but src/data/blog/posts/${slug}.ts does not exist.`);
  return FILES[key] ? [FILES[key]] : [];
});

/** The posts a visitor can see in this build: dated today (Asia/Kolkata) or earlier. */
export const PUBLISHED_BLOG_POSTS: BlogPost[] = publishedOnly(BLOG_POSTS);

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
