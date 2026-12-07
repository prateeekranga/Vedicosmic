/**
 * A visitor's browser reads the published posts without the database client (src/lib/blogApi.ts):
 * the home page, the blog and every article ask for them, and the client is the largest file those
 * pages would otherwise download. These tests hold that short way to exactly the request the client
 * itself makes, and check that the admin's signed-in browser still goes through the client.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '@/lib/supabaseConfig';

interface Call { url: string; method: string; headers: Record<string, string> }

const state = vi.hoisted(() => ({
  /** How many times src/lib/blogApi.ts has reached for the database client. */
  clientUses: 0,
  clientCalls: [] as Call[],
  rows: [] as unknown[],
}));

const NOW = '2026-12-07T03:00:00.000Z';
const TABLE = `${SUPABASE_URL}/rest/v1/posts`;
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const record = (list: Call[], input: unknown, init?: RequestInit) => {
  const headers: Record<string, string> = {};
  new Headers(init?.headers).forEach((value, key) => { headers[key.toLowerCase()] = value; });
  list.push({ url: String(input), method: init?.method ?? 'GET', headers });
};

// The real client, with its requests recorded instead of sent, standing in for src/lib/supabaseClient.ts.
vi.mock('@/lib/supabaseClient', async () => {
  const { createClient } = await import('@supabase/supabase-js');
  const { default: WebSocket } = await import('ws');
  const config = await import('@/lib/supabaseConfig');
  const client = createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    // Node 18 has no WebSocket of its own; the client wants one even when it is never used.
    realtime: { transport: WebSocket as never },
    global: { fetch: async (input: unknown, init?: RequestInit) => { record(state.clientCalls, input, init); return reply(state.rows); } },
  });
  return { get supabase() { state.clientUses += 1; return client; } };
});

/** A browser's storage holding the given keys. */
function storage(keys: string[]) {
  return { get length() { return keys.length; }, key: (i: number) => keys[i] ?? null, getItem: () => '{}' };
}
const SIGNED_IN = storage(['vc.overrides.blog', 'sb-sghuhnhylmalbuowggwk-auth-token']);

const ROW = {
  id: 7, slug: 'a-post-from-the-admin', title: 'A post from the admin', seo_title: null, excerpt: 'What it says.',
  category: 'numerology', tags: null, author_id: null, published_at: '2026-12-01T06:30:00.000Z', content_updated_at: null,
  reading_time_min: 4, hero_image: null, is_featured: false, is_pinned: true, hidden: false, sort_order: 3,
  content: [{ type: 'paragraph', text: 'One.' }, { type: 'cta-course', courseSlug: 'gone' }, { type: 'paragraph', text: 'Two.' }],
  related_tool_slugs: null, related_course_slugs: [], faqs: null, key_takeaways: null, how_to_steps: null,
};

