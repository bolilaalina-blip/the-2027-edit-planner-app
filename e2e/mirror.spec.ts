import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, saved } from './helpers';

declare const axe: typeof axeCore;
const source = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const audit = (page: Page) => page.evaluate(async () => (await axe.run(document)).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`)));
const room = (page: Page) => page.getByRole('region', { name: 'My room' });
const dot = (page: Page, name: string) => room(page).getByRole('button', { name, exact: true });
const tab = (page: Page, name: string) => room(page).getByRole('radio', { name, exact: true });

test('the figure can be changed at the mirror, and stays', async ({ context }) => {
  const page = await open(context);
  await dot(page, 'Mirror: My look').click();
  await expect(room(page).getByRole('heading', { name: 'My look' })).toBeVisible();
  await room(page).getByRole('textbox', { name: 'Name' }).fill('Robin');
  await tab(page, 'Boy').check();
  await tab(page, 'Skin tone 6 of 8, from light to deep').check();
  await tab(page, 'Hair').check();
  await tab(page, 'Curls').check();
  await tab(page, 'Face').check();
  await tab(page, 'Round').check();
  await tab(page, 'Outfit').check();
  await tab(page, 'Slip dress').check();
  await saved(page);
  await page.reload();
  await expect(page.getByText(/Robin/).first()).toBeVisible();
  await dot(page, 'Mirror: My look').click();
  await expect(tab(page, 'Boy')).toBeChecked();
  await expect(tab(page, 'Skin tone 6 of 8, from light to deep')).toBeChecked();
  await tab(page, 'Outfit').check();
  await expect(tab(page, 'Slip dress')).toBeChecked();
});

for (const [width, theme] of [[360, 'cream'], [1280, 'midnight']] as const) test(`the mirror is easy to use at ${width} px, ${theme}`, async ({ context }) => {
  const page = await open(context);
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  await page.setViewportSize({ width, height: 900 });
  await page.addScriptTag({ path: source });
  await dot(page, 'Mirror: My look').click();
  for (const name of ['Me', 'Hair', 'Face', 'Outfit']) {
    await tab(page, name).check();
    await page.waitForTimeout(250);
    expect(await audit(page), name).toEqual([]);
    expect(await page.evaluate(() => [...document.querySelectorAll('section[aria-label="My room"] label:has(input[type=radio]), [aria-label="My room"] button')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.height < 43.5 || b.width < 43.5); }).map((e) => e.textContent)), name).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) test(`ticking makes the figure act, unticking does not: ${reducedMotion}`, async ({ context }) => {
  const page = await open(context);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion });
  const canvas = room(page).locator('canvas');
  await dot(page, 'Flower box: Habits').click();
  await room(page).getByRole('checkbox', { name: 'Walk outside' }).click();
  await expect(canvas).toHaveAttribute('data-act', 'water', { timeout: 15_000 });
  await page.keyboard.press('Escape');
  await dot(page, 'Desk: Today’s tasks').click();
  await room(page).getByRole('checkbox', { name: 'Send the invoice' }).click();
  await expect(canvas).toHaveAttribute('data-act', 'desk');
  await page.keyboard.press('Escape');
  await dot(page, 'Flower box: Habits').click();
  await room(page).getByRole('checkbox', { name: 'Walk outside' }).click(); // taken back
  await page.waitForTimeout(400);
  await expect(canvas).toHaveAttribute('data-act', 'desk');
  expect(errors).toEqual([]);
});

test('what is ticked on another page is played on the way back', async ({ context }) => {
  const page = await open(context, { path: 'week' });
  const box = page.locator('[role=checkbox][aria-label="Walk outside"][aria-checked=false]').first();
  await box.click();
  await page.goto('#/today');
  await expect(room(page).locator('canvas')).toHaveAttribute('data-act', 'water', { timeout: 15_000 });
});

test('without 3D there is no mirror', async ({ context }) => {
  await context.addInitScript(() => { HTMLCanvasElement.prototype.getContext = (() => null) as never; });
  const page = await open(context);
  await expect(room(page).locator('img')).toBeVisible();
  await expect(dot(page, 'Mirror: My look')).toHaveCount(0);
  await expect(dot(page, 'Desk: Today’s tasks')).toBeVisible();
});
