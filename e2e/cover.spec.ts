import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, visit, year, unfold } from './helpers';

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
      await expect(cover(page).getByRole('heading', { name: '2027' })).toBeInViewport({ ratio: 1 });
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), String(width)).toBe(true);
    }
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await page.addScriptTag({ path: source });
    expect(await page.evaluate(async () => (await axe.run(document)).violations.map((v) => v.id))).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('the story can be skipped, and does not come back', async ({ browser }) => {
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

  test('later days start with the planner itself', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await open(context, { opened: '2027-03-09' });
    await expect(page.locator('main h1')).toBeVisible();
    await expect(cover(page)).toHaveCount(0);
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

  test('settings: it can be played again', async ({ context }) => {
    const page = await open(context, { data: year(), path: 'settings' });
    await unfold(page, 'About');
    await page.getByRole('button', { name: 'Play the opening again' }).click();
    await cover(page).getByRole('button', { name: 'Open my planner' }).click();
    await expect(cover(page)).toHaveCount(0);
    await visit(page, 'today');
  });
});
