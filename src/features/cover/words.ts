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
