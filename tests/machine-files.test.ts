// The files machines read: sitemap dates, llms.txt, the RSS feed, the server headers and the web manifest.
// None of these needs a build: the generators keep their logic in pure functions.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error plain .mjs without types
import { buildLlms, parseHead } from '../scripts/lib/llms.mjs';
// @ts-expect-error plain .mjs without types
import { MIME_LINES, headerLines } from '../scripts/lib/htaccess-headers.mjs';
// @ts-expect-error plain .mjs without types
import { buildFeedXml } from '../scripts/generate-feed.mjs';
import { routesToRender } from '@/entry-server';
import { BUILD_TODAY } from '@/lib/blogSchedule';
import { BLOG_POSTS, PUBLISHED_BLOG_POSTS } from '@/data/blog';
import { BLOG_CATEGORIES } from '@/data/blogCategories';

const ISO = /^\d{4}-\d{2}-\d{2}/;
const publicDir = path.resolve(__dirname, '..', 'public');

describe('sitemap dates', () => {
  // Computed inside each test: routesToRender reads every reference page, and a page mid-edit must fail only these tests.
  const load = () => {
    const groups = routesToRender();
    return { groups, indexable: Object.values(groups).flat().filter((r) => r.indexable) };
  };

  it('gives every indexable page a date', () => {
    const { indexable } = load();
    const missing = indexable.filter((r) => !('lastmod' in r) || !r.lastmod).map((r) => r.path);
    expect(missing).toEqual([]);
  });

  it('never dates a page after today, so the daily rebuild cannot make one look newer', () => {
    const { indexable } = load();
    for (const r of indexable) {
      const lastmod = (r as { lastmod?: string }).lastmod!;
      expect(lastmod, r.path).toMatch(ISO);
      expect(lastmod.slice(0, 10) <= BUILD_TODAY, `${r.path} ${lastmod}`).toBe(true);
    }
  });

  it('dates each policy page by the "Last updated" day printed on it', () => {
    const { groups } = load();
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const pages: Record<string, string> = {
      'PrivacyPolicy.tsx': '/privacy-policy', 'TermsOfService.tsx': '/terms', 'RefundPolicy.tsx': '/refund-policy',
      'Disclaimer.tsx': '/disclaimer', 'EditorialPolicy.tsx': '/editorial-policy',
    };
    for (const [file, route] of Object.entries(pages)) {
      const source = fs.readFileSync(path.resolve(__dirname, '..', 'src', 'pages', 'legal', file), 'utf8');
      const printed = /updated="(\d{1,2}) ([A-Z][a-z]+) (\d{4})"/.exec(source);
      expect(printed, `${file} prints no "Last updated" day`).not.toBeNull();
      const [, d, month, y] = printed!;
      const iso = `${y}-${String(MONTHS.indexOf(month) + 1).padStart(2, '0')}-${d.padStart(2, '0')}`;
      const row = groups.pages.find((r) => r.path === route) as { lastmod?: string } | undefined;
      expect(row?.lastmod, `${route}: the sitemap date and the printed day differ`).toBe(iso);
    }
  });

  it('dates /blog and each category by the newest article it lists', () => {
    const { groups } = load();
    const by = (p: string) => (groups.pages.find((r) => r.path === p) ?? groups.blog.find((r) => r.path === p)) as { lastmod?: string };
    const dates = (cat?: string) => PUBLISHED_BLOG_POSTS.filter((p) => !cat || p.category === cat).map((p) => (p.updatedAt ?? p.publishedAt).slice(0, 10)).sort();
    expect(by('/blog').lastmod).toBe(dates().pop());
    for (const c of BLOG_CATEGORIES.filter((c) => c.id !== 'all')) {
      expect(by(`/blog/category/${c.id}`).lastmod, c.id).toBe(dates(c.id).pop());
    }
  });

  it('leaves a scheduled article, and its effect on any date, out until its day', () => {
    const { groups } = load();
    const scheduled = BLOG_POSTS.filter((p) => p.publishedAt.slice(0, 10) > BUILD_TODAY);
    const paths = new Set(groups.blog.map((r) => r.path));
    for (const p of scheduled) expect(paths.has(`/blog/${p.slug}`), p.slug).toBe(false);
    if (scheduled.length) {
      const newestScheduled = scheduled.map((p) => p.publishedAt.slice(0, 10)).sort().pop()!;
      expect((groups.pages.find((r) => r.path === '/blog') as { lastmod?: string }).lastmod! < newestScheduled).toBe(true);
    }
  });
});

