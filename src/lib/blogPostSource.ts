import { createContext } from 'react';
import type { BlogPost } from '@/types/blog.types';

/**
 * Where an article page gets a static post from (src/hooks/useBlogPost.ts reads it). The static
 * build hands over every post at once (src/entry-server.tsx). The browser fetches the one article
 * being opened and waits for it (src/data/blog/loader.ts), so reading one article never downloads
 * the others. With neither in place no static post is found.
 */
export type BlogPostSource = (slug: string) => BlogPost | undefined;

export const BlogPostContext = createContext<BlogPostSource>(() => undefined);
