import { dayOfYear, diffDays, FIRST_DAY, inYear, type ISODate } from '@/lib/dates';
import type { AppData } from '@/lib/model';

/** What the petals carry in a planner that is still empty. */
const SAMPLES = ['Run five', 'Sunday roast', 'Read in bed', 'The sea in June', 'Call Mum', 'A slow morning', 'Learn to bake', 'Dinner with friends', 'New curtains', 'Paris, maybe', 'Water the plants', 'Sleep by eleven', 'Finish the book', 'A day off', 'Long walks', 'Say yes'];
export const WORDS = 16;

/** Short things from the reader's own plans, a little of each kind. */
export function wordsOf(d: AppData): string[] {
  const kinds = [d.goals.map((g) => g.title), d.habits.map((h) => h.name), d.care.rituals.map((r) => r.name), d.library.books.map((b) => b.title), d.events.map((e) => e.title)];
  const own: string[] = [];
  for (let i = 0; i < 6; i++) for (const k of kinds) { const w = k[i]?.trim(); if (w && w.length <= 20 && !own.includes(w)) own.push(w); }
  return [...own, ...SAMPLES.filter((s) => !own.includes(s))].slice(0, WORDS);
}

/** How many petals have their colour, and the line that says so. */
export function petalOf(today: ISODate): { day: number; line: string } {
  if (inYear(today)) { const day = dayOfYear(today); return { day, line: `Petal ${day} of 365` }; }
  if (today > '2027') return { day: 365, line: 'All 365 petals are open' };
  const wait = diffDays(today, FIRST_DAY);
  return { day: 0, line: wait === 1 ? 'The first petal opens tomorrow' : `The first petal opens in ${wait} days` };
}
