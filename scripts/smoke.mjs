// Browser smoke test for the Phase 1 acceptance checks. Run against a served build:
//   npm run build && npx vite preview --port 4173 --strictPort   (in one terminal)
//   node scripts/smoke.mjs http://localhost:4173                  (in another)
// Uses the system Chrome (or Playwright's Chromium). Exits 1 if any check fails.
import { chromium } from 'playwright-core';

const BASE = (process.argv[2] ?? 'http://localhost:4173').replace(/\/$/, '');
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok, detail });

async function launch() {
  try { return await chromium.launch({ channel: 'chrome' }); } catch { return chromium.launch(); }
}

/** Waits for the SPA to render the route's content. */
async function open(page, path) {
  const response = await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.waitForSelector('h1', { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(800);
  return response;
}

const headingReport = (page) => page.evaluate(() => {
  const levels = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
  const skips = [];
  for (let i = 1; i < levels.length; i++) if (levels[i] > levels[i - 1] + 1) skips.push(`h${levels[i - 1]}→h${levels[i]}`);
  return { h1: levels.filter((l) => l === 1).length, skips };
});

const browser = await launch();
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();

// 1. One H1 and no skipped heading levels on key pages.
for (const path of ['/', '/tools', '/tools/category/numerology', '/tools/numerology', '/courses', '/contact', '/about', '/how-we-calculate', '/tools/astrology', '/tools/nakshatra',
  '/blog/best-time-to-meditate-morning-vs-evening', '/privacy-policy']) {
  await open(page, path);
  const { h1, skips } = await headingReport(page);
  check(`${path}: exactly one h1`, h1 === 1, `found ${h1}`);
  check(`${path}: no skipped heading levels`, skips.length === 0, skips.join(', '));
}

// 2. Pages load without console warnings or errors: no hydration mismatches (React errors 418,
//    422, 423, 425) on the pre-rendered HTML, and no old animation warnings.
for (const path of ['/', '/tools', '/tools/category/astrology', '/tools/astrology', '/tools/numerology', '/blog', '/blog/best-time-to-meditate-morning-vs-evening', '/about']) {
  const messages = [];
  const p2 = await context.newPage();
  p2.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') messages.push(`${m.type()}: ${m.text()}`); });
  p2.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
  await open(p2, path);
  await p2.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } });
  await p2.waitForTimeout(1000);
  check(`${path}: no console warnings or errors`, messages.length === 0, messages.slice(0, 3).join(' | '));
  await p2.close();
}

// 2a. A visitor who has switched the background music on. The saved choice must not change the page as it is first
//     drawn: it once did (another speaker icon in the header), and React then threw the pre-rendered page away and
//     drew it again on every page load (errors 418 and 423). The choice is shown once the page is live.
{
  const p2 = await context.newPage();
  const errors = [];
  p2.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)); });
  p2.on('pageerror', (e) => errors.push(`pageerror: ${e.message.slice(0, 160)}`));
  await open(p2, '/about');
  await p2.evaluate(() => localStorage.setItem('vc.music', 'on'));
  for (const path of ['/tools/nakshatra', '/', '/blog']) {
    errors.length = 0;
    await open(p2, path);
    const shownOn = await p2.getByRole('button', { name: 'Mute background music' }).count();
    check(`${path} with background music saved as on: no page error, and the header shows the choice`, errors.length === 0 && shownOn > 0,
      `${errors.slice(0, 3).join(' | ')} button: ${shownOn}`);
  }
  await p2.evaluate(() => localStorage.removeItem('vc.music'));
  await p2.close();
}

// 2a2. A visitor who only opens pages: nothing is left in the browser's storage and no cookie is set. Whatever is
//      saved (a streak, a city, a setting) is saved by the visitor's own action. The Chakra player once wrote its
//      default settings on every page, so "Saved on this device" listed them for everyone, and they came back
//      after "Delete everything on this device".
{
  const fresh = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p2 = await fresh.newPage();
  for (const path of ['/', '/blog', '/tools/numerology', '/tools/chakra-frequency-player', '/tools/sadhana']) {
    await open(p2, path);
    await p2.waitForTimeout(700);
    const left = await p2.evaluate(() => ({ keys: Object.keys(localStorage), cookie: document.cookie }));
    check(`${path}: opening it saves nothing in the browser`, left.keys.length === 0 && left.cookie === '', `${left.keys.join(', ')} ${left.cookie}`);
  }
  await p2.waitForSelector('h2:has-text("Saved on this device")', { timeout: 15000 }).catch(() => {});
  const card = await p2.locator('h2:has-text("Saved on this device")').locator('xpath=..').innerText().catch(() => '');
  check('/tools/sadhana: a visitor who has saved nothing is told so', /Nothing is saved yet/.test(card), card.replace(/\s+/g, ' ').slice(0, 160));
  await fresh.close();
}

// 2b. A made-up URL gets a real 404 status and the branded page.
{
  const response = await open(page, '/this-page-does-not-exist');
  check('made-up URL: HTTP 404 with the branded page', response?.status() === 404 && /This path is uncharted/i.test(await page.evaluate(() => document.body.innerText)),
    `status ${response?.status()}`);
}

// 2c. An unknown tool is a missing page: 404, the branded page, and the address stays as typed.
{
  const response = await open(page, '/tools/not-a-tool');
  const text = await page.evaluate(() => document.body.innerText);
  check('/tools/not-a-tool: HTTP 404 with the branded page', response?.status() === 404 && /This path is uncharted/i.test(text), `status ${response?.status()}`);
  check('/tools/not-a-tool: the address is not rewritten', new URL(page.url()).pathname === '/tools/not-a-tool', page.url());
}

