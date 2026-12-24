import { describe, expect, it } from 'vitest';
import { COUNTRIES } from '@/data/holidays';
import { GROWTH } from '@/growth.config';
import { addDays, formatTime, isRealDate, parts, toISO, weekDates, weekKey, weekday } from './dates';
import { award, care, isResting, monthPoints, monthTarget, stageFor, stageOf } from './growth';
import { emptyData, emptyDay, type AppData, type Task } from './model';
import { fromBackup, toBackup } from './storage/backup';
import { eventsOn, habitsOn, isDone, moveUnfinished, occursOn, openBefore, tasksOn } from './tasks';

const task = (o: Partial<Task>): Task => ({ id: 't', text: 'Call mum', date: '2027-01-01', priority: 0, doneOn: [], createdAt: 0, ...o });
const habit = (id: string, days = [0, 1, 2, 3, 4, 5, 6]) => ({ id, name: id, icon: 'drop' as const, color: 'teal' as const, days, startedOn: '2027-01-01' });
function sample(): AppData {
  const d = emptyData();
  d.settings.name = 'Олена "O" 🌷';
  d.settings.onboarded = true;
  d.days['2027-02-28'] = { ...emptyDay(), top3: [{ id: 'a', text: 'Rest', done: true, createdAt: 5 }], blocks: [{ id: 'b', start: '09:00', end: '10:30', text: 'Focus' }], habits: ['h'], checkIn: { mood: 4, sleep: 7.5 }, line: 'Snow' };
  d.weeks['2026-12-28'] = { focus: 'Start', worked: '', carry: '', grateful: 'Tea' };
  d.months['2027-01'] = { goal: 'Read', results: [{ id: 'r', text: 'One book', done: false }], wins: '', lessons: '', changing: '' };
  d.tasks.push(task({ time: '08:15', repeat: { kind: 'days', days: [0, 2], until: '2027-03-01' } }), task({ id: 'later', date: null }));
  d.events.push({ id: 'e', title: 'Trip', date: '2027-05-30', endDate: '2027-06-02', kind: 'event' });
  d.habits.push(habit('h'));
  award(d, { source: 'checkin', id: 'x', date: '2027-02-28' }, '2027-02-28');
  return d;
}

describe('backup', () => {
  it('survives export and import without loss', () => {
    const d = sample();
    expect(fromBackup(toBackup(d, '2027-03-01')).data).toEqual(d);
  });
  it('fills fields that an older backup did not have', () => {
    expect(fromBackup('{"app":"the-2027-edit","schemaVersion":1,"data":{}}').data).toEqual(emptyData());
  });
  it('refuses other, damaged and newer files', () => {
    const bad = (edit: (x: any) => void) => () => { const x = JSON.parse(toBackup(sample(), '2027-03-01')); edit(x); fromBackup(JSON.stringify(x)); };
    expect(() => fromBackup('hello')).toThrow('not a planner backup');
    expect(() => fromBackup('null')).toThrow('not a planner backup');
    expect(bad((x) => (x.app = 'other'))).toThrow('not a planner backup');
    expect(bad((x) => (x.schemaVersion = 99))).toThrow('newer version');
    expect(bad((x) => (x.data.tasks[0].priority = 'high'))).toThrow('damaged');
    expect(bad((x) => (x.data.days['2026-01-01'] = {}))).toThrow('damaged');
    expect(() => fromBackup('{"app":"the-2027-edit","schemaVersion":1,"data":{"days":{"__proto__":{}}}}')).toThrow('damaged');
  });
});

describe('dates for weeks', () => {
  it('builds weeks across both edges of the year', () => {
    expect(weekDates('2027-01-01', 'mon')[0]).toBe('2026-12-28');
    expect(weekDates('2027-01-01', 'sun')[0]).toBe('2026-12-27');
    expect(weekDates('2027-12-31', 'mon')[6]).toBe('2028-01-02');
  });
  it('stores a week under its Monday', () => {
    expect(weekKey('2027-03-31', 'mon')).toBe('2027-03-29');
    expect(weekKey('2027-03-31', 'sun')).toBe('2027-03-29');
    expect(weekKey('2027-04-04', 'mon')).toBe('2027-03-29');
    expect(weekKey('2027-04-04', 'sun')).toBe('2027-04-05');
  });
  it('checks dates and formats time', () => {
    expect([isRealDate('2027-02-29'), isRealDate('2027-02-28'), isRealDate('2026-02-01')]).toEqual([false, true, false]);
    expect([formatTime('00:05', '12'), formatTime('12:00', '12'), formatTime('18:30', '12'), formatTime('18:30', '24')]).toEqual(['12:05 am', '12:00 pm', '6:30 pm', '18:30']);
  });
});

