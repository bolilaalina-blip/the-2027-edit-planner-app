import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, saved, visit, unfold } from './helpers';

declare const axe: typeof axeCore;
const source = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const setup = (page: Page) => page.getByRole('region', { name: 'Set up' });
const title = (page: Page) => setup(page).getByRole('heading', { level: 1 });
const begin = (page: Page) => page.getByRole('region', { name: 'Cover' }).getByRole('button', { name: 'Open my planner' }).click();
const next = (page: Page) => setup(page).getByRole('button', { name: 'Next' }).click();
const name = 'What should we call you?';

test.describe('the first page', () => {
  test('a name, a room and a figure, and all three are kept', async ({ context }) => {
    test.setTimeout(60_000);
    const page = await open(context, { data: null });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await begin(page);
    await setup(page).getByLabel(name).fill('Anna');
    await page.keyboard.press('Enter');
    await expect(title(page)).toHaveText('Choose your room');
    await setup(page).getByRole('radio', { name: /^Japanese/ }).check();
    await expect(title(page)).toBeInViewport({ ratio: 1 });
    await next(page);
    await expect(setup(page).locator('canvas')).toBeVisible({ timeout: 20_000 });
    await setup(page).getByRole('radio', { name: 'Hair', exact: true }).check();
    await setup(page).getByRole('radio', { name: 'Curls' }).check();
    await expect(setup(page).locator('canvas')).toHaveAttribute('data-view', 'face');
    await setup(page).getByRole('button', { name: 'Back' }).click();
    await expect(setup(page).getByRole('radio', { name: /^Japanese/ })).toBeChecked();
    await next(page);
    await setup(page).getByRole('button', { name: 'Open my planner' }).click();
    await expect(page.locator('main h1')).toContainText('Anna');
    await saved(page);
    await page.reload();
    await expect(page.locator('main h1')).toContainText('Anna');
    await expect(setup(page)).toHaveCount(0);
    await visit(page, 'settings');
    await unfold(page, 'Room');
    await expect(page.getByRole('radio', { name: /^Japanese/ })).toBeChecked();
    expect(errors).toEqual([]);
  });

  test('every step fits every screen', async ({ context }) => {
    test.setTimeout(90_000);
    const page = await open(context, { data: null });
    await begin(page);
    await setup(page).getByLabel(name).fill('Anna');
    await page.addScriptTag({ path: source });
    for (const step of [0, 1, 2]) {
      if (step) await next(page);
      for (const [width, height] of [[390, 844], [320, 568], [844, 390], [820, 1180], [1440, 900]] as const) {
        await page.setViewportSize({ width, height });
        const on = `${step} ${width}`;
        await expect(title(page), on).toBeInViewport({ ratio: 1 });
        await expect(setup(page).getByRole('button', { name: step < 2 ? 'Next' : 'Open my planner' }), on).toBeInViewport({ ratio: 1 });
        const bad = await setup(page).evaluate((el) => [
          ...(document.documentElement.scrollWidth > innerWidth ? ['the page moves sideways'] : []),
          ...[...el.querySelectorAll<HTMLElement>('button, label, input:not([type=radio], [type=file])')].filter((b) => b.offsetParent && (b.offsetHeight < 44 || b.offsetWidth < 44)).map((b) => `small: ${b.textContent || b.ariaLabel}`),
        ]);
        expect(bad, on).toEqual([]);
      }
      expect(await page.evaluate(async () => (await axe.run(document)).violations.map((v) => v.id)), String(step)).toEqual([]);
    }
  });

  test('everything else waits behind one button, and it can all be skipped', async ({ context }) => {
    const page = await open(context, { data: null });
    await begin(page);
    await setup(page).getByRole('button', { name: 'Colours and more' }).click();
    const sheet = page.getByRole('dialog', { name: 'Colours and more' });
    await sheet.getByRole('radio', { name: /^Lagoon/ }).check();
    await sheet.getByLabel('Currency').selectOption('$');
    await sheet.getByRole('switch', { name: 'Library' }).click();
    await sheet.getByRole('button', { name: 'Done' }).click();
    await expect(sheet).toHaveCount(0);
    await expect(title(page)).toBeVisible();
    await setup(page).getByRole('button', { name: 'Skip' }).click();
    await expect(page.locator('main h1')).toBeVisible();
    await visit(page, 'settings');
    await unfold(page, 'Name and dates');
    await expect(page.getByLabel('Currency')).toHaveValue('$');
  });

  test('without WebGL the picture of the room stays', async ({ context }) => {
    await context.addInitScript(() => { const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith('webgl') ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest); } as typeof real; });
    const page = await open(context, { data: null });
    await begin(page);
    await next(page);
    await setup(page).getByRole('radio', { name: /^Boho/ }).check();
    await expect(setup(page).locator('canvas')).toBeHidden();
    await expect(setup(page).locator('img').first()).toBeInViewport();
    await next(page);
    await expect(title(page)).toHaveText('And this is you');
    await setup(page).getByRole('button', { name: 'Open my planner' }).click();
    await expect(page.locator('main h1')).toBeVisible();
  });
});