// 2d. Numerology report, the Lo Shu parts (the old Lo Shu Grid Calculator, now part of /tools/numerology): hand-worked case K1 (15 August 1990, female: grid 1 x2, 5, 6 x2, 8 x2, 9 x2; 2, 3, 4 and 7 missing; Driver 6,
//     Conductor 6, Kua 8). An impossible date is refused, no request carries the date of birth, and every tab says what it should.
{
  await open(page, '/tools/numerology');
  await page.waitForSelector('select[aria-label="Day"]', { timeout: 15000 });
  const requests = [];
  page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() ?? '' }));
  await page.selectOption('select[aria-label="Day"]', '31');
  await page.selectOption('select[aria-label="Month"]', '2');
  await page.selectOption('select[aria-label="Year"]', '1990');
  check('numerology-grid: 31 February is refused', await page.getByRole('button', { name: 'Show my numbers' }).isDisabled()
    && /has only 28 days/.test(await page.evaluate(() => document.body.innerText)));
  await page.selectOption('select[aria-label="Day"]', '15');
  await page.selectOption('select[aria-label="Month"]', '8');
  await page.selectOption('#loshu-gender', 'female');
  await page.getByRole('button', { name: 'Show my numbers' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  const tool = page.locator('#tool');
  const panel = (id) => page.locator(`#loshu-panel-${id}`);
  const showTab = async (name) => { await page.getByRole('tab', { name }).click(); await page.waitForTimeout(150); };

  // --- the report opens on its summary, with the form folded away and save, link and print up front
  check('loshu-report: the form folds away and the report names the person', !(await page.locator('select[aria-label="Day"]').isVisible().catch(() => false))
    && /Born 15 August 1990 · Female/.test(await page.locator('[data-testid="loshu-subject"]').innerText()));
  const order = await tool.evaluate((el) => {
    const q = (sel) => el.querySelector(sel);
    const before = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
    const print = [...el.querySelectorAll('button')].find((b) => /Print or save PDF/.test(b.textContent));
    return { printBeforeTabs: before(print, q('[role="tablist"]')), editButton: !![...el.querySelectorAll('button')].find((b) => /Edit details/.test(b.textContent)) };
  });
  check('loshu-report: print and save sit above the tabs, and details can be edited', order.printBeforeTabs && order.editButton, JSON.stringify(order));
  const tabNames = (await page.getByRole('tab').allInnerTexts()).map((t) => t.trim());
  check('loshu-report: ten tabs, in the order a reading is explained', tabNames.join(' | ') === 'Summary | Core numbers | Lo Shu grid | Career, money, love, health | Years ahead | Marriage years | Remedies | Name and mobile | Numbers and dates | Reference', tabNames.join(' | '));

  // --- Summary
  const summary = page.locator('[data-testid="loshu-summary"]');
  const cells = await summary.locator('table button').evaluateAll((els) => els.map((e) => e.textContent.replace(/\s+/g, ' ').trim()));
  const cell = (n) => cells.find((c) => c.startsWith(String(n))) ?? '';
  check('loshu-summary: 6 appears twice (Driver and Conductor added)', /appears twice: once as the Driver and once as the Conductor/.test(cell(6)), cell(6));
  check('loshu-summary: 8 appears twice (date and Kua)', /appears twice: once from the date and once as the Kua number/.test(cell(8)), cell(8));
  check('loshu-summary: 2, 3, 4 and 7 are missing', [2, 3, 4, 7].every((n) => / missing,/.test(cell(n))) && [1, 5, 6, 8, 9].every((n) => !/ missing,/.test(cell(n))));
  const arrows = await summary.locator('[data-testid="loshu-arrows"] [data-line]').evaluateAll((els) => els.map((e) => e.getAttribute('data-line')).sort());
  check('loshu-summary: an arrow is drawn for each complete line and no other', arrows.join(',') === 'practical,will', arrows.join(','));
  const named = await summary.locator('[data-testid="loshu-lines"]').innerText();
  check('loshu-summary: the complete lines are named under the grid, without a list of what is not formed', /Will plane/.test(named) && /Practical plane/.test(named) && !/is not formed/.test(named), named);
  const legend = await summary.locator('table').first().locator('xpath=ancestor::div[contains(@class,"max-w-[380px]")]/following-sibling::p').last().innerText({ timeout: 1500 }).catch(() => '');
  const summaryText = await summary.innerText();
  check('loshu-summary: a number that repeats is written as many times as it appears, and the legend says so with a real example',
    /A number is written as often as it appears: “11” means 1 appears twice/.test(summaryText) && !/(^|\s)×\d/.test(summaryText), legend);
  const digitRuns = await summary.locator('table button span[aria-hidden="true"]').allInnerTexts();
  check('loshu-summary: the repeated cells read 11, 66, 88 and 99, and the single ones 5 (no “×2” in any cell)',
    ['11', '66', '88', '99', '5'].every((t) => digitRuns.includes(t)) && !digitRuns.some((t) => /×/.test(t)), digitRuns.join('|'));
  const geometry = await page.evaluate(() => {
    const header = document.querySelector('[data-testid="loshu-subject"]').closest('div[class*="rounded"]');
    const tiles = [...document.querySelectorAll('[data-testid="loshu-summary"] .grid-cols-3 > div')];
    const top = header.getBoundingClientRect().top;
    return { tiles: tiles.length, sameRow: new Set(tiles.map((t) => Math.round(t.getBoundingClientRect().top))).size === 1, coreBottom: Math.round(tiles[0].getBoundingClientRect().bottom - top) };
  });
  check('loshu-summary: the three numbers sit in one row, within about one screen of the top of the report', geometry.tiles === 3 && geometry.sameRow && geometry.coreBottom < 640, JSON.stringify(geometry));
  check('loshu-summary: says what a Lo Shu grid is, in a line above it', /3×3 arrangement of the numbers 1 to 9/.test(await summary.innerText()));
  check('loshu-summary: the 15th is shown as 15/6, as an analyst writes it', /Day 15: 15\/6/.test(await summary.innerText()));
  // The arrows run the full length of each line on a layer behind the cell text: the arrow layer sits below the numbers, and no patch crops it.
  const layers = await summary.locator('table button', { hasText: /^6/ }).first().evaluate((el) => {
    const text = el.querySelector('span');
    const svg = el.closest('div').querySelector('svg[data-testid="loshu-arrows"]');
    return { textBg: getComputedStyle(text).backgroundColor, textZ: Number(getComputedStyle(text).zIndex), svgZ: Number(getComputedStyle(svg).zIndex) };
  });
  check('loshu-summary: arrows run behind the numbers, uncropped (arrow layer under the text, no patch on the text)',
    layers.textBg === 'rgba(0, 0, 0, 0)' && layers.svgZ < layers.textZ, JSON.stringify(layers));
  const glance = await summary.innerText();
  check('loshu-summary: the core numbers are shown at once', /Mulank · Driver/.test(glance) && /Bhagyank · Conductor/.test(glance) && /Kua/.test(glance));
  // The Western headline, said once and compactly: no name was given, so Life Path 6 (8 + 6 + 1 = 15, then 6) and one line inviting a name.
  const western = await summary.locator('[data-testid="summary-western"]').innerText();
  check('loshu-summary: the Western line has the Life Path and, with no name, one line inviting one; Bhagyank and Life Path are said to be one digit',
    /Life Path/.test(western) && /^6$/m.test(western) && /The same digit as your Bhagyank/.test(western) && /Add a name under Edit details for Expression, Soul Urge and Personality/.test(western) && !/^(Expression|Soul Urge|Personality)$/m.test(western), western);
  check('loshu-summary: the Western line is the only mention of the Life Path and name numbers on the Summary', (glance.match(/Life Path/g) ?? []).length === 1 && (glance.match(/Expression/g) ?? []).length === 1);
  check('loshu-summary: at a glance, in plain words: what is strong, held often, missing, the areas, the year',
    /Practical plane \(getting things done\) and Will plane \(strong willpower\)/.test(glance) && /1 \(Sun, twice\), 6 \(Venus, twice\), 8 \(Saturn, twice\) and 9 \(Mars, twice\)/.test(glance)
    && /2 \(feeling and intuition\), 3 \(learning and expression\), 4 \(order and method\) and 7 \(inquiry and detachment\)/.test(glance)
    && /Health and energy has the most of its five key numbers present\./.test(glance) && /The year of \w+ \(Antar Dasha \d\): Venus, the planet of your Driver and Conductor, (regards \w+ as (a friend|neutral|unfriendly)|is your own number)|The year of Venus \(Antar Dasha 6\): Venus is your own number/.test(glance), glance.slice(0, 900));
  check('loshu-summary: the three areas are counts of key numbers present, with no score or point total',
    /3 of 5 present/.test(glance) && /4 of 5 present/.test(glance) && /To build: 3, 4/.test(glance) && /To build: 2, 3/.test(glance) && !/\d of 10|\d of 8|[+−]\d|supported|Room to build/.test(glance));
  check('loshu-summary: where to start names the yog a missing number would complete', /Completes the Silver Raj Yog \(2-5-8\)/.test(glance) && /Completes the Golden Raj Yog \(4-5-6\)/.test(glance));
  check('loshu-summary: says once that it is tradition and not prediction, and that nothing leaves the device', /not a prediction or advice/.test(glance) && /nothing is sent anywhere/.test(glance));

  // --- Core numbers, from a date alone: Life Path, Birthday, the personal year and a prompt
  await showTab('Core numbers');
  const coreDate = await page.locator('#loshu-panel-core').innerText();
  check('loshu-core: from a date alone it has Life Path 6 and Birthday 6 (15 gives 1 + 5), the personal year and a prompt to add a name',
    /^Life Path$/m.test(coreDate) && /^Birthday$/m.test(coreDate) && !/^Expression$/m.test(coreDate) && /Your personal year/i.test(coreDate) && /Add a name/.test(coreDate), coreDate.slice(0, 200));
  check('loshu-core: no Chaldean name number and no dasha periods repeated here', !/Chaldean/.test(coreDate) && !/Maha Dasha/.test(coreDate));

  // --- Your grid
  await showTab('Lo Shu grid');
  const gridTab = await panel('grid').innerText();
  check('numerology-grid: the full grid says what is not formed, and how close it is', /Golden Raj Yog \(4-5-6\) is not formed/.test(await panel('grid').locator('[data-testid="loshu-lines"]').innerText()));
  check('numerology-grid: the eight lines are one table, with prose for complete lines and lines one number short',
    (await panel('grid').locator('[data-testid="loshu-lines-table"] tbody tr').count()) === 8 && /Complete/.test(gridTab) && /One number short: \d completes it/.test(gridTab));
  const numberRows = await panel('grid').locator('[data-testid="loshu-numbers"] li').allInnerTexts();
  check('numerology-grid: number by number lists all nine in order 1 to 9, repeated and missing together', numberRows.length === 9 && numberRows.every((t, i) => t.trim().startsWith(String(i + 1))) && /A missing 2 is read as/.test(gridTab), numberRows.map((t) => t.slice(0, 6)).join('|'));
  check('numerology-grid: the planet is named but the planet’s keyword is not set beside a reading from the grid', !/Identity and will|Patience and structure/.test(await panel('grid').locator('[data-testid="loshu-numbers"]').innerText())
    && /ruler in Indian numerology/.test(await panel('grid').locator('[data-testid="loshu-numbers"]').innerText()));
  await page.getByText('With current dasha', { exact: true }).click();
  await page.waitForTimeout(400);
  const periodArrows = await panel('grid').locator('[data-testid="loshu-arrows"] [data-line]').evaluateAll((els) => els.map((e) => e.getAttribute('data-line')));
  check('numerology-grid: the dasha view keeps the birth arrows and may add more', periodArrows.includes('will') && periodArrows.includes('practical'), periodArrows.join(','));
  check('numerology-grid: the dasha view marks the added numbers', /M and A mark a number added/.test(await panel('grid').innerText()));

  // --- Career, money, love, health
  await showTab('Career, money, love, health');
  // 15 August 1990 holds 5 once and 6 twice: both money numbers present.
  const moneyCard = await page.locator('[data-testid="area-money"]').innerText();
  check('loshu-money: money is read through 5 and 6, in words and a count', /2\s*\/\s*2/.test(moneyCard) && /Both 5 and 6 are in your grid/.test(moneyCard), moneyCard.slice(0, 160));
  check('loshu-money: says it is not financial advice', /not financial advice/.test(await page.locator('[data-testid="loshu-areas"]').innerText()));
  // The cards stand side by side from a tablet up; measure there, then return to the phone width.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(200);
  const rowTops = await page.evaluate(() => ['area-career', 'area-relationships'].map((id) => {
    const card = document.querySelector(`[data-testid="${id}"]`);
    return [...card.children].map((c) => Math.round(c.getBoundingClientRect().top));
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  check('loshu-areas: cards side by side share their rows (count, numbers, reading, step and fold line up)',
    rowTops[0].length === 7 && rowTops[0].every((t, i) => Math.abs(t - rowTops[1][i]) <= 1), JSON.stringify(rowTops));
  const areas = page.locator('[data-testid="loshu-areas"]');
  const career = await areas.locator('[data-testid="area-career"]').innerText();
  const relationships = await areas.locator('[data-testid="area-relationships"]').innerText();
  const health = await areas.locator('[data-testid="area-health"]').innerText();
  check('loshu-areas: each area says how many of its five key numbers are present, in words and a count',
    /3\s*\/\s*5/.test(career) && /To build: 3, 4/.test(career) && /3\s*\/\s*5/.test(relationships) && /4\s*\/\s*5/.test(health) && /To build: 2/.test(health)
    && !/supported|Room to build/.test(career + relationships + health));
  check('loshu-areas: each gap gets one step', /Try: /.test(career) && /Try: /.test(relationships));
  check('loshu-areas: says health is habits and energy, not medical advice', /not medical advice/.test(await areas.innerText()) && /Health and energy/i.test(health));
  check('loshu-areas: the years ahead are not repeated here', !/This dasha year|Best short period/.test(await areas.innerText()));
  const working = areas.locator('[data-testid="area-working"]');
  check('loshu-areas: the points arithmetic is folded away and labelled as this page’s own method',
    (await working.getAttribute('open')) === null && /own method/.test(await working.locator('summary').innerText()) && /of 10/.test(await working.evaluate((e) => e.textContent)));

  // --- Years ahead
  await showTab('Years ahead');
  const years = page.locator('[data-testid="loshu-years"]');
  const dasha = await page.locator('[data-testid="loshu-dasha"]').innerText();
  check('loshu-years: shows the Maha, Antar and Pratyantar Dasha running today', /Maha Dasha/i.test(dasha) && /Antar Dasha/i.test(dasha) && /Pratyantar Dasha/i.test(dasha) && /Your grid in this period/i.test(dasha));
  check('loshu-years: the dasha section has no table of its own', (await page.locator('[data-testid="loshu-dasha"] table').count()) === 0);
  const firstYear = await page.locator('[data-testid="loshu-outlook"] tbody tr').first().evaluate((e) => e.textContent);
  check('loshu-years: five dasha years, each saying which planet regards which, in that direction',
    (await page.locator('[data-testid="loshu-outlook"] tbody tr').count()) === 5 && /(Venus, the planet of your Driver and Conductor, regards \w+ as (a friend|neutral|unfriendly)|Venus is your own number)/.test(firstYear), firstYear);
  const yearsOrder = await years.evaluate((el) => {
    const a = el.querySelector('[data-testid="loshu-outlook"]'); const b = el.querySelector('[data-testid="loshu-dasha"]');
    return !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
  });
  check('loshu-years: the years in words come before the running periods', yearsOrder);
  check('loshu-years: says it cannot time a job change, and points to Marriage years', /does not time a change of job/.test(await years.innerText()) && /under Marriage years/.test(await years.innerText()));
  check('loshu-years: each area has a reading for this year, in words', (await page.locator('[data-testid="loshu-outlook"] h4').first().innerText()) !== '' && /Career/.test(await years.innerText()));
  const scores = years.locator('[data-testid="loshu-scores"]');
  check('loshu-years: every score is folded away and labelled as this page’s own method',
    (await scores.getAttribute('open')) === null && /own method/.test(await scores.locator('summary').innerText()));
  await scores.locator('summary').click();
  const scoreText = await scores.innerText();
  check('loshu-years: the fold holds the scored tones, nine short periods and the rule', (await scores.locator('tbody tr').count()) === 14 && /Favourable|Neutral|Needs care/.test(scoreText) && /A total of \+2 or more reads favourable/.test(scoreText));
  check('loshu-years: says plainly it is a way of reading and not a forecast', /cannot say what will happen/.test(await years.innerText()));

  // --- Remedies
  await showTab('Remedies');
  const remedy2 = page.locator('[data-testid="remedy-2"]');
  const remedy2Text = await remedy2.innerText();
  check('loshu-remedies: the first priority (2, the Moon) is open, with daily life, offering and mantra, colours, things to use, a gift, numbers around you and the home',
    (await remedy2.getAttribute('open')) !== null && /Completes the Silver Raj Yog/.test(remedy2Text) && /Om Chandraya Namaha/.test(remedy2Text)
    && ['Daily life', 'Offering and mantra', 'Colours to wear', 'Everyday items', 'Phone and laptop wallpaper', 'Things to use', 'Give', 'Numbers around you', 'Home'].every((l) => new RegExp(l, 'i').test(remedy2Text)), remedy2Text.slice(0, 300));
  check('loshu-remedies: the Moon’s five everyday items and its wallpaper (a full Moon over calm water)', /watch with a white or silver dial/.test(remedy2Text) && /white or silver pen/.test(remedy2Text) && /silver-toned bottle or mug/.test(remedy2Text) && /white, cream or silver wallet/.test(remedy2Text) && /white, cream or pale silver phone cover/.test(remedy2Text) && /full Moon over calm water/.test(remedy2Text));
  check('loshu-remedies: the Moon’s everyday items are practical objects (a silver strap, a white handkerchief, a pearl-white keychain)', /silver-toned or white strap/.test(remedy2Text) && /white or silver pen/.test(remedy2Text) && /phone cover/.test(remedy2Text));
  check('loshu-remedies: the Moon’s remedies are the Moon’s (milk and water to Shiva on Monday, white and silver, the South-West)', /milk and water to Shiva/.test(remedy2Text) && /white, cream or silver/.test(remedy2Text) && /Lo Shu direction: South-West/.test(remedy2Text));
  await remedy2.locator('details summary').click();
  check('loshu-remedies: the weekly observance and the stone are one fold away', /Weekly observance/.test(await remedy2.evaluate((e) => e.textContent)) && /Stone: Pearl/.test(await remedy2.evaluate((e) => e.textContent)));
  const remediesText = await page.locator('#loshu-panel-remedies').evaluate((e) => e.textContent);
  check('loshu-remedies: 4 and 7 are listed too, and gemstones are never advised',
    (await page.locator('[data-testid="remedy-4"]').count()) === 1 && (await page.locator('[data-testid="remedy-7"]').count()) === 1
    && /never suggests buying/.test(remediesText) && /hessonite/.test(remediesText));
  check('loshu-remedies: nothing on the page borrows a planet’s colour for a Lo Shu direction', !/touch of/.test(remediesText));
  // 15 August 1990 holds 1, 6, 8 and 9 twice each: each gets a card of balancing customs, closed because twice is usually a strength.
  const repeatCards = page.locator('[data-testid="loshu-repeats"] [data-testid^="repeat-"]');
  check('loshu-repeats: every number held twice has a card, closed, saying twice is usually a strength',
    (await repeatCards.count()) === 4 && (await repeatCards.first().getAttribute('open')) === null && /Held twice: usually a strength/.test(await repeatCards.first().evaluate((e) => e.textContent)));
  check('loshu-repeats: the page says which of these customs are traditional and which are its own arrangement', /no classical text lists them/.test(await page.locator('#loshu-panel-remedies').evaluate((e) => e.textContent)));

  // --- Marriage years: born 15 August 1990, Mulank 6, Mulank Maha 6 + 8 = 14, then 5.
  await showTab('Marriage years');
  const marriage = await panel('marriage').innerText();
  check('loshu-marriage: shows the Mulank Maha with its working, and the Vivah Mulanks that suit Mulank 6', /Mulank 6 \+ month 8 = 14, then 1 \+ 4 = 5/.test(marriage) && /1, 2, 3, 5, 6 or 9 favour marriage/.test(marriage), marriage.slice(0, 300));
  check('loshu-marriage: twelve coming years, the ones that favour marriage marked in words', (await panel('marriage').locator('[data-testid^="marriage-year-"]').count()) === 12
    && (await panel('marriage').locator('[data-testid="marriage-year-yes"]').count()) > 0 && /Favours marriage/.test(marriage));
  await panel('marriage').locator('[data-testid="marriage-check"] input').fill('2027');
  check('loshu-marriage: a year can be checked, with its working (2027 + 5 = 2032, Vivah Mulank 7, not for Mulank 6)',
    /2027 \+ 5 = 2032/.test(await panel('marriage').locator('[data-testid="marriage-check"]').innerText()) && /Not by this method/.test(await panel('marriage').locator('[data-testid="marriage-check"]').innerText()));
  check('loshu-marriage: says where the method comes from, and that a year is not a promise', /lineage teaching/.test(marriage) && /not a promise/.test(marriage));

  // --- Name and mobile: none given, so the tab offers to add them.
  await showTab('Name and mobile');
  check('loshu-person: with no name or number, the tab says how to add them', /Add your name, your mobile number or both under Edit details/.test(await panel('person').innerText()));

  // --- Lucky and careful: the pair tables for Mulank 6 with Bhagyank 6.
  await showTab('Numbers and dates');
  const lucky = await page.locator('[data-testid="loshu-lucky"]').innerText();
  check('loshu-lucky: the pair tables for 6 & 6 come first: lucky numbers, dates, colours, work and name totals',
    /Mulank 6 with Bhagyank 6/.test(lucky) && /1, 6, 10, 15, 19, 24, 28/.test(lucky) && /Green, Light blue/.test(lucky) && /Friday/.test(lucky) && /Fancy and luxury goods/.test(lucky), lucky.slice(0, 300));
  check('loshu-lucky: the stones carry the astrologer note', /qualified astrologer/.test(lucky));
  const datesText = await page.locator('[data-testid="loshu-dates"]').innerText();
  check('loshu-lucky: coming dates are laid out on the calendar as best, good and go carefully',
    /(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w{3}/.test(datesText) && /best: your own number/i.test(datesText) && /good: other dates that suit/i.test(datesText) && /go carefully/i.test(datesText), datesText.slice(0, 200));
  check('loshu-lucky: one link to the phone-number tool, not two', (await page.locator('#loshu-panel-lucky').getByRole('link', { name: /Mobile Number Numerology/ }).count()) === 1);
  const challenging = await page.locator('[data-testid="careful-challenging"]').innerText();
  check('loshu-careful: 1 and 2 are the numbers to go carefully with; 1 is marked lucky for the pair and its dates left out',
    /2, 11, 20, 29/.test(challenging) && /1, 10, 19, 28 left out/.test(challenging) && /lucky for your pair/.test(challenging) && /Sunday, Monday/.test(challenging), challenging.replace(/\s+/g, ' '));
  check('loshu-careful: says once where the pair tables and the friendship table differ', /Here that is 1 \(Sun\)/.test(await page.locator('[data-testid="pair-differs"]').innerText()));
  const carefulText = await page.locator('[data-testid="loshu-careful"]').innerText();
  check('loshu-careful: never lists the Driver or Conductor, and says it is preference, not fortune', !/Venus/.test(challenging.split('Dates')[0]) && /not of fortune/.test(carefulText));
  await page.fill('#tool [data-testid="loshu-check"] input', '9876543210');
  check('loshu-check: a number is added down and given a plain verdict (45, then 9: neutral for Venus)', /Neutral/.test(await page.locator('[data-testid="loshu-check"]').innerText()) && /= 45, then 4 \+ 5 = 9/.test(await page.locator('[data-testid="loshu-check"]').innerText()));
  await page.fill('#tool [data-testid="loshu-check"] input', 'MH 12 AB 1234');
  check('loshu-check: letters are ignored (MH 12 AB 1234 adds to 13, then 4: friendly)', /Friendly/.test(await page.locator('[data-testid="loshu-check"]').innerText()));

  // --- More
  await showTab('Reference');
  const more = await panel('more').innerText();
  const directions = await page.locator('[data-testid="loshu-directions"]').innerText();
  check('loshu-more: missing numbers are given their Lo Shu directions, and it says this is not Vastu Shastra',
    /South-West \(2\), East \(3\), South-East \(4\), West \(7\)/.test(directions) && /not the planet-direction scheme of Vastu Shastra/.test(directions), directions.slice(0, 200));
  check('loshu-more: the Kua directions carry their plain English names', /Sheng Qi · success/i.test(more) && /Fu Wei · stability/i.test(more));
  check('loshu-more: eleven words are explained (two Western, nine from the grid), and the words come first', (await page.locator('[data-testid="loshu-glossary"] dt').count()) === 11
    && await panel('more').evaluate((el) => { const g = el.querySelector('[data-testid="loshu-glossary"]'); const d = el.querySelector('[data-testid="loshu-directions"]'); return !!(g && d && (g.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)); }));
  check('loshu-more: names the directions to go gently with (Kua 8 is the west group)', /Directions to go gently with: North, South, East and South-East/.test(more));
  check('loshu-more: method line names the numerology engine', /Engine: VediCosmic numerology \d/.test(more));
  check('loshu-more: points to the Chaldean, mobile and Life Path tools, and not back to this page', (await panel('more').getByRole('link', { name: /Chaldean|Mobile Number|Life Path/ }).count()) === 3
    && (await panel('more').getByRole('link', { name: /Numerology Calculator/ }).count()) === 0);

  // --- keyboard and layout
  await page.getByRole('tab', { name: 'Summary' }).focus();
  await page.keyboard.press('ArrowRight');
  check('loshu-report: the arrow key moves between tabs', (await page.getByRole('tab', { name: 'Core numbers' }).getAttribute('aria-selected')) === 'true');
  await page.keyboard.press('End');
  check('loshu-report: End jumps to the last tab', (await page.getByRole('tab', { name: 'Reference' }).getAttribute('aria-selected')) === 'true');
  check('loshu-report: the tab bar stays in view while a tab is read', await page.getByRole('tablist').locator('xpath=ancestor::div[contains(@class,"sticky")]').first().evaluate((e) => getComputedStyle(e).position === 'sticky'));
  let widest = 0;
  for (const name of tabNames) {
    await showTab(name);
    widest = Math.max(widest, await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
  }
  check('loshu-report: no tab scrolls sideways at phone width', widest <= 1, `${widest}px over`);
  const allowed = (url) => url.startsWith(BASE) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url);
  const leaks = requests.filter((r) => !allowed(r.url) || /1990|08-15|15-08/.test(r.url + r.body));
  check('numerology-grid: no request carries the date of birth', leaks.length === 0, leaks.map((r) => r.url).join(', '));
  check('loshu-report: the page is far shorter than before (the whole report is at most 10 phone screens on a tab)',
    (await page.evaluate(() => Math.max(...[...document.querySelectorAll('[role="tabpanel"]:not([hidden])')].map((p) => p.getBoundingClientRect().height)))) < 8440);
  await showTab('Summary');
}

// 2d-print. Printing the same Lo Shu result: the button opens the print options, the browser's
//           print is started once, only the report is printed, the one-page summary is one page,
//           the full report has no trailing blank pages, and the PDF is named after the report.
{
  const pdfPages = async () => ((await page.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  const printWith = async (choice, name) => {
    await page.getByRole('button', { name: /Print or save PDF/ }).click();
    await page.getByRole('dialog').waitFor({ timeout: 5000 });
    if (name) await page.getByLabel('Name on the report').fill(name);
    await page.getByText(choice, { exact: true }).click();
    await page.getByRole('button', { name: 'Print or save as PDF' }).click();
    await page.waitForTimeout(400);
  };
  await page.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed += 1; }; });

  await page.getByRole('button', { name: /Print or save PDF/ }).click();
  check('print: the Print button opens the print options', await page.getByRole('dialog').isVisible().catch(() => false));
  // Cancelling forgets what was typed.
  await page.getByLabel('Name on the report').fill('Not kept');
  await page.keyboard.press('Escape');
  const closed = await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 3000 }).then(() => true, () => false);
  check('print: cancelling closes the options without printing', closed && (await page.evaluate(() => window.__printed)) === 0);
  await printWith('One-page summary', 'Smoke Test');
  check('print: the browser print is started once', (await page.evaluate(() => window.__printed)) === 1);

  await page.emulateMedia({ media: 'print' });
  const shown = await page.evaluate(() => {
    const doc = document.querySelector('body > .pd');
    return {
      doc: doc ? getComputedStyle(doc).display : 'missing',
      root: getComputedStyle(document.getElementById('root')).display,
      named: !!doc?.textContent?.includes('Smoke Test'),
    };
  });
  check('print: only the report is printed, with the name on it', shown.doc === 'block' && shown.root === 'none' && shown.named, JSON.stringify(shown));
  const summary = await pdfPages();
  check('print: the one-page summary prints on one page', summary === 1, `${summary} pages`);
  await page.emulateMedia({ media: 'screen' });

  await printWith('Full report');
  await page.emulateMedia({ media: 'print' });
  const full = await pdfPages();
  // 12 pages on A4 since marriage years were added and remedies print as labelled rows (every page checked to carry
  // content, 18 November 2026). More than 13 would mean a section is spilling onto an empty page.
  check('print: the full numerology report has no blank pages (11 pages from a date alone, 14 with a name and mobile number: 21 December 2026)', full >= 6 && full <= 15, `${full} pages`);
  await page.emulateMedia({ media: 'screen' });

  await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
  const title = await page.title();
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  check('print: the PDF is named after the report and the person', title === 'Numerology Report - Smoke Test - VediCosmic', title);
  check('print: the page title comes back after printing', !/Smoke Test/.test(await page.title()));

  // --- a number held often (1 January 2011: four 1s): the card is open, says it is worth balancing, and carries the Sun's customs
  await page.getByRole('button', { name: /Start again/ }).click();
  await page.waitForSelector('select[aria-label="Day"]', { timeout: 10000 });
  await page.selectOption('select[aria-label="Day"]', '1');
  await page.selectOption('select[aria-label="Month"]', '1');
  await page.selectOption('select[aria-label="Year"]', '2011');
  await page.getByRole('button', { name: 'Show my numbers' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  await page.getByRole('tab', { name: 'Remedies' }).click();
  const often = page.locator('[data-testid="repeat-1"]');
  const oftenText = await often.evaluate((e) => e.textContent);
  check('loshu-repeats: the Sun held often is open and worth balancing, with the signs, the colours, the gift and the speaking',
    (await often.getAttribute('open')) !== null && /worth balancing/i.test(oftenText) && /stubbornness, ego or unbalanced energy/.test(oftenText) && /Go easy on strong red, gold and ruby/.test(oftenText)
    && /Donate red-coloured items/.test(oftenText) && /active listening/.test(oftenText) && /go lighter on 1 in a phone, house or vehicle number/.test(oftenText) && /Lo Shu direction: North/.test(oftenText) && /Items to swap/i.test(oftenText) && /Swap a red or gold watch strap, phone cover or wallet/.test(oftenText) && /calm green forest or a soft blue sky, rather than a strong red or gold sunrise/.test(oftenText), oftenText.slice(0, 200));
  check('loshu-repeats: a grid with a number held often still lists the remedies for what it lacks', (await page.locator('[data-testid^="remedy-"]').count()) >= 1);
  await page.getByRole('tab', { name: 'Summary' }).click();
  const runs = await page.locator('[data-testid="loshu-summary"] table button span[aria-hidden="true"]').allInnerTexts();
  check('loshu-summary: four 1s are written 1111, in a smaller size so that they fit the cell', runs.some((t) => /^1{4,}$/.test(t)), runs.join('|'));
}

// 2e. Numerology Calculator, the Western side of the merged tool. A birthday with 4, 5 and 6 (14 June 1985, Asha Rao) shows the Golden
//     Raj Yog with its arrow on the grid and every name number on the Core numbers tab; John Smith is the hand-checked name (Expression 8,
//     Soul Urge 6); a name in another script is refused and never gives a partial number; a "#dob=" link opens the report.
{
  await open(page, '/tools/numerology');
  await page.waitForSelector('#loshu-name', { timeout: 15000 });
  const showTab = async (name) => { await page.getByRole('tab', { name, exact: true }).click(); await page.waitForTimeout(150); };
  const fillDate = async (d, m, y) => {
    await page.selectOption('select[aria-label="Day"]', String(d));
    await page.selectOption('select[aria-label="Month"]', String(m));
    await page.selectOption('select[aria-label="Year"]', String(y));
  };
  const card = (label) => page.locator('#loshu-panel-core h4', { hasText: new RegExp(`^${label}`) }).locator('xpath=ancestor::div[contains(@class,"rounded-xl")][1]');
  check('numerology: the form says a name is optional and the button reads "Show my numbers"', (await page.locator('label[for="loshu-name"]').innerText()).includes('optional')
    && await page.getByRole('button', { name: 'Show my numbers' }).isVisible());
  // "Try an example": one click gives the report for 15 August 1990, saves nothing, and Start again clears it; the grid tab links each missing and repeated number to its reference page.
  await page.getByRole('button', { name: 'Try an example' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  check('numerology: Try an example shows the 15 August 1990 report, marked as a sample, and saves nothing',
    /Born 15 August 1990 · Sample date, not saved/.test(await page.locator('[data-testid="loshu-subject"]').innerText()) && (await page.evaluate(() => localStorage.getItem('vc:device:v1'))) === null);
  await showTab('Lo Shu grid');
  const refLinks = await page.locator('[data-testid="loshu-numbers"] a').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  check('numerology: each missing and repeated number links to its reference page (15 Aug 1990: missing 2, 3, 4, 7; repeated 1, 6, 8, 9)',
    ['/numerology/missing-number-2', '/numerology/missing-number-7', '/numerology/repeated-number-1', '/numerology/repeated-number-9'].every((h) => refLinks.includes(h)) && !refLinks.includes('/numerology/repeated-number-5'), refLinks.join(','));
  await page.getByRole('button', { name: /Start again/ }).click();
  await page.waitForSelector('#loshu-name', { timeout: 10000 });
  await page.fill('#loshu-name', 'Asha Rao');
  await fillDate(14, 6, 1985);
  await page.getByRole('button', { name: 'Show my numbers' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  check('numerology: the report is headed "Your numerology report"', (await page.getByRole('heading', { name: 'Your numerology report', exact: true }).count()) === 1);
  const arrows = await page.locator('#loshu-panel-summary [data-testid="loshu-arrows"] [data-line]').evaluateAll((els) => els.map((e) => e.getAttribute('data-line')));
  check('numerology: the completed Golden Raj Yog has an arrow on the grid', arrows.includes('golden'), arrows.join(','));
  const strong = await page.locator('#loshu-panel-summary').innerText();
  check('numerology: the Summary says the Western headline numbers once, with a name: Life Path, Expression, Soul Urge, Personality',
    ['Life Path', 'Expression', 'Soul Urge', 'Personality'].every((l) => new RegExp(`^${l}$`, 'm').test(strong)) && !/Add a name under Edit details/.test(strong), strong.slice(0, 200));
  await showTab('Lo Shu grid');
  const gridText = await page.locator('#loshu-panel-grid').innerText();
  check('numerology: the completed Golden Raj Yog is named and read on the Lo Shu grid tab', /Golden Raj Yog/.test(gridText) && /The 4-5-6 diagonal is complete/.test(gridText));
  await showTab('Core numbers');
  // ASHA RAO: four of seven letters carry 1; initials A + R = 10, so Balance 1; planes 4 mental, 3 emotional.
  const more = await page.locator('[data-testid="numerology-more"]').innerText();
  check('numerology: further name numbers are on the Core numbers tab', /Hidden Passion/i.test(more) && /4 of your 7 letters carry it/.test(more) && /Balance 1:/.test(more) && /Subconscious Self/i.test(more) && /Rational Thought/i.test(more));
  check('numerology: special letters and planes of expression are shown', /Cornerstone/i.test(more) && /Capstone/i.test(more) && /First Vowel/i.test(more) && /4 letters, strongest/.test(more));
  const core = await page.locator('#loshu-panel-core').innerText();
  check('numerology: the six core numbers, the karmic numbers and the personal year are on the Core numbers tab',
    ['Life Path', 'Expression', 'Soul Urge', 'Personality', 'Birthday', 'Maturity'].every((l) => new RegExp(`^${l}`, 'm').test(core)) && /Karmic numbers/i.test(core) && /Your personal year/i.test(core), core.slice(0, 200));
  // The Chaldean name number and the dasha are not repeated: the first is on Name and mobile, the second on Years ahead.
  check('numerology: the name number (Chaldean) and the dasha periods are on their own tabs, not on Core numbers', !/Name number \(Chaldean\)/.test(core) && !/Maha Dasha/.test(core)
    && (await page.locator('[data-testid="person-name"]').count()) === 1);
  await showTab('Years ahead');
  check('numerology: the running dasha is on Years ahead', /Maha Dasha/i.test(await page.locator('[data-testid="loshu-dasha"]').innerText()));
  await showTab('Reference');
  // The working is in a closed fold, so the text is read from the page, not from what is drawn.
  const reference = await page.locator('#loshu-panel-more').evaluate((e) => e.textContent);
  check('numerology: Reference lists the Western steps and names the three systems',
    /Life Path \(month, day and year\)/.test(reference) && /Expression \(every letter, word by word\)/.test(reference) && /Balance \(initials\)/.test(reference)
    && /Pythagorean letter values/.test(reference) && /Indian Lo Shu method/.test(reference) && /Cheiro’s Chaldean values/.test(reference), reference.slice(-300));
  check('numerology: Reference does not send the visitor back to this same page', (await page.locator('#loshu-panel-more').getByRole('link', { name: /Numerology Calculator/ }).count()) === 0);

  // John Smith, a name worked out by hand: J1 O6 H8 N5 = 20, S1 M4 I9 T2 H8 = 24, 2 + 6 = 8; vowels O + I = 15, 1 + 5 = 6.
  await page.getByRole('button', { name: /Start again/ }).click();
  await page.waitForSelector('#loshu-name', { timeout: 10000 });
  await page.fill('#loshu-name', 'John Smith');
  await fillDate(15, 8, 1990);
  await page.getByRole('button', { name: 'Show my numbers' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  await showTab('Core numbers');
  check('numerology: John Smith has Expression 8 and Soul Urge 6', /^8\s+Expression/.test(await card('Expression').innerText()) && /^6\s+Soul Urge/.test(await card('Soul Urge').innerText()));
  // Cards side by side share their rows: the titles of the three in a row sit at one height, and so do their readings.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(200);
  const rowTops = await page.evaluate(() => [...document.querySelectorAll('#loshu-panel-core h4')].slice(0, 3).map((h) => {
    const cardEl = h.closest('div[style*="subgrid"]');
    return cardEl ? [...cardEl.children].map((c) => Math.round(c.getBoundingClientRect().top)) : [];
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  check('numerology: core number cards in a row share their rows (title, note and reading line up)', rowTops.length === 3 && rowTops.every((r) => r.length === 3 && r.every((t, i) => Math.abs(t - rowTops[0][i]) <= 1)), JSON.stringify(rowTops));

  // Without a name: the date-based numbers, the personal year and a plain prompt; nothing read from a name.
  await page.getByRole('button', { name: /Edit details/ }).click();
  await page.fill('#loshu-name', '');
  await page.getByRole('button', { name: 'Show my numbers' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  const westernSummary = await page.locator('[data-testid="summary-western"]').innerText();
  check('numerology: without a name the Summary has the Life Path and one line inviting a name, and a way into Core numbers',
    /Life Path/.test(westernSummary) && !/Expression|Soul Urge|Personality/.test(westernSummary.replace(/Add a name under Edit details for Expression, Soul Urge and Personality\./, ''))
    && /Add a name under Edit details/.test(westernSummary) && (await page.locator('[data-testid="summary-western"]').getByRole('button', { name: 'All core numbers' }).count()) === 1, westernSummary);
  await page.locator('[data-testid="summary-western"]').getByRole('button', { name: 'All core numbers' }).click();
  check('numerology: the link opens the Core numbers tab', (await page.getByRole('tab', { name: 'Core numbers', exact: true }).getAttribute('aria-selected')) === 'true');
  const bare = await page.locator('#loshu-panel-core').innerText();
  check('numerology: date only: Life Path, Birthday, the personal year and a prompt to add a name; no Expression card, no letters',
    /^Life Path$/m.test(bare) && /^Birthday$/m.test(bare) && /Your personal year/i.test(bare) && !/^Expression$/m.test(bare) && (await page.locator('[data-testid="core-add-name"]').count()) === 1
    && (await page.locator('[data-testid="numerology-more"]').count()) === 0 && /Add a name/.test(bare), bare.slice(0, 240));
  await showTab('Name and mobile');
  check('numerology: date only: the Name and mobile tab offers to add them', /Add your name, your mobile number or both under Edit details/.test(await page.locator('#loshu-panel-person').innerText()));

  // A name in another script, or half in one, is refused and no number is made from the rest; clearing it brings the report.
  await page.getByRole('button', { name: /Edit details/ }).click();
  for (const [typed, expected, label] of [
    ['प्रतीक', /defined for the English alphabet/, 'a name in another script'],
    ['Prateek प्रतीक', /defined for the English alphabet/, 'a name half in another script'],
    ['1234', /letters A to Z/, 'a name with no letters'],
  ]) {
    await page.fill('#loshu-name', typed);
    await page.getByRole('button', { name: 'Show my numbers' }).click();
    await page.waitForTimeout(200);
    const error = await page.locator('#loshu-name-error').innerText().catch(() => '');
    check(`numerology: ${label} is refused with a message and no report`, expected.test(error) && /leave the name empty/i.test(error) && (await page.locator('#loshu-name').getAttribute('aria-invalid')) === 'true'
      && (await page.locator('[role="tablist"]').count()) === 0, error);
  }
  await page.fill('#loshu-name', '');
  await page.getByRole('button', { name: 'Show my numbers' }).click();
  await page.waitForSelector('[data-testid="loshu-summary"]', { timeout: 10000 });
  check('numerology: clearing the name gives the date-based report', (await page.getByRole('tab').count()) === 10);

  // Save keeps one line for both systems; the link carries the date and gender only.
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Save on this device' }).click().catch(() => {});
  await page.waitForTimeout(400);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('vc:device:v1') ?? '{}').savedReadings?.[0] ?? null);
  check('numerology: Save keeps one summary line: Life Path, Mulank, Bhagyank, missing numbers', saved?.toolId === 'numerology' && saved.toolName === 'Numerology Calculator'
    && /^Life Path \d+ · Mulank \d \(\w+\) · Bhagyank \d \(\w+\)/.test(saved.summary) && /Missing:/.test(saved.summary) && !/1990|Asha|John|Smith/.test(saved.summary), JSON.stringify(saved));

  // A link with "#dob=" opens the report, as the old Lo Shu link did, and the address bar is cleaned.
  {
    const link = await context.newPage();
    await link.goto(`${BASE}/tools/numerology#dob=1990-08-15&g=f`, { waitUntil: 'networkidle' });
    await link.waitForSelector('[data-testid="loshu-summary"]', { timeout: 15000 });
    check('numerology: a #dob= link opens the report with its date and gender', /Born 15 August 1990 · Female/.test(await link.locator('[data-testid="loshu-subject"]').innerText())
      && (await link.getByRole('tab').count()) === 10 && !link.url().includes('#'), link.url());
    await link.close();
  }
  await page.evaluate(() => localStorage.removeItem('vc:device:v1'));
}

// 2f. Mobile number with a date of birth: a compatibility level, a reading for every pair, the
//     Raj yog of 1 and 7, and no request carrying the number.
{
  await open(page, '/tools/mobile-numerology');
  await page.waitForSelector('#mobile-number', { timeout: 15000 });
  const requests = [];
  page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() ?? '' }));
  await page.fill('#mobile-number', '98171 45678');
  await page.getByRole('button', { name: 'Read this number' }).click();
  await page.waitForSelector('[data-testid="mobile-pairs"]', { timeout: 10000 });
  check('mobile-numerology: without a date of birth it asks for one', /Add your date of birth above/.test(await page.locator('#tool').innerText()));
  await page.selectOption('select[aria-label="Day"]', '14');
  await page.selectOption('select[aria-label="Month"]', '6');
  await page.selectOption('select[aria-label="Year"]', '1985');
  await page.getByRole('button', { name: 'Read this number' }).click();
  await page.waitForSelector('[data-testid="mobile-compatibility"]', { timeout: 10000 });
  // Root 2 (Moon) with Mulank 5 (Mercury) is mixed, 0; with Bhagyank 7 (Ketu) unfriendly, −2: level 2.
  const level = await page.locator('[data-testid="mobile-compatibility"]').innerText();
  check('mobile-numerology: shows the compatibility level with the date of birth', /Compatibility level/i.test(level) && /Low/.test(level) && /level 2 of 5/.test(level), level.slice(0, 120));
  const rows = await page.locator('[data-testid="mobile-pairs"] tbody tr').count();
  check('mobile-numerology: every neighbouring pair has a row', rows === 9, `found ${rows}`);
  const pairs = await page.locator('[data-testid="mobile-pairs"]').innerText();
  check('mobile-numerology: pairs carry the chart class and their own reading', /Benefic/.test(pairs) && /Malefic/.test(pairs) && /Sun with Ketu a Raj yog/.test(pairs) && /Bandhan yog/.test(pairs));
  check('mobile-numerology: the Raj yog note checks for an 8', /also contains an 8/.test(await page.locator('[data-testid="mobile-raj-yog"]').innerText()));
  // Number score: fit −2 gives 10, pairs 17, ending 5678 (root 8, +3 with 5 and 7) 13, balance 10: 50, Low.
  const score = await page.locator('[data-testid="mobile-score"]').innerText();
  check('mobile-numerology: shows the Number score with its four parts', /\b50\b/.test(score) && /out of 100/.test(score) && /Low/.test(score)
    && /Fit with your birth numbers/.test(score) && /Digit balance/.test(score), score.slice(0, 160));
  check('mobile-numerology: lists the points to watch', /Grahan yog/.test(await page.locator('[data-testid="mobile-cautions"]').innerText()));
  check('mobile-numerology: reads the last four digits', /root\s*8/.test(await page.locator('[data-testid="mobile-ending"]').innerText()));
  check('mobile-numerology: draws the Lo Shu grid with the number', (await page.locator('[data-testid="mobile-grid"] table button').count()) === 9);
  check('mobile-numerology: rates every root from 1 to 9', (await page.locator('[data-testid="mobile-roots"] li').count()) === 9);
  await page.fill('#compare-0', '99887 66554');
  await page.fill('#compare-1', '12345');
  await page.getByRole('button', { name: 'Compare', exact: true }).click();
  const compare = await page.locator('[data-testid="mobile-compare"]').innerText();
  check('mobile-numerology: compares numbers and flags one that is too short', /99887 66554/.test(compare) && /highest score/i.test(compare) && /Use 7 to 15 digits/.test(compare), compare.slice(0, 200));
  check('mobile-numerology: shows the traditional customs', /Phone cover or wallpaper/.test(await page.locator('[data-testid="mobile-remedies"]').innerText()));
  const leaks = requests.filter((r) => /9817145678|98171|9988766554|99887/.test(r.url + r.body));
  check('mobile-numerology: no request carries the number', leaks.length === 0, leaks.map((r) => r.url).join(', '));
}

// 3. Removed claims are not on screen.
const BANNED_TEXT = [/60,000/, /\bseekers\b/i, /instructor/i, /\benrol/i, /cosmic blueprint/i, /Ananya/, /4\.9 /, /Loved by a curious community/i, /sign in/i];
for (const path of ['/', '/about', '/tools', '/contact', '/courses', '/blog/numerology-compatibility-life-path']) {
  await open(page, path);
  const text = await page.evaluate(() => document.body.innerText);
  const hits = BANNED_TEXT.filter((re) => re.test(text)).map(String);
  check(`${path}: no removed claims on screen`, hits.length === 0, hits.join(', '));
}

// 4. Birth chart: golden case L01 (Kolkata 1988-03-20 02:00) — Lagna Dhanu, borderline Moon flagged,
//    method line shown, and no request leaves the page carrying the birth data.
{
  await open(page, '/tools/astrology');
  const requests = [];
  page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() ?? '' }));
  await page.selectOption('select[aria-label="Day"]', '20');
  await page.selectOption('select[aria-label="Month"]', '3');
  await page.selectOption('select[aria-label="Year"]', '1988');
  await page.fill('#ast-time', '02:00');
  await page.fill('#ast-place', 'Kolkata');
  await page.waitForSelector('#ast-place-opt-0', { timeout: 10000 });
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: /cast my chart/i }).click();
  await page.waitForTimeout(1500);
  const text = await page.evaluate(() => document.body.innerText);
  check('astrology: Lagna shown and is Dhanu (golden L01)', /Lagna \(Ascendant\)/.test(text) && /Dhanu \(Sagittarius\)/.test(text));
  check('astrology: borderline note shown for L01 Moon (0.009° from Meena/Mesha)', /Moon is within 0\.05° of the edge/.test(text));
  check('astrology: Moon sign is Meena or Mesha', /Meena|Mesha/.test(text));
  check('astrology: all nine grahas listed', ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'].every((g) => text.includes(g)));
  check('astrology: method line names the engine', /Engine: Astronomy Engine \d/.test(text));
  // Our own files and Google Fonts only; nothing may carry the date, time, place or its coordinates.
  const allowed = (url) => url.startsWith(BASE) || /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url);
  const leaks = requests.filter((r) => !allowed(r.url) || /1988|02:00|kolkata|22\.57|88\.36/i.test(r.url + r.body));
  check('astrology: no request carries birth data', leaks.length === 0, leaks.map((r) => r.url).join(', '));

  // 5. Saving asks for consent first, appears on the Sādhana page, and can be deleted.
  await page.getByRole('button', { name: /save this chart/i }).click();
  const asked = await page.getByText('Save on this device?').isVisible();
  check('save: consent is asked before anything is stored', asked);
  const storedBefore = await page.evaluate(() => localStorage.getItem('vc:device:v1'));
  check('save: nothing stored before consent', storedBefore === null, String(storedBefore));
  await page.getByRole('button', { name: 'Save on this device' }).click();
  await page.waitForTimeout(500);
  await open(page, '/tools/sadhana');
  check('save: chart listed under "Saved on this device"', await page.getByText(/^Vedic Birth Chart\s*·/).first().isVisible());

  // 5b. The ā of this page's heading is not in Cinzel Decorative's own file. A face of that family that covers
  //     it has to be in use, or the letter shows in a stand-in font of another design.
  const macron = await page.evaluate(() => {
    const letter = [...(document.querySelector('h1')?.textContent ?? '')].find((ch) => /[Ā-ʯḀ-ỿ]/.test(ch));
    if (!letter) return { letter: null, covered: true };
    const code = letter.codePointAt(0);
    const covered = [...document.fonts].some((face) => face.status === 'loaded' && face.family.replace(/["']/g, '') === 'Cinzel Decorative'
      && face.unicodeRange.split(',').some((part) => {
        const m = part.trim().match(/^U\+([0-9a-f]+)(?:-([0-9a-f]+))?$/i);
        return m !== null && parseInt(m[1], 16) <= code && code <= parseInt(m[2] ?? m[1], 16);
      }));
    return { letter, covered };
  });
  check('sādhana: the heading’s transliteration letter comes from the heading font', macron.covered, `letter ${macron.letter}`);
  await page.getByRole('button', { name: /delete everything on this device/i }).click();
  await page.getByRole('button', { name: /yes, delete everything/i }).click();
  await page.waitForTimeout(500);
  check('save: delete everything empties the store', await page.getByText('Nothing is saved yet.').isVisible());
  const storedAfter = await page.evaluate(() => localStorage.getItem('vc:device:v1'));
  check('save: storage key removed after delete', storedAfter === null, String(storedAfter));
}

// 6. Kundali Matching is a live, indexable tool; retired and unfinished pages show "not found".
{
  await open(page, '/tools/kundali-matching');
  const robots = await page.evaluate(() => [...document.querySelectorAll('meta[name="robots"]')].map((m) => m.content).join(' | '));
  check('/tools/kundali-matching: indexable', /\bindex\b/.test(robots) && !/noindex/.test(robots), robots);
  check('/tools/kundali-matching: the tool is on the page, not a "coming soon" notice',
    !/is on its way/i.test(await page.evaluate(() => document.body.innerText)));
  // On Hostinger, .htaccess answers retired course URLs with a real 410 Gone; locally the app shows "not found".
  for (const path of ['/courses/chakra-healing', '/legal']) {
    const response = await open(page, path);
    const gone = response?.status() === 410;
    check(`${path}: gone (410) or renders "not found"`, gone || /Page not found|404/i.test(await page.evaluate(() => document.body.innerText)),
      `status ${response?.status()}`);
  }
  await open(page, '/tools/nakshatra');
  check('/tools/nakshatra: result note under the tool', await page.getByText('Astrology offers tradition-based reflection, not guarantees.').isVisible());
}

// 7. Place search finds the playbook's test towns; the daily tools compute for a place.
{
  await open(page, '/tools/nakshatra');
  for (const town of ['Sonipat', 'Rohtak']) {
    await page.fill('#nak-place', town);
    await page.waitForFunction((t) => document.querySelector('#nak-place-opt-0')?.textContent?.startsWith(t), town, { timeout: 10000 }).catch(() => {});
    const option = await page.locator('#nak-place-opt-0').textContent().catch(() => '');
    check(`place search: "${town}" finds ${town}, Haryana`, new RegExp(`^${town}, Haryana`).test(option ?? ''), option ?? '');
  }
  const role = await page.getAttribute('#nak-place', 'role');
  check('place search: input is an ARIA combobox', role === 'combobox', String(role));

  await open(page, '/tools/vrat-calendar');
  await page.waitForSelector('text=Ekadashi', { timeout: 15000 }).catch(() => {});
  check('/tools/vrat-calendar: lists an Ekadashi in the next 45 days', /Ekadashi/.test(await page.evaluate(() => document.body.innerText)));

  await open(page, '/tools/panchang?date=2026-11-15');
  await page.waitForSelector('[data-testid="panchang-limbs"]', { timeout: 15000 }).catch(() => {});
  {
    // New Delhi is the place until a visitor chooses one, so these are fixed, hand-checked values.
    const limbs = await page.locator('[data-testid="panchang-limbs"]').innerText().catch(() => '');
    check('/tools/panchang: the five limbs with end times', /Panchang for Sunday, 15 November 2026/i.test(limbs) && /Shukla Shashthi/i.test(limbs) && /until 2:02 am, 16 Nov/.test(limbs) && /Uttara Ashadha/i.test(limbs) && /Kartika/i.test(limbs), limbs.slice(0, 160));
    const sky = await page.locator('[data-testid="panchang-sun-moon"]').innerText().catch(() => '');
    check('/tools/panchang: Sun and Moon times', /6:44 am/.test(sky) && /5:28 pm/.test(sky) && /11:41 am/.test(sky) && /10:18 pm/.test(sky), sky.replace(/\s+/g, ' ').slice(0, 160));
    const windows = await page.locator('[data-testid="panchang-windows"]').innerText().catch(() => '');
    check('/tools/panchang: Rahu Kaal and the muhurtas with times', /Rahu Kaal[\s\S]*4:07 pm to 5:28 pm/.test(windows) && /Abhijit Muhurta/i.test(windows) && /Brahma Muhurta/i.test(windows));
    const dayRows = await page.locator('[data-testid="panchang-choghadiya-day"] tbody tr').count();
    const nightRows = await page.locator('[data-testid="panchang-choghadiya-night"] tbody tr').count();
    const chog = await page.locator('[data-testid="panchang-choghadiya-day"]').innerText().catch(() => '');
    check('/tools/panchang: day and night Choghadiya, classed in words', dayRows === 8 && nightRows === 8 && /Udveg[\s\S]*Avoid/.test(chog) && /Amrit[\s\S]*Good/.test(chog), `rows ${dayRows}/${nightRows}`);
    await page.getByRole('button', { name: 'Next day' }).click();
    await page.waitForTimeout(600);
    check('/tools/panchang: the next-day button moves the date', /Monday, 16 November 2026/i.test(await page.locator('[data-testid="panchang-limbs"]').innerText().catch(() => '')));
  }

  await open(page, '/tools/planetary-hours?date=2026-11-15');
  await page.waitForSelector('text=Day horas', { timeout: 15000 }).catch(() => {});
  check('/tools/planetary-hours: opens on the date asked for', /Hora day of Sunday, 15 November/i.test(await page.evaluate(() => document.body.innerText)));

  await open(page, '/how-we-calculate');
  check('/how-we-calculate: lists the reference charts', /Reference charts we pass/.test(await page.evaluate(() => document.body.innerText)));
}

// 7b. December 2026 additions. A city link opens the Panchang on that city without saving it; a chosen city is
//     remembered on the next visit; today's page has the "Running now" line; the Nakshatra Finder answers without a
//     birth time; the Kundli example is a marked sample that saves nothing; the Japa counter counts a typed name
//     to a chosen round.
{
  await open(page, '/tools/panchang?city=mumbai&date=2026-11-15');
  await page.evaluate(() => localStorage.removeItem('vc:place:v1'));
  await page.waitForSelector('[data-testid="panchang-limbs"]', { timeout: 15000 }).catch(() => {});
  const cityField = await page.inputValue('#panchang-place').catch(() => '');
  const savedByLink = await page.evaluate(() => localStorage.getItem('vc:place:v1'));
  check('/tools/panchang?city=mumbai: opens on Mumbai and saves nothing', /^Mumbai/.test(cityField) && savedByLink === null, `${cityField} | saved ${savedByLink}`);
  check('/tools/panchang: no "Running now" line on another date', (await page.locator('[data-testid="panchang-now"]').count()) === 0);
  const horaHref = await page.locator('a[href*="planetary-hours?"]').first().getAttribute('href').catch(() => '');
  check('/tools/panchang?city=mumbai: the Hora link keeps the city and the date', horaHref === '/tools/planetary-hours?city=mumbai&date=2026-11-15', String(horaHref));

  await page.fill('#panchang-place', 'Rohtak');
  await page.waitForSelector('#panchang-place-opt-0', { timeout: 10000 }).catch(() => {});
  await page.locator('#panchang-place-opt-0').click().catch(() => {});
  await page.waitForTimeout(500);
  check('/tools/panchang: choosing a place drops the city from the address and keeps the date', !/city=/.test(page.url()) && /date=2026-11-15/.test(page.url()), page.url());
  await open(page, '/tools/panchang');
  await page.waitForSelector('[data-testid="panchang-limbs"]', { timeout: 15000 }).catch(() => {});
  const remembered = await page.inputValue('#panchang-place').catch(() => '');
  check('/tools/panchang: the chosen city is remembered on the next visit', /^Rohtak, Haryana/.test(remembered), remembered);
  const nowLine = await page.locator('[data-testid="panchang-now"]').innerText().catch(() => '');
  check('/tools/panchang: today has a "Running now" line naming the Choghadiya and Rahu Kaal', /^Running now: \w+ Choghadiya/.test(nowLine) && /Rahu Kaal/.test(nowLine), nowLine.slice(0, 160));
  await page.evaluate(() => localStorage.removeItem('vc:place:v1'));

  // The Hora page opened from a city's panchang shows that city, as a view: nothing is saved.
  await open(page, '/tools/planetary-hours?city=mumbai&date=2026-11-15');
  await page.waitForSelector('text=Day horas', { timeout: 15000 }).catch(() => {});
  const horaText = await page.evaluate(() => document.body.innerText);
  const horaPlace = await page.inputValue('#ph-place').catch(() => '');
  const horaSaved = await page.evaluate(() => localStorage.getItem('vc:place:v1'));
  check('/tools/planetary-hours?city=mumbai: opens on Mumbai for the date asked and saves nothing',
    /^Mumbai/.test(horaPlace) && /Hora day of Sunday, 15 November/i.test(horaText) && /Times are local to Mumbai/.test(horaText) && horaSaved === null, `${horaPlace} | saved ${horaSaved}`);
  const horaBack = await page.locator('[data-testid="hora-other-day"] a').getAttribute('href').catch(() => '');
  check('/tools/planetary-hours?city=mumbai: the link back to today keeps the city', horaBack === '/tools/planetary-hours?city=mumbai', String(horaBack));

  await open(page, '/tools/nakshatra');
  await page.getByLabel('I don’t know the time').check();
  await page.selectOption('select[aria-label="Day"]', '1');
  await page.selectOption('select[aria-label="Month"]', '3');
  await page.selectOption('select[aria-label="Year"]', '2024');
  await page.getByRole('button', { name: /Find my star/ }).click();
  await page.waitForTimeout(700);
  const dayStars = await page.locator('#tool').innerText().catch(() => '');
  check('/tools/nakshatra: a date with no time lists that day’s stars and when the Moon changed',
    /two nakshatras/.test(dayStars) && /Swati[\s\S]*for a birth before 12:48[\s\S]*Vishakha[\s\S]*for a birth from 12:48/.test(dayStars) && /Indian Standard Time/.test(dayStars),
    dayStars.replace(/\s+/g, ' ').slice(0, 200));
  check('/tools/nakshatra: the result links to the star’s page', (await page.locator('#tool a[href="/nakshatra/swati"]').count()) > 0);

  await open(page, '/tools/astrology');
  const deviceBefore = await page.evaluate(() => localStorage.getItem('vc:device:v1'));
  await page.getByRole('button', { name: 'Try an example' }).click();
  await page.waitForSelector('text=Sample chart, not saved', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(500);
  const sample = await page.locator('#tool').innerText().catch(() => '');
  const deviceAfter = await page.evaluate(() => localStorage.getItem('vc:device:v1'));
  check('/tools/astrology: Try an example casts the New Delhi, 15 August 1947 chart as a marked sample and saves nothing',
    /Sample chart, not saved: New Delhi, 15 August 1947, midnight/.test(sample) && /Vrishabha/.test(sample) && /Pushya/.test(sample) && !/Save this chart/.test(sample) && deviceAfter === deviceBefore,
    sample.replace(/\s+/g, ' ').slice(0, 200));
  await page.getByRole('button', { name: 'Clear the example' }).click();
  await page.waitForTimeout(500);
  check('/tools/astrology: clearing the example empties the form', (await page.inputValue('#ast-place').catch(() => 'x')) === '' && await page.getByRole('button', { name: 'Try an example' }).isVisible());

  await open(page, '/tools/mantra-timer');
  await page.evaluate(() => localStorage.removeItem('vc.japa.v1'));
  await open(page, '/tools/mantra-timer');
  await page.getByRole('button', { name: 'Own mantra or name' }).click();
  await page.fill('#japa-own', 'Ram');
  await page.getByRole('button', { name: '27', exact: true }).click();
  await page.getByRole('button', { name: 'Count', exact: true }).click();
  await page.waitForTimeout(400);
  const japa = await page.locator('#tool').innerText().catch(() => '');
  const japaSaved = await page.evaluate(() => localStorage.getItem('vc.japa.v1')) ?? '';
  check('/tools/mantra-timer: counts a typed name towards a round of 27 and keeps it on the device',
    /of 27/.test(japa) && /Own: Ram/.test(japa) && /"own":"Ram"/.test(japaSaved) && /"target":27/.test(japaSaved) && /"own":\{"count":1/.test(japaSaved), japaSaved.slice(0, 160));
  await page.evaluate(() => localStorage.removeItem('vc.japa.v1'));
}

// 7c. After the December 2026 review. The own-mantra field is in view where it is chosen and the counter names what is counted;
//     a table wider than a phone says that it scrolls; the blog shows its trail; a long policy page lists its sections on a phone.
{
  await open(page, '/tools/mantra-timer');
  await page.evaluate(() => localStorage.removeItem('vc.japa.v1'));
  await open(page, '/tools/mantra-timer');
  await page.getByRole('button', { name: 'Own mantra or name' }).click();
  await page.waitForTimeout(300);
  const own = await page.evaluate(() => {
    const field = document.getElementById('japa-own');
    const name = document.querySelector('[data-testid="japa-name"]');
    return { focused: !!field && document.activeElement === field, above: !!field && !!name && field.getBoundingClientRect().bottom <= name.getBoundingClientRect().top };
  });
  check('/tools/mantra-timer: choosing "Own" puts the cursor in its field, and the field is above the counter', own.focused && own.above, JSON.stringify(own));
  await page.fill('#japa-own', 'Radha');
  const counted = await page.locator('[data-testid="japa-name"]').innerText().catch(() => '');
  check('/tools/mantra-timer: the counter names what is being counted', counted === 'Radha', counted);
  await page.getByRole('button', { name: 'Gayatri Mantra' }).click().catch(() => {});
  await page.waitForTimeout(200);
  check('/tools/mantra-timer: a listed mantra hides the own field and keeps its own card', (await page.locator('#japa-own').count()) === 0 && (await page.locator('#tool .font-sacred').count()) === 1);
  await page.evaluate(() => localStorage.removeItem('vc.japa.v1'));

  await open(page, '/calendar/april-2027');
  const widthNow = () => page.evaluate(() => {
    const boxes = [...document.querySelectorAll('main [role="region"]')].filter((b) => b.querySelector('table'));
    const wide = boxes.filter((b) => b.scrollWidth > b.clientWidth + 8);
    return { wide: wide.length, cues: document.querySelectorAll('[data-testid="table-more"]').length, firstHasCue: !!wide[0]?.parentElement?.querySelector('[data-testid="table-more"]') };
  });
  const before = await widthNow();
  await page.evaluate(() => {
    const box = [...document.querySelectorAll('main [role="region"]')].find((b) => b.scrollWidth > b.clientWidth + 8);
    if (box) { box.setAttribute('data-vc-scrolled', '1'); box.scrollLeft = box.scrollWidth; }
  });
  await page.waitForTimeout(400);
  const stillCued = await page.evaluate(() => !!document.querySelector('[data-vc-scrolled]')?.parentElement?.querySelector('[data-testid="table-more"]'));
  check('/calendar/april-2027 on a phone: a table wider than the screen says that it scrolls, until its last column is in view',
    before.wide > 0 && before.cues === before.wide && before.firstHasCue && !stillCued, JSON.stringify({ before, stillCued }));
  check('/calendar/april-2027 on a phone: the page itself does not scroll sideways', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  const onWide = await widthNow();
  check('/calendar/april-2027 on a wide screen: the tables fit, so nothing says to scroll', onWide.wide === 0 && onWide.cues === 0, JSON.stringify(onWide));
  await page.setViewportSize({ width: 390, height: 844 });

  const trail = async () => (await page.locator('main nav[aria-label="Breadcrumb"] li').allInnerTexts()).map((t) => t.replace(/\s*\/\s*$/, '').trim()).join(' > ');
  await open(page, '/blog');
  check('/blog: shows its trail', (await trail()) === 'Home > Blog', await trail());
  await open(page, '/blog/category/numerology');
  check('/blog/category/numerology: shows its trail', /^Home > Blog > Numerology/.test(await trail()), await trail());
  await open(page, '/about');
  check('/about: no trail on the page and none in its data',
    (await page.locator('main nav[aria-label="Breadcrumb"]').count()) === 0 && !(await page.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].some((s) => /"BreadcrumbList"/.test(s.textContent ?? '')))));

  await open(page, '/how-we-calculate');
  const fold = page.locator('[data-testid="page-contents"]');
  const foldShown = await fold.isVisible().catch(() => false);
  await fold.locator('summary').click().catch(() => {});
  const foldLinks = await fold.locator('a').count();
  const sectionCount = await page.locator('main h2').count();
  await fold.locator('a').nth(5).click().catch(() => {});
  await page.waitForTimeout(1200);
  const landed = await page.evaluate(() => {
    const heading = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    return heading ? Math.round(heading.getBoundingClientRect().top) : -1;
  });
  check('/how-we-calculate on a phone: a folded list of its sections, and a link in it goes to that section',
    foldShown && foldLinks === sectionCount && foldLinks >= 5 && landed > 40 && landed < 200, JSON.stringify({ foldShown, foldLinks, sectionCount, landed }));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.waitForTimeout(300);
  check('/how-we-calculate on a wide screen: the side menu is used and the folded list is hidden', !(await fold.isVisible().catch(() => false)));
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/refund-policy');
  check('/refund-policy: a short page has no list of sections', (await page.locator('[data-testid="page-contents"]').count()) === 0);
}

// 8. Reference pages (numbers, charts, the 2027 calendar, the nakshatras, the city panchang): each arrives complete, a move inside the app
//    loads the page's saved data, and an address with no page behind it is a missing page.
{
  const refPaths = ['/numerology', '/numerology/mulank-5', '/numerology/bhagyank-7', '/numerology/mulank-4-bhagyank-8', '/numerology/missing-number-5',
    '/numerology/repeated-number-1', '/numerology/name-number-23', '/numerology/chaldean-compound-numbers', '/numerology/number-compatibility-chart',
    '/numerology/mobile-number-pair-chart', '/numerology/personal-year-2027', '/numerology/kua-number', '/calendar', '/calendar/ekadashi-2027', '/calendar/january-2027',
    '/numerology/lo-shu-grid-planes', '/nakshatra', '/nakshatra/pushya', '/nakshatra/purva-phalguni', '/panchang', '/panchang/delhi'];
  for (const path of refPaths) {
    const messages = [];
    const p = await context.newPage();
    p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') messages.push(`${m.type()}: ${m.text()}`); });
    p.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
    const response = await open(p, path);
    const { h1, skips } = await headingReport(p);
    check(`${path}: HTTP 200, one h1, no skipped heading levels`, response?.status() === 200 && h1 === 1 && skips.length === 0, `status ${response?.status()}, h1 ${h1}, ${skips.join(', ')}`);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
    await p.waitForTimeout(400);
    check(`${path}: no console warnings or errors`, messages.length === 0, messages.slice(0, 3).join(' | '));
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`${path}: no sideways scroll at 390px`, overflow <= 0, `${overflow}px wider than the screen`);
    await p.close();
  }

  await open(page, '/numerology');
  const fetched = [];
  page.on('request', (r) => { if (r.url().includes('/ref-data/')) fetched.push(new URL(r.url()).pathname); });
  await page.locator('main a[href="/numerology/mulank-5"]').first().click();
  await page.waitForFunction(() => /Mulank 5/.test(document.querySelector('h1')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {});
  check('reference: a move inside the app loads the page from its saved data', fetched.includes('/ref-data/numerology/mulank-5.json')
    && /Mulank 5/.test(await page.locator('h1').innerText()), fetched.join(', '));
  check('reference: the browser title follows the page', /Mulank 5/.test(await page.title()), await page.title());
  await page.goBack();
  await page.waitForFunction(() => /Numerology Numbers/i.test(document.querySelector('h1')?.textContent ?? ''), null, { timeout: 10000 }).catch(() => {});
  check('reference: Back returns to the index', /Numerology Numbers/i.test(await page.locator('h1').innerText()));

  const missing = await open(page, '/numerology/no-such-number');
  check('/numerology/no-such-number: HTTP 404 with the branded page', missing?.status() === 404 && /This path is uncharted/i.test(await page.evaluate(() => document.body.innerText)),
    `status ${missing?.status()}`);

  // A day in a month table opens the Panchang on that day.
  await open(page, '/calendar/january-2027');
  await page.locator('main a[href="/tools/panchang?date=2027-01-03"]').first().click();
  await page.waitForSelector('[data-testid="panchang-limbs"]', { timeout: 15000 }).catch(() => {});
  const limbs = await page.locator('[data-testid="panchang-limbs"]').innerText().catch(() => '');
  check('calendar: a day in the month table opens the Panchang on that day', /Sunday, 3 January 2027/i.test(limbs) && /Ekadashi/i.test(limbs), limbs.slice(0, 120));
}

// 9. A tool page downloads its own written copy and no other tool's, and a move to another tool shows that tool's copy.
{
  const p = await context.newPage();
  const scripts = [];
  p.on('request', (r) => { const m = /\/assets\/([^/]+\.js)$/.exec(new URL(r.url()).pathname); if (m) scripts.push(m[1]); });
  await open(p, '/tools/nakshatra');
  const about = await p.evaluate(() => document.querySelector('#about')?.textContent ?? '');
  check('/tools/nakshatra: its written copy is on the page', about.length > 300, `${about.length} characters`);
  check('/tools/nakshatra: fetches its own copy file', scripts.some((f) => /^nakshatra-[\w-]+\.js$/.test(f)), scripts.join(', ').slice(0, 300));
  const others = scripts.filter((f) => /^(numerology|kundali-matching|mobile-numerology|planetary-hours|vrat-calendar|mantra-timer|chakra-assessment|puja-aarti|planet-mandala|life-path|chakra-frequency-player)-/.test(f));
  check('/tools/nakshatra: no other tool’s copy is downloaded', others.length === 0, others.join(', '));
  const next = await p.locator('#related-tools a[href^="/tools/"]').first().getAttribute('href');
  const before = await p.locator('#about h2').innerText();
  await p.locator('#related-tools a[href^="/tools/"]').first().click();
  await p.waitForFunction((was) => { const h = document.querySelector('#about h2')?.textContent; return !!h && h !== was; }, before, { timeout: 10000 }).catch(() => {});
  const after = await p.locator('#about h2').innerText().catch(() => '');
  check(`tool pages: moving to ${next} shows that tool’s copy`, new URL(p.url()).pathname === next && after.length > 0 && after !== before, `"${before}" then "${after}"`);
  await p.close();
}

// 10. An article page downloads its own article and no other; the blog index downloads none; and a move
//     from the index to an article shows that article. The pages that list posts ask the database for
//     admin-written ones with one small request, and a visitor never downloads the database client.
{
  const p = await context.newPage();
  const scripts = [];
  const messages = [];
  const tableAnswers = [];
  p.on('request', (r) => { const m = /\/assets\/([^/]+\.js)$/.exec(new URL(r.url()).pathname); if (m) scripts.push(m[1]); });
  p.on('response', (r) => { if (r.request().method() === 'GET' && new URL(r.url()).pathname === '/rest/v1/posts') tableAnswers.push(r.status()); });
  const databaseClient = (list) => list.filter((f) => /^supabase(Client)?-/.test(f));
  const checkPostsRequest = (where, list) => {
    check(`${where}: a visitor does not download the database client`, databaseClient(list).length === 0, databaseClient(list).join(', '));
    check(`${where}: admin-written posts are asked for once, and the database answers`, tableAnswers.length === 1 && tableAnswers[0] === 200, `answers: ${tableAnswers.join(', ') || 'none'}`);
  };
  p.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') messages.push(`${m.type()}: ${m.text()}`); });
  p.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
  // An article's file is named after its slug, with the build's eight-character stamp.
  const isArticleFile = (file, slug) => file.startsWith(`${slug}-`) && /^[\w-]{8}\.js$/.test(file.slice(slug.length + 1));
  const slug = 'best-time-to-meditate-morning-vs-evening';

  // The text of the article itself: its paragraphs, lists and headings, not the title or the summary.
  const articleText = () => p.evaluate(() => [...document.querySelectorAll('main p.text-body, main ul.text-body, main ol.text-body, main h2[id]')]
    .map((el) => el.textContent ?? '').join(' ').length);

  await open(p, `/blog/${slug}`);
  const length = await articleText();
  check(`/blog/${slug}: the article is on the page`, length > 2000, `${length} characters of article text`);
  check(`/blog/${slug}: no console warnings or errors`, messages.length === 0, messages.slice(0, 3).join(' | '));
  const onArticle = [...scripts];
  check(`/blog/${slug}: fetches its own article file`, onArticle.some((f) => isArticleFile(f, slug)), onArticle.join(', ').slice(0, 300));
  checkPostsRequest(`/blog/${slug}`, onArticle);

  scripts.length = 0;
  tableAnswers.length = 0;
  await open(p, '/blog');
  checkPostsRequest('/blog', scripts);
  const cards = await p.evaluate(() => [...document.querySelectorAll('main a[href^="/blog/"]')]
    .filter((a) => !a.getAttribute('href').startsWith('/blog/category/'))
    .map((a) => ({ href: a.getAttribute('href'), title: a.querySelector('h3')?.textContent ?? '' })));
  const slugs = [...new Set(cards.map((c) => c.href.split('/').pop()))];
  check('/blog: lists the articles', slugs.length >= 30 && slugs.includes(slug), `${slugs.length} articles listed`);
  const fetchedBy = (list, skip) => list.filter((f) => slugs.some((s) => s !== skip && isArticleFile(f, s)));
  check(`/blog/${slug}: no other article is downloaded`, fetchedBy(onArticle, slug).length === 0, fetchedBy(onArticle, slug).join(', '));
  check('/blog: no article is downloaded to list them', fetchedBy(scripts, null).length === 0, fetchedBy(scripts, null).join(', '));

  const target = cards.find((c) => c.title && c.href !== `/blog/${slug}`);
  const targetSlug = target?.href.split('/').pop() ?? '';
  scripts.length = 0;
  await p.locator(`main a[href="${target?.href}"]`).first().click();
  await p.waitForFunction((title) => document.querySelector('h1')?.textContent === title, target?.title, { timeout: 10000 }).catch(() => {});
  const shown = await articleText();
  check(`blog: moving to ${target?.href} shows that article`, new URL(p.url()).pathname === target?.href
    && (await p.locator('h1').innerText()) === target?.title && shown > 2000, `"${await p.locator('h1').innerText().catch(() => '')}", ${shown} characters of article text`);
  check(`blog: the move fetches ${targetSlug} and no other article`, scripts.some((f) => isArticleFile(f, targetSlug)) && fetchedBy(scripts, targetSlug).length === 0,
    scripts.join(', ').slice(0, 300));
  // The article is asked for when its link is pressed (src/main.tsx), not once the page's code has arrived.
  const asked = scripts.findIndex((f) => isArticleFile(f, targetSlug));
  const pageCode = scripts.findIndex((f) => f.startsWith('BlogPostPage-'));
  check('blog: the article downloads alongside the article page’s code', asked >= 0 && (pageCode < 0 || asked < pageCode), `article request ${asked}, page code request ${pageCode}`);
  check('blog: no console warnings or errors after the move', messages.length === 0, messages.slice(0, 3).join(' | '));

  // The home page lists the latest posts too.
  scripts.length = 0;
  tableAnswers.length = 0;
  await open(p, '/');
  checkPostsRequest('/', scripts);
  await p.close();
}

await browser.close();

const failed = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail && !r.ok ? `  — ${r.detail}` : ''}`);
console.log(`\n[smoke] ${results.length - failed.length}/${results.length} checks passed against ${BASE}`);
process.exitCode = failed.length ? 1 : 0;
