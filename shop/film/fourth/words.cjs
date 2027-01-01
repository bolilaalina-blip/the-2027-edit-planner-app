// The words, once in wine for the day and once in cream for the night
const { chromium } = require('playwright'), fs = require('fs');
const R = process.env.REPO ?? require('path').join(__dirname, '../../../');
const f = (p) => 'data:font/woff2;base64,' + fs.readFileSync(R + 'node_modules/@fontsource-variable/' + p).toString('base64');
const W = { split: 'day <i>vs</i> night<br><span style="position:relative;left:9px">in my planner</span>', morning: 'morning <i>her</i>', evening: 'evening <i>her</i>', tick: 'I tick it,<br>she <i>does</i> it', end: '<span style="position:relative;left:-13px">2027 <i>planner</i>,</span><br><span style="position:relative;left:32px">link in my bio</span>' };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 500 } });
  for (const [k, h] of Object.entries(W)) for (const [n, c] of [['day', '#6d1630'], ['night', '#fff0dc']]) {
    await p.setContent(`<style>@font-face{font-family:O;src:url(${f('outfit/files/outfit-latin-wght-normal.woff2')});font-weight:100 900}@font-face{font-family:B;font-style:italic;src:url(${f('libre-bodoni/files/libre-bodoni-latin-wght-italic.woff2')});font-weight:400 700}
      body{margin:0}#x{display:inline-block;padding:30px;text-align:center;white-space:nowrap;font:600 98px/1.1 O;color:${c};letter-spacing:-.015em}i{font-family:B;font-weight:500;font-size:1.1em;letter-spacing:0}</style><div id="x">${h}</div>`);
    await p.evaluate(() => document.fonts.ready); await p.locator('#x').screenshot({ path: `${__dirname}/art/${k}-${n}.png`, omitBackground: true });
  }
  await b.close();
})();
