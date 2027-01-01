// Every piece of text and the small drawings, as transparent pictures
const { chromium } = require('playwright'), fs = require('fs');
const R = process.env.REPO ?? require('path').join(__dirname, '../../../');
const f = (p) => 'data:font/woff2;base64,' + fs.readFileSync(R + 'node_modules/@fontsource-variable/' + p).toString('base64');
const box = (x, y, on) => `<rect x="${x}" y="${y}" width="52" height="52" rx="6" fill="none" stroke="#111" stroke-width="4"/>${on ? `<path d="M${x + 11} ${y + 27}l11 12 20-26" fill="none" stroke="#111" stroke-width="5"/>` : ''}`;
const TASKS = ['Slow coffee', 'Move for 20 minutes', 'Fresh flowers'];
const note = (n) => `<svg width="1080" height="960" font-family="Inter, Liberation Sans, sans-serif" font-size="50" fill="#111">${TASKS.map((t, i) => `${box(150, 418 + i * 118, i < n)}<text x="236" y="${462 + i * 118}">${t}</text>`).join('')}</svg>`;
let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
const fluff = Array.from({ length: 74 }, () => { const a = r() * 6.28, b = a + 1.2 + r() * 2.6, q = 16 + r() * 22, w = 14 + r() * 24, m = r() * 6.28; return `<path d="M${60 + Math.cos(a) * q} ${60 + Math.sin(a) * q}Q${60 + Math.cos(m) * w * 1.5} ${60 + Math.sin(m) * w * 1.5} ${60 + Math.cos(b) * w} ${60 + Math.sin(b) * w}" fill="none" stroke="${['#77726e', '#96918c', '#aeaaa5', '#85807b'][(r() * 4) | 0]}" stroke-width="${1.1 + r() * 1.3}" stroke-linecap="round"/>`; }).join('');
const plain = (t) => `<p class="plain">${t}</p>`, big = (t, k = '') => `<p class="big ${k}">${t}</p>`;
const ITEMS = {
  note0: note(0), note1: note(1), note2: note(2), note3: note(3),
  dust: `<svg width="120" height="120"><circle cx="60" cy="60" r="30" fill="#a5a09b" opacity=".4"/>${fluff}</svg>`,
  t0: plain('my to-do list'), t1: plain('coffee.'), t2: plain('stretch.'), t3: plain('flowers.'),
  vs: '<p class="vs">vs</p>',
  b0: big('my to-do list with<br>a <i>tiny</i> girl in it', 'two'), b1: big('<i>coffee!</i>', 'one'), b2: big('<i>stretch!</i>', 'one'), b3: big('<i>flowers!</i>', 'one'),
  e1: big('same tasks,<br>better <i>company</i>', 'end'), e2: big('2027 <i>planner</i>,<br>link in my bio', 'end'),
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 960 } });
  for (const [k, h] of Object.entries(ITEMS)) {
    await p.setContent(`<style>@font-face{font-family:O;src:url(${f('outfit/files/outfit-latin-wght-normal.woff2')});font-weight:100 900}@font-face{font-family:B;font-style:italic;src:url(${f('libre-bodoni/files/libre-bodoni-latin-wght-italic.woff2')});font-weight:400 700}
      body{margin:0}#x{display:inline-block}svg{display:block}p{margin:0;padding:12px 20px;text-align:center;white-space:nowrap}.plain{font:400 46px/1.2 Inter,Liberation Sans,sans-serif;color:#333}.vs{font:700 44px/78px O;color:#fff;background:#6d1630;width:78px;height:78px;border-radius:50%;padding:0}
      .big{font-family:O;font-weight:700;color:#6d1630;letter-spacing:-.015em}.big i{font-family:B;font-weight:500;letter-spacing:0;font-size:1.1em}.two{font-size:66px;line-height:1.08}.one{font-size:112px;line-height:1;padding:30px 30px}.end{font-size:104px;line-height:1.1}</style><div id="x">${h}</div>`);
    await p.evaluate(() => document.fonts.ready); await p.locator('#x').screenshot({ path: `${__dirname}/art/${k}.png`, omitBackground: true });
  }
  await b.close();
})();
