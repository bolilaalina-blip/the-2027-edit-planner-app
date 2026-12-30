import { expect, test } from '@playwright/test';
import { open, saved, unfold } from './helpers';

test('a ritual gets time, gets done, and stays', async ({ context }) => {
  const page = await open(context, { path: 'self-care' });
  await page.getByRole('button', { name: 'Make time: Slow coffee' }).click();
  await page.getByRole('button', { name: 'Done: Slow coffee' }).click();
  await expect(page.getByRole('button', { name: 'Done today: Slow coffee' })).toBeVisible();
  await page.getByRole('button', { name: 'Add your own' }).click();
  await page.getByLabel('What is it?').fill('Call grandma');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.getByRole('button', { name: 'Edit Call grandma' }).click();
  await page.getByLabel('What is it?').fill('Ring grandma');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await saved(page);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Done today: Slow coffee' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Make time: Ring grandma' })).toBeVisible();
});

test('choose for me picks one and offers another', async ({ context }) => {
  const page = await open(context, { path: 'self-care', data: { settings: { onboarded: true } } });
  const chosen = page.getByRole('button', { name: /^Done: / });
  await page.getByRole('button', { name: 'Choose for me' }).click();
  await expect(chosen).toHaveCount(1);
  const first = await chosen.getAttribute('aria-label');
  await page.getByRole('button', { name: 'Another one' }).click();
  await expect(chosen).toHaveCount(1);
  expect(await chosen.getAttribute('aria-label')).not.toBe(first);
});

test('home tasks are added, edited, ticked and started again', async ({ context }) => {
  const page = await open(context, { path: 'home' });
  const bedroom = page.getByRole('region', { name: 'Bedroom' });
  await bedroom.getByRole('textbox').fill('Fresh sheets');
  await bedroom.getByRole('textbox').press('Enter');
  await bedroom.getByRole('checkbox', { name: 'Fresh sheets' }).click();
  await expect(bedroom.getByText('All lovely in here.')).toBeVisible();
  await expect(bedroom.getByText('1/1')).toBeVisible();
  await bedroom.getByRole('button', { name: 'Fresh sheets', exact: true }).click();
  await page.getByRole('combobox', { name: 'Room' }).selectOption('bathroom');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await saved(page);
  await page.reload();
  const bath = page.getByRole('region', { name: 'Bathroom' });
  await expect(bath.getByRole('checkbox', { name: 'Fresh sheets' })).toBeChecked();
  await bath.getByRole('button', { name: /^Start again/ }).click();
  await expect(bath.getByRole('checkbox', { name: 'Fresh sheets' })).not.toBeChecked();
});

test('a picked colour is there before the page is, and leaves again', async ({ context }) => {
  const page = await open(context, { path: 'settings' });
  await unfold(page, 'Theme');
  const accent = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
  const own = await accent();
  await page.getByRole('radio', { name: 'Teal' }).check();
  const teal = await accent();
  expect(teal).not.toBe(own);
  await saved(page);
  await page.reload({ waitUntil: 'commit' });
  await page.waitForFunction(() => document.documentElement.style.cssText.includes('--accent'));
  await page.locator('main h1').waitFor();
  expect(await accent()).toBe(teal);
  await unfold(page, 'Theme');
  await page.getByRole('radio', { name: 'Theme’s own' }).check();
  expect(await accent()).toBe(own);
});
