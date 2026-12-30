/**
 * The shop video: the real planner, used on a laptop. Square, silent, under 15 seconds.
 *   npm run build && npm run video        needs ffmpeg
 * Result: shop/out/video.mp4. Every frame is drawn on its own, so the motion is even on any computer.
 */
import { spawn } from 'node:child_process';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { listing, style } from './listing.mjs';

const FPS = 30;
const here = new URL('.', import.meta.url);
await mkdir(new URL('out/', here), { recursive: true });
const demo = JSON.parse(await readFile(new URL('demo-year.json', here), 'utf8'));
const css = (await readdir(new URL('../dist/assets/', here))).find((f) => /^index-.*\.css$/.test(f));
const server = await preview({ preview: { port: 4333, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4333/';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1500, height: 1500 }, serviceWorkers: 'block' });
await context.addInitScript((patch) => {
  if (localStorage.getItem('demo')) return;
  localStorage.setItem('demo', '1');
  localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch }));
}, demo);
const page = await context.newPage();
page.on('pageerror', (e) => { console.error(e.message); process.exitCode = 1; });
await page.clock.setFixedTime(new Date('2027-09-15T09:30:00'));

// The flowers are drawings from the planner's own Year page.
await page.goto(`${url}#/year`);
await page.waitForTimeout(1200);
const flowers = await page.locator('main a[href*="month/"] svg').evaluateAll((all) => all.map((s) => s.outerHTML));
const room = listing(flowers)[0][1].match(/<div class="room">[\s\S]*?<div class="wood"><\/div><\/div>/)[0];
const flower = (m, x, y, w) => `<div class="flower" style="left:${x}px;top:${y}px;width:${w}px">${flowers[m - 1]}</div>`;

