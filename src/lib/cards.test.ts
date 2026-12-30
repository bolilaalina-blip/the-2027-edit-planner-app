import { describe, expect, it } from 'vitest';
import { BINGO_IDEAS } from '@/data/bingoIdeas';
import { clearSquare, fillWith, freeAt, linesOf, newCard, removeCard, scoreOf, tickSquare } from './bingo';
import { emptyData, emptyDay, type AppData, type PunchCard } from './model';
import { justFull, punched, takeTreat } from './punch';
import { find } from './search';
import { fromBackup, toBackup } from './storage/backup';

const withCard = (size: 3 | 4 | 5) => { const d = emptyData(); const c = newCard('Mine', size, 1); fillWith(c, [], BINGO_IDEAS, () => 0.3); d.bingo.push(c); return { d, c: d.bingo[0]! }; };

describe('bingo', () => {
  it('knows every line, and the free middle', () => {
    for (const n of [3, 4, 5]) { const l = linesOf(n); expect(l).toHaveLength(2 * n + 2); expect(l.every((x) => new Set(x).size === n && x.every((i) => i >= 0 && i < n * n))).toBe(true); }
    expect([3, 4, 5].map(freeAt)).toEqual([4, -1, 12]);
    expect(linesOf(3).at(-1)).toEqual([2, 4, 6]);
  });
  it('fills empty squares with different ideas that fit', () => {
    const { c } = withCard(5);
    const words = scoreOf(c, []).seen.filter((s) => !s.free).map((s) => s.text);
    expect(words).toHaveLength(24);
    expect(new Set(words).size).toBe(24);
    expect(BINGO_IDEAS.every((x) => x.length <= 22)).toBe(true);
  });
  it('counts lines and squares, and takes them back with their coins', () => {
    const { d, c } = withCard(3);
    tickSquare(d, c.squares[3]!.id, true, '2027-03-10');
    expect(scoreOf(c, [])).toMatchObject({ done: 1, all: 8, full: false, lines: [] });
    tickSquare(d, c.squares[5]!.id, true, '2027-03-10');
    expect(scoreOf(c, []).lines).toEqual([[3, 4, 5]]);
    expect(d.nest.coins['2027-03-10']).toHaveLength(2);
    tickSquare(d, c.squares[5]!.id, false, '2027-03-11');
    expect(scoreOf(c, []).lines).toEqual([]);
    expect(d.nest.coins['2027-03-10']).toHaveLength(1);
    for (const s of c.squares) tickSquare(d, s.id, true, '2027-03-12');
    expect(scoreOf(c, [])).toMatchObject({ done: 8, full: true });
  });
  it('an empty square is never done', () => {
    const d = emptyData(); d.bingo.push(newCard('Mine', 3));
    tickSquare(d, d.bingo[0]!.squares[0]!.id, true, '2027-03-10');
    expect(scoreOf(d.bingo[0]!, []).done).toBe(0);
  });
  it('a square and its goal are ticked together', () => {
    const { d, c } = withCard(4);
    d.goals.push({ id: 'g', title: 'Run ten', why: '', milestones: [], createdAt: 1 });
    Object.assign(c.squares[0]!, { goal: 'g', text: 'Run ten' });
    tickSquare(d, c.squares[0]!.id, true, '2027-03-10');
    expect(d.goals[0]!.doneOn).toBe('2027-03-10');
    expect(d.vision.wins).toHaveLength(1);
    delete d.goals[0]!.doneOn;
    expect(scoreOf(c, d.goals).done).toBe(0);
    d.goals = []; // a deleted goal leaves its words and its tick behind
    expect(scoreOf(c, d.goals).seen[0]).toMatchObject({ text: 'Run ten', done: true });
  });
  it('photos leave with their square, and all of it is in a backup', () => {
    const { d, c } = withCard(3);
    const [a, b] = [c.squares[0]!.id, c.squares[1]!.id];
    for (const id of [a, b]) d.snaps[id] = { src: 'data:image/jpeg;base64,AAAA', createdAt: 1 };
    expect(fromBackup(toBackup(d, '2027-03-10')).data).toEqual(d);
    clearSquare(d, a);
    expect(Object.keys(d.snaps)).toEqual([b]);
    removeCard(d, c.id);
    expect(d.snaps).toEqual({});
    expect(d.bingo).toEqual([]);
  });
  it('can be found', () => {
    const { d, c } = withCard(3);
    c.squares[0]!.text = 'Zebra crossing';
    expect(find(d, 'zebra')[0]).toMatchObject({ to: '/goals/bingo', meta: 'Mine' });
  });
});

describe('punch cards', () => {
  const card = (x: Partial<PunchCard> = {}): PunchCard => ({ id: 'p', name: 'Walks', habits: ['w', 'r'], holes: 5, treat: 'Flowers', picture: 'heart', pattern: 'stripes', color: 'rose', from: '2027-03-03', got: [], createdAt: 1, ...x });
  const planner = (n: number, habits = ['w']): AppData => { const d = emptyData(); d.punch.push(card()); for (let i = 1; i <= n; i++) d.days[`2027-03-0${i}`] = { ...emptyDay(), habits: [...habits] }; return d; };
  it('counts from its first day, with every habit on it', () => {
    expect(punched(card(), planner(4).days)).toEqual({ holes: 2, over: 0, full: false });
    expect(punched(card(), planner(4, ['w', 'r', 'other']).days).holes).toBe(4);
  });
  it('a full card gives its treat, and what is over moves on', () => {
    const d = planner(9);
    expect(punched(d.punch[0]!, d.days)).toEqual({ holes: 5, over: 2, full: true });
    takeTreat(d, 'p', '2027-03-09');
    expect(d.punch[0]!.got).toEqual([{ on: '2027-03-09', treat: 'Flowers', holes: 5 }]);
    expect(punched(d.punch[0]!, d.days)).toEqual({ holes: 2, over: 0, full: false });
    takeTreat(d, 'p', '2027-03-09');
    expect(d.punch[0]!.got).toHaveLength(1);
  });
  it('a tick taken back after the treat never goes below zero', () => {
    const d = planner(7);
    takeTreat(d, 'p', '2027-03-07');
    d.days['2027-03-07']!.habits = [];
    expect(punched(d.punch[0]!, d.days).holes).toBe(0);
  });
  it('says once that a card is full', () => {
    expect(justFull(planner(6), planner(7)).map((c) => c.id)).toEqual(['p']);
    expect(justFull(planner(7), planner(8))).toEqual([]);
  });
});
