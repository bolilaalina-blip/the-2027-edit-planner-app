import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, saved, visit, year } from './helpers';

declare const axe: typeof axeCore;
const source = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const audit = (page: Page) => page.evaluate(async () => (await axe.run(document)).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`)));
const room = (page: Page) => page.getByRole('region', { name: 'My room' });
const canvas = (page: Page) => room(page).locator('canvas');
const shop = (page: Page) => room(page).getByRole('button', { name: /Shop$/ });
const sheet = (page: Page) => page.getByRole('dialog');
/** Enough coins for the shop: full days in January. */
const rich = (days: number) => ({ coins: Object.fromEntries(Array.from({ length: days }, (_, i) => [`2027-01-${String(i + 1).padStart(2, '0')}`, Array.from({ length: 12 }, (_, k) => `task:x${i}-${k}`)])), bought: {}, away: [] });
const small = (page: Page) => page.evaluate(() => [...document.querySelectorAll('dialog[open] button, main button, main input[type=date]')].filter((e) => { const b = e.getBoundingClientRect(); return b.width && (b.height < 43.5 || b.width < 43.5); }).map((e) => e.textContent));

for (const reducedMotion of ['no-preference', 'reduce'] as const) test(`a letter is sealed, waits, arrives and is kept: ${reducedMotion}`, async ({ context }) => {
  const page = await open(context, { data: { settings: { name: 'Anna', onboarded: true } }, path: 'letters' });
  await page.emulateMedia({ reducedMotion });
  await page.getByRole('textbox', { name: 'Your letter' }).fill('Dear me,\nis the olive tree still alive?');
  await page.reload(); // a draft is not lost
  await expect(page.getByRole('textbox', { name: 'Your letter' })).toHaveValue(/olive tree/);
  await expect(page.getByRole('button', { name: 'Seal the letter' })).toBeDisabled();
  await page.getByLabel('Open it on').fill('2027-03-10'); // today is too soon
  await expect(page.getByRole('button', { name: 'Seal the letter' })).toBeDisabled();
  await page.getByLabel('Open it on').fill('2027-03-12');
  await page.getByRole('button', { name: 'Seal the letter' }).click();
  await expect(page.getByText('Opens in 2 days')).toBeVisible();
  await expect(page.locator('main').getByText(/olive tree/)).toHaveCount(0);
  await saved(page);
  await visit(page, 'today');
  await expect(page.getByText('A letter from you has arrived')).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2027-03-12T08:00:00'));
  await page.reload();
  await page.getByRole('button', { name: /A letter from you has arrived/ }).click();
  await expect(sheet(page).getByText(/olive tree/)).toHaveCount(0);
  await sheet(page).getByRole('button', { name: 'Open it', exact: true }).click();
  await expect(sheet(page).getByText(/olive tree/)).toBeVisible();
  await sheet(page).getByRole('button', { name: 'Keep it' }).click();
  await expect(page.getByText('A letter from you has arrived')).toHaveCount(0);
  await saved(page);
  await page.reload();
  await visit(page, 'letters');
  await expect(page.getByRole('heading', { name: 'Opened' })).toBeVisible();
  await page.getByRole('button', { name: /Delete the letter from/ }).click();
  await expect(page.getByRole('heading', { name: 'Opened' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('heading', { name: 'Opened' })).toBeVisible();
});

test('coins come with a tick and go with it, once', async ({ context }) => {
  const page = await open(context);
  await expect(shop(page)).toHaveAccessibleName('0 coins. Shop');
  const task = page.locator('main').getByRole('checkbox', { name: 'Send the invoice' }).first();
  await task.click();
  const purse = page.locator('[data-coins="5"]').filter({ hasText: 'in your purse' });
  await expect(purse).toHaveText('+5coins.5 in your purse');
  await expect(purse).toBeInViewport({ ratio: 1 });
  await expect(purse).toHaveCount(0); // it leaves by itself
  await expect(shop(page)).toHaveAccessibleName('5 coins. Shop');
  await task.click();
  await expect(shop(page)).toHaveAccessibleName('0 coins. Shop');
  await task.click();
  await expect(shop(page)).toHaveAccessibleName('5 coins. Shop');
});

test('things from the shop stay in the room, can be put away and are never lost', async ({ context }) => {
  const page = await open(context, { data: { ...year(), nest: rich(4) } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await room(page).getByRole('button', { name: 'Mirror: My look' }).click();
  await room(page).getByRole('radio', { name: 'Outfit', exact: true }).check();
  await expect(room(page).getByRole('radio', { name: 'Kimono robe' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await shop(page).click();
  await sheet(page).getByRole('button', { name: 'Company' }).click();
  await expect(sheet(page).getByText(/to go/).first()).toBeVisible();
  await sheet(page).getByRole('button', { name: 'Little things' }).click();
  await sheet(page).getByRole('button', { name: /Get it for .*Peonies/ }).click();
  await sheet(page).getByRole('button', { name: /Put away.*Peonies/ }).click();
  await sheet(page).getByRole('button', { name: /Bring back.*Peonies/ }).click();
  await sheet(page).getByRole('button', { name: /Get it for .*Tulips/ }).click(); // the same place on the desk
  await expect(sheet(page).getByRole('button', { name: /Bring back.*Peonies/ })).toBeVisible();
  await expect(sheet(page).getByRole('button', { name: /Put away.*Tulips/ })).toBeVisible();
  await sheet(page).getByRole('button', { name: 'To wear' }).click();
  await sheet(page).getByRole('button', { name: /Get it for .*Kimono robe/ }).click();
  await expect(sheet(page).getByRole('button', { name: /On you now.*Kimono robe/ })).toBeDisabled();
  await sheet(page).getByRole('button', { name: 'Back to the room' }).click();
  await saved(page);
  await page.reload();
  await room(page).getByRole('button', { name: 'Mirror: My look' }).click();
  await room(page).getByRole('radio', { name: 'Outfit', exact: true }).check();
  await expect(room(page).getByRole('radio', { name: 'Kimono robe' })).toBeChecked();
  expect(errors).toEqual([]);
});

test('without the game there are no coins and no shop', async ({ context }) => {
  const page = await open(context, { data: year({ gamification: false }) });
  await expect(room(page)).toBeVisible();
  await expect(shop(page)).toHaveCount(0);
  await page.locator('main').getByRole('checkbox', { name: 'Send the invoice' }).first().click();
  await expect(page.getByText(/in your purse|coins each/)).toHaveCount(0);
});

for (const [width, theme] of [[360, 'cream'], [1280, 'midnight']] as const) test(`the shop and a letter are easy to use at ${width} px, ${theme}`, async ({ context }) => {
  const page = await open(context, { data: { ...year(), nest: { ...rich(6), bought: { cat: 300 } }, letters: [{ id: 'l', text: 'Hello, me.', writtenOn: '2027-01-01', opensOn: '2027-03-10' }] } });
  await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme);
  await page.setViewportSize({ width, height: 900 });
  await page.addScriptTag({ path: source });
  const check = async (what: string) => {
    await page.waitForTimeout(1100);
    expect(await audit(page), what).toEqual([]);
    expect(await small(page), what).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), what).toBe(true);
  };
  await shop(page).click();
  await check('little things');
  for (const shelf of ['Furniture', 'Company']) { await sheet(page).getByRole('button', { name: shelf, exact: true }).click(); await check(shelf); }
  await sheet(page).getByRole('button', { name: 'To wear' }).click();
  await check('clothes');
  await sheet(page).getByRole('button', { name: 'Back to the room' }).click();
  await page.getByRole('button', { name: /A letter from you has arrived/ }).click();
  await check('sealed');
  await sheet(page).getByRole('button', { name: 'Open it', exact: true }).click();
  await check('open');
});

test('the room follows the clock and the mood', async ({ context }) => {
  const page = await open(context);
  await expect(canvas(page)).toHaveAttribute('data-hour', 'day');
  await page.clock.setFixedTime(new Date('2027-03-10T22:30:00'));
  await page.reload();
  await expect(canvas(page)).toHaveAttribute('data-hour', 'night');
  await expect(canvas(page)).toHaveAttribute('data-weather', 'fair');
  await page.getByRole('group', { name: 'Mood' }).getByRole('button', { name: 'Low' }).click();
  await expect(canvas(page)).toHaveAttribute('data-weather', 'rain');
});

test('my own pictures hang on the board, stay, and can be taken down', async ({ context }) => {
  const page = await open(context, { path: 'goals/vision' });
  const shot = await page.screenshot();
  await page.locator('input[data-photos]').setInputFiles([{ name: 'a.png', mimeType: 'image/png', buffer: shot }, { name: 'b.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') }]);
  await expect(page.getByRole('img', { name: 'My picture 1' })).toBeVisible();
  await expect(page.getByText(/could not be read/)).toBeVisible();
  const src = await page.getByRole('img', { name: 'My picture 1' }).getAttribute('src');
  expect(src).toMatch(/^data:image\/jpeg/);
  expect(src!.length).toBeLessThan(400_000);
  await saved(page);
  await page.reload();
  await expect(page.getByRole('img', { name: 'My picture 1' })).toBeVisible();
  await page.getByRole('button', { name: 'Remove picture 1' }).click();
  await expect(page.getByRole('img', { name: 'My picture 1' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await visit(page, 'today');
  await room(page).getByRole('button', { name: 'Wall board: Vision board' }).click();
  await expect(room(page).getByRole('img', { name: 'My picture 1' })).toBeVisible();
});

test('a petal opens with a step', async ({ context }) => {
  const page = await open(context, { path: 'goals/goal/g1' });
  const flower = page.locator('main svg[data-petals]');
  await expect(flower).toHaveAttribute('data-petals', '0');
  await page.getByRole('checkbox', { name: 'Buy shoes' }).click();
  await expect(flower).not.toHaveAttribute('data-petals', '0');
});

const FULL = {
  'the first shelf': ['tulips', 'butterflies', 'lanterns', 'mushroom', 'neon', 'discoball', 'wisteria', 'blossoms', 'arclamp', 'pouf', 'cloudrug', 'bench', 'canopy', 'gramophone', 'heartchair', 'ginger', 'cat', 'dog'],
  'the newer things': ['sunflowers', 'cacti', 'butterflies', 'pumpkins', 'houselamp', 'teddy', 'moonphases', 'neonmoon', 'records', 'paperstars', 'monstera', 'strawberry', 'arclamp', 'trunk', 'gardenrug', 'chandelier', 'telly', 'eggchair', 'bunny', 'ginger', 'cat', 'dog'],
  'glass, brass and fish': ['goldfish', 'sunmirror', 'telescope', 'snowglobe', 'chandelier'],
};
for (const [name, all] of Object.entries(FULL)) test(`a full room opens: ${name}`, async ({ context }) => {
  const page = await open(context, { data: { ...year(), nest: { ...rich(6), bought: Object.fromEntries(all.map((id) => [id, 1])) } } });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await expect(canvas(page)).toHaveAttribute('data-hour', 'day');
  await room(page).getByRole('button', { name: 'Mirror: My look' }).click();
  await expect(room(page).getByRole('radio', { name: 'Outfit', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});
