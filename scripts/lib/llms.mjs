// Builds llms.txt (a curated map of the site for AI assistants) and llms-full.txt (every indexable page
// with its title and description) from the build's own data. Pure functions, so tests can run them
// without a build; scripts/generate-seo-files.mjs does the reading and writing.
//
// No hand-kept list of pages lives here. Tools, hubs, articles and reference pages come from the data
// the build already has, the "how the site works" pages are picked by path out of the pages manifest
// (a page missing from it is simply left out), and every link in the output is checked against the
// manifest, so an address that was retired can never linger: a stray one stops the build.

/**
 * Pages made from one pattern, one per number, one per month or one per city, are "families" (e.g. mulank-1 to
 * mulank-9): llms.txt names each family once. The city panchang pages are one family too: they are rebuilt
 * every day for that day, so 24 dated lines would only be noise here; the index page /panchang stays named.
 */
const FAMILY_MIN = 5;
const MONTHS = 'january|february|march|april|may|june|july|august|september|october|november|december';
const familyKey = (path) => path.replace(/^\/panchang\/[^/]+$/, '/panchang/CITY').replace(/\d+/g, 'N').replace(new RegExp(`\\b(${MONTHS})\\b`), 'MONTH');

/** The pages about how the site works and why it can be trusted, in this order, when they exist. */
const HOW_IT_WORKS = ['/how-we-calculate', '/editorial-policy', '/about', '/disclaimer'];

const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const oneLine = (s) => decode(String(s ?? '')).replace(/\s+/g, ' ').trim();

/** The <title> and meta description of a built page. */
export function parseHead(html) {
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1];
  const tag = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html) ?? /<meta\s+content="([^"]*)"\s+name="description"/i.exec(html);
  return { title: oneLine(title), description: oneLine(tag?.[1]) };
}

/**
 * data: { siteUrl, siteName, siteDescription, manifest, info, tools, hubs, posts, categories, files }
 *  manifest: dist-ssr/pages.json entries; info(path) -> { title, description } read from the built page;
 *  tools: live indexable tool metas ({ slug, name }); hubs: [{ path, h1 }]; posts: [{ slug, category, publishedAt }];
 *  categories: [{ id, label }]; files: non-page files worth naming ([{ name, path, description }]).
 * Returns { llms, full } as strings. Throws if a link would point at an address the manifest lacks.
 */
