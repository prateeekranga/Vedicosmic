// Browser smoke test for the Chakra Frequency Player. Run against a served build or the dev server:
//   node scripts/smoke-chakra.mjs http://localhost:4173
// Uses the system Chrome (or Playwright's Chromium) and real clicks, so the user-gesture path is
// tested. Sound is checked for real: every node that feeds the output of the player's AudioContext is
// tapped with an analyser, and the check reads its peak level. The sleep timer is shortened through
// window.__vcChakraTimerScale (a "15 minute" timer lasts 3.6 seconds). Exits 1 if any check fails.
import { chromium } from 'playwright-core';

const BASE = (process.argv[2] ?? 'http://localhost:4173').replace(/\/$/, '');
const PATH = '/tools/chakra-frequency-player';
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

async function launch() {
  try { return await chromium.launch({ channel: 'chrome' }); } catch { return chromium.launch(); }
}

/** Runs before every page: music off, short timer, and an analyser on whatever feeds the player's output. */
const INIT = () => {
  try { localStorage.setItem('vc.music', 'off'); } catch { /* */ }
  window.__vcChakraTimerScale = 0.004;
  window.__taps = [];
  const Orig = window.AudioContext;
  window.AudioContext = class extends Orig {
    constructor(opts) { super(opts); this.__chakra = !!(opts && opts.latencyHint === 'playback'); window.__ctxs = (window.__ctxs || []).concat(this); }
  };
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const ctx = this.context;
    if (ctx && ctx.__chakra && (dest instanceof AudioDestinationNode || dest instanceof MediaStreamAudioDestinationNode) && !this.__tapped) {
      this.__tapped = true;
      const a = ctx.createAnalyser(); a.fftSize = 2048;
      connect.call(this, a);
      window.__taps.push(a);
    }
    return connect.call(this, dest, ...rest);
  };
  window.__peak = () => {
    let p = 0;
    for (const a of window.__taps) {
      const b = new Float32Array(a.fftSize); a.getFloatTimeDomainData(b);
      for (let i = 0; i < b.length; i++) p = Math.max(p, Math.abs(b[i]));
    }
    return p;
  };
};

const browser = await launch();
const newPage = async (width = 1280, height = 900, extra = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, ...extra });
  await context.addInitScript(INIT);
  const page = await context.newPage();
  const messages = [];
  page.on('console', (m) => {
    const t = m.text();
    if ((m.type() === 'error' || m.type() === 'warning') && !/React Router Future Flag|AudioContext was not allowed to start/.test(t)) messages.push(`${m.type()}: ${t.slice(0, 160)}`);
  });
  page.on('pageerror', (e) => messages.push(`pageerror: ${e.message}`));
  page.messages = messages;
  page.loads = 0; page.on('load', () => { page.loads++; });
  page.on('console', (m) => { if (/\[vite\] (page reload|full reload)/.test(m.text())) console.log(`note: ${m.text()} (the dev server reloaded the page; rerun)`); });
  return page;
};
const open = async (page, path = PATH) => {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  await page.waitForSelector('[aria-labelledby="chakra-tone-list"]', { timeout: 15000 });
  await page.waitForTimeout(500);
};
const chip = (page, name) => page.locator('[aria-labelledby="chakra-tone-list"]').getByRole('button', { name: new RegExp(`^${name}`) });
const chakraCtxs = (page) => page.evaluate(() => (window.__ctxs || []).filter((c) => c.__chakra).length);
/** Polls until the test is true (up to 5 s): the machine may be slow, the page need not be. */
const eventually = async (fn, ms = 5000) => { const end = Date.now() + ms; for (;;) { try { if (await fn()) return true; } catch { /* retry */ } if (Date.now() > end) return false; await new Promise((r) => setTimeout(r, 150)); } };
const peakAbove = (page, t) => eventually(async () => (await peak(page)) > t);
const peakBelow = (page, t) => eventually(async () => (await peak(page)) < t);
const labelIs = (page, v) => eventually(async () => (await label(page)) === v);
const pressedIs = (page, v) => eventually(async () => (await pressed(page)) === v);
const peak = (page) => page.evaluate(() => window.__peak());
const settle = (page, ms = 1200) => page.waitForTimeout(ms);
const playBtn = (page) => page.getByRole('button', { name: /^(Play|Pause)$/ });
const label = (page) => playBtn(page).first().getAttribute('aria-label');
const pressed = (page) => page.evaluate(() => {
  const b = document.querySelector('[aria-labelledby="chakra-tone-list"] [aria-pressed="true"]');
  return b ? b.getAttribute('aria-label').split(' ')[0] : null;
});
const saved = (page) => page.evaluate(() => { try { return JSON.parse(localStorage.getItem('vc.chakra.v1')); } catch { return null; } });

