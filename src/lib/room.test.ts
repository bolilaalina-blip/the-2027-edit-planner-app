import { describe, expect, it } from 'vitest';
import { THINGS } from '@/data/shop';
import { actForHabit, actForHome, actForRitual, actForTask } from './acts';
import { careOn, setMoment } from './care';
import { bring, buy, coinsOn, earn, gained, purse, shown, takeBack } from './coins';
import { shining, tickHome } from './home';
import { arrived, opened, waiting } from './letters';
import { emptyData } from './model';
import { fromBackup, toBackup } from './storage/backup';
import { hourOf, weatherOn } from './weather';

const DAY = '2027-03-10';

describe('coins', () => {
  it('come with ticks and go with them', () => {
    const d = emptyData();
    earn(d, 'task:a', DAY); earn(d, 'habit:h:2027-03-10', DAY); setMoment(d, 'coffee', DAY, 'done');
    d.home.tasks.push({ id: 'k', area: 'kitchen', text: 'Kettle', createdAt: 1 });
    tickHome(d, 'k', true, DAY);
    expect(purse(d.nest)).toBe(5 + 8 + 4 + 5);
    earn(d, 'task:a', '2027-03-11'); // the same tick on another day is still one tick
    expect(purse(d.nest)).toBe(22);
    setMoment(d, 'coffee', DAY, 'chosen'); tickHome(d, 'k', false, '2027-03-12'); takeBack(d, 'task:a'); takeBack(d, 'habit:h:2027-03-10');
    expect(purse(d.nest)).toBe(0);
    expect(d.nest.coins).toEqual({});
    expect(careOn(d.care, DAY).chosen).toEqual(['coffee']);
  });
  it('stop at 60 a day, and money counts once', () => {
    expect(coinsOn(['jar:a', 'jar:b', 'jar:c'])).toBe(5);
    expect(coinsOn(Array.from({ length: 30 }, (_, i) => `task:${i}`))).toBe(60);
    const d = emptyData();
    for (let i = 0; i < 30; i++) earn(d, `task:${i}`, DAY);
    earn(d, 'task:next', '2027-03-11');
    expect(purse(d.nest)).toBe(65);
  });
  it('one tick says what it brought, a full day says so, and nothing else speaks', () => {
    const d = emptyData();
    const after = (change: () => void) => { const was = structuredClone(d.nest); change(); return gained(was, d.nest, DAY); };
    expect(after(() => earn(d, 'habit:h', DAY))).toBe(8);
    expect(after(() => takeBack(d, 'habit:h'))).toBe(null);
    expect(after(() => buy(d, 'cat', 0))).toBe(null);
    expect(after(() => { for (let i = 0; i < 11; i++) earn(d, `task:${i}`, DAY); })).toBe(null); // a restored backup, not a tick
    expect(after(() => earn(d, 'habit:h', DAY))).toBe(5); // 55, and then only up to 60
    expect(after(() => earn(d, 'task:more', DAY))).toBe(0);
  });
  it('buy a thing once, only with enough, and never go below zero', () => {
    const d = emptyData();
    for (let i = 0; i < 8; i++) earn(d, `task:${i}`, DAY);
    expect(buy(d, 'cat', 300)).toBe(false);
    expect(buy(d, 'peonies', 30)).toBe(true);
    expect(buy(d, 'peonies', 30)).toBe(false);
    expect([purse(d.nest), shown(d.nest, 'peonies'), shown(d.nest, 'cat')]).toEqual([10, true, false]);
    for (let i = 0; i < 8; i++) takeBack(d, `task:${i}`);
    expect([purse(d.nest), shown(d.nest, 'peonies')]).toEqual([0, true]);
    d.nest.away.push('peonies');
    expect(shown(d.nest, 'peonies')).toBe(false);
  });
  it('everything for one place has a neighbour there, and no price is out of order', () => {
    for (const t of THINGS) if (t.spot) expect(THINGS.filter((o) => o.spot === t.spot).length, t.id).toBeGreaterThan(1);
    for (const shelf of ['decor', 'furniture', 'pets']) { const prices = THINGS.filter((t) => t.shelf === shelf).map((t) => t.price); expect(prices).toEqual([...prices].sort((a, b) => a - b)); }
    expect(new Set(THINGS.map((t) => t.id)).size).toBe(THINGS.length);
  });
  it('two things for one place take turns, and both stay mine', () => {
    const d = emptyData();
    for (let day = 10; day < 20; day++) for (let i = 0; i < 12; i++) earn(d, `task:${day}-${i}`, `2027-03-${day}`);
    for (const id of ['peonies', 'canopy', 'tulips']) buy(d, id, 30);
    const seen = () => ['peonies', 'tulips', 'canopy'].map((id) => shown(d.nest, id));
    expect(seen()).toEqual([false, true, true]);
    bring(d, 'peonies');
    expect(seen()).toEqual([true, false, true]);
    expect(Object.keys(d.nest.bought)).toHaveLength(3);
  });
});