describe('tasks', () => {
  it('repeats', () => {
    const on = (t: Task) => Array.from({ length: 365 }, (_, i) => addDays('2027-01-01', i)).filter((x) => occursOn(t, x));
    expect(on(task({}))).toEqual(['2027-01-01']);
    expect(on(task({ date: null }))).toEqual([]);
    expect(on(task({ repeat: { kind: 'daily', until: '2027-01-03' } }))).toHaveLength(3);
    expect(on(task({ repeat: { kind: 'weekly' } }))).toHaveLength(53);
    expect(on(task({ repeat: { kind: 'days', days: [0, 1, 2, 3, 4] } })).every((x) => weekday(x) < 5)).toBe(true);
    const monthly = on(task({ date: '2027-01-31', repeat: { kind: 'monthly' } }));
    expect(monthly).toHaveLength(12);
    expect(monthly[1]).toBe('2027-02-28');
  });
  it('sorts open and important first', () => {
    const l = [task({ id: 'done', priority: 2, doneOn: ['2027-01-01'] }), task({ id: 'low' }), task({ id: 'timed', time: '09:00' }), task({ id: 'high', priority: 2 })];
    expect(tasksOn(l, '2027-01-01').map((t) => t.id)).toEqual(['high', 'timed', 'low', 'done']);
  });
  it('moves unfinished work to next week, and to Later at the end of the year', () => {
    const d = emptyData();
    d.tasks.push(task({ id: 'open', date: '2027-01-05' }), task({ id: 'done', date: '2027-01-05', doneOn: ['2027-01-05'] }), task({ id: 'rep', date: '2027-01-05', repeat: { kind: 'daily' } }), task({ id: 'end', date: '2027-12-30' }));
    d.days['2027-01-06'] = { ...emptyDay(), top3: [{ id: 'p', text: 'Write', done: false, createdAt: 0 }, { id: 'q', text: 'Rest', done: true, createdAt: 0 }] };
    expect(moveUnfinished(d, weekDates('2027-01-05', 'mon'))).toBe(2);
    expect(d.tasks.map((t) => t.date)).toEqual(['2027-01-12', '2027-01-05', '2027-01-05', '2027-12-30', '2027-01-13']);
    expect(d.days['2027-01-06']!.top3.map((p) => p.id)).toEqual(['q']);
    expect(moveUnfinished(d, weekDates('2027-01-05', 'mon'))).toBe(0);
    moveUnfinished(d, weekDates('2027-12-30', 'mon'));
    expect(d.tasks[3]!.date).toBeNull();
  });
  it('keeps a late task done on its own day', () => {
    const late = task({ doneOn: ['2027-01-04'] });
    expect(isDone(late, '2027-01-01')).toBe(true);
    expect(openBefore([late], '2027-01-04')).toHaveLength(1);
    expect(openBefore([late], '2027-01-05')).toHaveLength(0);
    expect(isDone(task({ repeat: { kind: 'daily' }, doneOn: ['2027-01-04'] }), '2027-01-05')).toBe(false);
  });
  it('finds open tasks, long events and due habits', () => {
    expect(openBefore([task({}), task({ doneOn: ['2027-01-01'] }), task({ repeat: { kind: 'daily' } })], '2027-01-02')).toHaveLength(1);
    const e = sample().events;
    expect(['2027-05-29', '2027-05-30', '2027-06-01', '2027-06-03'].map((x) => eventsOn(e, x).length)).toEqual([0, 1, 1, 0]);
    expect(habitsOn([habit('a', [4]), { ...habit('b'), archivedOn: '2027-01-01' }], '2027-01-01').map((h) => h.id)).toEqual(['a']);
  });
});

