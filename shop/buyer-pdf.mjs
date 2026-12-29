/**
 * The PDF a buyer downloads from Etsy.
 *   npm run build && npm run shots && npm run buyer-pdf -- https://2027.example.com/
 * The pictures come from `npm run shots`, so run that first.
 * Without an address it makes a draft that cannot be mistaken for the real file.
 */
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import QR from 'qrcode';
import { preview } from 'vite';

const given = process.argv[2];
if (given?.includes('#')) { console.error('Leave out everything from # on.'); process.exit(1); }
if (given && !/^https:\/\/[^\s/]+\.[^\s/]+(\/\S*)?$/.test(given)) { console.error('The address must start with https://'); process.exit(1); }
const address = given ? given.replace(/\/?$/, '/') : null;
const shown = address ? address.replace(/^https:\/\//, '').replace(/\/$/, '') : 'your address goes here';
const here = new URL('.', import.meta.url);
await mkdir(new URL('out/', here), { recursive: true });
const demo = JSON.parse(await readFile(new URL('demo-year.json', here), 'utf8'));

const server = await preview({ preview: { port: 4331, strictPort: true }, logLevel: 'error' });
const url = 'http://localhost:4331/';
const browser = await chromium.launch();
const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce', viewport: { width: 1200, height: 900 } });
await context.addInitScript((patch) => localStorage.setItem('edit2027:pending', JSON.stringify({ version: 1, patch })), demo);
const page = await context.newPage();
await page.clock.setFixedTime(new Date('2027-09-15T09:30:00'));
await page.goto(`${url}#/year`);
await page.waitForTimeout(1200);
const flowers = await page.locator('main a[href*="month/"] svg').evaluateAll((all) => all.map((s) => s.outerHTML));
const css = (await readdir(new URL('../dist/assets/', here))).find((f) => /^index-.*\.css$/.test(f));
const qr = address ? await QR.toString(address, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#2a1c21', light: '#0000' } }) : '<p style="text-align:center;font-size:12px">The QR code<br>appears here</p>';

const steps = (title, list) => `<section><h2>${title}</h2><ol>${list.map((x) => `<li>${x}</li>`).join('')}</ol></section>`;
const ask = (q, a) => `<div style="padding:7px 0"><h3>${q}</h3><p>${a}</p></div>`;
const ask2 = (q, a) => `<div style="padding:6px 16px 0"><h3>${q}</h3><p>${a}</p></div>`;
const flower = (m, style) => `<div class="flower" style="${style}">${flowers[m - 1]}</div>`;
const shot = async (name, size) => `<img class="phone" style="${size}" alt="" src="data:image/png;base64,${(await readFile(new URL(`out/screens/rose-phone-${name}.png`, here))).toString('base64')}">`;
const half = async (name, title, list) => `<div class="half">${await shot(name, 'width:44mm;height:76mm')}<div><h2>${title}</h2><ul>${list.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>`;
const button = `<a class="button" href="${address ?? '#'}">Open my planner</a>`;

const html = `<!doctype html><html lang="en" data-look="rose"><head><title>The 2027 Edit: your planner link</title><link rel="stylesheet" href="${url}assets/${css}"><style>
  @page { size: 148mm 210mm; margin: 0; }
  * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  html, body { background: none; margin: 0; }
  .sheet { --bg: #fbf1ef; --paper: #fffaf9; --soft: #f4d6dc; width: 148mm; height: 210mm; box-sizing: border-box; padding: 15mm 14mm 13mm; position: relative; overflow: hidden; break-after: page; background: var(--bg) radial-gradient(#f6e2e1 0.9px, transparent 1.1px) 0 0 / 13px 13px; color: var(--ink); font: 13.5px/1.5 'Outfit Variable', sans-serif; }
  .sheet:last-child { break-after: auto; }
  h1, h2 { font-family: 'Libre Bodoni Variable', serif; font-weight: 400; line-height: 1.08; margin: 0; text-wrap: balance; }
  h1 { font-size: 34px; } h2 { font-size: 20px; margin-bottom: 6px; } h3 { font-weight: 700; font-size: 14px; margin: 0 0 2px; } p { margin: 0; text-wrap: pretty; }
  .lead { margin-top: 8px; color: var(--text-muted); font-size: 15px; }
  section { background: var(--paper); border-radius: 14px; padding: 12px 16px; margin-top: 10px; }
  ol { margin: 0; padding-left: 20px; list-style: decimal; } li { padding: 2px 0; } li::marker { color: var(--accent); font-weight: 700; }
  ul { margin: 0; padding-left: 16px; list-style: disc; }
  .phone { flex: none; object-fit: cover; object-position: top; border-radius: 14px; border: 3px solid var(--ink); box-sizing: border-box; }
  .half { display: flex; gap: 7mm; align-items: center; margin-top: 6mm; }
  .button { display: inline-block; background: var(--accent); color: var(--on-accent); font-size: 18px; font-weight: 600; padding: 13px 30px; border-radius: 99px; text-decoration: none; }
  .flower { position: absolute; } .flower svg { width: 100%; height: auto; display: block; }
  .foot { position: absolute; left: 14mm; right: 14mm; bottom: 8mm; font-size: 11px; color: var(--text-muted); display: flex; justify-content: space-between; }
  .draft { position: absolute; top: 5mm; left: 0; right: 0; text-align: center; font-weight: 700; color: #c03a33; font-size: 12px; }
</style></head><body>${[
  `<p style="font-weight:600">HerPlanToBloom</p>
   <h1 style="font-size:62px;margin-top:9mm">The <span style="color:var(--accent)">2027</span> Edit</h1>
   <p style="font-size:18px;line-height:1.4;margin-top:5mm;max-width:92mm">Thank you, and welcome. Your planner opens in the browser on your phone, tablet or computer.</p>
   <div style="margin-top:8mm">${button}</div>
   <p style="margin-top:4mm;font-size:15px">or type <b>${shown}</b></p>
   <div style="position:absolute;left:14mm;bottom:19mm;width:37mm"><div style="width:37mm;height:37mm;background:var(--paper);border-radius:10px;padding:3.5mm;box-sizing:border-box;display:grid;align-items:center">${qr}</div><p style="font-size:12px;margin-top:2mm">Reading on a computer? Scan this with your phone.</p></div>
   ${flower(4, 'right:36mm;bottom:15mm;width:45mm')}${flower(3, 'right:5mm;bottom:15mm;width:39mm')}`,
  `<h1>Give it a home</h1><p class="lead">Add the planner to your home screen first, then start writing. It takes a minute.</p>
   ${steps('iPhone and iPad', ['Open the link in <b>Safari</b>.', 'Tap <b>Share</b>. If you do not see it, tap the three dots first.', 'Choose <b>Add to Home Screen</b>.', 'Open the planner from its new icon and write there. The icon and the browser keep separate pages.'])}
   ${steps('Android', ['Open the link in <b>Chrome</b>.', 'Tap the three dots, then <b>Add to Home screen</b> or <b>Install</b>.', 'Open the planner from its new icon.'])}
   ${steps('Computer', ['Open the link in your browser and save it as a bookmark.', 'In Chrome or Edge you can also choose <b>Install</b> in the address bar or the menu.'])}
   <p style="margin-top:12px">After the first visit the planner also opens without the internet.</p>`,
  `<h1>Your first five minutes</h1><p class="lead">A short setup asks for your name, country, currency and theme. You can skip it and change everything later.</p>
   <div style="display:flex;gap:7mm;margin-top:6mm">${await shot('today', 'width:52mm;height:112.5mm')}<div>
   <h2>Find your way</h2><p><b>Today, Week, Month and Year</b> are at the bottom of the phone screen. Everything else is under <b>More</b>. On a wide screen the menu is on the side.</p>
   <h2 style="margin-top:14px">Try this first</h2><ol><li>Open <b>Today</b> and write one line in <b>Top 3</b>.</li><li>Choose a habit or two in <b>Habits</b>.</li><li>Open <b>Month</b> and add a birthday.</li><li>Tick the first thing you finish.</li></ol>
   <p style="margin-top:14px">There is no save button for the day. The planner keeps what you write as you go.</p></div></div>`,
  `<h1>Plan your day</h1><p class="lead">Today is the page to open every morning. Fill in what helps and leave the rest.</p>
   ${steps('Tasks', ['Type a task and press Enter or the plus.', 'Tap its text to add a time, a priority, a repeat or another date.', 'Tap the box to tick it.'])}
   ${ask2('Top 3', 'The three things that matter most today. One is plenty.')}
   ${ask2('Hour by hour', 'Open it and tap an hour to block time for work, sport or dinner.')}
   ${ask2('Later', 'Thoughts without a date wait here. Tap one to give it a day.')}
   ${ask2('How are you?', 'Mood, energy, water, sleep and movement, in a few taps.')}
   ${ask2('Another day', 'Use the arrows at the top to look back or plan ahead.')}${flower(10, 'right:12mm;bottom:15mm;width:38mm')}${flower(9, 'right:52mm;bottom:15mm;width:36mm')}`,
  `<h1>See what is ahead</h1>
   ${await half('week', 'Week', ['Write one <b>weekly focus</b> at the top.', 'Swipe to see all seven days. On a computer they stand side by side.', 'Add a task under any day.', '<b>Move unfinished to next week</b> carries open tasks on.', 'Finish with the short <b>weekly review</b>.'])}
   ${await half('month', 'Month', ['Tap <b>Add a date</b> for birthdays, trips and deadlines.', 'Set one goal and up to three key results.', 'Close the month with <b>Monthly reset</b>.', 'Tap <b>Print</b> for a paper copy.'])}`,
  `<h1>Grow your flowers</h1>
   ${await half('habits', 'Habits', ['Start with a ready idea or tap <b>New habit</b>.', 'Choose every day, set days or a few times a week.', 'Tap a day to mark it.', 'Need a pause? <b>Take one today</b> gives you a gentle day and keeps your streaks.'])}
   ${await half('greenhouse', 'Year and Garden', ['Each month has its own flower. Tasks are its <b>water</b>, habits its <b>sun</b>, check-ins and reviews its <b>food</b>.', 'It never wilts. After a break it waits for you.', 'Find all twelve in <b>Year</b>, and seals, pots and themes in <b>Garden</b>.', 'Prefer it plain? Turn it off in <b>Settings</b>.'])}`,
  `<h1>Money and big plans</h1>
   ${await half('money', 'Money', ['Tap <b>Add</b> and type the amount. Choose a category and save.', 'Set a <b>spending plan</b> for the month.', 'Add subscriptions once and they count by themselves.', 'Open <b>Savings</b> to make a jar for a trip or a rainy day.'])}
   ${await half('goals', 'Goals', ['Add a goal and open it.', 'Give each quarter a <b>milestone</b> and cut it into <b>steps</b>.', 'Give a step a month and it shows up in Month.', 'See <b>Vision</b>, <b>Wheel</b> and <b>Reviews</b> for the bigger picture.'])}`,
  `<h1>A little time for you</h1>
   ${await half('wellbeing', 'Wellbeing', ['Check in once a day. The charts draw themselves.', 'Write down <b>three good things</b>.', 'Too much in your head? Put it in <b>Brain dump</b>.'])}
   ${await half('library', 'Library', ['Add a book under <b>Want to read</b>.', 'Move the slider while you read.', 'Finished books stand on your shelf. Choose the colour of the spine.', 'Films and series go to <b>Watchlist</b>, everything else to <b>Notes</b>.'])}`,
  `<h1>Keep your pages safe</h1><p class="lead">Everything you write stays on your device. It is not sent anywhere, so nobody can bring it back for you.</p>
   ${steps('Save a backup once a month', ['Open <b>Settings</b> and find <b>Backup</b>.', 'Tap <b>Save a backup</b> and keep the file in your cloud folder or email.', 'On a new device, open the planner, tap <b>Restore a backup</b> and choose the file.'])}
   <section><h2>Good to know</h2><p>Phone and tablet do not sync. Choose one as your main planner, or carry a backup file across.</p><p style="margin-top:6px">Clearing browser data also clears the planner. Save a backup before you do.</p><p style="margin-top:6px">Private windows forget everything when they close.</p></section>
   ${flower(6, 'right:12mm;bottom:15mm;width:38mm')}${flower(1, 'left:14mm;bottom:15mm;width:36mm')}${flower(5, 'left:55mm;bottom:15mm;width:37mm')}`,
  `<h1>Small questions</h1><p class="lead">Your first page can be one line. The rest will come.</p>
   <section>${ask('When can I start?', 'Today. You can plan ahead at any time, and the first flower starts to grow on 1 January 2027.')}
   ${ask('Can I open it in GoodNotes?', 'No. The planner is a small app in your browser, so you type and tap instead of writing with a pencil.')}
   ${ask('My pages are empty. What happened?', 'Most often the planner was opened in another browser or from another icon. Go back to the first one, or restore your backup.')}
   ${ask('Can I print it?', 'Yes. Month and Week have a Print button, and each fits on one sheet.')}
   ${ask('Is it too much for me?', 'Hide any section in Settings. You can bring it back later with everything you wrote.')}
   ${ask('Something does not work.', 'Send me a message on Etsy. Say which device and browser you use, and I will help.')}</section>
   <p style="margin-top:10px;font-size:11.5px;color:var(--text-muted)">For your personal use. Please do not share or resell the link. The money pages are for personal tracking and not financial advice. The wellbeing pages are a personal journal and not medical advice.</p>`,
].map((body, i) => `<div class="sheet">${address ? '' : '<p class="draft">DRAFT, the link is not set yet</p>'}${body}<p class="foot"><span>The 2027 Edit</span><span>${i + 1} of 10</span></p></div>`).join('')}</body></html>`;

await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const spills = await page.evaluate(() => [...document.querySelectorAll('.sheet')].flatMap((sheet, i) => {
  const edge = sheet.querySelector('.foot').getBoundingClientRect().top;
  return [...sheet.querySelectorAll('section, p:not(.foot), a, li, img')].filter((e) => e.getBoundingClientRect().bottom > edge).map((e) => `page ${i + 1}: ${e.textContent.slice(0, 40)}`);
}));
const file = new URL(`out/${address ? 'The-2027-Edit.pdf' : 'The-2027-Edit-DRAFT.pdf'}`, here).pathname;
await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true, tagged: true });
await browser.close();
await new Promise((done) => { server.httpServer.close(done); server.httpServer.closeAllConnections?.(); });
console.log(spills.length ? spills.join('\n') : `Ready: ${file}`);
process.exit(spills.length ? 1 : 0);
