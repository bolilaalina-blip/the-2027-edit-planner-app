import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { careOn, chooseRitual, momentOf, momentsInWeek, setMoment } from './care';
import { countOf, startAgain, tickHome } from './home';
import { emptyData } from './model';
import { fromBackup, toBackup } from './storage/backup';
import { migrate } from './storage/migrate';
import { contrast, tint } from './tint';

describe('entries from the first edition', () => {
  const demo = JSON.parse(readFileSync('shop/demo-year.json', 'utf8'));
  const old = demo.data ?? demo;
  it('all come along, with the new sections next to them', () => {
    const d = migrate(structuredClone(old), 1);
    for (const [slice, entries] of Object.entries(old)) if (slice in d) expect(d[slice as keyof typeof d], slice).toMatchObject(entries as object);
    expect(d.care.rituals).toHaveLength(6);
    expect(d.home.tasks).toEqual([]);
  });
  it('keep their look; a new planner opens in Cream', () => {
    expect(migrate({ settings: { theme: 'sage' } }, 1).settings.theme).toBe('sage');
    expect(migrate({ settings: { name: 'Anna' } }, 1).settings.theme).toBe('rose');
    expect(emptyData().settings.theme).toBe('cream');
  });
});

describe('self care', () => {
  it('goes from an idea to a moment and back', () => {
    const d = emptyData();
    const at = () => momentOf(careOn(d.care, '2027-03-10'), 'walk');
    expect(at()).toBe('idle');
    setMoment(d, 'walk', '2027-03-10', 'chosen'); expect(at()).toBe('chosen');
    setMoment(d, 'walk', '2027-03-10', 'done'); expect(at()).toBe('done');
    setMoment(d, 'candle', '2027-03-04', 'done');
    setMoment(d, 'candle', '2027-03-03', 'done');
    expect(momentsInWeek(d.care, '2027-03-10')).toBe(2);
    setMoment(d, 'walk', '2027-03-10', 'idle');
    expect(Object.keys(d.care.days)).toEqual(['2027-03-04', '2027-03-03']);
  });
  it('picks something that is still open, and something else the second time', () => {
    const d = emptyData();
    for (const r of d.care.rituals.slice(2)) setMoment(d, r.id, '2027-03-10', 'done');
    for (const n of [0, 0.5, 0.99]) {
      expect(['coffee', 'candle']).toContain(chooseRitual(d.care, '2027-03-10', undefined, () => n)!.id);
      expect(chooseRitual(d.care, '2027-03-10', 'coffee', () => n)!.id).toBe('candle');
    }
    setMoment(d, 'coffee', '2027-03-10', 'done');
    expect(chooseRitual(d.care, '2027-03-10', 'candle')!.id).toBe('candle');
    setMoment(d, 'candle', '2027-03-10', 'done');
    expect(chooseRitual(d.care, '2027-03-10')).toBeUndefined();
  });
});

it('home tasks count per room and open again for the next round', () => {
  const d = emptyData();
  d.home.tasks.push({ id: 'a', area: 'kitchen', text: 'Kettle', createdAt: 1 }, { id: 'b', area: 'bedroom', text: 'Sheets', createdAt: 2 });
  tickHome(d, 'a', true, '2027-03-10'); tickHome(d, 'b', true, '2026-12-29');
  expect(countOf(d.home.tasks)).toEqual({ done: 2, all: 2 });
  expect(fromBackup(toBackup(d, '2027-03-10')).data).toEqual(d);
  startAgain(d, 'kitchen');
  expect(d.home.tasks.map((t) => t.doneOn)).toEqual([undefined, '2026-12-29']);
  tickHome(d, 'b', false, '2027-03-10');
  expect(countOf(d.home.tasks).done).toBe(0);
});

describe('a colour of your own', () => {
  it('is saved in the backup', () => {
    const d = emptyData();
    d.settings.tint = '#1f6a78';
    expect(fromBackup(toBackup(d, '2027-03-10')).data).toEqual(d);
  });
  it('stays readable, whatever is picked, on light and dark paper', () => {
    const looks = [{ bg: '#f7f0e4', paper: '#fffcf6', ink: '#2c1a23' }, { bg: '#1c1621', paper: '#292130', ink: '#f5ecee' }];
    for (const look of looks) for (let i = 0; i < 4096; i += 7) {
      const picked = `#${[...i.toString(16).padStart(3, '0')].map((c) => c + c).join('')}`;
      const t = tint(picked, look);
      expect(contrast(t.accent, look.paper), picked).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.accent, look.bg), picked).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.onAccent, t.accent), picked).toBeGreaterThanOrEqual(4.5);
      expect(contrast(look.ink, t.soft), picked).toBeGreaterThanOrEqual(7);
      expect(contrast('#ead7d9', t.banner), picked).toBeGreaterThanOrEqual(7);
    }
  });
});