describe('growth', () => {
  const T = '2027-03-10';
  const add = (d: AppData, source: any, id: string, o = {}) => award(d, { source, id, date: T, ...o }, T, 100_000);
  it('pays once and keeps daily caps', () => {
    const d = emptyData();
    for (let i = 0; i < 3; i++) add(d, 'top', 'same', { text: 'Write', createdAt: 0 });
    expect(care(d.garden, T).water).toBe(3);
    for (let i = 0; i < 20; i++) { add(d, 'top', `p${i}`, { text: 'Write', createdAt: 0 }); add(d, 'task', `t${i}`, { text: 'Write', createdAt: 0 }); }
    expect(care(d.garden, T).water).toBe(GROWTH.caps.top + GROWTH.caps.task);
    for (let i = 0; i < 3; i++) add(d, 'habit', `h${i}`, { due: 3 });
    expect(care(d.garden, T).sun).toBeCloseTo(8, 1);
  });
  it('ignores short, instant, old, future and out-of-year actions', () => {
    const d = emptyData();
    add(d, 'task', 'a', { text: 'ab', createdAt: 0 });
    add(d, 'task', 'b', { text: 'Write', createdAt: 95_000 });
    add(d, 'checkin', 'c', { date: '2027-03-07' });
    add(d, 'checkin', 'd', { date: '2027-03-11' });
    award(d, { source: 'checkin', id: 'e', date: '2027-01-01' }, '2026-12-31');
    expect(d.garden.awards).toEqual({});
    add(d, 'checkin', 'f', { date: '2027-03-08' });
    expect(Object.keys(d.garden.awards)).toHaveLength(1);
  });
  it.each([[1, 31], [2, 28], [4, 30]])('blooms fully in month %i between 70 and 80 percent', (m, days) => {
    const run = (share: number) => {
      const d = emptyData();
      d.habits.push(habit('h'));
      // Every kind of action is done `share` of the time, spread evenly over the month.
      const seen: Record<string, number> = {};
      const does = (kind: string) => { seen[kind] = (seen[kind] ?? 0) + share; if (seen[kind]! < 0.999) return false; seen[kind]! -= 1; return true; };
      for (let i = 1; i <= days; i++) {
        const date = toISO(2027, m, i);
        for (let k = 0; k < 3; k++) if (does('top')) award(d, { source: 'top', id: `p${k}`, date }, date);
        for (let k = 0; k < 3; k++) if (does('task')) award(d, { source: 'task', id: `t${k}`, date }, date);
        for (let k = 0; k < 4; k++) if (does('habit')) award(d, { source: 'habit', id: `h${k}`, date, due: 4 }, date);
        if (does('checkin')) award(d, { source: 'checkin', id: 'c', date }, date);
        if (weekday(date) === 6 && does('review')) award(d, { source: 'review', id: 'w', date }, date);
      }
      return monthPoints(d.garden, toISO(2027, m, 1)) / monthTarget(d, toISO(2027, m, 1));
    };
    expect(run(0.68)).toBeLessThan(1);
    expect(run(0.8)).toBeGreaterThanOrEqual(1);
  });
  it('never shrinks, even when the target grows', () => {
    const d = emptyData();
    for (let i = 1; i <= 9; i++) for (let k = 0; k < 3; k++) award(d, { source: 'top', id: `p${k}`, date: toISO(2027, 3, i) }, toISO(2027, 3, i));
    const before = stageOf(d.garden, '2027-03');
    expect(before).toBeGreaterThan(0);
    d.habits.push(habit('h'));
    add(d, 'checkin', 'c');
    expect(stageOf(d.garden, '2027-03')).toBeGreaterThanOrEqual(before);
    expect(isResting(d.garden, '2027-03-12')).toBe(false);
    expect(isResting(d.garden, '2027-03-13')).toBe(true);
    expect([0, 0.08, 0.5, 0.99, 1, 3].map(stageFor)).toEqual([0, 1, 3, 4, 5, 5]);
  });
});

describe('holidays', () => {
  const has = (c: string, name: string) => COUNTRIES.find((x) => x.id === c)!.days.find(([, n]) => n === name)![0];
  function easter(orthodox: boolean) {
    const Y = 2027;
    if (orthodox) {
      const d = (19 * (Y % 19) + 15) % 30;
      const e = (2 * (Y % 4) + 4 * (Y % 7) - d + 34) % 7;
      const n = d + e + 114;
      return addDays(toISO(Y, Math.floor(n / 31), (n % 31) + 1), 13);
    }
    const a = Y % 19, b = Math.floor(Y / 100), c = Y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
    return toISO(Y, Math.floor(n / 31), (n % 31) + 1);
  }
  it('are real, sorted dates', () => {
    for (const c of COUNTRIES) {
      const ds = c.days.map(([x]) => x);
      expect(ds.every(isRealDate)).toBe(true);
      expect(ds).toEqual([...ds].sort());
    }
  });
  it('follow Easter', () => {
    const w = easter(false), o = easter(true);
    expect([has('GB', 'Good Friday'), has('PL', 'Easter Sunday'), has('IE', 'Easter Monday'), has('DE', 'Ascension Day'), has('PL', 'Pentecost'), has('FR', 'Whit Monday'), has('PL', 'Corpus Christi')]).toEqual([-2, 0, 1, 39, 49, 50, 60].map((n) => addDays(w, n)));
    expect([has('UA', 'Easter'), has('UA', 'Trinity')]).toEqual([o, addDays(o, 49)]);
  });
  it('follow their weekday rules', () => {
    const nth = (date: string) => [weekday(date), Math.ceil(parts(date).d / 7)];
    expect(nth(has('US', 'Martin Luther King Jr. Day'))).toEqual([0, 3]);
    expect(nth(has('US', 'Presidents’ Day'))).toEqual([0, 3]);
    expect(nth(has('US', 'Labor Day'))).toEqual([0, 1]);
    expect(nth(has('US', 'Columbus / Indigenous Peoples’ Day'))).toEqual([0, 2]);
    expect(nth(has('US', 'Thanksgiving'))).toEqual([3, 4]);
    for (const [c, n] of [['US', 'Memorial Day'], ['GB', 'Spring bank holiday'], ['GB', 'Summer bank holiday'], ['IE', 'October Bank Holiday']] as const) {
      expect(weekday(has(c, n))).toBe(0);
      expect(parts(addDays(has(c, n), 7)).m).not.toBe(parts(has(c, n)).m);
    }
    for (const n of ['St Brigid’s Day', 'May Day', 'June Bank Holiday', 'August Bank Holiday']) expect(nth(has('IE', n))).toEqual([0, 1]);
    expect(has('CA', 'Victoria Day')).toBe('2027-05-24');
  });
});
