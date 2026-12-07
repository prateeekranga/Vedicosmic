/**
 * Every static post in full, text included. Only the static build (src/entry-server.tsx and the
 * build scripts), the admin screens and the tests may import this: it is the whole blog.
 *
 * Public pages use ./meta.ts for lists and ./loader.ts for the one article being read, so a visitor
 * never downloads an article they did not open. tests/blog-data.test.ts checks who imports this.
 */
import type { BlogPost } from '@/types/blog.types';
import { POST_SLUGS } from './order';

const FILES = import.meta.glob<BlogPost>('./posts/*.ts', { eager: true, import: 'default' });

export const BLOG_POSTS: BlogPost[] = POST_SLUGS.map((slug) => {
  const post = FILES[`./posts/${slug}.ts`];
  if (!post) throw new Error(`src/data/blog/order.ts lists "${slug}", but src/data/blog/posts/${slug}.ts does not exist.`);
  return post;
});

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
