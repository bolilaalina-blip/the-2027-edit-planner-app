import { expect, test } from '@playwright/test';
import { open, visit, year } from './helpers';

const pages = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length ?? 0;

test('month and week fit one sheet each', async ({ context }) => {
  const page = await open(context, { data: year({ theme: 'midnight' }) });
  for (const p of ['month/02', 'month/08', 'week/2027-03-10', 'week/2027-01-01', 'week/2027-12-31']) {
    await visit(page, p);
    for (const format of ['A4', 'Letter']) expect(pages(await page.pdf({ format, landscape: true })), `${p} ${format}`).toBe(1);
  }
});

test('paper shows the plan and no navigation', async ({ context }) => {
  const page = await open(context, { path: 'week/2027-03-10' });
  await page.locator('main h1').waitFor();
  await page.emulateMedia({ media: 'print' });
  const sheet = page.locator('.print-sheet');
  await expect(sheet.getByText('Send the invoice')).toBeVisible();
  await expect(sheet.getByText('Mia’s birthday')).toBeVisible();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  await expect(page.locator('main')).toBeHidden();
});
