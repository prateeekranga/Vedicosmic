/**
 * The blog's data comes in two shapes. Every post in full (src/data/blog/index.ts) is for the static
 * build, the admin screens and the tests. Each post's list record (src/data/blog/meta.ts) is for
 * every page that lists posts, and one article at a time (src/data/blog/loader.ts) is for the page
 * that shows it. vite.config.ts makes the records from the post files while building.
 *
 * These tests pin down that the two shapes never disagree, and that no public page can pull in the
 * whole blog again. scripts/verify-prerender.mjs checks the built files for the same thing.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BLOG_POSTS, PUBLISHED_BLOG_POSTS, getBlogPost } from '@/data/blog';
import { BLOG_POST_META, getBlogPostMeta } from '@/data/blog/meta';
import { POST_SLUGS } from '@/data/blog/order';
import { STATIC_POST_SLUGS, postLoader, preloadBlogPost, readBlogPost } from '@/data/blog/loader';
import { toMeta } from '@/lib/blogMeta';
import { estimateReadingTime } from '@/lib/blogUtils';
import { visibleBlogPosts } from '@/lib/blogOverrides';
import { rankRelated, relatedMap } from '@/components/blog/related';
import type { BlogPost } from '@/types/blog.types';

const POSTS_DIR = 'src/data/blog/posts';
const postFiles = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3));
const sorted = (list: readonly string[]) => [...list].sort();
const importLines = (file: string) => fs.readFileSync(file, 'utf8').split(/\r?\n/).filter((line) => /^import\b/.test(line));

const sourceFiles = (dir: string): string[] => fs.readdirSync(dir).flatMap((name) => {
  const full = path.join(dir, name);
  if (fs.statSync(full).isDirectory()) return sourceFiles(full);
  return /\.tsx?$/.test(name) ? [full.split(path.sep).join('/')] : [];
});

describe('the list of posts', () => {
  it('names every post file once, and each file is named after its slug', () => {
    expect(sorted(POST_SLUGS)).toEqual(sorted(postFiles));
    expect(new Set(POST_SLUGS).size).toBe(POST_SLUGS.length);
    expect(BLOG_POSTS.map((p) => p.slug)).toEqual(POST_SLUGS);
    for (const p of BLOG_POSTS) expect(p.id, p.slug).toBe(p.slug);
    expect(POST_SLUGS).not.toContain('category');
  });

  it('is made of plain data files, which the build reads one at a time: a post imports only types', () => {
    for (const slug of postFiles) {
      const file = `${POSTS_DIR}/${slug}.ts`;
      for (const line of importLines(file)) expect(line, file).toMatch(/^import type /);
      expect(fs.readFileSync(file, 'utf8'), file).not.toMatch(/\bimport\(|\brequire\(/);
    }
  });
});

describe('list records', () => {
  it('are the same posts in the same order, each made by toMeta', () => {
    // Lists hold the posts that are public on the build's date; a scheduled post has no record (tests/blog-schedule.test.ts).
    expect(BLOG_POST_META.map((m) => m.slug)).toEqual(PUBLISHED_BLOG_POSTS.map((p) => p.slug));
    expect(JSON.stringify(BLOG_POST_META)).toBe(JSON.stringify(PUBLISHED_BLOG_POSTS.map(toMeta)));
  });

  it('carry no article text', () => {
    const allowed = ['id', 'slug', 'title', 'excerpt', 'category', 'tags', 'authorId', 'publishedAt', 'readingTimeMin', 'heroImage', 'isFeatured', 'isPinned', 'linkedSlugs'];
    for (const m of BLOG_POST_META) for (const key of Object.keys(m)) expect(allowed, `${m.slug}.${key}`).toContain(key);
    const records = JSON.stringify(BLOG_POST_META);
    for (const p of BLOG_POSTS) {
      const first = p.content.find((b) => b.type === 'paragraph');
      expect(first, `${p.slug} has a paragraph`).toBeDefined();
      if (first?.type === 'paragraph') expect(records.includes(JSON.stringify(first.text.slice(0, 60)).slice(1, -1)), p.slug).toBe(false);
      for (const f of p.faqs ?? []) expect(records.includes(JSON.stringify(f.header).slice(1, -1)), `${p.slug}: ${f.header}`).toBe(false);
    }
    // 34 posts are about 20,000 characters of records against 350,000 of articles.
    expect(records.length).toBeLessThan(PUBLISHED_BLOG_POSTS.length * 1200);
  });

  it('state the reading time the article page shows', () => {
    for (const p of PUBLISHED_BLOG_POSTS) {
      const m = getBlogPostMeta(p.slug)!;
      expect(m.readingTimeMin, p.slug).toBe(p.readingTimeMin ?? estimateReadingTime(p.content));
      expect(m.readingTimeMin, p.slug).toBeGreaterThanOrEqual(1);
    }
  });

  it('are found by slug, and only for a static post', () => {
    expect(getBlogPostMeta(POST_SLUGS[0])?.title).toBe(getBlogPost(POST_SLUGS[0])?.title);
    expect(getBlogPostMeta('no-such-post')).toBeUndefined();
    expect(getBlogPostMeta('')).toBeUndefined();
  });

  it('are listed newest first, posts of the same day in the order they were added', () => {
    const expected = [...PUBLISHED_BLOG_POSTS].sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)).map((p) => p.slug);
    expect(visibleBlogPosts().map((p) => p.slug)).toEqual(expected);
  });

  it('give every post the same related articles as the full posts do', () => {
    expect([...relatedMap(BLOG_POST_META)]).toEqual([...relatedMap(PUBLISHED_BLOG_POSTS)]);
    for (const p of PUBLISHED_BLOG_POSTS) {
      const fromRecords = rankRelated(p, BLOG_POST_META).map((r) => r.slug);
      expect(fromRecords, p.slug).toEqual(rankRelated(p, PUBLISHED_BLOG_POSTS).map((r) => r.slug));
      expect(fromRecords, p.slug).toEqual(rankRelated(toMeta(p), BLOG_POST_META).map((r) => r.slug));
    }
  });

  it('keep a stated reading time and list each linked post once (a post from the database)', () => {
    const post: BlogPost = {
      id: 'x', slug: 'x', title: 'X', excerpt: 'x', category: 'numerology', tags: ['a'], publishedAt: '2026-01-01', readingTimeMin: 9,
      content: [
        { type: 'paragraph', text: 'one two three' },
        { type: 'internal-link', postSlug: 'b' }, { type: 'internal-link', postSlug: 'a' }, { type: 'internal-link', postSlug: 'b' },
      ],
      faqs: [{ id: 'q', header: 'Q?', body: 'A.' }],
    };
    const meta = toMeta(post);
    expect(meta.readingTimeMin).toBe(9);
    expect(meta.linkedSlugs).toEqual(['b', 'a']);
    expect(toMeta({ ...post, readingTimeMin: undefined }).readingTimeMin).toBe(1);
    expect(Object.keys(meta)).not.toContain('content');
    expect(Object.keys(meta)).not.toContain('faqs');
  });
});

describe('an article in the browser', () => {
  it('is one file per post, named after its slug, so a page fetches its own article and no other', async () => {
    expect(sorted(STATIC_POST_SLUGS)).toEqual(sorted(POST_SLUGS));
    for (const post of BLOG_POSTS) {
      // Before the file arrives the page waits: React is handed the pending fetch.
      let waited: unknown;
      try { readBlogPost(post.slug); } catch (thrown) { waited = thrown; }
      expect(waited, post.slug).toBeInstanceOf(Promise);
      await preloadBlogPost(post.slug);
      expect(readBlogPost(post.slug), post.slug).toBe(post);
    }
  });

  it('gives a slug that is not a static post nothing, without waiting', async () => {
    expect(readBlogPost('no-such-post')).toBeUndefined();
    await preloadBlogPost('no-such-post');
    expect(readBlogPost('no-such-post')).toBeUndefined();
  });

  it('fetches a file once however often it is asked for', async () => {
    let calls = 0;
    const post = BLOG_POSTS[0];
    const loader = postLoader({ './posts/a.ts': async () => { calls += 1; return { default: post }; } }, (load) => load());
    expect(loader.slugs).toEqual(['a']);
    await Promise.all([loader.preload('a'), loader.preload('a')]);
    await loader.preload('a');
    expect(loader.read('a')).toBe(post);
    expect(calls).toBe(1);
  });

  it('reports a file that did not arrive as an error, not as a missing post, and does not ask in a loop', async () => {
    let calls = 0;
    const loader = postLoader({ './posts/gone.ts': async () => { calls += 1; throw new Error('Failed to fetch dynamically imported module'); } }, (load) => load());
    // Starting the fetch never rejects: src/main.tsx waits for it before React starts.
    await expect(loader.preload('gone')).resolves.toBeUndefined();
    for (let i = 0; i < 2; i += 1) {
      let thrown: unknown;
      try { loader.read('gone'); } catch (e) { thrown = e; }
      expect(thrown).toBeInstanceOf(Error);
      expect((thrown as Error).message).toContain('Failed to fetch');
    }
    expect(calls).toBe(1);
  });
});

describe('who may import the whole blog', () => {
  // The static build, the admin screens, and the data folder's own full list.
  const allowed = (file: string) => file === 'src/entry-server.tsx' || file === 'src/pages/Admin.tsx'
    || file.startsWith('src/components/admin/') || file === 'src/data/blog/index.ts';

  it('no public page: lists use the records, an article page fetches its one post', () => {
    const offenders: string[] = [];
    for (const file of sourceFiles('src')) {
      if (allowed(file)) continue;
      const text = fs.readFileSync(file, 'utf8');
      // The full list by its alias, by a relative path from inside the folder, or one post file by name.
      if (/['"]@\/data\/blog(?:\/index(?:\.ts)?)?['"]/.test(text)) offenders.push(`${file}: imports the full list`);
      if (/['"]@\/data\/blog\/posts\//.test(text)) offenders.push(`${file}: imports a post file`);
      if (file.startsWith('src/data/blog/') && !file.startsWith(`${POSTS_DIR}/`) && /from ['"]\.(?:\/index(?:\.ts)?)?['"]/.test(text)) offenders.push(`${file}: imports ./index`);
    }
    expect(offenders).toEqual([]);
  });

  it('the build can load its helpers before the "@/" alias exists', () => {
    for (const file of ['src/lib/blogMeta.ts', 'src/lib/blogUtils.ts', 'src/lib/blogSchedule.ts']) {
      for (const line of importLines(file)) expect(line, file).toMatch(/^import type |from '\.\.?\//);
    }
    expect(fs.readFileSync('vite.config.ts', 'utf8')).toContain("from './src/lib/blogMeta'");
    expect(fs.readFileSync('vite.config.ts', 'utf8')).toContain("from './src/lib/blogSchedule'");
  });
});
