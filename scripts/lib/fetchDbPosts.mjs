import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';

/**
 * Fetches DB-authored blog posts (Supabase `posts` table) during the Node build so they get
 * merged into prerendered routes, sitemap.xml and llms.txt alongside the static posts. A failed
 * request is retried twice. If it still fails, a local build degrades to "static posts only", but
 * when `CI` is set it throws, so the nightly build fails and the previous deploy stays up rather
 * than publishing a site (and sitemap) with every database post missing.
 */
// Same defaults as src/lib/supabaseConfig.ts — the anon key isn't a secret (RLS gates every
// write), so falling back to the real project rather than skipping DB posts keeps this working
// in deploy environments (e.g. Hostinger's Node.js build panel) that don't have these set.
const DEFAULT_URL = 'https://sghuhnhylmalbuowggwk.supabase.co';
const DEFAULT_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNnaHVobmh5bG1hbGJ1b3dnZ3drIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUwNTgwNTEsImV4cCI6MjEwMDYzNDA1MX0.Qs0XBqrXdzf-uPoMto77LuZIWLbqVXT9POqLK7RSgEw';

export async function fetchDbPosts() {
  const url = process.env.VITE_SUPABASE_URL || DEFAULT_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || DEFAULT_ANON_KEY;
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 1500 * attempt));
    try {
      return await fetchOnce(url, anonKey);
    } catch (err) {
      lastError = err;
      console.warn(`[build] DB posts request failed (attempt ${attempt + 1} of 3): ${err.message}`);
    }
  }
  if (process.env.CI) {
    throw new Error(`DB posts could not be fetched from Supabase after 3 attempts (${lastError.message}); failing the build so the previous deploy stays live.`);
  }
  console.warn(`[build] DB posts unavailable (${lastError.message}) — continuing with static posts only.`);
  return [];
}

async function fetchOnce(url, anonKey) {
  {
    // Node builds on Hostinger run Node 18, which lacks the native WebSocket global that
    // supabase-js needs even just to construct the client (it eagerly sets up a Realtime
    // client, unused here) — supply the `ws` package explicitly so this doesn't throw.
    const supabase = createClient(url, anonKey, { realtime: { transport: WebSocket } });
    // RLS restricts the anon role to `hidden = false` rows automatically. The published_at
    // filter matches the live site's (blogApi.ts), so scheduled posts stay out of the sitemap.
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .lte('published_at', new Date().toISOString())
      .order('is_pinned', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('published_at', { ascending: false });
    if (error) throw new Error(error.message);

    const posts = data.map((row) => ({
      id: row.slug,
      slug: row.slug,
      title: row.title,
      seoTitle: row.seo_title ?? undefined,
      excerpt: row.excerpt,
      category: row.category,
      tags: row.tags ?? [],
      authorId: row.author_id ?? undefined,
      publishedAt: row.published_at,
      updatedAt: row.content_updated_at ?? undefined,
      readingTimeMin: row.reading_time_min ?? undefined,
      heroImage: row.hero_image ?? undefined,
      isFeatured: row.is_featured,
      isPinned: row.is_pinned,
      content: (row.content ?? []).filter((b) => b.type !== 'cta-course'), // course CTAs were retired
      relatedToolSlugs: row.related_tool_slugs ?? [],
      faqs: row.faqs ?? [],
      keyTakeaways: row.key_takeaways ?? [],
      howToSteps: row.how_to_steps ?? [],
    }));
    console.log(`[build] fetched ${posts.length} DB-authored post(s) from Supabase`);
    return posts;
  }
}