const [W, H, SCALE, X, Y] = [1200, 750, 1.09, 96, 356]; // the screen inside the laptop
await page.route('**/scene.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html data-look="cranberry">${style}<link rel="stylesheet" href="${url}assets/${css}"><style>
  body { height: 1500px; } .lid { box-sizing: content-box; }
  #caption { left: 60px; top: 92px; width: 1380px; text-align: center; color: #fff6f1; font: 400 104px/1.05 'Libre Bodoni Variable', serif; letter-spacing: -0.01em; white-space: nowrap; }
  iframe { display: block; width: ${W}px; height: ${H}px; border: 0; transform: scale(${SCALE}); transform-origin: 0 0; background: #fbf1ef; }
  #cursor { left: 0; top: 0; width: 46px; filter: drop-shadow(0 3px 4px rgb(40 8 22 / 0.4)); } #ring { left: 0; top: 0; width: 70px; height: 70px; margin: -35px; border-radius: 50%; border: 5px solid #b0426a; opacity: 0; }
</style><body>${room}<div id="caption" class="at"></div>
  <div class="lid" style="left:${X - 18}px;top:${Y - 18}px;width:${W * SCALE}px;height:${H * SCALE}px"><div style="width:100%;height:100%;overflow:hidden;border-radius:8px"><iframe src="${url}#/today"></iframe></div></div>
  <div class="base" style="left:20px;top:${Y + H * SCALE + 22}px;width:1460px"></div>${flower(3, 1010, 1205, 205)}${flower(4, 1195, 1135, 255)}
  <div id="ring" class="at"></div><svg id="cursor" class="at" viewBox="0 0 24 24"><path d="M4 2l15 12.500-6.700.700L16 22l-3 1.300-3.600-7L4 20z" fill="#2a1c21" stroke="#fff" stroke-width="1.500"/></svg></body></html>` }));
await page.goto(`${url}scene.html`);
await page.waitForTimeout(1500);
const app = page.frames().find((f) => f !== page.mainFrame());

// Load every page once and put the news cards away.
const go = (path) => app.evaluate((p) => { location.hash = `#/${p}`; }, path);
for (const p of ['month/09', 'habits', 'money', 'library', 'year', 'today']) {
  await go(p);
  await page.waitForTimeout(450);
  for (let i = 0; i < 8; i++) { const close = app.locator('[role=status] button[aria-label=Close]').first(); if (!(await close.count())) break; await close.click(); await page.waitForTimeout(60); }
}
await page.waitForTimeout(700);

const file = new URL('out/video.mp4', here).pathname;
const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-vf', 'scale=1440:1440:flags=lanczos:out_range=tv', '-movflags', '+faststart', '-an', file], { stdio: ['pipe', 'inherit', 'inherit'] });

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const at = { x: 1010, y: 1010, scroll: 0, ring: 9, caption: 9 };
let frames = 0;
async function shoot() {
  at.ring += 1 / FPS; at.caption += 1 / FPS;
  await Promise.all([
    page.evaluate((s) => {
      const ring = document.getElementById('ring'), r = Math.min(1, s.ring / 0.4);
      ring.style.cssText = `transform:translate(${s.x}px,${s.y}px) scale(${0.3 + r * 0.9});opacity:${1 - r}`;
      document.getElementById('cursor').style.transform = `translate(${s.x - 8}px,${s.y - 4}px) scale(${s.ring < 0.14 ? 0.88 : 1})`;
      const c = Math.min(1, s.caption / 0.3);
      document.getElementById('caption').style.cssText = `opacity:${c};transform:translateY(${(1 - c) * 18}px)`;
    }, at),
    app.evaluate(([y, ms]) => {
      scrollTo({ top: y, behavior: 'instant' });
      for (const a of document.getAnimations()) {
        if (a.playState !== 'paused') { a.pause(); a.currentTime = a.currentTime > 60 ? 0 : a.currentTime ?? 0; }
        const end = a.effect.getComputedTiming().endTime, next = Number(a.currentTime) + ms;
        if (next >= end) a.finish(); else a.currentTime = next;
      }
    }, [at.scroll, 1000 / FPS]),
  ]);
  const image = await page.screenshot({ type: 'jpeg', quality: 95 });
  if (!ffmpeg.stdin.write(image)) await new Promise((done) => ffmpeg.stdin.once('drain', done));
  frames++;
}
const run = async (seconds, step = () => {}) => { const n = Math.round(seconds * FPS); for (let i = 1; i <= n; i++) { step(ease(i / n)); await shoot(); } };
const hold = (s) => run(s);
const scroll = (to, s) => { const from = at.scroll; return run(s, (t) => { at.scroll = from + (to - from) * t; }); };
async function press(target, s, caption) {
  const b = await target.evaluate((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const [x0, y0, x1, y1] = [at.x, at.y, X + b[0] * SCALE, Y + b[1] * SCALE];
  await run(s, (t) => { at.x = x0 + (x1 - x0) * t; at.y = y0 + (y1 - y0) * t; });
  await target.evaluate((e) => e.click());
  at.ring = 0;
  if (caption) { at.scroll = 0; await say(caption); }
  await page.waitForTimeout(120);
}
const say = (text) => { at.caption = 0; return page.evaluate((t) => { document.getElementById('caption').textContent = t; }, text); };
const menu = (name) => app.getByRole('navigation', { name: 'Sections' }).getByRole('link', { name, exact: true });

await say('Your day on one calm page');
at.caption = 9; // the first frame is also the still picture
await hold(0.5);
await press(app.getByRole('checkbox', { name: 'Plan the autumn trip' }).first(), 0.7);
await hold(0.8);
await scroll(560, 1.1);
await hold(0.2);
for (const [name, caption, to] of [['Month', 'See the month ahead', 330], ['Habits', 'Small steps count', 230], ['Money', 'Know where it goes', 430], ['Library', 'A shelf for the year', 110]]) {
  await press(menu(name), 0.45, caption);
  await hold(0.45);
  await scroll(to, 0.8);
  await hold(0.15);
}
await press(menu('Year'), 0.45, 'Twelve months, twelve flowers');
await hold(0.4);
await scroll(330, 1.1);
await hold(1.6);

ffmpeg.stdin.end();
await new Promise((done) => ffmpeg.on('close', done));
await browser.close();
await new Promise((done) => { server.httpServer.close(done); server.httpServer.closeAllConnections?.(); });
console.log(`${file}: ${(frames / FPS).toFixed(1)} seconds`);
process.exit(process.exitCode ?? 0);