it('letters, pictures and coins are in the backup, and an older backup gets them empty', () => {
  const d = emptyData();
  d.letters.push({ id: 'l1', text: 'Dear me', writtenOn: '2026-12-30', opensOn: '2027-06-01' });
  d.photos.push({ id: 'p1', src: 'data:image/jpeg;base64,AAAA', createdAt: 1 });
  earn(d, 'task:a', DAY);
  d.nest.bought.pouf = 80;
  d.settings.me.outfit = 'gown';
  expect(fromBackup(toBackup(d, DAY)).data).toEqual(d);
  const old = JSON.parse(toBackup(emptyData(), DAY));
  for (const k of ['letters', 'photos', 'nest']) delete old.data[k];
  expect(fromBackup(JSON.stringify(old)).data).toEqual(emptyData());
  old.data.photos = [{ id: 'x', src: 'https://example.com/a.jpg', createdAt: 1 }];
  expect(() => fromBackup(JSON.stringify(old))).toThrow('damaged');
});

it('a letter waits for its day, arrives, and stays once it was opened', () => {
  const l = (id: string, opensOn: string, openedOn?: string) => ({ id, text: id, writtenOn: '2027-01-01', opensOn, ...(openedOn && { openedOn }) });
  const list = [l('late', '2027-12-01'), l('today', DAY), l('missed', '2027-02-01'), l('read', '2027-01-05', '2027-01-06')];
  expect(arrived(list, DAY).map((x) => x.id)).toEqual(['missed', 'today']);
  expect(waiting(list, DAY).map((x) => x.id)).toEqual(['late']);
  expect(opened(list).map((x) => x.id)).toEqual(['read']);
});

it('the figure does what the words say', () => {
  expect(['Call the bank', 'Read 20 pages', 'Morning yoga', 'Drink water', 'Water the olive tree', 'Do the laundry', 'In bed by eleven', 'Skincare', 'Move money to savings'].map(actForTask)).toEqual(['desk', 'read', 'sport', 'drink', 'water', 'clean', 'sleep', 'mask', 'coin']);
  expect([actForHabit({ name: 'Eight glasses', icon: 'drop' }), actForHabit({ name: 'Walk outside', icon: 'walk' }), actForHabit({ name: 'No phone', icon: 'moon' })]).toEqual(['drink', 'sport', 'sleep']);
  expect(emptyData().care.rituals.map(actForRitual)).toEqual(['cup', 'cup', 'read', 'sleep', 'water', 'sport']);
  expect([actForHome('Descale the kettle'), actForHome('Water the plants'), actForHome('New towels')]).toEqual(['clean', 'water', 'clean']);
});

it('the window knows the hour and the mood', () => {
  const at = (h: number, m = 0) => hourOf(new Date(2027, 2, 10, h, m));
  expect([at(3), at(6, 30), at(12), at(18, 30), at(20, 15), at(20, 30), at(23)]).toEqual(['night', 'dusk', 'day', 'dusk', 'dusk', 'night', 'night']);
  const d = emptyData();
  expect(weatherOn(d, DAY)).toBe('fair');
  d.days[DAY] = { top3: [], blocks: [], habits: [], checkIn: { mood: 1 }, line: '', gratitude: [], drained: '', filled: '' };
  expect(weatherOn(d, DAY)).toBe('rain');
});

it('a room at home shines when everything in it is done', () => {
  const task = (id: string, area: 'kitchen' | 'living', done: boolean) => ({ id, area, text: id, createdAt: 1, ...(done && { doneOn: DAY }) });
  expect(shining([task('a', 'kitchen', true), task('b', 'kitchen', true), task('c', 'living', false), task('d', 'living', true)])).toEqual(['kitchen']);
  expect(shining([])).toEqual([]);
});
