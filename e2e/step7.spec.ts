import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, saved, visit, year } from './helpers';

declare const axe: typeof axeCore;
const source = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const picture = { name: 'sea.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') };
const sheet = (page: Page) => page.getByRole('dialog');

test('a bingo card is written, ticked and gives a line', async ({ context }) => {
  const page = await open(context, { path: 'goals/bingo', data: { ...year(), bingo: [] } });
  await page.getByRole('radio', { name: '3 by 3' }).check();
  await page.getByRole('button', { name: 'Start with an empty card' }).click();
  for (const [i, words] of ['See the sea', 'Bake bread', 'Fly a kite'].entries()) {
    await page.getByRole('button', { name: 'Empty square' }).first().click();
    if (i === 1) await sheet(page).getByRole('group', { name: 'Ideas' }).getByRole('button').first().click();
    await sheet(page).getByLabel('What would you love to do?').fill(words);
    await sheet(page).getByLabel('What would you love to do?').press('Enter');
    await page.getByRole('button', { name: words, exact: true }).click();
    await sheet(page).getByRole('button', { name: 'Done', exact: true }).click();
    await expect(page.getByRole('button', { name: `${words}, done` })).toBeVisible();
  }
  await expect(page.getByText('Bingo. A whole line is yours.')).toBeVisible();
  await expect(page.getByRole('img', { name: '1 of 5 letters' })).toBeVisible();
  await expect(page.getByText('1 line so far')).toBeVisible();
  await page.getByRole('button', { name: 'Fly a kite, done' }).click();
  await sheet(page).getByRole('button', { name: 'Not done yet' }).click();
  await expect(page.getByRole('img', { name: '0 of 5 letters' })).toBeVisible();
  await page.getByRole('button', { name: 'Fill with ideas' }).click();
  await expect(page.getByRole('button', { name: 'Empty square' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('button', { name: 'Empty square' })).toHaveCount(5);
});

test('a square keeps its photo, and gives it back after a slip', async ({ context }) => {
  const page = await open(context, { path: 'goals/bingo' });
  await page.getByRole('button', { name: 'Read, done' }).click();
  await sheet(page).locator('input[data-snap]').setInputFiles(picture);
  await expect(sheet(page).getByRole('img', { name: 'Picture for Read' })).toBeVisible();
  await page.keyboard.press('Escape');
  await saved(page);
  await page.reload();
  const square = page.getByRole('button', { name: 'Read, done, with a picture' });
  await expect(square).toBeVisible();
  await square.click();
  await sheet(page).getByRole('button', { name: 'Empty the square' }).click();
  await expect(square).toHaveCount(0);
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(square).toBeVisible();
  await square.click();
  await sheet(page).locator('input[data-snap]').setInputFiles({ name: 'x.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no') });
  await expect(page.getByText('That picture could not be read')).toBeVisible();
  await page.keyboard.press('Escape');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save as a picture' }).click()]);
  expect(file.suggestedFilename()).toBe('my-bingo.png');
});

test('a yearly goal can stand on the card, and is ticked in both places', async ({ context }) => {
  const page = await open(context, { path: 'goals/bingo' });
  await page.getByRole('button', { name: 'Empty square' }).first().click();
  await sheet(page).getByRole('button', { name: 'Run ten' }).click();
  await sheet(page).getByRole('button', { name: 'Done', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Run ten, done' })).toBeVisible();
  await expect(page.getByText('It is in your Hall of Wins too.')).toBeVisible();
  await visit(page, 'goals/goal/g1');
  await expect(page.locator('main')).toContainText('Complete since 10 Mar');
});

test('a habit punches its card, the full card gives a treat and starts again', async ({ context }) => {
  const page = await open(context, { on: '2027-03-10T09:30:00', path: 'habits/cards', data: { ...year(), punch: [] } });
  await page.getByRole('button', { name: 'New punch card' }).click();
  await sheet(page).getByRole('radio', { name: '5', exact: true }).check();
  await sheet(page).getByRole('button', { name: 'Flowers' }).click();
  await sheet(page).getByRole('button', { name: 'heart', exact: true }).click();
  await sheet(page).getByRole('button', { name: 'Save' }).click();
  const holes = (n: number) => page.getByRole('img', { name: `${n} of 5 punched` });
  await expect(holes(0)).toBeVisible();
  const today = page.getByRole('group', { name: 'Punch for today' }).getByRole('checkbox', { name: /^Walk outside/ });
  await today.click();
  await expect(holes(1)).toBeVisible();
  await today.click();
  await expect(holes(0)).toBeVisible();
  await today.click();
  // Four more days, ticked where habits always are
  for (const day of ['11', '12', '13', '14']) {
    await page.clock.setFixedTime(new Date(`2027-03-${day}T09:30:00`));
    await saved(page);
    await page.reload();
    await visit(page, 'today');
    await page.getByRole('checkbox', { name: 'Walk outside' }).click();
  }
  await expect(page.getByText('Walk outside: the card is full. Flowers is waiting.')).toBeVisible();
  await visit(page, 'habits/cards');
  await expect(holes(5)).toBeVisible();
  await page.getByRole('button', { name: 'Take the treat, start a new card' }).click();
  await expect(holes(0)).toBeVisible();
  await expect(page.locator('main')).toContainText('One full card so far');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(holes(5)).toBeVisible();
});

test('both can be found', async ({ context }) => {
  const page = await open(context, { path: 'search' });
  await page.getByRole('searchbox').fill('new book');
  await expect(page.locator('main').getByRole('link', { name: /Walk outside/ })).toBeVisible();
  await page.getByRole('searchbox').fill('northern');
  await page.locator('main').getByRole('link', { name: /See the northern lights/ }).first().click();
  await expect(page.getByRole('heading', { name: 'My 2027 bingo' })).toBeVisible();
});

for (const theme of ['cranberry', 'midnight', 'citrus', 'espresso']) {
  test(`cards of every size and colour are easy to read: ${theme}`, async ({ context }) => {
    const long = ['Photograph the northern lights in Tromsø', 'Extraordinarily', 'Kilometres'];
    const src = `data:image/png;base64,${PNG}`;
    const card = (size: number) => ({ id: `c${size}`, title: `Card ${size}`, size, pattern: ['grid', 'meadow', 'stripes'][size - 3], color: ['amber', 'plum', 'green'][size - 3], createdAt: 1, squares: Array.from({ length: size * size }, (_, i) => ({ id: `s${size}x${i}`, text: long[i % 3]!, ...(i % 2 && { doneOn: '2027-03-01' }) })) });
    const colors = ['rose', 'coral', 'amber', 'green', 'teal', 'plum'];
    const page = await open(context, { path: 'goals/bingo', data: { ...year({ theme }), bingo: [3, 4, 5].map(card), snaps: { s3x1: { src, createdAt: 1 }, s4x2: { src, createdAt: 1 }, s5x3: { src, createdAt: 1 } },
      punch: colors.map((color, i) => ({ id: color, name: `Card ${color}`, habits: ['w'], holes: [5, 10, 15, 20][i % 4], treat: 'A new book', from: '2027-03-01', got: i ? [] : [{ on: '2027-03-08', treat: 'Flowers', holes: 5 }], color, picture: ['cup', 'heart', 'book', 'shoe'][i % 4], pattern: ['stripes', 'gingham', 'grid', 'meadow'][i % 4], createdAt: 1 })) } });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addScriptTag({ path: source });
    const check = async (at: string) => {
      expect(await page.evaluate(async () => (await axe.run(document)).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`))), at).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), at).toBeLessThanOrEqual(320);
    };
    await expect(page.getByRole('heading', { name: 'Card 5' })).toBeVisible();
    await check('bingo');
    const cut = await page.locator('main ul button').evaluateAll((all) => all.filter((b) => b.scrollWidth > b.clientWidth + 1 && !b.querySelector('svg')).map((b) => b.textContent));
    expect(cut).toEqual([]);
    await page.getByRole('button', { name: /^Extraordinarily, done, with a picture/ }).first().click();
    await check('a square');
    await page.keyboard.press('Escape');
    await visit(page, 'habits/cards');
    await check('punch cards');
    await page.getByRole('button', { name: 'New punch card' }).click();
    await check('a new punch card');
  });
}