export function buildLlms({ siteUrl, siteName, siteDescription, manifest, info, tools, hubs, posts, categories, files = [] }) {
  const live = manifest.filter((p) => p.indexable);
  const entry = new Map(live.map((p) => [p.path, p]));
  const url = (path) => {
    if (!entry.has(path)) throw new Error(`llms: ${path} is not in the pages manifest (a retired or noindex page?)`);
    return `${siteUrl}${path}`;
  };
  const take = (paths) => paths.filter((p) => entry.has(p));

  // Tools: the index page, then each live tool in the order the data lists them. A tool the manifest lacks stops the build.
  const toolNames = new Map(tools.map((t) => [`/tools/${t.slug}`, t.name]));
  const hubNames = new Map(hubs.map((h) => [h.path, h.h1]));
  const toolPaths = ['/tools', ...tools.map((t) => `/tools/${t.slug}`)];
  for (const p of toolPaths) url(p);
  const hubPaths = hubs.map((h) => h.path);
  for (const p of hubPaths) url(p);

  // Reference: the indexes, charts and calendar pages by name; the per-number families are named once each, under Optional.
  const reference = live.filter((p) => p.group === 'reference');
  const counts = new Map();
  for (const p of reference) counts.set(familyKey(p.path), (counts.get(familyKey(p.path)) ?? 0) + 1);
  const inFamily = (p) => counts.get(familyKey(p.path)) >= FAMILY_MIN;
  const referencePaths = reference.filter((p) => !inFamily(p)).map((p) => p.path);
  const familyPages = reference.filter(inFamily);
  const families = [...new Set(familyPages.map((p) => familyKey(p.path)))].map((key) => {
    const members = familyPages.filter((p) => familyKey(p.path) === key).map((p) => p.path); // manifest order, which is the order the family's index lists them
    return { key, members };
  });

  const howPaths = take(HOW_IT_WORKS);

  // Articles by category, newest first. A post's category comes from the data; a page the data does not know goes under "Other".
  const postBySlug = new Map(posts.map((p) => [p.slug, p]));
  const blogPaths = live.filter((p) => p.group === 'blog' && /^\/blog\/[^/]+$/.test(p.path) && !p.path.startsWith('/blog/category')).map((p) => p.path);
  const articleGroups = new Map();
  for (const path of blogPaths) {
    const post = postBySlug.get(path.slice('/blog/'.length));
    const id = post?.category ?? 'other';
    if (!articleGroups.has(id)) articleGroups.set(id, []);
    articleGroups.get(id).push({ path, date: post?.publishedAt ?? '' });
  }
  const labelOf = (id) => categories.find((c) => c.id === id)?.label ?? 'Other';
  const orderedCategories = [...categories.map((c) => c.id), 'other'].filter((id, i, all) => articleGroups.has(id) && all.indexOf(id) === i);

  // Optional: everything else that is a page of the site, plus the files.
  const used = new Set([...toolPaths, ...hubPaths, ...referencePaths, ...howPaths, ...blogPaths, ...familyPages.map((p) => p.path)]);
  const restPaths = live.filter((p) => !used.has(p.path)).map((p) => p.path);

  const describe = (path) => info(path) ?? { title: '', description: '' };
  const brief = (path, name) => `- [${name || describe(path).title || entry.get(path).h1 || path}](${url(path)})${describe(path).description ? `: ${describe(path).description}` : ''}`;
  const titled = (path) => `- [${describe(path).title || entry.get(path).h1 || path}](${url(path)})${describe(path).description ? `: ${describe(path).description}` : ''}`;
  const named = (path) => toolNames.get(path) ?? hubNames.get(path) ?? entry.get(path)?.h1;

  const summary = `${oneLine(siteDescription)} Each calculation method is explained on the site.`;
  const head = `# ${siteName}\n\n> ${summary}\n`;

  const sections = (line, optionalLines) => {
    const out = [
      ['Tools', toolPaths.map((p) => line(p, p === '/tools' ? 'All tools' : named(p)))],
      ['Tool categories', hubPaths.map((p) => line(p, named(p)))],
      ['Reference and charts', referencePaths.map((p) => line(p, named(p)))],
      ['How the site works', howPaths.map((p) => line(p, named(p)))],
      ...orderedCategories.map((id) => [`Articles: ${labelOf(id)}`, articleGroups.get(id).sort((a, b) => b.date.localeCompare(a.date) || a.path.localeCompare(b.path)).map((a) => line(a.path, named(a.path)))]),
      ['Optional', optionalLines],
    ];
    return out.filter(([, lines]) => lines.length).map(([h, lines]) => `## ${h}\n\n${lines.join('\n')}\n`).join('\n');
  };

  const fileLines = files.map((f) => `- [${f.name}](${siteUrl}${f.path}): ${f.description}`);
  const familyLines = families.map(({ members }) => {
    const first = entry.get(members[0]);
    const label = oneLine(first.eyebrow ?? first.h1);
    return `- [${label}: all ${members.length} pages](${url(members[0])}): from ${members[0]} to ${members[members.length - 1]}; the first is "${oneLine(first.h1)}"`;
  });

  const llms = `${head}\n${sections(brief, [...restPaths.map((p) => brief(p, named(p))), ...familyLines, ...fileLines])}`;
  const full = `${head}\nThe complete list of indexable pages, each with its title and description. The short version is ${siteUrl}/llms.txt.\n\n${sections(titled, [...restPaths.map(titled), ...familyPages.map((p) => titled(p.path)), ...fileLines])}`;

  // Last check: every link in either file is a page of the manifest or one of the named files.
  const allowed = new Set([...entry.keys(), ...files.map((f) => f.path)]);
  for (const text of [llms, full]) {
    for (const m of text.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
      if (!m[1].startsWith(siteUrl)) throw new Error(`llms: ${m[1]} is not on the site`);
      const path = m[1].slice(siteUrl.length);
      if (!allowed.has(path)) throw new Error(`llms: ${path} is not in the pages manifest`);
    }
  }
  return { llms, full };
}
