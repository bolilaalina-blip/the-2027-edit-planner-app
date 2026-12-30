import { expect, test } from '@playwright/test';
import { PAGES, open, saved, visit, unfold } from './helpers';

test('every page opens and saves without the internet', async ({ context }) => {
  const page = await open(context, { path: 'settings' });
  await unfold(page, 'On your home screen');
  await expect(page.getByText('Ready to open without the internet.')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  for (const p of PAGES) await visit(page, p);
  await visit(page, 'library/notes/n1');
  await page.getByLabel('Title').fill('Written on a train');
  await saved(page);
  await page.reload();
  await expect(page.getByLabel('Title')).toHaveValue('Written on a train');
});

test('it can be installed', async ({ request }) => {
  const manifest = await (await request.get('./manifest.webmanifest')).json() as { display: string; icons: { src: string; sizes: string; purpose?: string }[] };
  expect(manifest.display).toBe('standalone');
  for (const i of manifest.icons) expect((await request.get(i.src)).ok(), i.src).toBe(true);
  expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
});