let visitorCalls: Call[];
let visitorReply: () => Response;

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(NOW));
  state.clientUses = 0;
  state.clientCalls.length = 0;
  state.rows = [];
  visitorCalls = [];
  visitorReply = () => reply(state.rows);
  vi.stubGlobal('fetch', async (input: unknown, init?: RequestInit) => { record(visitorCalls, input, init); return visitorReply(); });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('published posts, read by a visitor', () => {
  it('asks the posts table once and never loads the database client', async () => {
    const { fetchPublicPosts } = await import('@/lib/blogApi');
    expect(await fetchPublicPosts()).toEqual([]);
    expect(visitorCalls).toHaveLength(1);
    expect(visitorCalls[0].method).toBe('GET');
    expect(visitorCalls[0].url).toBe(`${TABLE}?select=*&published_at=lte.2026-12-07T03%3A00%3A00.000Z&order=is_pinned.desc%2Csort_order.asc%2Cpublished_at.desc`);
    expect(visitorCalls[0].headers.apikey).toBe(SUPABASE_ANON_KEY);
    expect(visitorCalls[0].headers.authorization).toBe(`Bearer ${SUPABASE_ANON_KEY}`);
    expect(state.clientUses).toBe(0);
    expect(state.clientCalls).toHaveLength(0);
  });

  it('makes the request the client makes: same address, same key, same schema', async () => {
    const api = await import('@/lib/blogApi');
    await api.fetchPublicPosts();
    await api.fetchPublicPostBySlug('a-post-from-the-admin');
    expect(visitorCalls).toHaveLength(2);

    vi.stubGlobal('localStorage', SIGNED_IN);
    await api.fetchPublicPosts();
    await api.fetchPublicPostBySlug('a-post-from-the-admin');
    expect(state.clientCalls).toHaveLength(2);
    expect(visitorCalls).toHaveLength(2); // the signed-in reads went through the client

    for (const i of [0, 1]) {
      expect(visitorCalls[i].url).toBe(state.clientCalls[i].url);
      expect(visitorCalls[i].method).toBe(state.clientCalls[i].method);
      for (const header of ['apikey', 'authorization', 'accept-profile']) {
        expect(visitorCalls[i].headers[header], header).toBe(state.clientCalls[i].headers[header]);
      }
    }
    expect(visitorCalls[1].url).toBe(`${TABLE}?select=*&slug=eq.a-post-from-the-admin&published_at=lte.2026-12-07T03%3A00%3A00.000Z`);
  });

  it('reads the rows as the client path does, dropping retired course blocks', async () => {
    state.rows = [ROW];
    const api = await import('@/lib/blogApi');
    const asVisitor = await api.fetchPublicPosts();
    const oneAsVisitor = await api.fetchPublicPostBySlug(ROW.slug);

    vi.stubGlobal('localStorage', SIGNED_IN);
    const asAdmin = await api.fetchPublicPosts();
    state.rows = [ROW]; // the client is asked for a list here too, and keeps its one row
    const oneAsAdmin = await api.fetchPublicPostBySlug(ROW.slug);

    expect(asVisitor).toEqual(asAdmin);
    expect(oneAsVisitor).toEqual(oneAsAdmin);
    expect(asVisitor).toHaveLength(1);
    expect(asVisitor[0]).toMatchObject({
      id: ROW.slug, slug: ROW.slug, title: ROW.title, excerpt: ROW.excerpt, category: 'numerology', tags: [],
      publishedAt: ROW.published_at, readingTimeMin: 4, isFeatured: false, isPinned: true,
      relatedToolSlugs: [], faqs: [], keyTakeaways: [], howToSteps: [],
    });
    expect(asVisitor[0].content).toEqual([{ type: 'paragraph', text: 'One.' }, { type: 'paragraph', text: 'Two.' }]);
    expect(asVisitor[0].seoTitle).toBeUndefined();
    expect(oneAsVisitor).toEqual(asVisitor[0]);
  });

  it('gives null for a slug with no published post', async () => {
    const { fetchPublicPostBySlug } = await import('@/lib/blogApi');
    expect(await fetchPublicPostBySlug('no-such-post')).toBeNull();
    expect(state.clientUses).toBe(0);
  });

  it('reports a failed request as the client path does', async () => {
    const { fetchPublicPosts, fetchPublicPostBySlug } = await import('@/lib/blogApi');
    visitorReply = () => reply({ message: 'down' }, 503);
    await expect(fetchPublicPosts()).rejects.toThrow(/^Failed to load posts: /);
    await expect(fetchPublicPostBySlug('a-post')).rejects.toThrow(/^Failed to load post: /);
    visitorReply = () => reply({ not: 'a list' });
    await expect(fetchPublicPosts()).rejects.toThrow(/^Failed to load posts: /);
    visitorReply = () => reply([ROW, ROW]);
    await expect(fetchPublicPostBySlug(ROW.slug)).rejects.toThrow(/^Failed to load post: /);
  });

  it('treats a browser with other saved items, but no sign-in, as a visitor', async () => {
    vi.stubGlobal('localStorage', storage(['vc.overrides.blog', 'vc.device', 'sb-note']));
    const { fetchPublicPosts } = await import('@/lib/blogApi');
    await fetchPublicPosts();
    expect(visitorCalls).toHaveLength(1);
    expect(state.clientUses).toBe(0);
  });

  it('treats a browser whose storage cannot be read as a visitor', async () => {
    vi.stubGlobal('localStorage', { get length(): number { throw new Error('blocked'); }, key: () => null });
    const { fetchPublicPosts } = await import('@/lib/blogApi');
    await fetchPublicPosts();
    expect(visitorCalls).toHaveLength(1);
    expect(state.clientUses).toBe(0);
  });
});

describe('published posts, read in the admin’s signed-in browser', () => {
  it('goes through the database client, which carries the sign-in', async () => {
    vi.stubGlobal('localStorage', SIGNED_IN);
    const { fetchPublicPosts } = await import('@/lib/blogApi');
    await fetchPublicPosts();
    expect(state.clientUses).toBe(1);
    expect(state.clientCalls).toHaveLength(1);
    expect(visitorCalls).toHaveLength(0);
  });
});
