import { estimateReadingTime, linkedPostSlugs } from './blogUtils';
import type { BlogPost, BlogPostMeta } from '@/types/blog.types';

/**
 * A post's list record: what a card, a line under "Related articles" or a link card shows of it.
 *
 * vite.config.ts runs this while building, once for each post file, so the lists are made without
 * any article's text reaching the pages that show them. The browser runs it too, for posts that
 * come from the database.
 *
 * Keep this file's imports relative or type-only (the same goes for ./blogUtils): vite.config.ts is
 * loaded before the "@/" alias exists. tests/blog-data.test.ts checks it.
 */
export function toMeta(post: BlogPost): BlogPostMeta {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    tags: post.tags,
    authorId: post.authorId,
    publishedAt: post.publishedAt,
    readingTimeMin: post.readingTimeMin ?? estimateReadingTime(post.content),
    heroImage: post.heroImage,
    isFeatured: post.isFeatured,
    isPinned: post.isPinned,
    linkedSlugs: linkedPostSlugs(post.content),
  };
}