describe('llms.txt', () => {
  const siteUrl = 'https://example.test';
  const manifest = [
    { path: '/', group: 'pages', indexable: true, h1: 'Home' },
    { path: '/tools', group: 'tools', indexable: true, h1: 'Tools' },
    { path: '/tools/a', group: 'tools', indexable: true, h1: 'A' },
    { path: '/tools/category/x', group: 'tools', indexable: true, h1: 'X tools' },
    { path: '/about', group: 'pages', indexable: true, h1: 'About' },
    { path: '/blog/p1', group: 'blog', indexable: true, h1: 'P1' },
    { path: '/blog/category/numerology', group: 'blog', indexable: true, h1: 'Numerology' },
    { path: '/numerology', group: 'reference', indexable: true, h1: 'Numerology', eyebrow: 'Numerology' },
    ...Array.from({ length: 9 }, (_, i) => ({ path: `/numerology/mulank-${i + 1}`, group: 'reference', indexable: true, h1: `Mulank ${i + 1}`, eyebrow: 'Numerology · Mulank' })),
    { path: '/courses', group: 'pages', indexable: false, h1: 'Courses' },
  ];
  const base = {
    siteUrl, siteName: 'Site', siteDescription: 'About the site.', manifest,
    info: (p: string) => ({ title: `Title ${p}`, description: `Describes ${p}.` }),
    tools: [{ slug: 'a', name: 'Tool A' }], hubs: [{ path: '/tools/category/x', h1: 'X tools' }],
    posts: [{ slug: 'p1', category: 'numerology', publishedAt: '2026-01-01' }],
    categories: [{ id: 'numerology', label: 'Numerology' }],
    files: [{ name: 'Sitemap', path: '/sitemap.xml', description: 'All pages.' }],
  };

  it('has the llms.txt shape: H1, one blockquote, H2 sections of links, per-number pages under Optional as one link', () => {
    const { llms, full } = buildLlms(base);
    expect(llms.startsWith('# Site\n\n> About the site.')).toBe(true);
    expect(llms.match(/^> /gm)).toHaveLength(1);
    expect(llms).toContain('## Tools\n\n- [All tools](https://example.test/tools)');
    expect(llms).toContain('## Articles: Numerology');
    expect(llms).toContain('## How the site works\n\n- [About](https://example.test/about)');
    const optional = llms.slice(llms.indexOf('## Optional'));
    expect(optional.match(/mulank-1\)/g)).toHaveLength(1);
    expect(llms).not.toContain('mulank-2)');
    expect(llms).not.toContain('/courses');
    // the full file lists every indexable page with its title
    expect(full).toContain('[Title /numerology/mulank-9](https://example.test/numerology/mulank-9): Describes /numerology/mulank-9.');
  });

  it('stops the build when a tool is not a page of the manifest', () => {
    expect(() => buildLlms({ ...base, tools: [...base.tools, { slug: 'old', name: 'Old' }] })).toThrow(/\/tools\/old/);
    expect(() => buildLlms({ ...base, hubs: [{ path: '/tools/category/gone', h1: 'Gone' }] })).toThrow(/gone/);
  });

  it('stops the build on any link to an address the manifest does not have, even one inside a description', () => {
    expect(() => buildLlms({ ...base, siteDescription: 'See [x](https://example.test/retired)' })).toThrow(/retired/);
    expect(() => buildLlms({ ...base, files: [{ name: 'Y', path: '/y)](https://evil.test/x', description: 'd' }] })).toThrow();
  });

  it('reads a built page title and description', () => {
    const html = '<head><title>A &amp; B</title><meta name="description" content="It&#x27;s fine." /></head>';
    expect(parseHead(html)).toEqual({ title: 'A & B', description: "It's fine." });
  });
});

describe('RSS feed', () => {
  it('lists every published article, and none scheduled', () => {
    const opts = { siteUrl: 'https://example.test', siteName: 'S', description: 'D', categories: BLOG_CATEGORIES };
    const xml: string = buildFeedXml(PUBLISHED_BLOG_POSTS, opts);
    expect((xml.match(/<item>/g) ?? []).length).toBe(PUBLISHED_BLOG_POSTS.length);
    const scheduled = BLOG_POSTS.filter((p) => p.publishedAt.slice(0, 10) > BUILD_TODAY);
    const all: string = buildFeedXml(BLOG_POSTS, { ...opts, today: BUILD_TODAY });
    for (const p of scheduled) expect(all).not.toContain(`/blog/${p.slug}<`);
  });
});

describe('server headers', () => {
  const lines: string[] = headerLines(false);
  it('sends the security headers, HSTS for this host only, without subdomains or preload', () => {
    expect(lines).toContain('  Header always set X-Content-Type-Options "nosniff"');
    expect(lines).toContain('  Header always set Referrer-Policy "strict-origin-when-cross-origin"');
    expect(lines).toContain('  Header always set X-Frame-Options "SAMEORIGIN"');
    const hsts = lines.filter((l) => l.includes('Strict-Transport-Security'));
    // One line, on every response: no rewrite flag to depend on, so nothing new sits among the redirect rules.
    expect(hsts).toEqual(['  Header always set Strict-Transport-Security "max-age=31536000"']);
    expect(lines.join('\n')).not.toContain('Content-Security-Policy');
    expect(lines[0]).toBe('<IfModule mod_headers.c>');
    expect(lines[lines.length - 1]).toBe('</IfModule>');
  });
  it('serves the manifest as JSON', () => {
    expect(MIME_LINES.join('\n')).toContain('AddType application/manifest+json .webmanifest');
  });
  it('adds noindex only on staging', () => {
    expect(lines.join('\n')).not.toContain('Staging');
    expect(headerLines(true).join('\n')).toContain('Staging: never indexed');
  });
});

describe('web manifest and robots.txt', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(publicDir, 'site.webmanifest'), 'utf8'));
  it('lists icons that exist at their declared size, with a 192px one', () => {
    const sizes: string[] = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    for (const icon of manifest.icons as { src: string; sizes: string }[]) {
      const file = path.join(publicDir, icon.src.slice(1));
      expect(fs.existsSync(file), icon.src).toBe(true);
      const [w, h] = icon.sizes.split('x').map(Number);
      const png = fs.readFileSync(file);
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], icon.src).toEqual([w, h]);
    }
  });
  it('declares no icon maskable: the artwork reaches the edge and the corners are transparent', () => {
    for (const icon of manifest.icons as { purpose?: string }[]) expect(icon.purpose ?? 'any').not.toMatch(/maskable/);
  });
  it('names the sitemap and blocks only the data files', () => {
    const robots = fs.readFileSync(path.join(publicDir, 'robots.txt'), 'utf8');
    expect(robots).toMatch(/^Sitemap: https:\/\/vedicosmic\.com\/sitemap\.xml$/m);
    expect([...robots.matchAll(/^Disallow:\s*(\S+)/gm)].map((m) => m[1])).toEqual(['/ref-data/']);
  });
});
