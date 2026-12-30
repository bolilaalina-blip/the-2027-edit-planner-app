/** The finished shop pictures: real screenshots and the planner's own flowers on its own paper. */
export const style = `<style>
  body { width: 1500px; height: 1125px; overflow: hidden; position: relative; background: var(--page), var(--bg); color: var(--ink); font-family: 'Outfit Variable', sans-serif; margin: 0; }
  h1, h2, .big { font-family: 'Libre Bodoni Variable', serif; font-weight: 400; line-height: 1.04; margin: 0; letter-spacing: -0.01em; text-wrap: balance; }
  h2 { font-size: 78px; } p { text-wrap: balance; } p, li { font-size: 31px; line-height: 1.38; margin: 0; } ul { list-style: none; margin: 0; padding: 0; }
  li { padding: 17px 0; border-top: 2px dashed var(--line); text-wrap: balance; } li:first-child { border: 0; }
  .at { position: absolute; } .muted { color: var(--text-muted); } .accent { color: var(--accent); }
  .phone, .tablet, .desk { position: absolute; overflow: hidden; background: var(--paper); box-shadow: 0 26px 60px rgb(60 20 35 / 0.22); }
  .phone { border: 9px solid #2b1a22; border-radius: 46px; } .tablet { border: 15px solid #2b1a22; border-radius: 36px; } .desk { border: 10px solid #2b1a22; border-radius: 20px; }
  .phone img, .tablet img, .desk img { display: block; width: 100%; }
  .paper { position: absolute; background: #fff; padding: 26px; box-shadow: 0 18px 44px rgb(60 20 35 / 0.18); } .paper img { display: block; width: 100%; }
  .flower { position: absolute; } .flower svg { width: 100%; height: auto; display: block; overflow: visible; }
  .label { font-size: 27px; font-weight: 600; text-align: center; }
  [data-look='cream'] body { background: var(--bg) radial-gradient(var(--soft) 2.2px, transparent 2.6px) 0 0 / 27px 27px; }
  [data-look='cranberry'] :is(.phone, .tablet, .desk) { border-color: #1a070d; outline: 2px solid rgb(255 255 255 / 0.2); }
  .room { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(100deg, #6d2540, #8f3a55 55%, #7a2c47); }
  .room .light { position: absolute; left: 560px; top: -90px; width: 860px; height: 1120px; transform: skew(-14deg, 9deg); display: grid; grid-template-columns: 1fr 1fr; gap: 34px; filter: blur(15px); opacity: 0.34; }
  .room .light i { background: linear-gradient(200deg, #ffd9b8, #f3a58f); }
  .room .leaf { position: absolute; filter: blur(13px); opacity: 0.3; }
  .room .wood { position: absolute; left: 0; right: 0; bottom: 0; height: 292px; background: linear-gradient(#e9c3a4, #cf9a78); box-shadow: 0 -2px 0 #f6dcc6; }
  .room .wood::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 38%, rgb(255 236 214 / 0.5) 52%, rgb(255 236 214 / 0.5) 74%, transparent 88%); }
  .pill { background: #fffaf9; color: #2a1c21; border-radius: 99px; padding: 15px 32px; font-size: 32px; font-weight: 600; white-space: nowrap; }
  .lid { position: absolute; background: #241820; border-radius: 26px 26px 6px 6px; padding: 18px 18px 22px; box-sizing: border-box; box-shadow: 0 30px 60px rgb(40 8 22 / 0.4); }
  .lid img { display: block; width: 100%; border-radius: 8px; }
  .base { position: absolute; height: 30px; background: linear-gradient(#f3e9e6, #b9a5a2); border-radius: 4px 4px 26px 26px; box-shadow: 0 22px 26px rgb(70 25 20 / 0.42); }
  .base::before { content: ''; position: absolute; left: 50%; top: 0; width: 170px; height: 11px; margin-left: -85px; background: #c9b7b3; border-radius: 0 0 11px 11px; }
  .crop { position: absolute; overflow: hidden; border-radius: 24px; box-shadow: 0 22px 44px rgb(40 8 22 / 0.42); }
  .crop img { position: absolute; display: block; max-width: none; }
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
    ['01-cover', `<div class="room"><div class="light"><i></i><i></i><i></i><i></i></div>
        <svg class="leaf" style="left:1010px;top:60px" width="470" height="800" viewBox="0 0 470 800" fill="#4a1229"><path d="M300 800C290 560 260 330 190 90l12-4c80 240 110 470 118 714z"/>${[[205, 130, -38], [225, 210, 34], [245, 300, -42], [262, 390, 36], [276, 480, -40], [288, 570, 38]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C-52-60-52-150 0-215 52-150 52-60 0 0z"/>`).join('')}</svg>
        <div class="wood"></div></div>
      <div class="at" style="left:60px;top:70px;width:1380px;text-align:center;color:#fff6f1"><h1 style="font-size:200px">2027 Planner</h1><p style="font-size:56px;margin-top:20px;line-height:1.2">The planner app that blooms with you</p></div>
      <div class="at" style="left:0;top:430px;width:1500px;display:flex;justify-content:center;gap:22px"><span class="pill">Phone, tablet, computer</span><span class="pill">No subscription</span><span class="pill">Works offline</span></div>
      <div class="lid" style="left:300px;top:570px;width:1080px"><img src="/shop/cranberry-desktop-greenhouse.png"></div><div class="base" style="left:215px;top:1266px;width:1250px"></div>
      ${phone('cranberry-phone-today', 80, 690, 345)}
      <div class="crop" style="left:1040px;top:598px;width:420px"><img src="/shop/cranberry-desktop-quests.png" style="position:static;width:100%"></div>
      ${flower(3, 985, 1190, 205)}${flower(4, 1175, 1110, 262)}`],
    ['02-today', `${text(90, 200, 560, 'Your day on one calm page', ['Three priorities, not thirty', 'Tasks, hours and habits together', 'Mood, sleep and water in a tap'])}${phone('cranberry-phone-today', 700, 90, 390)}${phone('cranberry-phone-wellbeing', 1040, 230, 390)}`],
    ['03-greenhouse', `${top('Twelve months, twelve flowers', 'Small steps grow the flower of the month. It never wilts.')}${desk('cranberry-desktop-greenhouse', 150, 270, 1200)}`],
    ['04-week-and-month', `${text(90, 120, 560, 'The week, the month, the bigger picture', ['A focus for every week', 'Unfinished tasks move on with one tap', 'Goals and results for every month'])}${tablet('cranberry-tablet-month', 700, 90, 620)}${phone('cranberry-phone-week', 1090, 330, 340)}`],
    ['05-habits', `${phone('cranberry-phone-stamps', 90, 230, 390)}${phone('cranberry-phone-habits', 440, 90, 390)}${text(900, 220, 520, 'Every day leaves a mark', ['Habits for every day, some days or a few times a week', 'Gentle days that keep your streak', 'Your whole year in stamps'])}`],
    ['06-garden', `${text(90, 200, 560, 'Little rewards, no pressure', ['Three small quests a day', '52 seals to collect', 'New pots, rare flowers and looks to earn'])}${phone('cranberry-phone-seals', 700, 90, 390)}${phone('cranberry-phone-garden', 1040, 230, 390)}`],
    ['07-money', `${top('Know where it goes, and choose', 'Spending, subscriptions, savings jars and debts in one place.')}${desk('cranberry-desktop-money', 90, 270, 1130)}${phone('cranberry-phone-savings', 1080, 400, 330)}
      <p class="at muted" style="left:90px;top:1035px;width:900px;font-size:24px">For personal tracking only, not financial advice. Names and amounts are examples.</p>`],
    ['08-goals', `${phone('cranberry-phone-wheel', 90, 230, 390)}${phone('cranberry-phone-goals', 440, 90, 390)}${text(900, 200, 520, 'Big plans, cut into small ones', ['Goals split into quarters and months', 'A wheel of life for every quarter', 'Your vision, your words, your reviews'])}`],
    ['09-bingo-and-cards', `${text(90, 220, 520, 'Wishes on a bingo card, habits on a punch card', ['Your own squares, your own photos', 'Every habit punches a hole', 'A full card ends with a treat you choose'])}${phone('cranberry-phone-bingo', 680, 90, 390)}${phone('cranberry-phone-cards', 1030, 230, 390)}`],
    ['10-library', `${top('A shelf for the year', 'Books you read, films you want to see, notes worth keeping.')}${desk('cranberry-desktop-library', 90, 270, 1130)}${phone('cranberry-phone-library', 1080, 400, 330)}`],
    ['11-looks', `${top('Choose your look', 'Eleven from the start, three more to earn along the way.')}${[['cranberry', 'Burgundy'], ['moss', 'Moss & Blush'], ['lavender', 'Lavender'], ['cream', 'White']].map(([id, n], i) => `${phone(`${id}-phone-${i % 2 ? 'month' : 'today'}`, 90 + i * 340, 270, 300)}<p class="at label" style="left:${90 + i * 340}px;width:300px;top:940px">${n}</p>`).join('')}`],
    ['12-white', `${top('Or on clean white paper', 'The same planner, light and airy, in one tap.')}${desk('cream-desktop-greenhouse', 90, 270, 1130)}${phone('cream-phone-today', 1080, 400, 330)}`],
    ['13-print', `${top('Prefer paper? Print it', 'Any month or week on one sheet, A4 or US Letter.')}<div class="paper" style="left:90px;top:290px;width:830px;box-sizing:border-box"><img src="/shop/paper-month.png"></div><div class="paper" style="left:580px;top:480px;width:830px;box-sizing:border-box"><img src="/shop/paper-week.png"></div>`],
    ['14-how-it-works', `<div class="at" style="left:90px;top:80px;width:1320px;text-align:center"><h2>How it works</h2></div>
      ${[['1', 'Download the PDF', 'It arrives right after your purchase.'], ['2', 'Open your link', 'On a phone, a tablet or a computer.'], ['3', 'Start writing', 'Add it to your home screen like an app.']].map(([n, t, l], i) => `<div class="at" style="left:${90 + i * 450}px;top:225px;width:420px;text-align:center"><p class="big accent" style="font-size:110px">${n}</p><p class="big" style="font-size:42px;margin-top:8px">${t}</p><p class="muted" style="margin-top:12px;font-size:28px">${l}</p></div>`).join('')}
      <div class="at" style="left:90px;top:570px;width:1320px;box-sizing:border-box;background:var(--paper);border-radius:34px;padding:26px 56px;box-shadow:0 14px 36px rgb(60 20 35 / 0.1);display:grid;grid-template-columns:1fr 1fr;column-gap:70px">
        <ul><li>No account and no subscription</li><li>Works offline after the first visit</li><li>Everything you write stays on your device</li></ul>
        <ul><li>Each device keeps its own planner, there is no automatic sync</li><li>A backup file moves it to a new device</li><li>Opens in a browser, not in GoodNotes or other note apps</li></ul></div>
      <p class="at muted" style="left:90px;top:1010px;width:1320px;text-align:center">A digital product for the year 2027, in English. Nothing is shipped.</p>`],
  ];
};
