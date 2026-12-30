// Records the real planner frame by frame, on a clock of its own. node cap.mjs clip...
import { mkdir, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
const R = new URL('../../', import.meta.url).pathname;
const require = createRequire(R + 'package.json');
const { chromium } = require('@playwright/test');
const { preview } = await import(R + 'node_modules/vite/dist/node/index.js');
const F = new URL('.', import.meta.url).pathname;
const demo = JSON.parse(await readFile(R + 'shop/demo-year.json', 'utf8'));
const base = demo.data ?? demo;
const FPS = 30, W = 1200, H = 750;
const PORT = Number(process.env.PORT ?? 4341);
const server = await preview({ root: R, preview: { port: PORT, strictPort: true }, logLevel: 'error' });
const url = `http://localhost:${PORT}/`;
const browser = await chromium.launch();
const coins = {}; for (let i = 1; i <= 12; i++) coins[`2027-08-${String(i).padStart(2, '0')}`] = Array.from({ length: 12 }, (_, k) => `task:o${i}${k}`);
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

async function open({ settings = {}, nest = {}, time = '2027-09-15T20:40:00', path = 'today' } = {}) {
  const patch = structuredClone(base);
  Object.assign(patch.settings, { theme: 'cranberry', roomStyle: 'paris' }, settings);
  patch.nest = { coins, bought: {}, away: [], ...nest };
  const c = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Number(process.env.DPR ?? 1.5), serviceWorkers: 'block' });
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
    await page.screenshot({ path: `${dir}/${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 94 });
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
const CLIPS = {
  async room() {
    const p = await open({ nest: { bought: { blossoms: 100, paperstars: 80 } } });
    const r = await reel('room', p, { x: 700, y: 610 });
    await r.run(0.1); await r.drag(-210, 1.0); await r.press(['button', 'Today’s tasks'], 0.35); await r.run(0.9); mark('room', r);
    await r.press(['[role=checkbox],input[type=checkbox]', 'Send the invoice'], 0.35); mark('room', r); await r.run(1.1);
  },
  async cat() {
    const p = await open({ nest: { bought: { blossoms: 100, paperstars: 80 } } });
    const r = await reel('cat', p, { x: 860, y: 330 });
    await r.press(['section button', 'Shop'], 0.3); mark('cat', r); await r.run(0.25);
    await r.press(['button', 'Company'], 0.3); mark('cat', r); await r.run(0.25);
    await r.press(['button', 'A ginger cat'], 0.4); mark('cat', r); await r.run(0.4);
    await r.press(['dialog button', 'Close'], 0.3); mark('cat', r); await r.to(640, 640, 0.6); await r.run(1.1);
  },
  async year() { const p = await open({ path: 'year' }); const r = await reel('year', p, { x: 760, y: 560, cursor: 0 }); await r.run(0.2); await r.scroll(330, 1.25); await r.run(0.5); },
};
for (const s of ['paris', 'academia', 'cozy', 'japanese', 'boho']) CLIPS[`style-${s}`] = async () => {
  const p = await open({ settings: { roomStyle: s } }); const i = ['paris', 'academia', 'cozy', 'japanese', 'boho'].indexOf(s);
  const r = await reel(`style-${s}`, p, { x: 640, y: 610 }); const x0 = 90 - i * 45;
  await r.page.mouse.move(r.at.x, r.at.y); await r.page.mouse.down(); r.at.x += x0; await r.page.mouse.move(r.at.x, r.at.y); await r.run(0.7, async () => { r.at.x -= 2.2; await r.page.mouse.move(r.at.x, r.at.y); }); await r.page.mouse.up();
};
for (const s of ['moss', 'lagoon', 'lavender', 'espresso', 'cream', 'cranberry']) CLIPS[`look-${s}`] = async () => { const p = await open({ settings: { theme: s } }); const r = await reel(`look-${s}`, p, { cursor: 0 }); await r.run(s === 'cranberry' ? 2 : 0.6); };
const want = process.argv.slice(2);
await Promise.all([0, 1].map(async (k) => { for (const [i, w] of want.entries()) if (i % 2 === k) { const t = Date.now(); try { await CLIPS[w](); console.log(w, 'ok', ((Date.now() - t) / 1000).toFixed(0) + 's'); } catch (e) { console.log(w, 'FAILED', e.message.slice(0, 300)); process.exitCode = 1; } } }));
await browser.close(); server.httpServer.closeAllConnections?.(); server.httpServer.close(); process.exit();
