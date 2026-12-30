import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, visit, year } from './helpers';

declare const axe: typeof axeCore;
const source = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const cover = (page: Page) => page.getByRole('region', { name: 'Cover' });
const skip = (page: Page) => cover(page).getByRole('button', { name: 'Skip' });
const watch = (page: Page) => { const errors: string[] = []; page.on('pageerror', (e) => errors.push(e.message)); return errors; };

test.describe('the opening', () => {
  test('a new planner: the still flower fits every screen and is easy to press', async ({ context }) => {
    const page = await open(context, { data: null });
    const errors = watch(page);
    for (const [width, height] of [[390, 844], [320, 568], [844, 390], [820, 1180], [1440, 900]] as const) {
      await page.setViewportSize({ width, height });
      const button = cover(page).getByRole('button', { name: 'Open my planner' });
      await expect(button).toBeInViewport({ ratio: 1 });
      await expect(cover(page).getByRole('heading', { name: 'The 2027 Edit' })).toBeInViewport({ ratio: 1 });
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width)).toBe(true);
    }
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await page.addScriptTag({ path: source });
    expect(await page.evaluate(async () => (await axe.run(document)).violations.map((v) => v.id))).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('the story can be skipped, and does not come back the same day', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await open(context, { opened: null });
    const errors = watch(page);
    await expect(cover(page)).toContainText('Run ten'); // the reader's own words
    expect((await skip(page).boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await skip(page).click();
    await expect(cover(page)).toHaveCount(0, { timeout: 20_000 });
    await page.getByRole('textbox', { name: 'Add a task' }).fill('Water the herbs'); // the page is awake again
    await page.reload();
    await expect(page.locator('main h1')).toBeVisible();
    await expect(cover(page)).toHaveCount(0);
    expect(errors).toEqual([]);
    await context.close();
  });

  test('a new day: a greeting that leaves by itself', async ({ browser }) => {
    test.setTimeout(60_000);
    const context = await browser.newContext({ reducedMotion: 'no-preference', viewport: { width: 390, height: 700 } });
    const page = await open(context, { opened: '2027-03-09' });
    await expect(cover(page)).toContainText('Good morning');
    await expect(cover(page)).toContainText('Petal 69 of 365');
    await expect(cover(page)).toHaveCount(0, { timeout: 45_000 });
    await expect(page.locator('main h1')).toBeVisible();
    await context.close();
  });

  test('the keyboard: it stays inside, and Escape leaves', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await open(context, { opened: null });
    await expect(cover(page)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(skip(page)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(cover(page)).toHaveCount(0, { timeout: 20_000 });
    await context.close();
  });

  test('a device without WebGL gets the row of flowers', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    await context.addInitScript(() => { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest); } as typeof real; });
    const page = await open(context, { data: null });
    await cover(page).getByRole('button', { name: 'Open my planner' }).click();
    await expect(page.getByLabel('What should we call you?')).toBeVisible();
    await context.close();
  });

  test('settings: it can be switched off and played again', async ({ context }) => {
    const page = await open(context, { data: year(), path: 'settings' });
    const toggle = page.getByRole('switch', { name: 'Open my planner with a flower' }).or(page.getByRole('checkbox', { name: 'Open my planner with a flower' }));
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await page.getByRole('button', { name: 'Play it again' }).click();
    await cover(page).getByRole('button', { name: 'Open my planner' }).click();
    await expect(cover(page)).toHaveCount(0);
    await visit(page, 'today');
  });
});
