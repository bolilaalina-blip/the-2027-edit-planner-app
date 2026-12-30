/**
 * Pictures for the shop: opens the built planner with a demo year and takes screenshots.
 *   npm run build && npm run shots
 * Results: shop/out/screens (plain screenshots) and shop/out/listing (finished 3000 x 2250 pictures).
 */
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { listing, style } from './listing.mjs';

const here = new URL('.', import.meta.url);
const read = async (name) => JSON.parse(await readFile(new URL(name, here), 'utf8'));
// The first file is also the test for entries from the first edition, so the newer sections live in a file of their own
const demo = { ...await read('demo-year.json'), ...await read('demo-extra.json') };
const SIZES = { phone: [390, 844, 3], tablet: [834, 1112, 2], desktop: [1440, 900, 2] };
const PAGES = { today: 'today', week: 'week', month: 'month/09', greenhouse: 'year', stamps: 'year/stamps', habits: 'habits', wellbeing: 'wellbeing', garden: 'garden', seals: 'garden/seals', money: 'money', savings: 'money/savings', goals: 'goals', wheel: 'goals/wheel', bingo: 'goals/bingo', cards: 'habits/cards', library: 'library', care: 'self-care', home: 'home', letters: 'letters', summary: 'year/summary' };
const out = new URL('out/', here);
await mkdir(new URL('screens/', out), { recursive: true });
await mkdir(new URL('listing/', out), { recursive: true });

const server = await preview({ preview: { port: 4329, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4329/';
const browser = await chromium.launch();
const problems = [];

async function planner(size, theme) {
  const [width, height, deviceScaleFactor] = SIZES[size];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, reducedMotion: 'reduce' });
  await context.addInitScript((patch) => {
    if (localStorage.getItem('demo')) return;
    localStorage.setItem('demo', '1');
    localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch }));
  }, { ...demo, settings: { ...demo.settings, theme } });
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(`${size} ${theme}: ${e.message}`));
  await page.clock.setFixedTime(new Date('2027-09-15T09:30:00'));
  await page.goto(url);
  await page.waitForTimeout(1200);
  return page;
}
async function screens(size, theme, pages = Object.keys(PAGES)) {
  const page = await planner(size, theme);
  for (const name of pages) {
    await page.evaluate((p) => { location.hash = `#/${p}`; }, PAGES[name]);
    await page.waitForTimeout(name === 'summary' ? 1500 : 500);
    // News cards are lovely in life and in the way in a picture.
    for (let i = 0; i < 8; i++) { const close = page.locator('[role=status] button[aria-label=Close]').first(); if (!(await close.count())) break; await close.click(); }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({ path: new URL(`screens/${theme}-${size}-${name}.png`, out).pathname });
  }
  // Two sheets that open with a tap, for the buyers' PDF
  if (size === 'phone' && theme === 'cranberry') for (const [name, path, button] of [['add', 'today', 'Add something'], ['shop', 'today', /Shop$/]]) {
    await page.evaluate((p) => { location.hash = `#/${p}`; }, path);
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: button }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: new URL(`screens/${theme}-${size}-${name}.png`, out).pathname });
    await page.keyboard.press('Escape');
  }
  // One card on its own for the first picture of the listing
  if (size === 'desktop' && theme === 'cranberry') {
    await page.evaluate(() => { location.hash = '#/today'; });
    await page.waitForTimeout(700);
    const card = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Today’s quests' }) }).last();
    await card.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await card.screenshot({ path: new URL('screens/cranberry-desktop-quests.png', out).pathname });
  }
  await page.context().close();
}
async function cover() {
  const [width, height, deviceScaleFactor] = SIZES.phone;
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor, reducedMotion: 'reduce' })).newPage();
  await page.goto(url);
  await page.waitForTimeout(800);
  await page.screenshot({ path: new URL('screens/cranberry-phone-cover.png', out).pathname });
  await page.context().close();
}
const only = process.argv[2]; // `npm run shots -- 01` redraws one finished picture
if (!only) {
await Promise.all([screens('phone', 'cranberry'), screens('phone', 'cream'), screens('tablet', 'cranberry')]);
await Promise.all([screens('desktop', 'cranberry'), screens('desktop', 'cream'), screens('tablet', 'cream', ['today', 'greenhouse', 'week'])]);
await Promise.all([screens('phone', 'moss', ['today', 'month']), screens('phone', 'lavender', ['today', 'month']), cover()]);
}

/** Paper pages as pictures, and the flowers as drawings. */
async function paper() {
  const context = await browser.newContext({ viewport: { width: 1031, height: 727 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await context.addInitScript((patch) => localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch })), demo);
  const p = await context.newPage();
  await p.clock.setFixedTime(new Date('2027-09-15T09:30:00'));
  await p.goto(`${url}#/year`);
  await p.waitForTimeout(1200);
  const drawings = await p.locator('main a[href*="month/"] svg').evaluateAll((all) => all.map((s) => s.outerHTML));
  await p.emulateMedia({ media: 'print' });
  for (const [name, path] of [['month', 'month/09'], ['week', 'week']]) {
    await p.evaluate((x) => { location.hash = `#/${x}`; }, path);
    await p.waitForTimeout(600);
    await p.locator('.print-sheet').screenshot({ path: new URL(`screens/paper-${name}.png`, out).pathname });
  }
  await context.close();
  return drawings;
}
const flowers = await paper();
if (flowers.length !== 12) problems.push(`${flowers.length} flowers instead of 12`);

// The finished pictures are pages of their own, drawn with the planner's fonts and colours.
const css = (await readdir(new URL('../dist/assets/', here))).find((f) => /^index-.*\.css$/.test(f));
const page = await (await browser.newContext({ viewport: { width: 1500, height: 1125 }, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage();
await page.route('**/shop/**', async (r) => {
  const name = decodeURIComponent(new URL(r.request().url()).pathname.split('/').pop());
  await r.fulfill({ body: await readFile(new URL(`screens/${name}`, out)), contentType: 'image/png' });
});
for (const [name, body] of listing(flowers).filter(([n]) => !only || n.startsWith(only))) {
  const high = name === '01-cover' ? 1500 : 1125; // the first picture is square
  await page.setViewportSize({ width: 1500, height: high });
  await page.goto(url);
  await page.setContent(`<!doctype html><html data-look="${name.includes('white') ? 'cream' : 'cranberry'}">${style}<style>body { height: ${high}px }</style><link rel="stylesheet" href="${url}assets/${css}">${body}</html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const spills = await page.evaluate((h) => [...document.querySelectorAll('h1,h2,p,li')].filter((e) => { const b = e.getBoundingClientRect(); return b.left < 40 || b.right > 1460 || b.top < 30 || b.bottom > h - 25; }).map((e) => e.textContent.slice(0, 40)), high);
  const empty = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length);
  if (empty) problems.push(`${name}: ${empty} pictures did not load`);
  if (spills.length) problems.push(`${name}: ${spills.join(' | ')}`);
  await writeFile(new URL(`listing/${name}.jpg`, out), await page.screenshot({ type: 'jpeg', quality: 82 }));
}
await browser.close();
await new Promise((done) => { server.httpServer.close(done); server.httpServer.closeAllConnections?.(); });
console.log(problems.length ? problems.join('\n') : 'All pictures are ready.');
process.exit(problems.length ? 1 : 0);
