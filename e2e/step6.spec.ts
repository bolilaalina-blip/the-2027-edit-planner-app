import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { PAGES, open, saved, unfold, visit, year } from './helpers';

const plus = (page: Page) => page.getByRole('button', { name: 'Add something' });

test('levels, seals and streaks are only in the garden', async ({ context }) => {
  const page = await open(context);
  for (const p of PAGES.filter((x) => !x.startsWith('garden') && !['kit', 'search'].includes(x))) {
    await visit(page, p);
    await expect(page.locator('main'), p).not.toContainText(/in a row|streak|level \d|botanist|seedling|\bnew seals?\b/i);
  }
  await visit(page, 'garden');
  await expect(page.getByRole('heading', { name: 'Days in a row' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Walk outside' })).toContainText('9 days');
  await expect(page.locator('main')).toContainText('gentle days left this month');
});

test('the plus adds a task from any page', async ({ context }) => {
  const page = await open(context, { path: 'library' });
  await plus(page).click();
  const sheet = page.getByRole('dialog', { name: 'Add' });
  await expect(sheet.getByLabel('New task')).toBeFocused();
  await sheet.getByLabel('New task').fill('Buy a green teapot');
  await sheet.getByRole('button', { name: 'Add the task' }).click();
  await expect(page.getByText('On today’s page')).toBeVisible();
  await plus(page).click();
  await sheet.getByLabel('New task').fill('A trip to the sea');
  await sheet.getByRole('radio', { name: 'Later' }).check();
  await sheet.getByLabel('New task').press('Enter');
  await expect(sheet).toHaveCount(0);
  await visit(page, 'today');
  await expect(page.getByRole('checkbox', { name: 'Buy a green teapot' })).toBeVisible();
  await expect(page.locator('section').filter({ has: page.getByRole('heading', { name: 'Later' }) }).getByRole('checkbox', { name: 'A trip to the sea' })).toBeVisible();
});

test('the plus adds an expense, a date and a note', async ({ context }) => {
  const page = await open(context);
  await plus(page).click();
  await page.getByRole('button', { name: 'Expense' }).click();
  await page.getByLabel('Amount').fill('12.50');
  await page.getByRole('radio', { name: 'Groceries' }).check();
  await page.getByRole('button', { name: 'Save' }).click();
  await plus(page).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Date' }).click();
  await page.getByLabel('Title').fill('Dinner with Olha');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('button', { name: 'Remind me' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Dinner with Olha/ })).toBeVisible();
  await visit(page, 'money');
  await expect(page.locator('main')).toContainText('12.50');
  await plus(page).click();
  await page.getByRole('button', { name: 'Note' }).click();
  await expect(page.getByRole('textbox', { name: 'Title' })).toBeVisible();
  await expect(plus(page)).toHaveCount(0); // nothing floats over the writing
});

test('search finds what was written anywhere, except in a sealed letter', async ({ context }) => {
  const page = await open(context);
  await page.getByRole('button', { name: 'More', exact: true }).click();
  await page.getByRole('link', { name: 'Search everything' }).click();
  const field = page.getByRole('searchbox', { name: 'Search everything' });
  await field.fill('teapot');
  await page.getByRole('link', { name: /Gift ideas/ }).click();
  await expect(page.getByLabel('Title')).toHaveValue('Gift ideas');
  await page.goBack();
  await expect(field).toHaveValue('teapot');
  await field.fill('secret for the summer');
  await expect(page.getByText('Nothing found.')).toBeVisible();
  await field.fill('reminder');
  await page.getByRole('link', { name: 'Reminders' }).click();
  await expect(page.getByRole('button', { name: 'Save the calendar file' })).toBeVisible();
});

test('the calendar file holds the dates and rings', async ({ context }) => {
  const page = await open(context, { path: 'settings' });
  await unfold(page, 'Reminders');
  await expect(page.getByText('3 reminders from today on')).toBeVisible();
  await page.getByLabel('Remind me of dates').selectOption('7');
  const get = async () => { const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save the calendar file' }).click()]); return { name: file.suggestedFilename(), text: readFileSync(await file.path(), 'utf8') }; };
  const { name, text } = await get();
  expect(name).toBe('my-2027-dates.ics');
  expect(text).toContain('SUMMARY:Mia’s birthday');
  expect(text).toContain('TRIGGER:-P6DT15H');
  expect(text).toContain('DTSTART:20270310T140000');
  expect(text).not.toContain('A secret for the summer');
  await page.getByRole('switch', { name: 'A daily minute for the planner' }).click();
  await saved(page);
  await page.reload();
  await unfold(page, 'Reminders');
  await expect(page.getByLabel('Daily minute at')).toHaveValue('20:30');
  expect((await get()).text).toContain('RRULE:FREQ=DAILY');
});

test('a ready-made list fills the rooms once', async ({ context }) => {
  const page = await open(context, { path: 'home' });
  await page.getByRole('button', { name: /^Guests in an hour/ }).click();
  const sheet = page.getByRole('dialog', { name: 'Guests in an hour' });
  await sheet.getByLabel('Light a candle').uncheck();
  await sheet.getByRole('button', { name: 'Add 8 tasks' }).click();
  await expect(page.getByRole('checkbox', { name: 'Open a window' })).toBeVisible();
  await expect(page.getByRole('checkbox', { name: 'Light a candle' })).toHaveCount(0);
  await page.getByRole('button', { name: /^Guests in an hour/ }).click();
  await expect(sheet.getByRole('button', { name: 'Add 1 task' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.getByRole('checkbox', { name: 'Open a window' })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: 'Descale the kettle' })).toBeVisible();
});

test('the year becomes one picture, and savings stay private', async ({ context }) => {
  const page = await open(context, { on: '2027-12-05T09:00:00', data: { ...year({ backupOn: '2027-12-01' }), money: { jars: [{ id: 'j', name: 'Japan', target: 100000, start: 0, adds: [{ id: 'a', cents: 20000, date: '2027-03-01' }] }] } } });
  await page.getByRole('link', { name: /^Look back at 2027/ }).click();
  const picture = page.getByRole('img', { name: /2027\./ });
  await expect(picture).toBeVisible();
  expect(await picture.evaluate((e: HTMLImageElement) => [e.naturalWidth, e.naturalHeight])).toEqual([1080, 1920]);
  await expect(picture).not.toHaveAttribute('alt', /saved/);
  await page.getByRole('switch', { name: 'Show savings on the picture' }).click();
  await expect(picture).toHaveAttribute('alt', /€200 saved/);
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save the picture' }).click()]);
  expect(file.suggestedFilename()).toBe('my-2027.png');
});

test('on a computer the days of the week are wide enough to read', async ({ context }) => {
  const page = await open(context, { path: 'week' });
  await expect(page.locator('main h1')).toBeVisible();
  for (const width of [1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const days = await page.getByRole('list', { name: 'Days' }).locator(':scope > li').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => ({ w: r.width, right: r.right })));
    expect(days).toHaveLength(7);
    for (const d of days) { expect(d.w).toBeGreaterThan(220); expect(d.right).toBeLessThanOrEqual(width); }
  }
});
