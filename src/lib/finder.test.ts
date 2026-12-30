import { describe, expect, it } from 'vitest';
import { HOME_SETS } from '@/data/homeSets';
import { addSet, isHere } from './home';
import { itemsOf, ofEvent, ofTask, toIcs } from './ics';
import { emptyData, type AppData, type Task } from './model';
import { find, piece } from './search';
import { yearTotals } from './stats';

const T = '2027-03-10';
const task = (x: Partial<Task>): Task => ({ id: 't', text: 'Call the dentist', date: T, priority: 0, doneOn: [], createdAt: 1, ...x });
function full(): AppData {
  const d = emptyData();
  d.tasks.push(task({}), task({ id: 'l', text: 'Look for a café table', date: null }));
  d.events.push({ id: 'e', title: 'Zoë’s birthday, at last; cake', date: '2027-04-02', kind: 'birthday' });
  d.letters.push({ id: 'a', text: 'I hope you kept the garden.', writtenOn: '2027-01-02', opensOn: '2027-02-02', openedOn: '2027-02-02' }, { id: 'b', text: 'The secret garden plan.', writtenOn: '2027-01-02', opensOn: '2027-07-01' });
  d.library.notes.push({ id: 'n', title: 'Gifts', text: `${'Something else. '.repeat(20)}A green teapot for Ana. ${'More. '.repeat(30)}`, tags: ['people'], pinned: false, createdAt: 1, updatedAt: 2 });
  d.money.entries.push({ id: 'm', cents: 4250, category: 'gifts', date: '2027-03-01', note: 'Teapot' });
  d.money.subs.push({ id: 's', name: 'Music', cents: 999, every: 'month', first: '2027-01-15' });
  return d;
}

describe('search', () => {
  it('finds words in any order, with or without accents, across the planner', () => {
    expect(find(full(), 'cafe look').map((h) => [h.group, h.meta, h.to])).toEqual([['Tasks', 'Later', '/today']]);
    expect(find(full(), 'zoe').map((h) => h.to)).toEqual(['/day/2027-04-02']);
    expect(find(full(), 'teapot').map((h) => h.group)).toEqual(['Notes', 'Money']);
    expect(find(full(), 'x')).toEqual([]);
  });
  it('keeps a sealed letter sealed and hidden sections out of the way', () => {
    expect(find(full(), 'garden').filter((h) => h.group === 'Letters')).toHaveLength(1);
    expect(find(full(), 'secret')).toEqual([]);
    const d = full();
    d.settings.hidden = ['library', 'money'];
    expect(find(d, 'teapot')).toEqual([]);
  });
  it('shows the part of a long text that matters', () => {
    const p = piece(full().library.notes[0]!.text, ['teapot']);
    expect(p).toContain('teapot');
    expect(p.length).toBeLessThan(120);
  });
  it('knows the pages, and leaves the garden out when it is switched off', () => {
    const d = full();
    expect(find(d, 'badges')[0]).toMatchObject({ to: '/garden/seals' });
    d.settings.gamification = false;
    expect(find(d, 'badges')).toEqual([]);
  });
  it('leads to a card in Settings', () => expect(find(full(), 'backup')[0]).toMatchObject({ to: '/settings', state: { open: 'backup' } }));
});

describe('the calendar file', () => {
  it('is made of short lines and leaves out what is over, done or private', () => {
    const d = full();
    d.tasks.push(task({ id: 'x', time: '09:00', doneOn: [T] }), task({ id: 'y', time: '09:00', date: '2027-03-01' }), task({ id: 'z', time: '14:30' }));
    const items = itemsOf(d, T);
    expect(items.map((x) => x.id)).toEqual(['z', 'e', 'b']);
    const text = toIcs(items, new Date('2027-03-10T08:00:00Z'));
    expect(text).not.toContain('secret');
    expect(text).toContain('SUMMARY:Zoë’s birthday\\, at last\\; cake');
    expect(text).toContain('DTSTART:20270310T143000');
    expect(text).toContain('DTSTART;VALUE=DATE:20270402\r\nDTEND;VALUE=DATE:20270403');
    expect(text.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(text.match(/BEGIN:/g)).toHaveLength(text.match(/END:/g)!.length);
  });
  it('folds long titles without breaking a letter', () => {
    const text = toIcs([ofEvent({ id: 'e', title: 'Пикник у реки '.repeat(12).trim(), date: T, kind: 'event' }, 1)]);
    expect(text.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(text.replace(/\r\n /g, '')).toContain('Пикник у реки '.repeat(12).trim());
  });
  it('repeats as the planner does', () => {
    expect(ofTask(task({ time: '08:00', repeat: { kind: 'days', days: [0, 4], until: '2027-05-01' } }))).toMatchObject({ date: '2027-03-12', rule: 'FREQ=WEEKLY;BYDAY=MO,FR;UNTIL=20270501T235959' });
    expect(ofTask(task({ time: '08:00', date: '2027-01-31', repeat: { kind: 'monthly' } }))!.rule).toBe('FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1;UNTIL=20271231T235959');
    expect(ofTask(task({}))).toBeNull();
  });
  it('rings early for dates, and for charges only when asked', () => {
    const d = full();
    expect(itemsOf(d, T).find((x) => x.id === 'e')!.alarm).toBe('-PT15H');
    d.settings.reminders = { ...d.settings.reminders, charges: true, daily: '20:30' };
    const items = itemsOf(d, T);
    expect(items.filter((x) => x.title.startsWith('Music'))).toHaveLength(10);
    expect(items.find((x) => x.id === 'daily')).toMatchObject({ date: T, time: '20:30' });
  });
});

describe('ready-made lists for the home', () => {
  it('come once, and open again what was done', () => {
    const d = emptyData();
    const set = HOME_SETS[0]!;
    addSet(d, set.tasks, 5);
    addSet(d, set.tasks, 6);
    expect(d.home.tasks).toHaveLength(set.tasks.length);
    const [area, text] = set.tasks[0]!;
    d.home.tasks[0]!.doneOn = T;
    expect(isHere(d.home.tasks, area, text)).toBe(false);
    addSet(d, [set.tasks[0]!], 7);
    expect([d.home.tasks.length, d.home.tasks[0]!.doneOn]).toEqual([set.tasks.length, undefined]);
  });
  it('have no doubles inside a list', () => { for (const s of HOME_SETS) expect(new Set(s.tasks.map((t) => t.join())).size).toBe(s.tasks.length); });
});

describe('the year in numbers', () => {
  it('counts what is there and nothing from hidden sections', () => {
    const d = full();
    d.tasks[0]!.doneOn = [T];
    d.days[T] = { top3: [{ id: 'p', text: 'One', done: true, createdAt: 1 }], blocks: [], habits: [], checkIn: { mood: 4 }, line: '', gratitude: ['Sun', ''], drained: '', filled: '' };
    d.money.jars.push({ id: 'j', name: 'Trip', start: 500, adds: [{ id: 'a', cents: 2000, date: T }] });
    expect(yearTotals(d)).toMatchObject({ tasks: 2, checkIns: 1, saved: 2000, best: { m: 3, n: 2 } });
    expect(yearTotals(d).thanks).toEqual([{ date: T, text: 'Sun' }]);
    d.settings.hidden = ['money', 'wellbeing'];
    expect(yearTotals(d)).toMatchObject({ saved: 0, checkIns: 0, thanks: [] });
    expect(yearTotals(emptyData()).best).toBeNull();
  });
});