// ---- 1. idle page: no sound, no context, no console noise --------------------------------
{
  const page = await newPage();
  await open(page);
  check('opens with a play button and no AudioContext yet', (await labelIs(page, 'Play')) && (await chakraCtxs(page)) === 0);
  check('opens on the Root tone', (await pressedIs(page, 'Root')));
  check('opening the player saves nothing in the browser', (await saved(page)) === null, JSON.stringify(await saved(page)));
  check('no console errors or warnings on load', page.messages.length === 0, page.messages.slice(0, 2).join(' | '));

  // ---- 2. play, pause --------------------------------------------------------------------
  await playBtn(page).first().click();
  await settle(page);
  check('play: the button becomes Pause', (await labelIs(page, 'Pause')));
  const p1 = await peak(page);
  check('play: sound is really produced (analyser peak above silence)', p1 > 0.05, `peak ${p1.toFixed(3)}`);
  check('play: the clock counts', /elapsed/.test(await page.locator('main').innerText()));
  await playBtn(page).first().click();
  await settle(page, 1500);
  const p2 = await peak(page);
  check('pause: the button becomes Play and the sound really stops', (await labelIs(page, 'Play')) && p2 < 0.005, `peak ${p2.toFixed(5)}`);
  check('pause: the audio context is suspended to save battery', await page.evaluate(() => (window.__ctxs || []).filter((c) => c.__chakra).every((c) => c.state === 'suspended')));
  check('playing and pausing change no setting, so nothing is saved yet', (await saved(page)) === null, JSON.stringify(await saved(page)));

  // ---- 3. next, previous -----------------------------------------------------------------
  await page.getByRole('button', { name: 'Next tone' }).click();
  await settle(page, 2200);
  check('next: moves to Sacral and plays', (await pressedIs(page, 'Sacral')) && (await peakAbove(page, 0.05)) && (await labelIs(page, 'Pause')));
  await page.getByRole('button', { name: 'Previous tone' }).click();
  await page.getByRole('button', { name: 'Previous tone' }).click();
  await settle(page, 2200);
  check('previous: wraps round to the Sleep Mix', (await pressedIs(page, 'Sleep')));
  await page.getByRole('button', { name: 'Play a random tone' }).click();
  await settle(page, 600);
  check('shuffle: picks another tone', (await pressed(page)) !== 'Sleep');

  // ---- 4. options ------------------------------------------------------------------------
  await chip(page, 'Root').click();
  await settle(page, 600);
  await page.getByRole('switch', { name: /binaural/i }).click();
  await page.getByRole('switch', { name: /isochronic/i }).click();
  await settle(page, 1500);
  check('options: binaural and isochronic switches turn on and show their sliders',
    (await page.getByRole('switch', { name: /binaural/i }).getAttribute('aria-checked')) === 'true'
    && (await page.getByRole('slider', { name: /Binaural beat rate/ }).count()) === 1
    && (await page.getByRole('slider', { name: /Isochronic pulse rate/ }).count()) === 1);
  check('options: sound continues with both on', (await peakAbove(page, 0.02)));
  await page.getByRole('switch', { name: /binaural/i }).click();
  await page.getByRole('switch', { name: /isochronic/i }).click();
  await settle(page, 1200);

  // ---- 5. keyboard -----------------------------------------------------------------------
  await chip(page, 'Heart').focus();
  await page.keyboard.press('k');
  await settle(page, 1500);
  check('keyboard: K pauses', (await labelIs(page, 'Play')) && (await peakBelow(page, 0.005)));
  await page.keyboard.press('k');
  await settle(page, 900);
  check('keyboard: K plays again', (await labelIs(page, 'Pause')));
  await page.keyboard.press('ArrowRight');
  await settle(page, 900);
  check('keyboard: right arrow goes to the next tone', (await pressedIs(page, 'Sacral')), await pressed(page));
  const before = (await saved(page))?.volume;
  await page.keyboard.press('ArrowDown');
  await settle(page, 400);
  const after = (await saved(page))?.volume;
  check('keyboard: down arrow lowers the volume', typeof before === 'number' && after < before, `${before} to ${after}`);
  const tone = await pressed(page);
  await page.locator('#chakra-sleep-timer').focus();
  await page.keyboard.press('k');
  await page.keyboard.press('ArrowRight');
  check('keyboard: keys are left alone in the timer select', (await labelIs(page, 'Pause')) && (await pressed(page)) === tone);

  // ---- 6. sleep timer (3.6 s) ------------------------------------------------------------
  await page.locator('#chakra-sleep-timer').selectOption('15');
  await page.waitForSelector('[role="progressbar"]');
  const t0 = Date.now();
  await page.waitForFunction(() => /Play/.test(document.querySelector('[aria-label="Play"],[aria-label="Pause"]')?.getAttribute('aria-label') || ''), null, { timeout: 12000 }).catch(() => {});
  const took = (Date.now() - t0) / 1000;
  await settle(page, 600);
  check('timer: fires on time and the interface says stopped', (await labelIs(page, 'Play')) && took > 1.5 && took < 6, `${took.toFixed(1)} s after the bar appeared`);
  check('timer: the sound has faded to silence', (await peakBelow(page, 0.005)));
  check('timer: the selector returns to Off and the event is announced',
    (await page.locator('#chakra-sleep-timer').inputValue()) === '' && (await eventually(async () => /Sleep timer finished/.test((await page.locator('[role="status"]').allInnerTexts()).join(' ')))));
  await playBtn(page).first().click();
  await settle(page, 1200);
  check('timer: pressing play afterwards makes sound again', (await peakAbove(page, 0.05)));

  // ---- 7. stored preferences -------------------------------------------------------------
  await chip(page, 'Crown').click();
  await settle(page, 400);
  const vol = page.getByRole('slider', { name: 'Master volume' }).first();
  await vol.fill('40');
  await page.getByRole('switch', { name: /isochronic/i }).click();
  await settle(page, 300);
  const s = await saved(page);
  check('preferences: saved as plain settings', s && s.preset === 'crown' && Math.abs(s.volume - 0.4) < 0.01 && s.options.isochronicOn === true, JSON.stringify(s));
  await page.close();
}
{
  // a second page in a fresh context cannot share storage, so reuse one context for the reload
  const page = await newPage();
  await open(page);
  await page.evaluate(() => localStorage.setItem('vc.chakra.v1', JSON.stringify({ preset: 'crown', volume: 0.4, options: { binauralOn: false, beatHz: 6, isochronicOn: true, pulseHz: 7 }, keepAwake: false, mediaRoute: null })));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[aria-labelledby="chakra-tone-list"]');
  await page.waitForTimeout(600);
  check('preferences: the last tone is restored after a reload and does not auto-play',
    (await pressedIs(page, 'Crown')) && (await labelIs(page, 'Play')) && (await chakraCtxs(page)) === 0);
  check('preferences: volume and options are restored',
    (await page.getByRole('slider', { name: 'Master volume' }).first().inputValue()) === '40'
    && (await page.getByRole('switch', { name: /isochronic/i }).getAttribute('aria-checked')) === 'true');
  await page.evaluate(() => localStorage.setItem('vc.chakra.v1', '{{{not json'));
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForSelector('[aria-labelledby="chakra-tone-list"]');
  check('preferences: a damaged saved value falls back to the defaults', (await pressedIs(page, 'Root')) && page.messages.length === 0, page.messages.slice(0, 1).join(''));
  await chip(page, 'Heart').click();
  await settle(page, 400);
  check('preferences: the next change replaces a damaged saved value', (await saved(page))?.preset === 'heart', JSON.stringify(await saved(page)));
  await page.close();
}

