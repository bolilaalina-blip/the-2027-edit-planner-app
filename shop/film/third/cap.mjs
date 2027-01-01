// Records the real room of the planner: the girl, her three tasks, the lines with their boxes, the coins. node cap.mjs clip...
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
const R = process.env.REPO ?? new URL('../../../', import.meta.url).pathname;
const require = createRequire(R + 'package.json');
const { chromium } = require('@playwright/test');
const { preview } = await import(R + 'node_modules/vite/dist/node/index.js');
const F = new URL('.', import.meta.url).pathname;
const demo = JSON.parse(await readFile(R + 'shop/demo-year.json', 'utf8')); const base = demo.data ?? demo;
const PORT = Number(process.env.PORT ?? 4361);
const server = await preview({ root: R, preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
const coins = {}; for (let i = 1; i <= 12; i++) coins[`2027-08-${String(i).padStart(2, '0')}`] = Array.from({ length: 12 }, (_, k) => `task:o${i}${k}`);
const ME = { shape: 'girl', skin: 2, hair: 'waves', hairColor: 'copper', eyes: 'green', outfit: process.env.OUTFIT ?? 'shirt', glasses: 'none' };
async function open(w, h, dpr = 2, today = []) {
  const p = structuredClone(base);
  Object.assign(p.settings, { theme: 'cream', roomStyle: 'paris', me: ME });
  for (const x of p.habits) if (x.name === 'Move for twenty minutes') x.name = 'Move for 20 minutes';
  for (const d of Object.keys(p.days)) if (d >= '2027-09-15') p.days[d].habits = [];
  for (const j of p.money.jars ?? []) if (j.dream === 'camera') delete j.doneOn, j.dream = 'gift';
  p.nest = { coins: today.length ? { ...coins, '2027-09-15': today } : coins, bought: { blossoms: 100, paperstars: 80, ginger: 250 }, away: [] };
  const c = await browser.newContext({ viewport: { width: Math.max(w, 700), height: h + 620 }, deviceScaleFactor: dpr, serviceWorkers: 'block' });
  await c.addInitScript((x) => { if (localStorage.getItem('demo')) return; localStorage.setItem('demo', '1'); localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch: x })); localStorage.setItem('edit2027:opened', '1'); }, p);
  const page = await c.newPage(); page.on('pageerror', (e) => { console.error('ERR', e.message); process.exitCode = 1; });
  await page.clock.install({ time: new Date('2027-09-15T10:30:00') });
  await page.goto(`http://localhost:${PORT}/#/today`);
  await page.waitForSelector('section[aria-label="My room"] canvas', { state: 'attached', timeout: 60000 });
  // Only the picture: the room gets the size of the shot, what lies over it steps aside.
  await page.addStyleTag({ content: `section[aria-label="My room"]{position:fixed!important;left:0;top:0;z-index:9999;width:${w}px!important;margin:0!important;display:block!important;border-radius:0!important;box-shadow:none!important}section[aria-label="My room"]>div:first-child{height:${h}px!important;width:${w}px!important}section[aria-label="My room"]>div:first-child button{opacity:0!important}section[aria-label="My room"]>div:first-child>.stars{display:none}section[aria-label="My room"]>div:nth-child(2){max-height:none!important;width:620px}nav,header{visibility:hidden}[role=status]{z-index:99999!important}` });
  await page.evaluate(() => { for (let e = document.querySelector('section[aria-label="My room"]').parentElement; e; e = e.parentElement) { e.style.transform = 'none'; e.style.animation = 'none'; e.style.zIndex = 'auto'; } });
  return page;
}
async function ready(page) {
  await page.waitForFunction(() => { const e = document.querySelector('section[aria-label="My room"] canvas'); return e && !e.classList.contains('invisible'); }, null, { timeout: 60000 });
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 300));
}
const size = {};
async function shoot(page, name, n, w, h, { each, parts = {} } = {}) {
  for (const k of [name, ...Object.keys(parts).map((x) => `${name}-${x}`)]) { await rm(`${F}clips/${k}`, { recursive: true, force: true }); await mkdir(`${F}clips/${k}`, { recursive: true }); }
  for (let i = 0; i < n; i++) {
    await each?.(i);
    await page.clock.runFor(17); await page.clock.runFor(i % 3 ? 16 : 17);
    await page.evaluate((ms) => { for (const a of document.getAnimations()) { if (a.playState === 'finished') continue; if (a.playState !== 'paused') { a.pause(); a.currentTime = a.currentTime > 60 ? 0 : a.currentTime ?? 0; } const end = a.effect.getComputedTiming().endTime, next = Number(a.currentTime) + ms; if (next >= end) a.finish(); else a.currentTime = next; } }, 1000 / 30);
    const f = String(i).padStart(4, '0');
    await page.screenshot({ path: `${F}clips/${name}/${f}.jpg`, type: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: w, height: h } });
    for (const [k, [sel, last]] of Object.entries(parts)) { if (i >= last) continue; const b = await page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, sel); if (b) await page.screenshot({ path: `${F}clips/${name}-${k}/${f}.png`, clip: b }); }
  }
}
const settle = async (page, s) => { for (let i = 0; i < s * 25; i++) await page.clock.runFor(40); await page.waitForTimeout(300); };
const [CW, CH] = [676, 444];
const act = (name, thing, task, n) => async () => {
  const page = await open(CW, CH); await ready(page); await settle(page, 4.5);
  await page.evaluate((t) => [...document.querySelectorAll('section[aria-label="My room"] button')].find((b) => b.getAttribute('aria-label')?.startsWith(t)).click(), thing); await settle(page, 1.4);
  await page.evaluate((t) => { const b = [...document.querySelectorAll('section[aria-label="My room"] [role=checkbox]')].find((x) => x.getAttribute('aria-label') === t); b.closest('li').id = 'line'; }, task);
  await page.addStyleTag({ content: '#line{background:#fff;border:0!important;padding:0 14px!important}' });
  await shoot(page, name, n, CW, CH, { each: async (i) => { if (i === 4) await page.evaluate(() => document.querySelector('#line [role=checkbox]').click()); }, parts: { line: ['#line', 24], coin: ['[data-coins]', 44] } });
};
const PAPER = `section[aria-label="My room"]>div:first-child{background:radial-gradient(75% 42% at 50% 55%,rgb(246 190 200/.62),transparent 75%),linear-gradient(rgb(140 29 59/.055) 1px,transparent 1px) 0 0/36px 36px,linear-gradient(90deg,rgb(140 29 59/.055) 1px,transparent 1px) 0 0/36px 36px,#fbf5ea!important}`;
/** The line with its box and the coins, close up and sharp. */
const line = (name, thing, task, before) => async () => {
  const page = await open(330, 220, 4, before); await ready(page); await settle(page, 1);
  await page.evaluate((t) => [...document.querySelectorAll('section[aria-label="My room"] button')].find((b) => b.getAttribute('aria-label')?.startsWith(t)).click(), thing); await settle(page, .6);
  await page.evaluate((t) => { [...document.querySelectorAll('section[aria-label="My room"] [role=checkbox]')].find((x) => x.getAttribute('aria-label') === t).closest('li').id = 'line'; }, task);
  await page.addStyleTag({ content: '#line{background:#fff;border:0!important;padding:0 10px 0 14px!important;width:316px}' });
  await shoot(page, name, 42, 2, 2, { each: async (i) => { if (i === 4) await page.evaluate(() => document.querySelector('#line [role=checkbox]').click()); }, parts: { line: ['#line', 24], coin: ['[data-coins]', 42] } });
};
const CLIPS = {
  lcoffee: line('lcoffee', 'Armchair:', 'Slow coffee'), lstretch: line('lstretch', 'Flower box:', 'Move for 20 minutes', ['care:a']), lflowers: line('lflowers', 'Armchair:', 'Fresh flowers', ['care:a', 'habit:b']),
  async hello() { const page = await open(CW, CH); await ready(page); await shoot(page, 'hello', 120, CW, CH); },
  coffee: act('coffee', 'Armchair:', 'Slow coffee', 190), stretch: act('stretch', 'Flower box:', 'Move for 20 minutes', 190), flowers: act('flowers', 'Armchair:', 'Fresh flowers', 190),
  async full() {
    const page = await open(540, 960); await page.addStyleTag({ content: PAPER }); await ready(page); await page.mouse.move(360, 800); await page.mouse.down(); await page.mouse.move(360 + 84, 800);
    await settle(page, .3); await shoot(page, 'full', 125, 540, 960, { each: (i) => page.mouse.move(444 - 168 * (i / 124), 800) }); await page.mouse.up();
  },
};
const want = process.argv.slice(2);
if (process.env.STILL) { const page = await open(CW, CH); await ready(page); await settle(page, 1.2); await page.screenshot({ path: `${F}still.png` }); await browser.close(); process.exit(); }
await Promise.all([0, 1, 2].map(async (k) => { for (const [i, w] of want.entries()) if (i % 3 === k) { const t = Date.now(); try { await CLIPS[w](); console.log(w, 'ok', ((Date.now() - t) / 1000).toFixed(0) + 's'); } catch (e) { console.log(w, 'FAILED', e.message.slice(0, 300)); process.exitCode = 1; } } }));
await browser.close(); server.httpServer.closeAllConnections?.(); server.httpServer.close(); process.exit();
