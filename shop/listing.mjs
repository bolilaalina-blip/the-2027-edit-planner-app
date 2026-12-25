/** The finished shop pictures: real screenshots and the planner's own flowers on its own paper. */
export const style = `<style>
  body { width: 1500px; height: 1125px; overflow: hidden; position: relative; background: var(--bg) radial-gradient(var(--soft) 2.2px, transparent 2.6px) 0 0 / 27px 27px; color: var(--ink); font-family: 'Figtree Variable', sans-serif; margin: 0; }
  h1, h2, .big { font-family: Gloock, serif; font-weight: 400; line-height: 1.04; margin: 0; letter-spacing: -0.01em; text-wrap: balance; }
  h2 { font-size: 78px; } p { text-wrap: balance; } p, li { font-size: 31px; line-height: 1.38; margin: 0; } ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 17px 0; border-top: 2px dashed var(--line); text-wrap: balance; } li:first-child { border: 0; }
  .at { position: absolute; } .muted { color: var(--text-muted); } .accent { color: var(--accent); }
  .phone, .tablet, .desk { position: absolute; overflow: hidden; background: var(--paper); box-shadow: 0 26px 60px rgb(60 20 35 / 0.22); }
  .phone { border: 9px solid #2b1a22; border-radius: 46px; } .tablet { border: 15px solid #2b1a22; border-radius: 36px; } .desk { border: 10px solid #2b1a22; border-radius: 20px; }
  .phone img, .tablet img, .desk img { display: block; width: 100%; }
  .paper { position: absolute; background: #fff; padding: 26px; box-shadow: 0 18px 44px rgb(60 20 35 / 0.18); } .paper img { display: block; width: 100%; }
  .flower { position: absolute; } .flower svg { width: 100%; height: auto; display: block; overflow: visible; }
  .label { font-size: 27px; font-weight: 600; text-align: center; }
  [data-look='midnight'] :is(.phone, .desk) { border-color: #57434c; }
</style>`;
const box = (kind, file, x, y, w) => `<div class="${kind}" style="left:${x}px;top:${y}px;width:${w}px;box-sizing:border-box"><img src="/shop/${file}.png"></div>`;
const phone = (f, x, y, w = 370) => box('phone', f, x, y, w);
const tablet = (f, x, y, w) => box('tablet', f, x, y, w);
const desk = (f, x, y, w) => box('desk', f, x, y, w);
const text = (x, y, w, title, points = []) => `<div class="at" style="left:${x}px;top:${y}px;width:${w}px"><h2>${title}</h2>${points.length ? `<ul style="margin-top:34px">${points.map((p) => `<li>${p}</li>`).join('')}</ul>` : ''}</div>`;
const top = (title, line) => `<div class="at" style="left:90px;top:66px;width:1320px;text-align:center"><h2>${title}</h2><p class="muted" style="margin-top:16px">${line}</p></div>`;

