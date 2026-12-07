// Static site generation: renders every page with React in Node (no browser) into dist/, so each
// page is complete HTML before any JavaScript runs; the browser then hydrates it (src/main.tsx).
// Runs after `vite build` (client) and `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
// Also writes dist-ssr/pages.json, the page list the sitemap, share-card and verify scripts use.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadServerBundle } from './lib/load-ssr.mjs';
import { fetchDbPosts } from './lib/fetchDbPosts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(root, 'dist');
const { render, routesToRender, headFor, refDataJson } = await loadServerBundle();

const SEO_BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;
const ROOT_DIV = '<div id="root"></div>';
// dist/index.html is the template until this script overwrites it with the home page, so keep a
// copy: running the script again (without a new `vite build`) reuses it.
const SAVED = path.join(root, 'dist-ssr', 'template.html');
const fresh = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const template = fresh.includes(ROOT_DIV) ? fresh : fs.existsSync(SAVED) ? fs.readFileSync(SAVED, 'utf8') : fresh;
if (!SEO_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error('dist/index.html lacks the <!--seo--> block or an empty #root; run `vite build` first.');
}
fs.writeFileSync(SAVED, template);

// ---------------------------------------------------------------------------------------------
// Preloads. React takes a pre-rendered page over only once the page's own code has arrived
// (src/main.tsx waits for it). Naming those files in the page's <head> lets the browser fetch them
// alongside the main script instead of after it has run: the page's code, on a tool page the
// tool itself and its written copy, and on an article page the article.
// ---------------------------------------------------------------------------------------------

// Vite's list of which built file holds which source file. Kept beside the template for re-runs and
// taken out of dist/, so it is not published.
const VITE_LIST = path.join(DIST, '.vite', 'manifest.json');
const SAVED_LIST = path.join(root, 'dist-ssr', 'client-manifest.json');
if (fs.existsSync(VITE_LIST)) {
  fs.copyFileSync(VITE_LIST, SAVED_LIST);
  fs.rmSync(path.join(DIST, '.vite'), { recursive: true, force: true });
}
if (!fs.existsSync(SAVED_LIST)) throw new Error('No client manifest: run `vite build` first (vite.config.ts sets build.manifest).');
const built = JSON.parse(fs.readFileSync(SAVED_LIST, 'utf8'));

/** A source file and everything it imports outright. */
function withImports(key, seen = new Set()) {
  if (seen.has(key) || !built[key]) return seen;
  seen.add(key);
  for (const next of built[key].imports ?? []) withImports(next, seen);
  return seen;
}
const entryKey = Object.keys(built).find((k) => built[k].isEntry);
if (!entryKey) throw new Error('The client manifest names no entry.');
// The main script and what it imports are in every page's <head> already.
const alreadyLoaded = withImports(entryKey);

