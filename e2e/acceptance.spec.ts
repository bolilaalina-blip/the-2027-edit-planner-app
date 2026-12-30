import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium, expect, test } from '@playwright/test';
import { PAGES, open, saved, visit, year, unfold } from './helpers';

test('entries survive closing the browser', async ({ baseURL }) => {
  const folder = mkdtempSync(join(tmpdir(), 'edit-'));
  const start = async () => {
    const context = await chromium.launchPersistentContext(folder, { baseURL, viewport: { width: 390, height: 844 } });
    return { context, page: await open(context) };
  };
  const first = await start();
  await first.page.getByRole('textbox', { name: 'Add a task' }).fill('Buy oat milk');
  await first.page.keyboard.press('Enter');
  await saved(first.page);
  await first.context.close();
  const second = await start();
  await expect(second.page.getByRole('checkbox', { name: 'Buy oat milk' })).toBeVisible();
  await second.context.close();
});

test('backup, reset, restore: nothing is lost', async ({ context }) => {
  const page = await open(context, { data: year({ gamification: false }), path: 'settings' });
  const backup = async () => {
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup' }).click()]);
    return readFileSync(await file.path(), 'utf8');
  };
  await unfold(page, 'Backup');
  const before = await backup();
  await page.getByRole('button', { name: 'Reset the year' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset the year' }).click();
  await saved(page);
  await page.goto('./#/settings');
  await page.reload();
  if (await page.getByRole('button', { name: /^Open/ }).count()) {
    await page.getByRole('button', { name: /^Open/ }).click();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Open Today' }).click();
  }
  await visit(page, 'today');
  await expect(page.getByRole('checkbox', { name: 'Send the invoice' })).toHaveCount(0);
  await visit(page, 'settings');
  await unfold(page, 'Flowers and coins');
  await expect(page.getByRole('switch', { name: 'Coins, quests and seals' })).not.toBeChecked();
  await unfold(page, 'Backup');
  await page.getByLabel('Backup file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(before) });
  await page.getByRole('dialog').getByRole('button', { name: 'Restore' }).click();
  await saved(page);
  await visit(page, 'settings');
  await unfold(page, 'Backup');
  const parsed = (s: string) => { const { data } = JSON.parse(s) as { data: unknown }; return data; };
  expect(parsed(before)).toBeTruthy();
  expect(parsed(await backup())).toEqual(parsed(before));
});

test('switching the game off hides all of it and keeps the flower', async ({ context }) => {
  const page = await open(context, { data: year({ gamification: false }) });
  await page.locator('main h1').waitFor();
  for (const p of PAGES.filter((x) => !x.startsWith('garden') && !['kit', 'settings'].includes(x))) {
    await visit(page, p);
    await expect(page.locator('main'), p).not.toContainText(/\bquests?\b|gardener level|weekly challenge|\bseals? earned|\bXP\b/i);
  }
  await visit(page, 'today');
  await expect(page.getByText(/^Your March/)).toBeVisible();
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'More' }).getByRole('link', { name: 'Garden' })).toHaveCount(0);
});

test('controls are big enough for a thumb', async ({ context }) => {
  const page = await open(context);
  await page.setViewportSize({ width: 360, height: 780 });
  for (const p of PAGES.filter((x) => x !== 'kit')) {
    await visit(page, p);
    expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('button, a[href], select, input:not([type=file]):not([type=hidden]), textarea')].filter((e) => {
      if (!e.offsetParent || e.closest('.sr-only') || e.classList.contains('sr-only')) return false;
      const hit = (e.closest('label') ?? e).getBoundingClientRect();
      return hit.height < 43.5 || hit.width < 40;
    }).map((e) => `${e.tagName} ${e.getAttribute('aria-label') ?? e.textContent!.trim().slice(0, 25)}`)), p).toEqual([]);
  }
});
