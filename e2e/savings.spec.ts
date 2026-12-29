import { createRequire } from 'node:module';
import type axeCore from 'axe-core';
import { expect, test, type Page } from '@playwright/test';
import { open, saved, year } from './helpers';

declare const axe: typeof axeCore;

const money = { jars: [{ id: 'a', name: 'A week by the sea', target: 100000, start: 20000, adds: [], dream: 'suitcase' }, { id: 'old', name: 'Rainy days', start: 0, adds: [{ id: 'x', cents: 5000, date: '2027-02-01' }] }] };
const card = (page: Page, name: string) => page.locator('li', { has: page.getByRole('heading', { name }) });
const coins = async (page: Page) => Number(await card(page, 'A week by the sea').locator('svg[data-coins]').getAttribute('data-coins'));
const said = (page: Page) => page.getByRole('status').last();
const put = async (page: Page, amount: string, button = 'Put in') => {
  await page.getByRole('button', { name: 'Add money to A week by the sea' }).click();
  await page.getByRole('textbox', { name: 'Amount' }).fill(amount);
  await page.getByRole('button', { name: button }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
};

test('coins rise, marks are named, and taking money out is just that', async ({ context }) => {
  const page = await open(context, { path: 'money/savings', data: { ...year(), money } });
  const first = await coins(page);
  await put(page, '100');
  await expect(said(page)).toContainText('A quarter of the way');
  const quarter = await coins(page);
  expect(quarter).toBeGreaterThan(first);
  await put(page, '250');
  await expect(said(page)).toContainText('Halfway there');
  await put(page, '350', 'Take out');
  await expect(said(page)).toContainText('Taken out');
  await expect(card(page, 'A week by the sea')).toContainText('€200 of €1,000');
  expect(await coins(page)).toBe(first);
  await put(page, '800');
  await expect(said(page)).toContainText('It is in your Hall of Wins.');
  await expect(page.getByRole('link', { name: 'See it in my room' })).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('link', { name: 'See it in my room' })).toHaveCount(0);
  await expect(card(page, 'A week by the sea')).toContainText('20% full');
});

test('money put in from the room fills the jar and brings the dream item', async ({ context }) => {
  const page = await open(context, { data: { ...year(), money } });
  const room = page.getByRole('region', { name: 'My room' });
  await room.getByRole('button', { name: 'Savings jar: Savings' }).click();
  await put(page, '800');
  await expect(room.getByText('In your room')).toBeVisible();
  await saved(page);
  await page.reload();
  await room.getByRole('button', { name: 'Savings jar: Savings' }).click();
  await expect(room.getByText('In your room')).toBeVisible();
  await expect(room).toContainText('€1,000 of €1,000');
});

test('a jar remembers what it looks like', async ({ context }) => {
  const page = await open(context, { path: 'money/savings', data: { ...year(), money } });
  await page.getByRole('button', { name: 'Edit Rainy days' }).click();
  await expect(page.getByRole('radio', { name: 'Surprise' })).toBeChecked();
  await page.waitForTimeout(400);
  await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
  expect(await page.evaluate(async () => (await axe.run(document)).violations.map((v) => v.id))).toEqual([]);
  await page.getByRole('radio', { name: 'Guitar' }).check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await saved(page);
  await page.reload();
  await page.getByRole('button', { name: 'Edit Rainy days' }).click();
  await expect(page.getByRole('radio', { name: 'Guitar' })).toBeChecked();
});
