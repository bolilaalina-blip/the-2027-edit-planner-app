// Records the real planner frame by frame, on a clock of its own. node cap.mjs clip...
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
const R = new URL('../../../', import.meta.url).pathname;
const require = createRequire(R + 'package.json');
const { chromium } = require('@playwright/test');
const { preview } = await import(R + 'node_modules/vite/dist/node/index.js');
const F = new URL('.', import.meta.url).pathname;
const demo = JSON.parse(await readFile(R + 'shop/demo-year.json', 'utf8'));
const base = demo.data ?? demo;
const snap = async (n) => ({ src: 'data:image/jpeg;base64,' + (await readFile(`${F}ph/${n}.jpg`)).toString('base64'), createdAt: 1 });
const FPS = 30, W = 1200, H = 750;
const PORT = Number(process.env.PORT ?? 4341);
const server = await preview({ root: R, preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const url = `http://localhost:${PORT}/`;
const browser = await chromium.launch();
const coins = {}; for (let i = 1; i <= 12; i++) coins[`2027-08-${String(i).padStart(2, '0')}`] = Array.from({ length: 12 }, (_, k) => `task:o${i}${k}`);
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

async function open({ settings = {}, nest = {}, time = '2027-09-15T20:40:00', path = 'today', w = W, h = H, dpr = 2, more = {} } = {}) {
  const patch = structuredClone(base);
  Object.assign(patch.settings, { theme: 'cranberry', roomStyle: 'paris' }, settings);
  patch.nest = { coins, bought: {}, away: [], ...nest };
  Object.assign(patch, structuredClone(more));
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, serviceWorkers: 'block' });
  await c.addInitScript((p) => { if (localStorage.getItem('demo')) return; localStorage.setItem('demo', '1'); localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch: p })); localStorage.setItem('edit2027:opened', '1'); }, patch);
  const page = await c.newPage();
  page.on('pageerror', (e) => { console.error('ERR', e.message); process.exitCode = 1; });
  await page.clock.install({ time: new Date(time) });
  await page.goto(`${url}#/${path}`);
  await page.waitForTimeout(1500);
  for (let i = 0; i < 9; i++) { const x = page.locator('[role=status] button[aria-label=Close]').first(); if (!(await x.count())) break; await x.evaluate((e) => e.click()); await page.waitForTimeout(150); }
  await page.screenshot({ path: F + 'dbg.png' });
  if (path === 'today') await page.waitForFunction(() => { const e = document.querySelector('section[aria-label="My room"] canvas'); return e && !e.classList.contains('invisible'); }, null, { timeout: 40000 });
  await page.waitForTimeout(2500);
  await page.addStyleTag({ content: '#top{position:fixed;inset:0;width:100vw;height:100vh;margin:0;padding:0;border:0;background:none;overflow:hidden;pointer-events:none}#cur{position:fixed;left:0;top:0;width:34px;z-index:99999;pointer-events:none;filter:drop-shadow(0 2px 3px rgb(0 0 0/.5))}#rg{position:fixed;left:0;top:0;width:54px;height:54px;margin:-27px;border-radius:50%;border:4px solid #ffd3d6;opacity:0;z-index:99998;pointer-events:none}::-webkit-scrollbar{display:none}' });
  await page.evaluate(() => { const d = document.createElement('div'); d.id = 'top'; d.popover = 'manual'; d.innerHTML = '<div id="rg"></div><svg id="cur" viewBox="0 0 24 24"><path d="M4 2l15 12.500-6.700.700L16 22l-3 1.300-3.600-7L4 20z" fill="#2a1118" stroke="#fff" stroke-width="1.600"/></svg>'; document.body.append(d); });
  const now = await page.evaluate(() => Date.now());
  await page.clock.pauseAt(new Date(now + 1500));
  return page;
}
async function reel(name, page, start) {
  const dir = `${F}clips/${name}`; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
  const at = { x: 800, y: 620, scroll: 0, ring: 9, cursor: 1, ...start };
  let n = 0;
  const shoot = async () => {
    at.ring += 1 / FPS;
    await page.clock.runFor(n % 3 === 0 ? 34 : 33);
    await page.evaluate(([s, ms]) => {
      if (s.scroll !== null) scrollTo({ top: s.scroll, behavior: 'instant' });
      const top = document.getElementById('top'); if (top.matches(':popover-open')) top.hidePopover(); top.showPopover();
      const r = Math.min(1, s.ring / 0.4), rg = document.getElementById('rg'), cu = document.getElementById('cur');
      rg.style.transform = `translate(${s.x}px,${s.y}px) scale(${0.3 + r * 0.9})`; rg.style.opacity = 1 - r;
      cu.style.transform = `translate(${s.x - 6}px,${s.y - 3}px) scale(${s.ring < 0.14 ? 0.86 : 1})`; cu.style.opacity = s.cursor;
      for (const a of document.getAnimations()) {
        if (a.playState === 'finished') continue;
        if (a.playState !== 'paused') { a.pause(); a.currentTime = a.currentTime > 60 ? 0 : a.currentTime ?? 0; }
        const end = a.effect.getComputedTiming().endTime, next = Number(a.currentTime) + ms;
        if (next >= end) a.finish(); else a.currentTime = next;
      }
    }, [at, 1000 / FPS]);
    await page.screenshot({ path: `${dir}/${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
    n++;
  };
  const run = async (s, step = () => {}) => { const k = Math.round(s * FPS); for (let i = 1; i <= k; i++) { await step(ease(i / k), i / k); await shoot(); } };
  const to = (x, y, s) => { const a = { ...at }; return run(s, async (t) => { at.x = a.x + (x - a.x) * t; at.y = a.y + (y - a.y) * t; await page.mouse.move(at.x, at.y); }); };
  const spot = (sel) => page.evaluate((q) => { const [s, txt] = q; const e = [...document.querySelectorAll(s)].filter((x) => (!txt || (x.getAttribute('aria-label') ?? x.textContent).includes(txt)) && x.getBoundingClientRect().width).at(0); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, Array.isArray(sel) ? sel : [sel]);
  const press = async (sel, s) => { const p = await spot(sel); if (!p) throw new Error(`nothing at ${sel}`); await to(p[0], p[1], s); await page.mouse.down(); await page.mouse.up(); at.ring = 0; await page.waitForTimeout(60); };
  const drag = async (dx, s, linear) => { const x = at.x; await page.mouse.move(at.x, at.y); await page.mouse.down(); await run(s, async (t, l) => { at.x = x + dx * (linear ? l : t); await page.mouse.move(at.x, at.y); }); await page.mouse.up(); };
  const scroll = (y, s) => { const a = at.scroll ?? 0; return run(s, (t) => { at.scroll = a + (y - a) * t; }); };
  return { at, run, to, press, drag, scroll, spot, page, count: () => n };
}
const mark = (c, r) => console.log('at', c, r.count());
const HOME = { bought: { blossoms: 100, paperstars: 80, ginger: 250 } };
const D = '2027-07-10';
const BINGO = [['See the mountains', 'mount', 1], ['Bake bread'], ['Host a dinner', 0, 1], ['Find my coffee spot', 'coffee', 1], ['Run ten kilometres', 0, 0, 'g2'], ['Read ten books', 'books', 1], ['Watch a sunrise', 'sea', 1], ['See a play', 0, 1], ['Cook ten new dishes', 0, 1], ['Say no, kindly'], ['Grow peonies', 'peony'], ['Try pottery'], ['Write to a friend', 0, 1], ['Take a dance class'], ['A trip on my own'], ['Slow tea mornings', 'tea', 1]];
const bingo = async () => { const snaps = {}; for (const [i, b] of BINGO.entries()) if (b[1]) snaps[`b${i}`] = await snap(b[1]); return { snaps, bingo: [{ id: 'card', title: 'My 2027 bingo', size: 4, createdAt: 1, pattern: 'gingham', color: 'rose', squares: BINGO.map(([text, , done, g], i) => ({ id: `b${i}`, text, ...(done ? { doneOn: D } : {}), ...(g ? { goal: g } : {}) })) }] }; };
const punch = () => { const days = structuredClone(base.days); for (const [d, x] of Object.entries(days)) if (d >= '2027-09-01') x.habits = x.habits.filter((h) => h !== 'w'); for (const d of ['02', '03', '05', '06', '08', '10', '11', '13', '14']) { const k = `2027-09-${d}`; if (days[k]) days[k].habits.push('w'); else console.log('no day', k); } return { days, punch: [{ id: 'p1', name: 'Walk outside', habits: ['w'], holes: 10, treat: 'A new book', color: 'teal', from: '2027-09-01', got: [], createdAt: 1, picture: 'shoe', pattern: 'stripes' }, { id: 'p2', name: 'Evenings for me', habits: ['r', 's'], holes: 15, treat: 'A massage', color: 'rose', from: '2027-09-10', got: [], createdAt: 1, picture: 'cup', pattern: 'gingham' }] }; };
const spotClip = (name, label) => async () => { const p = await open({ nest: HOME }); const r = await reel(name, p, { x: 560, y: 640 }); await r.press([`section[aria-label="My room"] button`, label], 0.3); mark(name, r); await r.run(1.75); };
const pageClip = (name, path, y = 0) => async () => { const p = await open({ path, dpr: 1.6 }); const r = await reel(name, p, { cursor: 0, scroll: y }); await r.run(0.75, (t) => { r.at.scroll = y + 60 * t; }); };
const CLIPS = {
  async home() { const p = await open({ nest: HOME, dpr: 3 }); const r = await reel('home', p, { x: 660, y: 610 }); await r.run(0.5); await r.drag(-170, 1.6); await r.drag(120, 1.7); await r.run(0.3); },
  desk: spotClip('desk', 'Desk:'), flowers: spotClip('flowers', 'Flower box:'), shelf: spotClip('shelf', 'Bookshelf:'),
  async bingo() {
    const p = await open({ path: 'goals/bingo', more: await bingo() });
    const r = await reel('bingo', p, { x: 1010, y: 820, scroll: Number(process.env.SY ?? 0) });
    await r.run(0.1); await r.scroll(213, 0.6); await r.run(0.2); await r.press(['main button', 'Grow peonies'], 0.45); mark('bingo', r); await r.run(0.35);
    await r.press(['dialog button', 'Done'], 0.35); mark('bingo', r); await r.to(1090, 560, 0.5); await r.run(1.9);
  },
  async cards() {
    const p = await open({ path: 'habits/cards', more: punch() });
    const r = await reel('cards', p, { x: 760, y: 640, scroll: Number(process.env.SY ?? 0) });
    await r.run(0.35); await r.press(['[role=checkbox]', 'Walk outside'], 0.45); mark('cards', r); await r.run(1.0);
    await r.press(['button', 'Take the treat'], 0.4); mark('cards', r); await r.run(1.7);
  },
  'page-week': pageClip('page-week', 'week'), 'page-month': pageClip('page-month', 'month/09'), 'page-money': pageClip('page-money', 'money'), 'page-year': pageClip('page-year', 'year', 200),
};
for (const s of ['moss', 'lagoon', 'lavender', 'espresso', 'cranberry']) CLIPS[`look-${s}`] = async () => { const p = await open({ nest: HOME, settings: { theme: s }, dpr: 1.6 }); const r = await reel(`look-${s}`, p, { cursor: 0 }); await r.run(s === 'cranberry' ? 2.7 : 0.75); };
if (process.env.STILL) { for (const [n, o] of [['bingo', { path: 'goals/bingo', more: await bingo() }], ['cards', { path: 'habits/cards', more: punch() }], ['today', { nest: HOME }]]) { const p = await open({ ...o, dpr: 1 }); await p.screenshot({ path: `${F}s_${n}.png` }); console.log(n, await p.evaluate(() => [...document.querySelectorAll('main button')].map((b) => (b.getAttribute('aria-label') ?? b.textContent).slice(0, 28) + '@' + Math.round(b.getBoundingClientRect().x) + ',' + Math.round(b.getBoundingClientRect().y)).join(' | ')));} await browser.close(); process.exit(); }
const want = process.argv.slice(2);
await Promise.all([0, 1].map(async (k) => { for (const [i, w] of want.entries()) if (i % 2 === k) { const t = Date.now(); try { await CLIPS[w](); console.log(w, 'ok', ((Date.now() - t) / 1000).toFixed(0) + 's'); } catch (e) { console.log(w, 'FAILED', e.message.slice(0, 300)); process.exitCode = 1; } } }));
await browser.close(); server.httpServer.closeAllConnections?.(); server.httpServer.close(); process.exit();
