import { produce } from 'immer';
import { describe, expect, it } from 'vitest';
import { progress, stepsIn, tickGoal, tickMilestone, tickStep } from './goals';
import { emptyData, type AppData, type Sub } from './model';
import { addToJar, changeSub, chargesOf, formatMoney, leftOf, monthMoney, monthlyFor, nextCharge, parseMoney, perMonth, planFor, regulars, savedIn, allJars, dreamsIn, fillOf, markPassed, settleJar } from './money';
import { graftsOf, xpOf } from './play';
import { migrate } from './storage/migrate';

const at = (date: string) => new Date(`${date}T12:00`).getTime();
const sub = (o: Partial<Sub> = {}): Sub => ({ id: 's', name: 'Music', cents: 999, every: 'month', first: '2027-01-31', ...o });

describe('amounts', () => {
  it('reads what people type', () => {
    const cases: [string, number | null][] = [['12', 1200], ['12.5', 1250], ['12,50', 1250], ['1 200', 120000], ['1,200.50', 120050], ['1.200,50', 120050], ['1,200', 120000], ['0.07', 7], ['', null], ['0', null], ['-5', null], ['abc', null], ['1.2.3', null], ['12,', null]];
    for (const [text, cents] of cases) expect([text, parseMoney(text)]).toEqual([text, cents]);
  });
  it('writes them with the currency in its place', () => {
    expect(formatMoney(1250, '€')).toBe('€12.50');
    expect(formatMoney(-120000, '£')).toBe('−£1,200');
    expect(formatMoney(120000, 'zł')).toBe('1,200 zł');
    expect(formatMoney(500, 'CHF')).toBe('CHF 5');
  });
});

