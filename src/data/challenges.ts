import { addDays, weekday, type ISODate } from '@/lib/dates';
import { written, type Book } from '@/lib/play/book';
import { habitsOn } from '@/lib/tasks';

export interface Challenge {
  id: string;
  text: string;
  goal: number;
  /** Days it needs at the very least, so that a short week never gets an impossible one. */
  days: number;
  /** `week` holds the days of the week up to today. */
  count: (b: Book, week: ISODate[]) => number;
  when?: (b: Book) => boolean;
}

const habits = (b: Book) => b.used.includes('sun');
const body = (b: Book) => b.used.includes('nutrients');
const weekly = (b: Book) => !b.d.settings.hidden.includes('week');
const on = (week: ISODate[], test: (x: ISODate) => boolean) => week.filter(test).length;
const total = (week: ISODate[], n: (x: ISODate) => number) => week.reduce((s, x) => s + n(x), 0);
function row(week: ISODate[], test: (x: ISODate) => boolean) {
  let now = 0;
  let best = 0;
  for (const x of week) best = Math.max(best, (now = test(x) ? now + 1 : 0));
  return best;
}
const checked = (b: Book) => (x: ISODate) => !!(b.day(x).checkIn.mood || b.day(x).checkIn.energy);
const thanks = (b: Book) => (x: ISODate) => b.day(x).gratitude.filter(written).length;
const work = (b: Book) => (x: ISODate) => b.made(x, 'top', 'task').length;
const everyHabit = (b: Book) => (x: ISODate) => { const due = habitsOn(b.d.habits, x).filter((h) => !h.perWeek); return due.length > 0 && due.every((h) => b.day(x).habits.includes(h.id)); };
const quests = (b: Book) => (x: ISODate) => b.d.play.quests[x]?.done.length ?? 0;
const mondayOf = (x: ISODate) => addDays(x, -weekday(x));

