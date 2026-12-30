import type { ISODate } from './dates';
import { tickGoal } from './goals';
import { earn, takeBack } from './coins';
import { newId, type AppData, type BingoCard, type BingoSquare, type Goal } from './model';

export const BINGO = ['B', 'I', 'N', 'G', 'O'];

/** Cards with an odd side have a middle square that is a present. */
export const freeAt = (size: number) => (size % 2 ? (size * size - 1) / 2 : -1);

export const newCard = (title: string, size: BingoCard['size'], now = Date.now()): BingoCard => ({
  id: newId(), title, size, pattern: 'gingham', color: 'rose', createdAt: now,
  squares: Array.from({ length: size * size }, () => ({ id: newId(), text: '' })),
});

/** Rows, columns and both diagonals, as places on the card. */
export function linesOf(size: number): number[][] {
  const side = Array.from({ length: size }, (_, i) => i);
  return [...side.map((r) => side.map((c) => r * size + c)), ...side.map((c) => side.map((r) => r * size + c)), side.map((i) => i * (size + 1)), side.map((i) => (i + 1) * (size - 1))];
}

/** A square that stands for a goal takes its words and its tick from there. */
export interface Seen { square: BingoSquare; goal?: Goal; text: string; done: boolean; free: boolean }
export function squaresOf(card: BingoCard, goals: Goal[]): Seen[] {
  return card.squares.map((square, i) => {
    const goal = square.goal ? goals.find((g) => g.id === square.goal) : undefined;
    const free = i === freeAt(card.size);
    const text = goal?.title ?? square.text;
    return { square, goal, text: text || (free ? 'Free' : ''), free, done: free || (!!text.trim() && !!(goal ? goal.doneOn : square.doneOn)) };
  });
}

export function scoreOf(card: BingoCard, goals: Goal[]) {
  const seen = squaresOf(card, goals);
  const lines = linesOf(card.size).filter((l) => l.every((i) => seen[i]!.done));
  const own = seen.filter((s) => !s.free);
  return { seen, lines, inLine: new Set(lines.flat()), done: own.filter((s) => s.done).length, all: own.length, full: own.every((s) => s.done), open: own.filter((s) => !s.text).length };
}

const squareIn = (d: AppData, id: string) => d.bingo.flatMap((c) => c.squares).find((s) => s.id === id);

export function tickSquare(d: AppData, id: string, done: boolean, today: ISODate, now = Date.now()) {
  const s = squareIn(d, id);
  if (!s) return;
  const goal = s.goal && d.goals.find((g) => g.id === s.goal);
  if (goal) tickGoal(d, goal.id, done, today, now);
  if (done) { s.doneOn = today; earn(d, `bingo:${id}`, today); } else { delete s.doneOn; takeBack(d, `bingo:${id}`); }
}

/** Empty squares get ideas that are not on the card yet. */
export function fillWith(card: BingoCard, goals: Goal[], ideas: string[], random = Math.random) {
  const seen = squaresOf(card, goals);
  const here = new Set(seen.map((s) => s.text));
  const pool = ideas.filter((x) => !here.has(x));
  seen.forEach((s, i) => { if (!s.text && pool.length) card.squares[i]!.text = pool.splice(Math.floor(random() * pool.length), 1)[0]!; });
}

/** Leaves an empty square behind, without its picture. */
export function clearSquare(d: AppData, id: string) {
  const s = squareIn(d, id);
  if (!s) return;
  if (s.doneOn) takeBack(d, `bingo:${id}`);
  s.text = '';
  delete s.goal; delete s.doneOn; delete d.snaps[id];
}

export function removeCard(d: AppData, id: string) {
  for (const s of d.bingo.find((c) => c.id === id)?.squares ?? []) delete d.snaps[s.id];
  d.bingo = d.bingo.filter((c) => c.id !== id);
}