// ---- 7a. what the player leaves in the browser --------------------------------------------
// The player's settings are read on every page (the mini player can appear anywhere), but they are written
// only when the visitor changes one. So someone who never touched the player has nothing of it saved, and
// "Delete everything on this device" is not undone by the next page they open.
{
  const page = await newPage();
  const card = page.locator('h2:has-text("Saved on this device")').locator('xpath=..');
  const openSadhana = async () => {
    await page.goto(BASE + '/tools/sadhana', { waitUntil: 'networkidle' });
    await card.waitFor({ timeout: 15000 });
    await page.waitForTimeout(600);
  };
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await openSadhana();
  check('saved: a visitor who only opens pages has no player settings kept', (await saved(page)) === null && !/chakra player/i.test(await card.innerText()),
    JSON.stringify(await saved(page)));
  await open(page);
  await chip(page, 'Heart').click();
  await settle(page, 400);
  await openSadhana();
  check('saved: a changed setting is kept and listed under "Saved on this device"',
    (await saved(page))?.preset === 'heart' && /chakra player tone, volume and options/.test(await card.innerText()), JSON.stringify(await saved(page)));
  await page.getByRole('button', { name: /Delete everything on this device/ }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await page.waitForTimeout(400);
  await page.reload({ waitUntil: 'networkidle' });
  await card.waitFor({ timeout: 15000 });
  await page.waitForTimeout(800);
  check('saved: "Delete everything" removes the settings and the next page does not put them back',
    (await saved(page)) === null && !/chakra player/i.test(await card.innerText()), JSON.stringify(await saved(page)));
  await open(page);
  check('saved: after deleting, the player opens on its defaults and still saves nothing', (await pressedIs(page, 'Root')) && (await saved(page)) === null);
  await page.close();
}

// ---- 7b. a tone chosen by a link while another is paused ----------------------------------
// The Chakra Test's "Listen to the ... tone" links arrive inside the app like this. Play must start the
// tone on show, not the one that was paused.
{
  const page = await newPage();
  await open(page);
  await chip(page, 'Heart').click();
  await settle(page);
  await playBtn(page).first().click();
  const paused = (await labelIs(page, 'Play')) && (await peakBelow(page, 0.01));
  await page.evaluate(() => { history.pushState({}, '', '/tools/chakra-frequency-player#throat'); dispatchEvent(new PopStateEvent('popstate')); });
  check('link while paused: the tone on show changes and nothing sounds', paused && (await pressedIs(page, 'Throat')) && (await labelIs(page, 'Play')) && (await peak(page)) < 0.01);
  await playBtn(page).first().click();
  await settle(page);
  check('link while paused: Play starts the tone on show', (await labelIs(page, 'Pause')) && (await pressedIs(page, 'Throat')) && (await saved(page))?.preset === 'throat' && (await peakAbove(page, 0.05)));
  // While a tone is sounding, a link switches to the tone it names, as the list does.
  await page.evaluate(() => { history.pushState({}, '', '/tools/chakra-frequency-player#crown'); dispatchEvent(new PopStateEvent('popstate')); });
  check('link while playing: the sound moves to the tone asked for', (await pressedIs(page, 'Crown')) && (await labelIs(page, 'Pause')) && (await peakAbove(page, 0.05)));
  check('link checks: no console errors or warnings', page.messages.length === 0, page.messages.slice(0, 2).join(' | '));
  await page.close();
}

// ---- 8. deep links -----------------------------------------------------------------------
{
  const page = await newPage();
  for (const [hash, want] of [['#heart', 'Heart'], ['#528hz', 'Solar'], ['#sleep', 'Sleep'], ['#963', 'Crown'], ['#third-eye', 'Third']]) {
    await open(page, `${PATH}${hash}`);
    check(`deep link ${hash}: opens on ${want}, ready and silent`, (await pressed(page)) === want && (await labelIs(page, 'Play')) && (await chakraCtxs(page)) === 0);
  }
  await open(page, `${PATH}#faq-nonsense`);
  check('deep link: an unrelated fragment is ignored', (await pressed(page)) !== null);
  await open(page, `${PATH}#heart`);
  await chip(page, 'Throat').click();
  await settle(page, 600);
  check('deep link: choosing another tone updates the fragment', (await page.evaluate(() => location.hash)) === '#throat');
  check('deep link: the canonical address is untouched', await page.evaluate(() => (document.querySelector('link[rel="canonical"]')?.href ?? '').split('#')[0].endsWith('/tools/chakra-frequency-player')));

  // ---- 9. mini player on another page ---------------------------------------------------
  await page.evaluate(() => { history.pushState({}, '', '/tools/tarot'); dispatchEvent(new PopStateEvent('popstate')); });
  await page.waitForSelector('[aria-label="Chakra tone player"]', { timeout: 8000 }).catch(() => {});
  await settle(page, 800);
  const mini = page.getByRole('region', { name: 'Chakra tone player' });
  check('mini player: docked on another page while a tone plays', (await mini.count()) === 1 && (await peakAbove(page, 0.05)));
  await mini.getByRole('button', { name: 'Pause' }).click();
  await settle(page, 1300);
  check('mini player: pause silences the sound', (await peakBelow(page, 0.005)) && (await mini.getByRole('button', { name: 'Resume' }).count()) === 1);
  await mini.getByRole('button', { name: 'Resume' }).click();
  await settle(page, 1000);
  check('mini player: resume plays again', (await peakAbove(page, 0.05)));
  const h = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--vc-mini-player-h'));
  check('mini player: its real height is published for the back-to-top button', parseInt(h, 10) >= 56, h);
  await page.evaluate(() => { history.pushState({}, '', '/tools/soundbath'); dispatchEvent(new PopStateEvent('popstate')); });
  await settle(page, 1500);
  check('mini player: opening a tool that makes its own sound pauses the tone', (await mini.getByRole('button', { name: 'Resume' }).count()) === 1);
  await mini.getByRole('link', { name: 'Open the full player' }).click();
  await page.waitForSelector('[aria-labelledby="chakra-tone-list"]');
  await settle(page, 500);
  check('mini player: the link opens the full player, and the dock hides there', (await page.getByRole('region', { name: 'Chakra tone player' }).count()) === 0);
  await page.evaluate(() => { history.pushState({}, '', '/tools/tarot'); dispatchEvent(new PopStateEvent('popstate')); });
  await page.waitForSelector('[aria-label="Chakra tone player"]');
  await page.getByRole('region', { name: 'Chakra tone player' }).getByRole('button', { name: 'Stop and close' }).click();
  await settle(page, 700);
  check('mini player: close removes the dock', (await page.getByRole('region', { name: 'Chakra tone player' }).count()) === 0);
  await page.close();
}

// ---- 10. layout at 320 and 390 -----------------------------------------------------------
for (const w of [320, 390]) {
  const page = await newPage(w, 800, { hasTouch: true, isMobile: true });
  await open(page);
  const over = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const root = document.querySelector('[aria-labelledby="chakra-tone-list"]').closest('.grid');
    const bad = [...root.querySelectorAll('*')].filter((el) => {
      if (el.closest('svg') || el.closest('[aria-labelledby="chakra-tone-list"]')) return false; // the chip row scrolls on purpose
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.right > vw + 1;
    }).map((el) => `${el.tagName}.${String(el.className).slice(0, 30)}`);
    return { scroll: document.documentElement.scrollWidth - vw, bad: bad.slice(0, 3) };
  });
  check(`${w}px: no horizontal overflow`, over.scroll <= 0 && over.bad.length === 0, JSON.stringify(over));
  const small = await page.evaluate(() => {
    const root = document.querySelector('[aria-labelledby="chakra-tone-list"]').closest('.grid');
    return [...root.querySelectorAll('button, input[type=range], select, a[href]')].filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      if (el.getAttribute('role') === 'switch') { el.scrollIntoView({ block: 'center', behavior: 'instant' }); // the tap area is widened with a pseudo-element: probe 9px above and below
        const rr = el.getBoundingClientRect(); const cx = rr.left + rr.width / 2;
        return !(document.elementFromPoint(cx, rr.top - 9) === el && document.elementFromPoint(cx, rr.bottom + 9) === el && r.width >= 43.5);
      }
      return r.width < 43.5 || r.height < 43.5;
    }).map((el) => `${el.getAttribute('aria-label') || el.textContent.trim().slice(0, 20)} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
  });
  check(`${w}px: every control is at least 44 by 44`, small.length === 0, small.slice(0, 4).join('; '));
  await chip(page, 'Third').click();
  await chip(page, 'Heart').click();
  await page.waitForTimeout(900);
  const vis = await page.evaluate(() => {
    const list = document.querySelector('[aria-labelledby="chakra-tone-list"]');
    const b = list.querySelector('[aria-pressed="true"]');
    const lr = list.getBoundingClientRect(); const br = b.getBoundingClientRect();
    return br.left >= lr.left - 1 && br.right <= lr.right + 1;
  });
  check(`${w}px: the chosen chip is scrolled fully into view`, vis);
  await page.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n[smoke-chakra] ${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
