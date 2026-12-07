import { useContext, useEffect, useState } from 'react';
import { getBlogPostMeta } from '@/data/blog/meta';
import { fetchPublicPostBySlug } from '@/lib/blogApi';
import { BlogPostContext } from '@/lib/blogPostSource';
import type { BlogPost } from '@/types/blog.types';

/** Static-first: a hand-authored post comes from its own file (src/lib/blogPostSource.ts), which the
 *  static build has in hand and the browser fetches for the article being opened, so the page waits
 *  for that one file and no other article is downloaded. Only slugs that aren't static posts fall
 *  through to a DB fetch. Unlike the static posts (whose "hidden" state is just a local browser
 *  override, so the post itself is never actually gated), a hidden DB post is *not* reachable by
 *  direct URL — the anon-role RLS policy on `posts` only grants SELECT where `hidden = false`, so it
 *  404s until made visible. */
export function useBlogPost(slug: string | undefined): { post: BlogPost | undefined; loading: boolean; notFound: boolean } {
  const isStatic = !!slug && !!getBlogPostMeta(slug);
  const source = useContext(BlogPostContext);
  // In the browser this line waits (suspends) until the article's file has arrived.
  const staticPost = isStatic ? source(slug) : undefined;
  const [dbPost, setDbPost] = useState<BlogPost | null | undefined>(undefined); // undefined = not fetched yet, null = 404

  useEffect(() => {
    if (isStatic || !slug) return;
    let cancelled = false;
    setDbPost(undefined);
    fetchPublicPostBySlug(slug)
      .then((post) => { if (!cancelled) setDbPost(post); })
      .catch(() => { if (!cancelled) setDbPost(null); });
    return () => { cancelled = true; };
  }, [slug, isStatic]);

  if (staticPost) return { post: staticPost, loading: false, notFound: false };
  // A static slug with no source in place (nothing provides the posts): there is nothing to show.
  if (!slug || isStatic) return { post: undefined, loading: false, notFound: true };
  if (dbPost === undefined) return { post: undefined, loading: true, notFound: false };
  return { post: dbPost ?? undefined, loading: false, notFound: dbPost === null };
}
