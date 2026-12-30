import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { PAGES, open, visit, year, unfold } from './helpers';

const FOLDS = ['Theme', 'Name and dates', 'Sections', 'Room', 'Flowers and coins', 'Reminders', 'Backup', 'On your home screen', 'About'];
declare const axe: typeof axeCore;
const source = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const audit = (page: Page) => page.evaluate(async () => (await axe.run(document)).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`)));

for (const [theme, width, tint] of [['cranberry', 390], ['cranberry', 1280], ['moss', 390], ['lagoon', 1280], ['citrus', 390], ['espresso', 834], ['sienna', 1280], ['cream', 1280], ['rose', 390], ['sage', 834], ['lavender', 1280], ['midnight', 390], ['lagoon', 390, '#ffe066'], ['midnight', 834, '#2f4a7d']] as const) {
  test(`no accessibility findings: ${theme}${tint ? ` with ${tint}` : ''}, ${width} px`, async ({ context }) => {
    const page = await open(context, { data: year({ theme, ...(tint && { tint }) }) });
    await page.setViewportSize({ width, height: 900 });
    await page.addScriptTag({ path: source });
    for (const p of PAGES) { await visit(page, p); if (p === 'settings') for (const card of FOLDS) await unfold(page, card); expect(await audit(page), p).toEqual([]); }
  });
}

for (const width of [360, 768, 1000, 1440]) {
  test(`text stays inside its card at ${width} px`, async ({ context }) => {
    const page = await open(context);
    await page.setViewportSize({ width, height: 900 });
    for (const p of PAGES) {
      await visit(page, p);
      if (p === 'settings') for (const card of FOLDS) await unfold(page, card);
      expect(await page.evaluate(() => {
        const out: string[] = document.documentElement.scrollWidth > innerWidth ? ['the page scrolls sideways'] : [];
        for (const e of document.querySelectorAll<HTMLElement>('main *')) {
          if (!e.offsetParent || e.closest('svg, legend, .sr-only, ol[aria-label=Days]') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim().length > 1)) continue;
          const box = e.getBoundingClientRect();
          const card = e.closest('.rounded-card')?.getBoundingClientRect();
          if (box.width < 8 || (card && box.right > card.right + 1)) out.push(e.textContent!.trim().slice(0, 30));
        }
        return out;
      }), p).toEqual([]);
    }
  });
}

test('the whole day works from the keyboard', async ({ context }) => {
  const page = await open(context, { path: 'today' });
  await page.locator('main h1').waitFor();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to the page' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const box = page.getByRole('checkbox', { name: 'Send the invoice' });
  for (let i = 0; i < 40 && !(await box.evaluate((e) => e === document.activeElement)); i++) await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expect(box).toBeChecked();
  const more = page.getByRole('button', { name: 'More', exact: true });
  await more.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'More' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
});

test.describe('motion', () => {
  const longest = (page: Page) => page.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => { const t = a.effect!.getComputedTiming(); return t.iterations === Infinity ? 0 : Number(t.delay) + Number(t.duration); })));
  test('is short', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await open(context);
    for (const p of ['today', 'self-care', 'home', 'garden', 'money', 'month', 'year']) {
      await page.evaluate((x) => { location.hash = `#/${x}`; }, p);
      for (let i = 0; i < 5; i++) { expect(await longest(page), p).toBeLessThanOrEqual(900); await page.waitForTimeout(60); }
    }
    await context.close();
  });
  test('stops completely when the device asks for less of it', async ({ context }) => {
    const page = await open(context);
    for (const p of ['today', 'self-care', 'garden', 'year']) { await visit(page, p); expect(await page.evaluate(() => document.getAnimations().length), p).toBe(0); }
  });
});
