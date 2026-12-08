import { linkedPostSlugs } from '@/lib/blogUtils';
import type { BlogPost, BlogPostMeta } from '@/types/blog.types';

/**
 * What the ranking reads of a post. A list record states the posts it links to (`linkedSlugs`); a
 * full post has them in its text. Either will do, and both give the same answer.
 */
export type Relatable = Pick<BlogPostMeta, 'slug' | 'tags' | 'category' | 'publishedAt'>
  & { linkedSlugs?: readonly string[]; content?: BlogPost['content'] };

/** Slugs the post body already links to with a link card (they need no second link below). */
export function linkedSlugs(post: Relatable): Set<string> {
  return new Set(post.linkedSlugs ?? linkedPostSlugs(post.content ?? []));
}

interface Scored<T> { p: T; shared: number; same: number; time: number }

/** Candidates for a post, best first: most shared tags, then the same category, then the newest, then slug order. */
function candidates<T extends Relatable>(post: Relatable, all: T[]): Scored<T>[] {
  const skip = linkedSlugs(post);
  const mine = new Set(post.tags.map((t) => t.toLowerCase()));
  const scored = all
    .filter((p) => p.slug !== post.slug && !skip.has(p.slug))
    .map((p) => ({
      p,
      shared: new Set(p.tags.map((t) => t.toLowerCase()).filter((t) => mine.has(t))).size,
      same: p.category === post.category ? 1 : 0,
      time: Date.parse(p.publishedAt) || 0,
    }));
  return scored.sort((a, b) =>
    b.shared - a.shared || b.same - a.same || b.time - a.time || (a.p.slug < b.p.slug ? -1 : a.p.slug > b.p.slug ? 1 : 0));
}

/**
 * The related posts of every post, as slugs. Each post takes its best match by `candidates` when
 * that match is related (same category or a shared tag), then fills the other slots from its related
 * candidates with the fewest inbound links so far, so older posts are linked too instead of the same
 * newest few collecting every link. When no related candidate is left, a slot takes the unrelated
 * post with the fewest inbound links: newest-first would hand every such slot to one post of a batch
 * published on the same day. Posts are visited in slug order, so the result depends only on the list
 * given: the server and the browser agree. Pure: no clock, no randomness.
 */
export function relatedMap(all: Relatable[], limit = 3): Map<string, string[]> {
  const inbound = new Map<string, number>(all.map((p) => [p.slug, 0]));
  const out = new Map<string, string[]>();
  const order = [...all].sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
  const related = (c: Scored<Relatable>) => c.shared > 0 || c.same > 0;
  // Stable: ties keep ranking order.
  const fewestInbound = (list: Scored<Relatable>[]) =>
    [...list].sort((a, b) => (inbound.get(a.p.slug) ?? 0) - (inbound.get(b.p.slug) ?? 0))[0];
  for (const post of order) {
    const ranked = candidates(post, all);
    const picked = ranked.slice(0, Math.min(1, limit)).filter(related);
    while (picked.length < limit) {
      const rest = ranked.filter((c) => !picked.includes(c));
      const next = fewestInbound(rest.filter(related)) ?? fewestInbound(rest);
      if (!next) break;
      picked.push(next);
    }
    const slugs = picked.slice(0, limit).map((c) => c.p.slug);
    for (const s of slugs) inbound.set(s, (inbound.get(s) ?? 0) + 1);
    out.set(post.slug, slugs);
  }
  return out;
}

/** The posts to show under one post, in display order: taken from `all`, so they come back as that list holds them. */
export function rankRelated<T extends Relatable>(post: Relatable, all: T[], limit = 3): T[] {
  const list: Relatable[] = all.some((p) => p.slug === post.slug) ? all : [...all, post];
  const slugs = relatedMap(list, limit).get(post.slug) ?? [];
  const bySlug = new Map(all.map((p) => [p.slug, p]));
  return slugs.flatMap((s) => { const p = bySlug.get(s); return p ? [p] : []; });
}