// Which page answers which address, and which file holds each tool, read from the two tables that
// define them. If either table changes shape, the checks below stop the build.
const appSource = fs.readFileSync(path.join(root, 'src', 'App.tsx'), 'utf8');
const pageSource = Object.fromEntries([...appSource.matchAll(/^const (\w+) = lazyRetry\(\(\) => import\('@\/([^']+)'\)\);\r?$/gm)].map((m) => [m[1], `src/${m[2]}.tsx`]));
const pagePatterns = [...appSource.matchAll(/^ {2}\['([^']+)', (\w+)\],\r?$/gm)].map((m) => [m[1], m[2]]);
const registrySource = fs.readFileSync(path.join(root, 'src', 'tools', 'registry.tsx'), 'utf8');
const toolSource = Object.fromEntries([...registrySource.matchAll(/^ {2}'?([a-z0-9-]+)'?: \(\) => import\('@\/tools\/(\w+)'\),\r?$/gm)].map((m) => [m[1], `src/tools/${m[2]}.tsx`]));
if (pagePatterns.length < 10 || !pagePatterns.some(([p]) => p === '*')) throw new Error('Could not read the page table from src/App.tsx.');
if (Object.keys(toolSource).length < 20) throw new Error('Could not read the tool table from src/tools/registry.tsx.');

const fits = (pattern, route) => {
  if (pattern === '*') return true;
  const a = pattern.split('/');
  const b = route.split('/');
  return a.length === b.length && a.every((part, i) => part.startsWith(':') || part === b[i]);
};

/** The built files a page needs beyond the main script, as <link rel="modulepreload"> tags. */
function preloadsFor(route, group) {
  const name = pagePatterns.find(([pattern]) => fits(pattern, route))?.[1];
  const pageKey = name && pageSource[name];
  if (!pageKey || !built[pageKey]) throw new Error(`${route}: no built file found for its page (${name ?? 'no page fits'}).`);
  const keys = [pageKey];
  const tool = /^\/tools\/([a-z0-9-]+)$/.exec(route)?.[1];
  if (tool && toolSource[tool]) {
    if (!built[toolSource[tool]]) throw new Error(`${route}: no built file found for the tool (${toolSource[tool]}).`);
    keys.push(toolSource[tool]);
    const copy = `src/content/toolContent/${tool}.ts`;
    if (built[copy]) keys.push(copy);
  }
  // An article page waits for the article itself, which is a file of its own (src/data/blog/loader.ts).
  // Every page in this group that is not a category page is a static post.
  const article = group === 'blog' ? /^\/blog\/([a-z0-9-]+)$/.exec(route)?.[1] : undefined;
  if (article) {
    const post = `src/data/blog/posts/${article}.ts`;
    if (!built[post]) throw new Error(`${route}: no built file found for the article (${post}).`);
    keys.push(post);
  }
  const files = new Set();
  for (const key of keys) for (const dep of withImports(key)) if (!alreadyLoaded.has(dep)) files.add(built[dep].file);
  // An article's picture is what a reader waits for, so its code is fetched behind it.
  const priority = group === 'blog' ? ' fetchpriority="low"' : '';
  return [...files].map((file) => `    <link rel="modulepreload" crossorigin${priority} href="/${file}">`).join('\n');
}

const page = (head, html, preloads = '') => template.replace(SEO_BLOCK, () => head).replace(ROOT_DIV, () => `<div id="root">${html}</div>`)
  .replace('</head>', () => (preloads ? `${preloads}\n  </head>` : '</head>'));

function write(file, content) {
  const target = path.join(DIST, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}
const fileFor = (route) => (route === '/' ? 'index.html' : `${route.slice(1)}/index.html`);

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
const h1Of = (html) => decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());

const groups = routesToRender();
const manifest = [];
for (const [group, routes] of Object.entries(groups)) {
  for (const route of routes) {
    const out = await render(route.path);
    if (!out.head) throw new Error(`${route.path}: the page set no title or description (useSEO)`);
    write(fileFor(route.path), page(out.head, out.html, preloadsFor(route.path, group)));
    // A reference page's data, saved beside it for visitors who move between pages inside the app (src/lib/refData.ts).
    if (group === 'reference') write(`ref-data${route.path}.json`, refDataJson(route.path));
    manifest.push({
      path: route.path, group, indexable: route.indexable && !out.noindex, lastmod: route.lastmod ?? null, h1: h1Of(out.html),
      eyebrow: route.eyebrow, sub: route.sub ?? null, ...(route.card === false ? { card: false } : {}),
    });
  }
}

// Real 404 page, served by the server for any unknown path.
// It answers many URLs, so it names none as canonical.
const notFound = await render('/404');
const notFoundHead = notFound.head.replace(/\n\s*<link rel="canonical"[^>]*>/, '').replace(/\n\s*<meta property="og:url"[^>]*>/, '');
write('404.html', page(notFoundHead, notFound.html, preloadsFor('/404', 'pages')));

// Pages that render only in the browser: the admin, and blog posts written in the admin since this build.
const shell = (seo) => page(headFor(seo), '');
write(fileFor('/vc-portal-x7'), shell({ key: 'admin', path: '/vc-portal-x7', title: 'Admin · VediCosmic', description: 'VediCosmic site administration.', noindex: true }));
const staticSlugs = new Set(groups.blog.map((r) => r.path));
for (const post of await fetchDbPosts()) {
  const route = `/blog/${post.slug}`;
  if (staticSlugs.has(route)) continue;
  write(fileFor(route), shell({ key: `blog:${post.slug}`, path: route, title: post.seoTitle ?? `${post.title} · VediCosmic`, description: post.excerpt ?? '', type: 'article' }));
  manifest.push({ path: route, group: 'blog', indexable: true, lastmod: post.updatedAt ?? post.publishedAt ?? null, h1: post.title, eyebrow: 'Article', clientOnly: true });
}

fs.writeFileSync(path.join(root, 'dist-ssr', 'pages.json'), JSON.stringify(manifest, null, 1));
console.log(`[ssg] ${manifest.length} pages + 404.html + admin shell written to dist/`);
