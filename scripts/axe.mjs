// Accessibility check with axe-core (WCAG 2.2 A/AA rules) against a served build:
//   npx vite preview --port 4173 --strictPort      (in one terminal)
//   node scripts/axe.mjs http://localhost:4173      (in another)
// Prints every violation. Exits 1 only for impacts listed in FAIL_ON, so known issues can be
// fixed page by page (Phase 8) while new critical ones still stop the build.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { chromium } from 'playwright-core';

const BASE = (process.argv[2] ?? 'http://localhost:4173').replace(/\/$/, '');
const OUT = process.argv[3]; // optional: write the full report as JSON here
const FAIL_ON = new Set(['critical']);
const PAGES = ['/', '/tools', '/tools/category/numerology', '/tools/life-path', '/tools/numerology', '/tools/numerology?view=date', '/tools/mobile-numerology', '/tools/sadhana', '/tools/nakshatra', '/tools/planetary-hours', '/tools/astrology',
  '/tools/panchang', '/tools/vrat-calendar', '/blog/best-time-to-meditate-morning-vs-evening',
  // An article with tables (one scrolls sideways) and a sources list.
  '/blog/pradosh-vrat-guide', '/about', '/contact',
  '/privacy-policy', '/how-we-calculate',
  // The other tools, as they first appear.
  '/tools/kundali-matching', '/tools/chaldean', '/tools/tarot', '/tools/vastu', '/tools/biorhythm', '/tools/crystals', '/tools/yantra', '/tools/planet-mandala',
  '/tools/tratak', '/tools/pranayama', '/tools/kundalini', '/tools/mantra-timer', '/tools/urdhva', '/tools/soundbath', '/tools/chakra-frequency-player',
  '/tools/chakra-assessment', '/tools/puja-aarti', '/blog',
  // Reference pages: one of each kind.
  '/numerology', '/numerology/mulank-5', '/numerology/bhagyank-7', '/numerology/mulank-4-bhagyank-8', '/numerology/missing-number-5', '/numerology/repeated-number-1',
  '/numerology/name-number-23', '/numerology/chaldean-compound-numbers', '/numerology/number-compatibility-chart', '/numerology/mobile-number-pair-chart',
  '/numerology/personal-year-2027', '/numerology/kua-number', '/calendar', '/calendar/ekadashi-2027', '/calendar/january-2027',
  // Added in December 2026: the grid-lines page, the nakshatra family, the city panchang family and the editorial policy.
  '/numerology/lo-shu-grid-planes', '/nakshatra', '/nakshatra/pushya', '/panchang', '/panchang/delhi', '/editorial-policy'];

// Pages whose results only appear after input: fill the form so the results are checked too.
const PREPARE = {
  // The Numerology Calculator: a full report (name, gender and mobile number) and a date-only one. Every tab of each is opened and checked below.
  '/tools/numerology': async (page) => {
    await page.fill('#loshu-name', 'Asha Rao');
    await page.fill('#loshu-mobile', '98171 45678');
    await page.selectOption('select[aria-label="Day"]', '14');
    await page.selectOption('select[aria-label="Month"]', '6');
    await page.selectOption('select[aria-label="Year"]', '1985');
    await page.selectOption('#loshu-gender', 'male');
    await page.getByRole('button', { name: 'Show my numbers' }).click();
    await page.waitForSelector('#tool table', { timeout: 10000 });
  },
  '/tools/numerology?view=date': async (page) => {
    await page.selectOption('select[aria-label="Day"]', '15');
    await page.selectOption('select[aria-label="Month"]', '8');
    await page.selectOption('select[aria-label="Year"]', '1990');
    await page.getByRole('button', { name: 'Show my numbers' }).click();
    await page.waitForSelector('#tool table', { timeout: 10000 });
  },
  '/tools/mobile-numerology': async (page) => {
    await page.fill('#mobile-number', '98171 45678');
    await page.selectOption('select[aria-label="Day"]', '14');
    await page.selectOption('select[aria-label="Month"]', '6');
    await page.selectOption('select[aria-label="Year"]', '1985');
    await page.getByRole('button', { name: 'Read this number' }).click();
    await page.waitForSelector('[data-testid="mobile-compatibility"]', { timeout: 10000 });
    await page.waitForTimeout(1200);
  },
  '/tools/life-path': async (page) => {
    await page.selectOption('select[aria-label="Day"]', '15');
    await page.selectOption('select[aria-label="Month"]', '8');
    await page.selectOption('select[aria-label="Year"]', '1990');
    await page.getByRole('button', { name: 'Show my Life Path' }).click();
    await page.waitForTimeout(800);
  },
  '/tools/astrology': async (page) => {
    await page.selectOption('select[aria-label="Day"]', '20');
    await page.selectOption('select[aria-label="Month"]', '3');
    await page.selectOption('select[aria-label="Year"]', '1988');
    await page.fill('#ast-time', '02:00');
    await page.fill('#ast-place', 'Kolkata');
    await page.waitForSelector('#ast-place-opt-0', { timeout: 10000 });
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: /cast my chart/i }).click();
    await page.waitForTimeout(1000);
  },
};
/** Pages whose report is in tabs: each tab is opened and checked on its own, at phone width and at laptop width. */
const TABBED = new Set(['/tools/numerology', '/tools/numerology?view=date']);
const WIDTHS = [{ width: 390, height: 844 }, { width: 1440, height: 900 }];
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const axeSource = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

async function launch() {
  try { return await chromium.launch({ channel: 'chrome' }); } catch { return chromium.launch(); }
}

const browser = await launch();
// Reduced motion: entrance animations finish at once, so contrast is measured on the final colours.
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const page = await context.newPage();
const report = [];

const run = async (label) => {
  if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ content: axeSource });
  const { violations } = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
  report.push({ path: label, violations: violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, sample: v.nodes[0]?.target.join(' ') })) });
};

for (const path of PAGES) {
  for (const size of TABBED.has(path) ? WIDTHS : WIDTHS.slice(0, 1)) {
    await page.setViewportSize(size);
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(1500);
    if (PREPARE[path]) await PREPARE[path](page);
    if (!TABBED.has(path)) { await run(path); continue; }
    const names = (await page.getByRole('tab').allInnerTexts()).map((t) => t.trim());
    for (const name of names) {
      await page.getByRole('tab', { name, exact: true }).click();
      await page.waitForTimeout(300);
      await run(`${path} · ${name} · ${size.width}px`);
    }
  }
}
await browser.close();

let failing = 0;
for (const { path, violations } of report) {
  console.log(`\n${path} — ${violations.length ? `${violations.length} rule(s) violated` : 'no violations'}`);
  for (const v of violations) {
    const fail = FAIL_ON.has(v.impact);
    if (fail) failing++;
    console.log(`  ${fail ? '✗' : '!'} [${v.impact}] ${v.id} ×${v.nodes} — ${v.help}${v.sample ? ` (e.g. ${v.sample})` : ''}`);
  }
}
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ base: BASE, date: new Date().toISOString(), report }, null, 2) + '\n');

const byImpact = {};
for (const v of report.flatMap((r) => r.violations)) byImpact[v.impact] = (byImpact[v.impact] ?? 0) + 1;
console.log(`\n[axe] ${PAGES.length} pages; violations by impact: ${JSON.stringify(byImpact)}; failing (${[...FAIL_ON].join(', ')}): ${failing}`);
process.exitCode = failing ? 1 : 0;
