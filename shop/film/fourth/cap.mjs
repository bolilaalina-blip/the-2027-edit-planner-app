// The same minutes of the same room, recorded at three hours. What she does and where the camera stands is alike to the pixel.
// node cap.mjs <take>   takes: still, label, day, dusk, night, dayturn, nightturn
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
const R = process.env.REPO ?? new URL('../../../', import.meta.url).pathname;
const require = createRequire(R + 'package.json');
const { chromium } = require('@playwright/test');
const { preview } = await import(R + 'node_modules/vite/dist/node/index.js');
const F = new URL('.', import.meta.url).pathname;
const demo = JSON.parse(await readFile(R + 'shop/demo-year.json', 'utf8')); const base = demo.data ?? demo;
const PORT = Number(process.env.PORT ?? 4381);
const server = await preview({ root: R, preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch();
const coins = {}; for (let i = 1; i <= 12; i++) coins[`2027-08-${String(i).padStart(2, '0')}`] = Array.from({ length: 12 }, (_, k) => `task:o${i}${k}`);
const HOUR = { day: '09:30', dusk: '19:00', night: '21:30' }, TODAY = '2027-09-15', [W, H] = [540, 960];
const CLIP = { x: 0, y: 190, width: W, height: 580 };
async function open(hour, { label = false, dpr = 2 } = {}) {
  const p = structuredClone(base);
  Object.assign(p.settings, { theme: 'cream', roomStyle: 'paris', me: { shape: 'girl', skin: 2, hair: 'waves', hairColor: 'copper', eyes: 'green', outfit: 'shirt', glasses: 'none' } });
  p.tasks = [...p.tasks.filter((t) => t.date !== TODAY), ...['Fresh flowers', 'Read a little'].map((text, i) => ({ id: 'film' + i, text, date: TODAY, priority: 0, doneOn: [], createdAt: i }))];
  p.days[TODAY] = { ...p.days[TODAY], checkIn: { mood: 5 }, habits: [] };
  for (const j of p.money.jars ?? []) if (j.dream === 'camera') delete j.doneOn, j.dream = 'gift';
  p.nest = { coins, bought: { blossoms: 100, ginger: 250 }, away: [] };
  const c = await browser.newContext({ viewport: { width: 700, height: 1400 }, deviceScaleFactor: dpr, serviceWorkers: 'block' });
  await c.addInitScript((x) => { if (localStorage.getItem('demo')) return; localStorage.setItem('demo', '1'); localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch: x })); localStorage.setItem('edit2027:opened', '1'); }, p);
  const page = await c.newPage(); page.on('pageerror', (e) => { console.error('ERR', e.message); process.exitCode = 1; });
  const zero = new Date(`${TODAY}T${HOUR[hour]}:00`).getTime();
  await page.clock.install({ time: zero }); await page.goto(`http://localhost:${PORT}/#/today`);
  await page.waitForSelector('section[aria-label="My room"] canvas', { state: 'attached', timeout: 30000 });
  if (!label) await page.addStyleTag({ content: `html,body,#root{background:transparent!important}body *{visibility:hidden}section[aria-label="My room"]{position:fixed!important;left:0;top:0;z-index:9999;width:${W}px!important;margin:0!important;display:block!important;border-radius:0!important;box-shadow:none!important;background:none!important}section[aria-label="My room"]>div:first-child{height:${H}px!important;width:${W}px!important;background:none!important}section[aria-label="My room"] canvas{visibility:visible!important}` });
  await page.evaluate(() => { for (let e = document.querySelector('section[aria-label="My room"]').parentElement; e; e = e.parentElement) { e.style.transform = 'none'; e.style.animation = 'none'; e.style.zIndex = 'auto'; } });
  await page.waitForFunction(() => { const e = document.querySelector('section[aria-label="My room"] canvas'); return e && !e.classList.contains('invisible'); }, null, { timeout: 30000 });
  await page.clock.runFor(800);
  // From here on time stands still unless it is moved by hand, and it stands at the same moment in every take
  await page.clock.pauseAt(zero + 90_000); await page.evaluate(() => Object.defineProperty(document, 'hidden', { get: () => true }));
  await run(page, 4000);
  return page;
}
const run = async (page, ms) => { for (let t = 0; t < ms; t += 32) await page.clock.runFor(32); };
const tick = (page, text) => page.evaluate((t) => [...document.querySelectorAll('[role=checkbox]')].find((b) => b.getAttribute('aria-label') === t).click(), text);
async function shoot(page, name, n, dt, each) {
  await rm(`${F}clips/${name}`, { recursive: true, force: true }); await mkdir(`${F}clips/${name}`, { recursive: true });
  for (let i = 0; i < n; i++) { await each?.(i); await page.clock.runFor(dt); await page.screenshot({ path: `${F}clips/${name}/${String(i).padStart(4, '0')}.png`, omitBackground: true, clip: CLIP }); if (i % 20 === 19) console.log(name, i + 1); }
}
// Ticked at 0. She is at the flowers after 1.6 s, waters, and goes on to the armchair.
const WATER = 2544, LEAVE = 4608, CHAIR = LEAVE + 48 * 84;
const turning = (page) => (i) => { const t = (i + 1) / 60; return page.mouse.move(400 - 68 * (t * t * (3 - 2 * t)) - (i ? 0 : 0), 850); };
const grab = async (page) => { await page.mouse.move(400, 850); await page.mouse.down(); };
const TAKES = {
  async still() { for (const [h, o] of [['day'], ['dusk'], ['night']]) { const page = await open(h, o); await page.screenshot({ path: `${F}still-${h}.png`, omitBackground: true, clip: CLIP }); await page.close(); } },
  /** The line of the planner with its box, before and after the tick. */
  async label() {
    const page = await open('day', { label: true, dpr: 4 });
    for (const [k, t] of [['flowers', 'Fresh flowers'], ['read', 'Read a little']]) {
      await page.evaluate((t) => { document.getElementById('line')?.removeAttribute('id'); [...document.querySelectorAll('[role=checkbox]')].find((x) => x.getAttribute('aria-label') === t).closest('li').id = 'line'; }, t);
      await page.addStyleTag({ content: '#line{position:fixed!important;left:0;top:0;z-index:99999;background:#fff;border:0!important;padding:0 6px 0 16px!important;width:216px}' });
      await page.locator('#line').screenshot({ path: `${F}art/${k}0.png` }); await tick(page, t); await run(page, 800); await page.evaluate(() => document.getAnimations().forEach((a) => a.finish?.())).catch(() => {}); await page.locator('#line').screenshot({ path: `${F}art/${k}1.png` });
    }
  },
  async day() { const page = await open('day'); await tick(page, 'Fresh flowers'); await run(page, WATER); await shoot(page, 'water', 129, 16); await tick(page, 'Read a little'); await shoot(page, 'walk-day', 84, 48); },
  async dusk() { const page = await open('dusk'); await tick(page, 'Fresh flowers'); await run(page, LEAVE); await tick(page, 'Read a little'); await shoot(page, 'walk-dusk', 84, 48); },
  async night() { const page = await open('night'); await tick(page, 'Fresh flowers'); await run(page, LEAVE); await tick(page, 'Read a little'); await shoot(page, 'walk-night', 84, 48); await shoot(page, 'read', 200, 16); },
  async dayturn() { const page = await open('day'); await tick(page, 'Fresh flowers'); await run(page, WATER); await grab(page); await shoot(page, 'turn-day', 60, 20, turning(page)); },
  async nightturn() { const page = await open('night'); await tick(page, 'Fresh flowers'); await run(page, LEAVE); await tick(page, 'Read a little'); await run(page, CHAIR - LEAVE + 2400); await grab(page); await shoot(page, 'turn-night', 60, 16, turning(page)); },
};
const t = Date.now();
for (const k of process.argv.slice(2)) { await TAKES[k](); console.log(k, 'ok', ((Date.now() - t) / 1000).toFixed(0) + 's'); }
await browser.close(); server.httpServer.closeAllConnections?.(); server.httpServer.close(); process.exit();