describe('subscriptions', () => {
  it('keeps the last day of short months', () => {
    expect(chargesOf(sub(), '2027-01-01', '2027-04-30')).toEqual(['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
    expect(chargesOf(sub({ every: 'quarter', first: '2027-02-10' }), '2027-01-01', '2027-12-31')).toEqual(['2027-02-10', '2027-05-10', '2027-08-10', '2027-11-10']);
    expect(chargesOf(sub({ every: 'week', first: '2027-12-20' }), '2027-01-01', '2027-12-31')).toEqual(['2027-12-20', '2027-12-27']);
    expect(chargesOf(sub({ every: 'year' }), '2027-01-01', '2027-12-31')).toHaveLength(1);
  });
  it('a new price leaves paid months alone and never charges a day twice', () => {
    const m = emptyData().money;
    m.subs.push(sub({ first: '2027-01-10' }));
    changeSub(m, 's', { name: 'Music', cents: 1299, every: 'month', first: '2027-03-10' }, '2027-03-10', 'n');
    const sum = (k: string) => monthMoney(m, k, '2027-12-31').spent;
    expect([sum('2027-01'), sum('2027-03'), sum('2027-04')]).toEqual([999, 999, 1299]);
    expect(m.subs.filter((s) => !s.stoppedOn)).toHaveLength(1);
  });
  it('counts a charge from its day on', () => {
    const m = emptyData().money;
    m.subs.push(sub({ first: '2027-01-15' }));
    expect(monthMoney(m, '2027-01', '2027-01-14')).toMatchObject({ spent: 0, coming: 999 });
    expect(monthMoney(m, '2027-01', '2027-01-15')).toMatchObject({ spent: 999, coming: 0 });
    expect(nextCharge(m.subs[0]!, '2027-01-16')).toBe('2027-02-15');
    expect(perMonth(sub({ every: 'year', cents: 12000 }))).toBe(1000);
  });
});

describe('months, jars and debts', () => {
  const make = () => {
    const d = emptyData();
    d.money.entries.push({ id: 'a', cents: 200000, category: 'salary', date: '2027-01-31' }, { id: 'b', cents: 80000, category: 'rent', date: '2027-01-31' }, { id: 'c', cents: 1250, category: 'groceries', date: '2027-01-05' });
    d.money.jars.push({ id: 'j', name: 'Sea', target: 60000, start: 10000, deadline: '2027-05-20', adds: [] });
    d.money.debts.push({ id: 'd', name: 'Card', start: 50000, pays: [{ id: 'p', cents: 20000, date: '2027-01-20' }] });
    return d;
  };
  it('adds up exactly', () => {
    const d = make();
    addToJar(d, 'j', 10000, '2027-01-10', 'x');
    addToJar(d, 'j', -4000, '2027-01-12', 'y');
    const t = monthMoney(d.money, '2027-01', '2027-01-31');
    expect(t).toMatchObject({ income: 200000, spent: 101250, saved: 6000, left: 92750 });
    expect(leftOf(d.money.debts[0]!)).toBe(30000);
    expect(savedIn(d.money.jars[0]!)).toBe(16000);
  });
  it('says how much a month a jar needs, this month included', () => {
    expect(monthlyFor(make().money.jars[0]!, '2027-01-15')).toBe(10000);
    expect(monthlyFor(make().money.jars[0]!, '2027-05-20')).toBe(50000);
    expect(monthlyFor(make().money.jars[0]!, '2027-05-21')).toBeNull();
  });
  it('a full jar is one win', () => {
    const d = make();
    expect(addToJar(d, 'j', 50000, '2027-02-01', 'x')).toBe(true);
    expect(addToJar(d, 'j', 100, '2027-02-02', 'y')).toBe(false);
    expect(d.vision.wins).toHaveLength(1);
  });
  it('passes a mark on the way up only, and names the highest', () => {
    expect(markPassed(0.1, 0.25)).toBe(0.25);
    expect(markPassed(0.1, 0.8)).toBe(0.75);
    expect(markPassed(0.25, 0.4)).toBeNull();
    expect(markPassed(0.8, 0.2)).toBeNull();
    expect(markPassed(0.9, 1.3)).toBe(1);
  });
  it('a dream item comes with a full jar and stays when money is taken out', () => {
    const d = make();
    const j = d.money.jars[0]!;
    expect(dreamsIn(d.money)).toHaveLength(0);
    addToJar(d, 'j', 50000, '2027-02-01', 'x');
    addToJar(d, 'j', -30000, '2027-02-03', 'y');
    expect(dreamsIn(d.money)).toEqual([j]);
    expect(fillOf(j)).toBe(0.5);
  });
  it('a goal that is already covered fills the jar', () => {
    const d = make();
    const j = d.money.jars[0]!;
    j.target = 9000;
    expect(settleJar(d, j, '2027-02-01')).toBe(true);
    expect(settleJar(d, j, '2027-02-02')).toBe(false);
    expect(d.vision.wins).toHaveLength(1);
  });
  it('the jar in the room adds up all goals; one jar cannot fill for another', () => {
    const d = make();
    d.money.jars.push({ id: 'k', name: 'Coat', target: 20000, start: 50000, adds: [] }, { id: 'l', name: 'Rainy days', start: 90000, adds: [] });
    expect(allJars(d.money)).toBeCloseTo(30000 / 80000);
    expect(allJars({ ...d.money, jars: [] })).toBe(0);
    expect(fillOf(d.money.jars[2]!)).toBeLessThanOrEqual(0.9);
  });
  it('brings regular entries over once and keeps the plan', () => {
    const d = make();
    const next = regulars(d.money, '2027-02');
    expect(next.map((e) => [e.category, e.date])).toEqual([['salary', '2027-02-28'], ['rent', '2027-02-28']]);
    d.money.entries.push(...next.map((e, i) => ({ ...e, id: `n${i}` })));
    expect(regulars(d.money, '2027-02')).toEqual([]);
    d.money.plans['2027-02'] = 90000;
    expect([planFor(d.money, '2027-01'), planFor(d.money, '2027-02'), planFor(d.money, '2027-07')]).toEqual([0, 90000, 90000]);
  });
});

describe('goals', () => {
  const make = () => {
    const d = emptyData();
    d.goals.push({ id: 'g', title: 'Run ten', why: '', createdAt: 0, milestones: [
      { id: 'm1', text: 'Run five', quarter: 1, createdAt: 0, steps: [{ id: 's1', text: 'Buy shoes', month: 1, createdAt: 0 }, { id: 's2', text: 'Run one', month: 2, createdAt: 0 }] },
      { id: 'm2', text: 'Sign up', quarter: 2, createdAt: 0, steps: [] },
    ] });
    return d;
  };
  const step = (d: AppData, id: string, v: boolean, day = '2027-02-03') => { let r = false; const next = produce(d, (x) => { r = tickStep(x, 'g', id, v, day, at(day)); }); return [next, r] as const; };
  it('progress comes from steps, and the last one reaches the milestone', () => {
    let d = make();
    let hit = false;
    expect(progress(d.goals[0]!)).toEqual({ done: 0, all: 3, share: 0 });
    [d, hit] = step(d, 's1', true);
    expect([hit, progress(d.goals[0]!).done]).toEqual([false, 1]);
    expect(stepsIn(d.goals, 2)).toHaveLength(1);
    [d, hit] = step(d, 's2', true);
    expect(hit).toBe(true);
    expect(graftsOf(d.garden, '2027-02')).toEqual({ branches: 1, petal: false });
  });
  it('ticking again adds no branch and no experience, unticking takes nothing away', () => {
    let d = make();
    [d] = step(d, 's1', true); [d] = step(d, 's2', true);
    const xp = xpOf(d);
    [d] = step(d, 's2', false, '2027-03-01');
    expect(d.goals[0]!.milestones[0]!.doneOn).toBeUndefined();
    const [e, again] = step(d, 's2', true, '2027-03-01');
    expect(again).toBe(false);
    expect(graftsOf(e.garden, '2027-03').branches).toBe(0);
    expect(xpOf(e) - xp).toBeLessThanOrEqual(2); // the step was really done on another day
  });
  it('limits: too short, too quick and outside the year give no branch', () => {
    const tick = (day: string, change: (d: AppData) => void = () => {}, now = at(day)) => { const d = make(); change(d); tickMilestone(d, 'g', 'm2', true, day, now); return [!!d.goals[0]!.milestones[1]!.doneOn, Object.keys(d.garden.grafts).length]; };
    expect(tick('2027-02-03')).toEqual([true, 1]);
    expect(tick('2026-12-24')).toEqual([true, 0]);
    expect(tick('2027-02-03', (d) => { d.goals[0]!.milestones[1]!.text = 'x'; })).toEqual([true, 0]);
    expect(tick('2027-02-03', (d) => { d.goals[0]!.milestones[1]!.createdAt = at('2027-02-03') - 2000; })).toEqual([true, 0]);
  });
  it('a finished goal is one win and one petal', () => {
    const d = make();
    tickGoal(d, 'g', true, '2027-06-01', at('2027-06-01'));
    tickGoal(d, 'g', false, '2027-06-01', at('2027-06-01'));
    expect(d.vision.wins).toEqual([]);
    tickGoal(d, 'g', true, '2027-07-01', at('2027-07-01'));
    expect(d.vision.wins).toHaveLength(1);
    expect([graftsOf(d.garden, '2027-06').petal, graftsOf(d.garden, '2027-07').petal]).toEqual([true, false]);
  });
});

it('a backup from before these sections still opens', () => {
  const { money: _m, goals: _g, vision: _v, library: _l, ...old } = emptyData();
  const d = migrate(JSON.parse(JSON.stringify(old)), 1);
  expect(d.money.categories.length).toBeGreaterThan(10);
  expect([d.goals, d.library.books, d.vision.wins]).toEqual([[], [], []]);
});
