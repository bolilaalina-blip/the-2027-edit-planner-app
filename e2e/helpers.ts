import { expect, type BrowserContext, type Page } from '@playwright/test';

type Slices = Record<string, unknown>;
const days = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2027-03-${String(i + 1).padStart(2, '0')}`, { top3: [], blocks: [], habits: ['w'], checkIn: { mood: 4 } }]));

/** A planner with a little of everything in it. */
export const year = (settings: Slices = {}): Slices => ({
  settings: { name: 'Anna', onboarded: true, startedOn: '2026-12-20', backupOn: '2027-03-01', ...settings },
  days: days(9),
  tasks: [{ id: 't1', text: 'Send the invoice', date: '2027-03-10', priority: 2, doneOn: [], createdAt: 1, time: '14:00' }],
  events: [{ id: 'e1', title: 'Mia’s birthday', date: '2027-03-13', kind: 'birthday' }],
  habits: [{ id: 'w', name: 'Walk outside', icon: 'walk', color: 'green', days: [0, 1, 2, 3, 4, 5, 6], startedOn: '2027-01-01' }],
  months: { '2027-03': { goal: 'Move slowly', results: [], wins: '', lessons: '', changing: '' } },
  goals: [{ id: 'g1', title: 'Run ten', why: '', createdAt: 1, milestones: [{ id: 'm1', text: 'Run five', quarter: 1, createdAt: 1, steps: [{ id: 's1', text: 'Buy shoes', month: 3, createdAt: 1 }] }] }],
  punch: [{ id: 'p1', name: 'Walk outside', habits: ['w'], holes: 10, treat: 'A new book', from: '2027-03-01', got: [], createdAt: 1 }],
  bingo: [{ id: 'bc1', title: 'My 2027 bingo', size: 4, createdAt: 1, squares: Array.from({ length: 16 }, (_, i) => ({ id: `q${i}`, text: i < 12 ? ['See the northern lights', 'Learn to swim properly', 'Read'][i % 3]! + (i > 2 ? ` ${i}` : '') : '', ...(i < 3 && { doneOn: '2027-03-01' }) })) }],
  care: { rituals: [{ id: 'coffee', name: 'Slow coffee', icon: 'cup' }, { id: 'bath', name: 'A bath with the door locked', note: 'Lavender salts and no phone', icon: 'bath' }, { id: 'walk', name: 'A walk', icon: 'walk' }], days: { '2027-03-10': { chosen: ['bath'], done: ['walk'] } } },
  letters: [{ id: 'l1', text: 'I hope you kept the morning walks.', writtenOn: '2026-12-30', opensOn: '2027-01-30', openedOn: '2027-01-30' }, { id: 'l2', text: 'A secret for the summer.', writtenOn: '2027-03-01', opensOn: '2027-07-01' }],
  home: { tasks: [{ id: 'h1', area: 'kitchen', text: 'Descale the kettle', doneOn: '2027-03-10', createdAt: 1 }, { id: 'h2', area: 'living', text: 'Wash the big blanket and hang it outside while the sun is there', createdAt: 2 }] },
  library: { bookGoal: 12, books: [{ id: 'b1', title: 'The Salt House', author: 'Ada Holm', status: 'finished', percent: 100, rating: 4, review: 'Quiet.', finishedOn: '2027-02-02', color: 'teal', createdAt: 1 }], watch: [], notes: [{ id: 'n1', title: 'Gift ideas', text: 'A green teapot', tags: ['people'], pinned: true, createdAt: 1, updatedAt: 1 }] },
});

/** Opens the planner on a given day, with these entries in it from the start. */
export async function open(context: BrowserContext, { on = '2027-03-10T09:30:00', data = year(), path = '', opened = on.slice(0, 10) }: { on?: string; data?: Slices | null; path?: string; opened?: string | null } = {}): Promise<Page> {
  if (data) await context.addInitScript((patch) => {
    if (location.protocol === 'about:' || localStorage.getItem('test')) return;
    localStorage.setItem('test', '1');
    localStorage.setItem('edit2027:pending', JSON.stringify({ version: 2, patch }));
  }, data);
  // The opening has already been seen, unless a test is about it
  if (data && opened) await context.addInitScript((day) => { if (location.protocol !== 'about:') localStorage.setItem('edit2027:opened', day); }, opened);
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date(on));
  await page.goto(`./#/${path}`);
  return page;
}
/** Saving waits a moment for the next change. */
export const saved = (page: Page) => page.waitForTimeout(800);

/** Opens a folded card in Settings. */
export async function unfold(page: Page, name: string) {
  const card = page.getByRole('main').getByRole('button', { name: new RegExp(`^${name}`), expanded: false });
  if (await card.or(page.getByRole('main').getByRole('button', { name: new RegExp(`^${name}`), expanded: true })).first().getAttribute('aria-expanded') === 'false') await card.click();
}

export const PAGES = ['today', 'week', 'month', 'year', 'year/stamps', 'year/calendar', 'year/summary', 'search', 'habits', 'habits/cards', 'wellbeing', 'self-care', 'home', 'letters', 'garden', 'garden/seals', 'garden/collection', 'money', 'money/savings', 'money/year', 'goals', 'goals/goal/g1', 'goals/bingo', 'goals/vision', 'goals/wheel', 'goals/reviews', 'goals/reviews/year', 'library', 'library/watchlist', 'library/notes', 'library/notes/n1', 'settings', 'kit'];
export async function visit(page: Page, path: string) {
  await page.evaluate((p) => { location.hash = `#/${p}`; }, path);
  await page.waitForFunction((p) => location.hash === `#/${p}`, path);
  await page.waitForTimeout(150);
  await expect(page.locator('main h1').first(), path).toBeVisible();
}
