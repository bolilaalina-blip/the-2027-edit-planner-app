import { expect, test, type Page } from '@playwright/test';
import { open, saved, unfold } from './helpers';

const room = (page: Page) => page.getByRole('region', { name: 'My room' });
const dot = (page: Page, name: string) => room(page).getByRole('button', { name, exact: true });
/** Devices without 3D get the picture. */
const no3D = () => { HTMLCanvasElement.prototype.getContext = (() => null) as never; };

test('every thing in the room opens its part of the planner', async ({ context }) => {
  const page = await open(context);
  for (const [name, heading, link] of [['Flower box: Habits', 'Habits', '#/habits'], ['Wall board: Vision board', 'Vision board', '#/goals/vision'], ['Desk: Today’s tasks', 'Today’s tasks', '#/week'], ['Bookshelf: Books', 'Books', '#/library'], ['Armchair: Self care', 'Self care', '#/self-care'], ['Savings jar: Savings', 'Savings', '#/money/savings'], ['Envelope: Letters', 'Letters', '#/letters']] as const) {
    await dot(page, name).click();
    await expect(room(page).getByRole('heading', { name: heading })).toBeVisible();
    await expect(room(page).getByRole('link')).toHaveAttribute('href', link);
    const back = room(page).getByRole('button', { name: 'Back to the room' });
    await expect(back).toBeFocused();
    await back.click();
    await expect(dot(page, name)).toBeFocused();
  }
});

test('ticking in the room counts everywhere and stays', async ({ context }) => {
  const page = await open(context);
  await dot(page, 'Flower box: Habits').click();
  await room(page).getByRole('checkbox', { name: 'Walk outside' }).click();
  await page.keyboard.press('Escape');
  await dot(page, 'Desk: Today’s tasks').click();
  await room(page).getByRole('textbox', { name: 'Add a task from the desk' }).fill('Water the olive tree');
  await room(page).getByRole('textbox', { name: 'Add a task from the desk' }).press('Enter');
  await room(page).getByRole('checkbox', { name: 'Send the invoice' }).click();
  await saved(page);
  await page.reload();
  await dot(page, 'Desk: Today’s tasks').click();
  await expect(room(page).getByRole('checkbox', { name: 'Send the invoice' })).toBeChecked();
  await expect(room(page).getByRole('checkbox', { name: 'Water the olive tree' })).not.toBeChecked();
  await page.keyboard.press('Escape');
  await dot(page, 'Flower box: Habits').click();
  await expect(room(page).getByRole('checkbox', { name: 'Walk outside' })).toBeChecked();
});

test('without 3D the room is a picture with the same buttons', async ({ context }) => {
  await context.addInitScript(no3D);
  const page = await open(context);
  const picture = room(page).locator('img');
  await expect(picture).toBeVisible();
  expect(await picture.evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth))).toBe(900);
  await dot(page, 'Savings jar: Savings').click();
  await expect(room(page).getByText('Start a jar.')).toBeVisible();
  await expect(room(page).locator('canvas')).toBeHidden();
});

test('hidden sections leave the room, and the room can be switched off', async ({ context }) => {
  const page = await open(context, { data: { settings: { onboarded: true, hidden: ['library'] } } });
  await expect(dot(page, 'Flower box: Habits')).toBeVisible();
  await expect(dot(page, 'Bookshelf: Books')).toHaveCount(0);
  await page.getByRole('link', { name: 'Next day' }).click();
  await expect(room(page)).toHaveCount(0); // only today has the room
  await page.goto('./#/settings');
  await unfold(page, 'Room');
  await page.getByRole('switch', { name: 'Show my room on Today' }).click();
  await saved(page);
  await page.goto('./#/today');
  await expect(page.locator('main h1')).toBeVisible();
  await expect(room(page)).toHaveCount(0);
});

test('the room needs no other server and waits in the offline cache', async ({ context, request }) => {
  const page = await open(context);
  await expect(dot(page, 'Flower box: Habits')).toBeVisible();
  const worker = await (await request.get('sw.js')).text();
  expect(worker).toMatch(/assets\/scene-[\w-]+\.js/);
  expect(worker).toMatch(/assets\/japanese-[\w-]+\.webp/);
});

test('the bedroom style can be changed, and stays', async ({ context }) => {
  const page = await open(context);
  await room(page).getByRole('button', { name: 'Style: Paris' }).click();
  const sheet = page.getByRole('dialog', { name: 'Bedroom style' });
  for (const name of ['Dark academia', 'Cozy', 'Japanese', 'Boho chic', 'Paris', 'Japanese']) {
    await sheet.getByRole('radio', { name }).check();
    await expect(sheet.getByRole('radio', { name })).toBeChecked();
  }
  await sheet.getByRole('button', { name: 'Done' }).click();
  await expect(room(page).getByRole('button', { name: 'Style: Japanese' })).toBeFocused();
  // The things still open the same parts of the planner
  await dot(page, 'Desk: Today’s tasks').click();
  await expect(room(page).getByRole('heading', { name: 'Today’s tasks' })).toBeVisible();
  await saved(page);
  await page.reload();
  await expect(room(page).getByRole('button', { name: 'Style: Japanese' })).toBeVisible();
  await page.goto('./#/settings');
  await unfold(page, 'Room');
  await expect(page.getByRole('radio', { name: 'Japanese' })).toBeChecked();
});

test('without 3D the picture follows the style', async ({ context }) => {
  await context.addInitScript(no3D);
  const page = await open(context, { data: { settings: { onboarded: true, roomStyle: 'boho' } } });
  await expect(room(page).locator('img')).toHaveAttribute('src', /boho/);
  await room(page).getByRole('button', { name: 'Style: Boho chic' }).click();
  await page.getByRole('radio', { name: 'Cozy' }).check();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(room(page).locator('img')).toHaveCount(1); // its small pictures leave a moment after it closes
  await expect(room(page).locator('img')).toHaveAttribute('src', /cozy/);
});
