import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fetchDbPosts } from './lib/fetchDbPosts.mjs';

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

/** Pages made from one pattern, one per number: llms.txt names the pattern instead of listing each. */
const PER_NUMBER = /^\/numerology\/((missing-number|repeated-number|mulank|bhagyank|name-number)-\d+|mulank-\d-bhagyank-\d)$/;

function buildLlmsTxt({ SITE_NAME, SITE_DESCRIPTION, SITE_URL, tools, TOOL_HUBS, BLOG_POSTS, pages, reference }) {
  // Tools grouped by category, each group headed by its hub page.
  const toolLines = TOOL_HUBS.map((hub) => [
    `### [${hub.h1}](${SITE_URL}${hub.path})`,
    '',
    ...tools.filter((t) => t.category === hub.id).map((t) => `- [${t.name}](${SITE_URL}/tools/${t.slug}): ${t.metaDescription ?? t.description}`),
  ].join('\n')).join('\n\n') + `\n\nMethods and reference checks: ${SITE_URL}/how-we-calculate`;
  const blogLines = BLOG_POSTS.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`).join('\n');
  const pageLines = pages.map((r) => `- [${r.seoLabel}](${SITE_URL}${r.path})`).join('\n');
  // Reference pages: the indexes, charts and dated lists by name; the per-number pages by their address pattern.
  const listed = reference.filter((p) => !PER_NUMBER.test(p.path));
  const perNumber = reference.length - listed.length;
  const referenceBlock = reference.length === 0 ? '' : [
    '## Reference',
    '',
    'Fixed reference pages built from the same data and engines as the tools.',
    '',
    ...listed.map((p) => `- [${p.h1}](${SITE_URL}${p.path})`),
    ...(perNumber > 0 ? [
      '',
      `One page per number (${perNumber} pages): ${SITE_URL}/numerology/mulank-1 to mulank-9, /numerology/bhagyank-1 to bhagyank-9, /numerology/mulank-M-bhagyank-B for every pair of 1 to 9, /numerology/missing-number-1 to 9, /numerology/repeated-number-1 to 9, /numerology/name-number-10 to 52.`,
    ] : []),
    '',
    '',
  ].join('\n');
  return `# ${SITE_NAME}\n\n> ${SITE_DESCRIPTION}\n\nVediCosmic is a free Vedic astrology, panchang, numerology and practice website. Every tool runs its calculations in the visitor's browser.\n\n## Tools\n\n${toolLines}\n\n${referenceBlock}## Blog\n\n${blogLines}\n\n## Pages\n\n${pageLines}\n`;
}

async function main() {
  const data = await loadData();
  const dbPosts = await fetchDbPosts();
  data.BLOG_POSTS = [...data.BLOG_POSTS, ...dbPosts]; // merge so buildLlmsTxt's blogLines picks them up too
  // Only live, indexable pages: noindex pages (coming-soon tools, /courses) stay out.
  const pages = data.STATIC_ROUTES.filter((r) => r.indexable);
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
  const reference = manifest.filter((p) => p.group === 'reference' && p.indexable);
  await fs.writeFile(path.join(distDir, 'llms.txt'), buildLlmsTxt({ ...data, tools, pages, reference }));
  console.log(`[seo] wrote sitemap.xml (index of ${Object.keys(SITEMAPS).length}, ${count} urls) and llms.txt to dist/`);
}

main().catch((err) => { console.error(err); process.exitCode = 1; });