export const CHALLENGES: Challenge[] = [
  { id: 'cleansweep', text: 'Stamp every habit on three days', goal: 3, days: 3, count: (b, w) => on(w, everyHabit(b)), when: (b) => habits(b) && b.d.habits.some((h) => !h.perWeek && !h.archivedOn && h.days.length > 3) },
  { id: 'fivecheckins', text: 'Check in five days in a row', goal: 5, days: 5, count: (b, w) => row(w, checked(b)), when: body },
  { id: 'nextfocus', text: 'Choose a focus for next week before Monday', goal: 1, days: 1, count: (b, w) => Number(written(b.week(addDays(mondayOf(w[0]!), 7)).focus)), when: weekly },
  { id: 'topthrice', text: 'Finish your whole Top 3 on three days', goal: 3, days: 3, count: (b, w) => on(w, (x) => b.made(x, 'top').length >= 3) },
  { id: 'twelve', text: 'Finish twelve things, any size', goal: 12, days: 3, count: (b, w) => total(w, work(b)) },
  { id: 'oneaday', text: 'Finish one of your Top 3 on five days', goal: 5, days: 5, count: (b, w) => on(w, (x) => b.made(x, 'top').length >= 1) },
  { id: 'balancedthree', text: 'Have three balanced days', goal: 3, days: 3, count: (b, w) => on(w, b.balanced) },
  { id: 'balancedtwo', text: 'Have two balanced days in a row', goal: 2, days: 2, count: (b, w) => row(w, b.balanced) },
  { id: 'glasses', text: 'Drink six glasses of water on four days', goal: 4, days: 4, count: (b, w) => on(w, (x) => (b.day(x).checkIn.water ?? 0) >= 6), when: body },
  { id: 'nights', text: 'Sleep seven hours or more on four nights', goal: 4, days: 4, count: (b, w) => on(w, (x) => (b.day(x).checkIn.sleep ?? 0) >= 7), when: body },
  { id: 'sleeplog', text: 'Write down your sleep on five days', goal: 5, days: 5, count: (b, w) => on(w, (x) => (b.day(x).checkIn.sleep ?? 0) > 0), when: body },
  { id: 'thankfour', text: 'Write a gratitude line on four days', goal: 4, days: 4, count: (b, w) => on(w, (x) => thanks(b)(x) > 0), when: body },
  { id: 'tengood', text: 'Collect ten good things', goal: 10, days: 4, count: (b, w) => total(w, thanks(b)), when: body },
  { id: 'ninety', text: 'Move for ninety minutes in total', goal: 90, days: 2, count: (b, w) => total(w, (x) => b.day(x).checkIn.movement ?? 0), when: body },
  { id: 'movethree', text: 'Log some movement on three days', goal: 3, days: 3, count: (b, w) => on(w, (x) => (b.day(x).checkIn.movement ?? 0) > 0), when: body },
  { id: 'fivelines', text: 'Write one line about five of your days', goal: 5, days: 5, count: (b, w) => on(w, (x) => written(b.day(x).line)) },
  { id: 'review', text: 'Fill in all three lines of the weekly review', goal: 3, days: 1, count: (b, w) => { const r = b.week(mondayOf(w[0]!)); return [r.worked, r.carry, r.grateful].filter(written).length; }, when: weekly },
  { id: 'faithful', text: 'Stamp the same habit on five days', goal: 5, days: 5, count: (b, w) => Math.max(0, ...b.d.habits.map((h) => on(w, (x) => b.day(x).habits.includes(h.id)))), when: (b) => habits(b) && b.d.habits.some((h) => !h.archivedOn && h.days.length >= 5) },
  { id: 'tenstamps', text: 'Collect ten habit stamps', goal: 10, days: 5, count: (b, w) => total(w, (x) => b.made(x, 'habit').length), when: (b) => habits(b) && b.d.habits.filter((h) => !h.archivedOn).length >= 2 },
  { id: 'tenquests', text: 'Complete ten quests', goal: 10, days: 4, count: (b, w) => total(w, quests(b)) },
  { id: 'allquests', text: 'Complete all three quests on two days', goal: 2, days: 2, count: (b, w) => on(w, (x) => quests(b)(x) >= 3) },
  { id: 'mornings', text: 'Finish something before noon on three days', goal: 3, days: 3, count: (b, w) => on(w, (x) => b.made(x, 'top', 'task').some((m) => m.hour < 12)) },
  { id: 'hours', text: 'Plan an hour or more on three days', goal: 3, days: 3, count: (b, w) => on(w, (x) => b.day(x).blocks.some((k) => written(k.text))) },
  { id: 'wholeweek', text: 'Open every day of the week with one entry', goal: 7, days: 7, count: (b, w) => on(w, (x) => b.active.includes(x)) },
  { id: 'fullemptied', text: 'Note what filled you on three days', goal: 3, days: 3, count: (b, w) => on(w, (x) => written(b.day(x).filled)), when: body },
  { id: 'important', text: 'Finish three tasks marked as important', goal: 3, days: 2, count: (b, w) => total(w, (x) => b.made(x, 'task').filter((m) => (b.d.tasks.find((t) => t.id === m.id)?.priority ?? 0) > 0).length) },
  { id: 'threenames', text: 'Write down three priorities on four days', goal: 4, days: 4, count: (b, w) => on(w, (x) => b.day(x).top3.filter((p) => written(p.text)).length >= 3) },
  { id: 'softweekend', text: 'Check in on both days of the weekend', goal: 2, days: 2, count: (b, w) => on(w, (x) => weekday(x) >= 5 && checked(b)(x)), when: body },
  { id: 'loose', text: 'Finish two things left from earlier days', goal: 2, days: 1, count: (b, w) => total(w, (x) => b.made(x, 'task').filter((m) => { const t = b.d.tasks.find((y) => y.id === m.id); return !!t?.date && !t.repeat && t.date < x; }).length), when: (b) => b.d.tasks.filter((t) => t.date && !t.repeat && t.date < b.today && !t.doneOn.length).length >= 2 },
  { id: 'chapter', text: 'Write a month goal and one key result', goal: 2, days: 1, count: (b, w) => { const m = b.month(w.at(-1)!); return Number(written(m.goal)) + Number(m.results.some((r) => written(r.text))); }, when: (b) => !b.d.settings.hidden.includes('month') },
];
export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id);
