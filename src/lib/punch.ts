import { LAST_DAY, type ISODate } from './dates';
import { habitsOn } from './tasks';
import type { AppData, Habit, PunchCard } from './model';

/** Holes are counted from the days themselves, so a tick taken back closes its hole. What is over goes onto the next card. */
export function punched(card: PunchCard, days: AppData['days']) {
  let all = 0;
  for (const [date, d] of Object.entries(days)) if (date >= card.from && date <= LAST_DAY) for (const h of d.habits) if (card.habits.includes(h)) all++;
  const rest = Math.max(0, all - card.got.reduce((n, g) => n + g.holes, 0));
  return { holes: Math.min(card.holes, rest), over: Math.max(0, rest - card.holes), full: rest >= card.holes };
}

/** The treat is taken and a fresh card begins. */
export function takeTreat(d: AppData, id: string, today: ISODate) {
  const card = d.punch.find((c) => c.id === id);
  if (!card || !punched(card, d.days).full) return;
  card.got.push({ on: today, treat: card.treat, holes: card.holes });
}

/** The habits of a card that are still alive, and whether today asks for them. */
export const onCard = (card: PunchCard, habits: Habit[], date: ISODate) =>
  habits.filter((h) => !h.archivedOn && card.habits.includes(h.id)).map((habit) => ({ habit, due: habitsOn([habit], date).length > 0 }));

/** Cards that this change has just filled. */
export const justFull = (was: AppData, now: AppData) => now.punch.filter((c) => punched(c, now.days).full && !was.punch.some((x) => x.id === c.id && punched(x, was.days).full));
