import { useEffect, useState } from 'react';
import { visibleBlogPosts } from '@/lib/blogOverrides';
import { toMeta } from '@/lib/blogMeta';
import type { BlogPostMeta } from '@/types/blog.types';

let dbPostsCache: Promise<BlogPostMeta[]> | null = null;
function loadDbPosts(): Promise<BlogPostMeta[]> {
  if (!dbPostsCache) {
    // Loaded on demand, after hydration: no public page carries the database client in its entry code.
    // A list needs only each post's record, so the articles themselves are let go of here.
    dbPostsCache = import('@/lib/blogApi').then((api) => api.fetchPublicPosts()).then((posts) => posts.map(toMeta)).catch((err) => {
      dbPostsCache = null; // let a later mount retry instead of caching the failure forever
      throw err;
    });
  }
  return dbPostsCache;
}

function mergeAndSort(staticPosts: BlogPostMeta[], dbPosts: BlogPostMeta[]): BlogPostMeta[] {
  // A database post with the slug of a static post never replaces it: the static post wins.
  const taken = new Set(staticPosts.map((p) => p.slug));
  return [...staticPosts, ...dbPosts.filter((p) => !taken.has(p.slug))].sort((a, b) => {
    if (!!a.isPinned !== !!b.isPinned) return a.isPinned ? -1 : 1;
    return +new Date(b.publishedAt) - +new Date(a.publishedAt);
  });
}

/** Merges the static posts with live DB-authored posts — used everywhere the site lists posts
 *  (the home page, Blog.tsx hub/category grids, an article's "Related articles"). It gives each
 *  post's list record, never an article's text (src/data/blog/meta.ts). DB posts don't get the
 *  static posts' manual drag-order override; they sort by pinned then published date, same as
 *  blogOverrides.ts's own documented default. */
export function useAllBlogPosts(): { posts: BlogPostMeta[]; loading: boolean; error: string | null } {
  const [dbPosts, setDbPosts] = useState<BlogPostMeta[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadDbPosts()
      .then((posts) => { if (!cancelled) setDbPosts(posts); })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load posts');
        setDbPosts([]);
      });
    return () => { cancelled = true; };
  }, []);

  const staticPosts = visibleBlogPosts();
  const posts = dbPosts === null ? staticPosts : mergeAndSort(staticPosts, dbPosts);
  return { posts, loading: dbPosts === null, error };
}