export const listing = (flowers) => {
  const flower = (m, x, y, w) => `<div class="flower" style="left:${x}px;top:${y}px;width:${w}px">${flowers[m - 1]}</div>`;
  return [
    ['01-cover', `${tablet('rose-tablet-today', 760, 90, 660)}${phone('rose-phone-greenhouse', 590, 400, 330)}
      <div class="at" style="left:90px;top:120px;width:640px"><h1 style="font-size:138px">The <span class="accent">2027</span> Edit</h1><p style="font-size:42px;margin-top:30px;line-height:1.25;width:470px">The digital planner that blooms with you</p></div>
      ${flower(4, 80, 730, 270)}${flower(3, 320, 775, 235)}`],
    ['02-today', `${text(90, 200, 560, 'Your day on one calm page', ['Three priorities, not thirty', 'Tasks, hours and habits together', 'Mood, sleep and water in a tap'])}${phone('rose-phone-today', 700, 90, 390)}${phone('rose-phone-wellbeing', 1040, 230, 390)}`],
    ['03-greenhouse', `${top('Twelve months, twelve flowers', 'Small steps grow the flower of the month. It never wilts.')}${desk('rose-desktop-greenhouse', 150, 270, 1200)}`],
    ['04-week-and-month', `${text(90, 120, 560, 'The week, the month, the bigger picture', ['A focus for every week', 'Unfinished tasks move on with one tap', 'Goals and results for every month'])}${tablet('rose-tablet-month', 700, 90, 620)}${phone('rose-phone-week', 1090, 330, 340)}`],
    ['05-habits', `${phone('rose-phone-stamps', 90, 230, 390)}${phone('rose-phone-habits', 440, 90, 390)}${text(900, 220, 520, 'Every day leaves a mark', ['Habits for every day, some days or a few times a week', 'Gentle days that keep your streak', 'Your whole year in stamps'])}`],
    ['06-garden', `${text(90, 200, 560, 'Little rewards, no pressure', ['Three small quests a day', '52 seals to collect', 'New pots, rare flowers and looks to earn'])}${phone('rose-phone-seals', 700, 90, 390)}${phone('rose-phone-garden', 1040, 230, 390)}`],
    ['07-money', `${top('Know where it goes, and choose', 'Spending, subscriptions, savings jars and debts in one place.')}${desk('rose-desktop-money', 90, 270, 1130)}${phone('rose-phone-savings', 1080, 400, 330)}
      <p class="at muted" style="left:90px;top:1035px;width:900px;font-size:24px">For personal tracking only, not financial advice. Names and amounts are examples.</p>`],
    ['08-goals', `${phone('rose-phone-wheel', 90, 230, 390)}${phone('rose-phone-goals', 440, 90, 390)}${text(900, 200, 520, 'Big plans, cut into small ones', ['Goals split into quarters and months', 'A wheel of life for every quarter', 'Your vision, your words, your reviews'])}`],
    ['09-library', `${top('A shelf for the year', 'Books you read, films you want to see, notes worth keeping.')}${desk('rose-desktop-library', 90, 270, 1130)}${phone('rose-phone-library', 1080, 400, 330)}`],
    ['10-looks', `${top('Choose your look', 'Four from the start, three more to earn along the way.')}${[['rose', 'Rose'], ['sage', 'Sage'], ['lavender', 'Lavender'], ['midnight', 'Midnight']].map(([id, n], i) => `${phone(`${id}-phone-${i % 2 ? 'month' : 'today'}`, 90 + i * 340, 270, 300)}<p class="at label" style="left:${90 + i * 340}px;width:300px;top:940px">${n}</p>`).join('')}`],
    ['11-midnight', `${top('For planning after dark', 'Midnight is easy on the eyes in the evening.')}${desk('midnight-desktop-greenhouse', 90, 270, 1130)}${phone('midnight-phone-today', 1080, 400, 330)}`],
    ['12-print', `${top('Prefer paper? Print it', 'Any month or week on one sheet, A4 or US Letter.')}<div class="paper" style="left:90px;top:290px;width:830px;box-sizing:border-box"><img src="/shop/paper-month.png"></div><div class="paper" style="left:580px;top:480px;width:830px;box-sizing:border-box"><img src="/shop/paper-week.png"></div>`],
    ['13-how-it-works', `<div class="at" style="left:90px;top:80px;width:1320px;text-align:center"><h2>How it works</h2></div>
      ${[['1', 'Download the PDF', 'It arrives right after your purchase.'], ['2', 'Open your link', 'On a phone, a tablet or a computer.'], ['3', 'Start writing', 'Add it to your home screen like an app.']].map(([n, t, l], i) => `<div class="at" style="left:${90 + i * 450}px;top:225px;width:420px;text-align:center"><p class="big accent" style="font-size:110px">${n}</p><p class="big" style="font-size:42px;margin-top:8px">${t}</p><p class="muted" style="margin-top:12px;font-size:28px">${l}</p></div>`).join('')}
      <div class="at" style="left:90px;top:570px;width:1320px;box-sizing:border-box;background:var(--paper);border-radius:34px;padding:26px 56px;box-shadow:0 14px 36px rgb(60 20 35 / 0.1);display:grid;grid-template-columns:1fr 1fr;column-gap:70px">
        <ul><li>No account and no subscription</li><li>Works offline after the first visit</li><li>Everything you write stays on your device</li></ul>
        <ul><li>Each device keeps its own planner, there is no automatic sync</li><li>A backup file moves it to a new device</li><li>Opens in a browser, not in GoodNotes or other note apps</li></ul></div>
      <p class="at muted" style="left:90px;top:1010px;width:1320px;text-align:center">A digital product for the year 2027, in English. Nothing is shipped.</p>`],
  ];
};
