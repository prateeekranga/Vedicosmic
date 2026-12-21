import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fetchDbPosts } from './lib/fetchDbPosts.mjs';
import { buildLlms, parseHead } from './lib/llms.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function loadData() {
  const vite = await createServer({
    root,
    configFile: path.join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });
  const { TOOLS, STATIC_ROUTES } = await vite.ssrLoadModule('/src/content/routes.ts');
  // Only posts already public (src/lib/blogSchedule.ts): a scheduled post is in neither llms.txt nor a sitemap.
  const { PUBLISHED_BLOG_POSTS: BLOG_POSTS } = await vite.ssrLoadModule('/src/data/blog/index.ts');
  const { BLOG_CATEGORIES } = await vite.ssrLoadModule('/src/data/blogCategories.ts');
  const { TOOL_HUBS } = await vite.ssrLoadModule('/src/content/toolHubs.ts');
  const { SITE_URL, SITE_NAME, SITE_DESCRIPTION } = await vite.ssrLoadModule('/src/config/site.ts');
  await vite.close();
  return { TOOLS, STATIC_ROUTES, BLOG_POSTS, BLOG_CATEGORIES, TOOL_HUBS, SITE_URL, SITE_NAME, SITE_DESCRIPTION };
}

const SITEMAPS = { pages: 'sitemap-pages.xml', tools: 'sitemap-tools.xml', reference: 'sitemap-reference.xml', blog: 'sitemap-blog.xml' };

function urlset(entries, SITE_URL) {
  const urls = entries.map((p) => [
    '  <url>',
    `    <loc>${SITE_URL}${p.path}</loc>`,
    ...(p.lastmod ? [`    <lastmod>${p.lastmod.slice(0, 10)}</lastmod>`] : []),
    '  </url>',
  ].join('\n'));
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>', ''].join('\n');
}

function sitemapIndex(SITE_URL) {
  const items = Object.values(SITEMAPS).map((file) => `  <sitemap>\n    <loc>${SITE_URL}/${file}</loc>\n  </sitemap>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...items, '</sitemapindex>', ''].join('\n');
}

async function main() {
  const data = await loadData();
  const dbPosts = await fetchDbPosts();
  data.BLOG_POSTS = [...data.BLOG_POSTS, ...dbPosts]; // merge so llms.txt lists them too
  // Only live, indexable tools: coming-soon tools stay out.
  const tools = data.TOOLS.filter((t) => t.indexable && t.status === 'live');
  // Sitemaps list exactly the pages the static build wrote that are live and indexable.
  const manifest = JSON.parse(await fs.readFile(path.join(root, 'dist-ssr', 'pages.json'), 'utf8'));
  const distDir = path.join(root, 'dist');
  await fs.mkdir(distDir, { recursive: true });
  let count = 0;
  for (const [group, file] of Object.entries(SITEMAPS)) {
    const entries = manifest.filter((p) => p.group === group && p.indexable);
    count += entries.length;
    await fs.writeFile(path.join(distDir, file), urlset(entries, data.SITE_URL));
  }
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemapIndex(data.SITE_URL));
  // llms.txt and llms-full.txt: built from the data and checked against the manifest (scripts/lib/llms.mjs).
  // A page's title and description are read from the page the build just wrote, so they are what search engines see.
  const heads = new Map();
  for (const p of manifest) {
    const file = path.join(distDir, p.path === '/' ? '' : p.path.slice(1), 'index.html');
    heads.set(p.path, await fs.readFile(file, 'utf8').then(parseHead, () => null));
  }
  const { llms, full } = buildLlms({
    siteUrl: data.SITE_URL, siteName: data.SITE_NAME, siteDescription: data.SITE_DESCRIPTION,
    manifest, info: (p) => heads.get(p), tools, hubs: data.TOOL_HUBS, posts: data.BLOG_POSTS, categories: data.BLOG_CATEGORIES,
    files: [
      { name: 'Sitemap', path: '/sitemap.xml', description: 'Every indexable page, in four sitemaps.' },
      { name: 'RSS feed', path: '/feed.xml', description: 'Every published article.' },
      { name: 'Full page list', path: '/llms-full.txt', description: 'Every indexable page with its title and description.' },
    ],
  });
  await fs.writeFile(path.join(distDir, 'llms.txt'), llms);
  await fs.writeFile(path.join(distDir, 'llms-full.txt'), full);
  console.log(`[seo] wrote sitemap.xml (index of ${Object.keys(SITEMAPS).length}, ${count} urls), llms.txt and llms-full.txt to dist/`);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
