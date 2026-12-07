/**
 * The browser's way to one article: each post is a file of its own, fetched when its page is opened.
 * Only src/main.tsx imports this. The static build and the tests use ./index.ts, which holds every post.
 *
 * A post must live in a file named after its slug (tests/blog-data.test.ts checks it).
 */
import { importWithRetry } from '@/lib/lazyRetry';
import type { BlogPost } from '@/types/blog.types';

type PostFiles = Record<string, () => Promise<{ default: BlogPost }>>;
type Settled = { post: BlogPost } | { error: unknown };

/**
 * `run` fetches a file. The default asks twice and, when a deploy has replaced the file, reloads the
 * page once, the same as for a page's own code.
 */
export function postLoader(files: PostFiles, run: <T>(load: () => Promise<T>) => Promise<T> = importWithRetry) {
  const fileOf = (slug: string) => files[`./posts/${slug}.ts`];
  const settled = new Map<string, Settled>();
  const pending = new Map<string, Promise<void>>();

  /** Starts fetching an article. Safe to call more than once; never rejects; does nothing for an unknown slug. */
  function preload(slug: string): Promise<void> {
    const known = pending.get(slug);
    if (known) return known;
    const load = fileOf(slug);
    if (!load) return Promise.resolve();
    const p = run(load).then(
      (m) => { settled.set(slug, { post: m.default }); },
      // The file did not arrive (offline, or a deploy replaced it). Kept, so the page reports it once and does not ask in a loop.
      (error: unknown) => { settled.set(slug, { error }); },
    );
    pending.set(slug, p);
    return p;
  }

  /**
   * An article, for React: waits (suspends) until its file has arrived. Gives undefined for a slug
   * that is not a static post. If the file could not be fetched it throws that error, so the page
   * shows "This page did not load" (src/components/ErrorBoundary.tsx) and not "page not found".
   */
  function read(slug: string): BlogPost | undefined {
    const state = settled.get(slug);
    if (state && 'post' in state) return state.post;
    if (state) throw state.error;
    if (!fileOf(slug)) return undefined;
    throw preload(slug);
  }

  /** The slug of every static post that has a file. */
  const slugs: readonly string[] = Object.keys(files).map((f) => f.slice('./posts/'.length, -'.ts'.length));

  return { preload, read, slugs };
}

const POSTS = postLoader(import.meta.glob<{ default: BlogPost }>('./posts/*.ts'));

export const STATIC_POST_SLUGS = POSTS.slugs;
export const preloadBlogPost = POSTS.preload;
export const readBlogPost = POSTS.read;
