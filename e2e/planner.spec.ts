import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { open, saved, visit, year } from './helpers';

test('from the cover to the first page', async ({ context }) => {
  const page = await open(context, { data: null });
  await page.getByRole('button', { name: /^Open/ }).click();
  await page.getByLabel('What should we call you?').fill('Anna');
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Open Today' }).click();
  await expect(page.locator('main h1')).toContainText('Anna');
  await saved(page);
  await page.reload();
  await expect(page.locator('main h1')).toContainText('Anna');
});

test('a task is written, done and kept', async ({ context }) => {
  const page = await open(context);
  await page.getByRole('textbox', { name: 'Add a task' }).fill('Water the herbs');
  await page.keyboard.press('Enter');
  await page.getByRole('checkbox', { name: 'Water the herbs' }).click();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('checkbox', { name: 'Water the herbs' })).toBeChecked();
});

test('a backup brings everything to another device', async ({ context, browser }) => {
  const page = await open(context, { path: 'settings' });
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup' }).click()]);
  const text = readFileSync(await file.path(), 'utf8');
  const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const there = await open(other, { data: { settings: { onboarded: true } }, path: 'settings' });
  await there.getByLabel('Backup file').setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await there.getByRole('dialog').getByRole('button', { name: 'Restore' }).click();
  await visit(there, 'library');
  await expect(there.getByRole('button', { name: /^The Salt House/ }).first()).toBeVisible();
  await visit(there, 'goals');
  await expect(there.getByRole('link', { name: /Run ten/ })).toBeVisible();
  await other.close();
});

test('the backup reminder comes once a month and can wait', async ({ context }) => {
  const page = await open(context, { on: '2027-04-05T09:30:00' });
  await page.getByRole('button', { name: 'Next month' }).click();
  await expect(page.getByText('A copy for safekeeping')).toHaveCount(0);
  await saved(page);
  await page.reload();
  await page.locator('main h1').waitFor();
  await expect(page.getByText('A copy for safekeeping')).toHaveCount(0);
});

test('a hidden section leaves the menu and keeps its entries', async ({ context }) => {
  const page = await open(context, { data: year({ hidden: ['library'] }) });
  await page.getByRole('button', { name: 'More', exact: true }).click();
  const more = page.getByRole('dialog', { name: 'More' });
  await expect(more.getByRole('link', { name: 'Goals' })).toBeVisible();
  await expect(more.getByRole('link', { name: 'Library' })).toHaveCount(0);
});

test('nothing is asked from other sites', async ({ context }) => {
  const outside: string[] = [];
  context.on('request', (r) => { if (!/^(http:\/\/localhost:4327|data:|blob:)/.test(r.url())) outside.push(r.url()); });
  const page = await open(context);
  for (const p of ['garden', 'money', 'library', 'settings', 'month/02']) await visit(page, p);
  expect(outside).toEqual([]);
});
