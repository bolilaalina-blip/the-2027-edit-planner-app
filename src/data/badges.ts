import { PLAY } from '@/gamification.config';
import type { IconName } from '@/components/Icon';
import { diffDays, parts, weekDates } from '@/lib/dates';
import { leftOf } from '@/lib/money';
import type { Habit } from '@/lib/model';
import { dayStreak, kindDays, written, type Book } from '@/lib/play/book';
import { streaks } from '@/lib/stats';
import { habitsOn } from '@/lib/tasks';

export type SealShape = 'scallop' | 'stamp' | 'round' | 'arch' | 'ribbon';
export interface Badge {
  id: string;
  name: string;
  hint: string;
  goal: number;
  count: (f: Facts) => number;
  shape: SealShape;
  color: Habit['color'];
  /** An icon, or a number set in the display face. */
  mark: IconName | (string & {});
}

/** Everything the seals look at, counted once. */
export function factsOf(b: Book) {
  const { d } = b;
  const days = Object.values(d.days);
  const months = Object.keys(d.garden.stages);
  const kind = kindDays(b);
  const all = b.active.flatMap((x) => b.made(x, 'top', 'task', 'habit', 'checkin', 'review').map((m) => ({ source: m.source, date: x, m })));
  const of = (...s: string[]) => all.filter((m) => s.includes(m.source));
  const datesOf = (list: typeof all) => new Set(list.map((m) => m.date)).size;
  const balanced = b.active.filter((x) => b.balanced(x));
  const perWeek: Record<string, number> = {};
  for (const x of balanced) { const k = weekDates(x, 'mon')[0]!; perWeek[k] = (perWeek[k] ?? 0) + 1; }
  const gaps = b.active.slice(1).map((x, i) => diffDays(b.active[i]!, x) - 1);
  return {
    entries: all.length,
    blooms: months.filter((m) => d.garden.stages[m] === 5).length,
    golden: d.play.golden.length,
    balanced: balanced.length,
    balancedInWeek: Math.max(0, ...Object.values(perWeek)),
    stamps: of('habit').length,
    sweeps: b.active.filter((x) => { const due = habitsOn(d.habits, x).filter((h) => !h.perWeek); return due.length > 1 && due.every((h) => b.day(x).habits.includes(h.id)); }).length,
    habitStreak: Math.max(0, ...d.habits.map((h) => { const s = streaks(h, kind, b.today); return s.unit === 'week' ? s.best * 7 : s.best; })),
    fullTops: b.active.filter((x) => b.made(x, 'top').length >= 3).length,
    tasks: of('top', 'task').length,
    mornings: datesOf(of('top', 'task').filter((m) => m.m.hour < PLAY.hours.noon)),
    early: datesOf(of('checkin').filter((m) => m.m.hour >= 4 && m.m.hour < PLAY.hours.early)),
    late: datesOf(all.filter((m) => m.m.hour >= PLAY.hours.late)),
    checkIns: days.filter((x) => x.checkIn.mood || x.checkIn.energy).length,
    thanks: days.reduce((n, x) => n + x.gratitude.filter(written).length, 0),
    glasses: days.filter((x) => (x.checkIn.water ?? 0) >= 6).length,
    nights: days.filter((x) => (x.checkIn.sleep ?? 0) >= 7).length,
    minutes: days.reduce((n, x) => n + (x.checkIn.movement ?? 0), 0),
    lines: days.filter((x) => written(x.line)).length,
    reviews: of('review').length,
    focuses: Object.values(d.weeks).filter((w) => written(w.focus)).length,
    resets: Object.values(d.months).filter((m) => [m.wins, m.lessons, m.changing].every(written)).length,
    streak: Math.max(dayStreak(b).best, d.play.bestStreak),
    longestGap: Math.max(0, ...gaps),
    gentle: days.filter((x) => x.gentle).length,
    quests: Object.values(d.play.quests).reduce((n, q) => n + q.done.length, 0),
    challenges: Object.values(d.play.challenges).filter((c) => c.doneOn).length,
    milestones: Object.values(d.garden.grafts).filter((g) => g.kind === 'milestone').length,
    goals: Object.values(d.garden.grafts).filter((g) => g.kind === 'goal').length,
    quarters: Object.values(d.vision.wheel).filter((w) => Object.keys(w).length === 8).length,
    books: d.library.books.filter((x) => x.finishedOn && written(x.title)).length,
    bookGoal: d.library.bookGoal,
    notes: d.library.notes.filter((n) => written(n.text)).length,
    jars: d.money.jars.filter((j) => j.doneOn).length,
    debts: d.money.debts.filter((x) => x.start >= 100 && leftOf(x) <= 0).length,
    seasons: new Set(b.active.map((x) => Math.floor((parts(x).m % 12) / 3))).size,
  };
}
export type Facts = ReturnType<typeof factsOf>;

export const BADGES: Badge[] = [
  { id: 'firststep', name: 'First Step', hint: 'Make your first entry', goal: 1, count: (f) => f.entries, shape: 'round', color: 'green', mark: 'walk' },
  { id: 'firstbloom', name: 'First Bloom', hint: 'Bring one flower to full bloom', goal: 1, count: (f) => f.blooms, shape: 'scallop', color: 'rose', mark: 'bloom' },
  { id: 'bouquet', name: 'Small Bouquet', hint: 'Three flowers in full bloom', goal: 3, count: (f) => f.blooms, shape: 'arch', color: 'rose', mark: '3' },
  { id: 'halfgarden', name: 'Half the Garden', hint: 'Six flowers in full bloom', goal: 6, count: (f) => f.blooms, shape: 'stamp', color: 'green', mark: '6' },
  { id: 'fullgarden', name: 'Full Garden', hint: 'All twelve flowers in full bloom', goal: 12, count: (f) => f.blooms, shape: 'ribbon', color: 'green', mark: '12' },
  { id: 'golden', name: 'Golden Bloom', hint: 'Full bloom with two thirds of the month in balance', goal: 1, count: (f) => f.golden, shape: 'scallop', color: 'amber', mark: 'star' },
  { id: 'gilded', name: 'Gilded', hint: 'Three Golden Blooms', goal: 3, count: (f) => f.golden, shape: 'ribbon', color: 'amber', mark: '3' },
  { id: 'balancedday', name: 'All Three', hint: 'Water, sun and food in one day', goal: 1, count: (f) => f.balanced, shape: 'round', color: 'teal', mark: 'leaf' },
  { id: 'balancedweek', name: 'Balanced Week', hint: 'Five balanced days in one week', goal: 5, count: (f) => f.balancedInWeek, shape: 'arch', color: 'teal', mark: 'week' },
  { id: 'evenkeel', name: 'Even Keel', hint: 'Forty balanced days', goal: 40, count: (f) => f.balanced, shape: 'ribbon', color: 'teal', mark: '40' },
  { id: 'stamps100', name: '100 Stamps', hint: 'Collect 100 habit stamps', goal: 100, count: (f) => f.stamps, shape: 'stamp', color: 'coral', mark: '100' },
  { id: 'stamps500', name: '500 Stamps', hint: 'Collect 500 habit stamps', goal: 500, count: (f) => f.stamps, shape: 'stamp', color: 'plum', mark: '500' },
  { id: 'sweep', name: 'Clean Sweep', hint: 'Every habit of the day, ten times', goal: 10, count: (f) => f.sweeps, shape: 'scallop', color: 'coral', mark: 'habits' },
  { id: 'regular', name: 'The Regular', hint: 'Keep one habit for 21 days', goal: 21, count: (f) => f.habitStreak, shape: 'round', color: 'coral', mark: '21' },
  { id: 'evergreen', name: 'Evergreen', hint: 'Keep one habit for 60 days', goal: 60, count: (f) => f.habitStreak, shape: 'ribbon', color: 'green', mark: '60' },
  { id: 'threeforthree', name: 'Three for Three', hint: 'Finish your Top 3 on seven days', goal: 7, count: (f) => f.fullTops, shape: 'arch', color: 'plum', mark: '3' },
  { id: 'goodhands', name: 'Good Hands', hint: 'Finish fifty things', goal: 50, count: (f) => f.tasks, shape: 'stamp', color: 'teal', mark: '50' },
  { id: 'welltended', name: 'Well Tended', hint: 'Finish 300 things', goal: 300, count: (f) => f.tasks, shape: 'stamp', color: 'amber', mark: '300' },
  { id: 'morninglight', name: 'Morning Light', hint: 'Something done before noon on ten days', goal: 10, count: (f) => f.mornings, shape: 'arch', color: 'amber', mark: 'today' },
  { id: 'earlybird', name: 'Early Bird', hint: 'Ten check-ins before nine', goal: 10, count: (f) => f.early, shape: 'round', color: 'amber', mark: 'bird' },
  { id: 'nightowl', name: 'Night Owl Reset', hint: 'Wind down here after nine on ten evenings', goal: 10, count: (f) => f.late, shape: 'round', color: 'plum', mark: 'moon' },
  { id: 'honest', name: 'Honest Answers', hint: 'Check in on thirty days', goal: 30, count: (f) => f.checkIns, shape: 'scallop', color: 'plum', mark: 'wellbeing' },
  { id: 'innerweather', name: 'Inner Weather', hint: 'Check in on 150 days', goal: 150, count: (f) => f.checkIns, shape: 'ribbon', color: 'plum', mark: '150' },
  { id: 'thirtythanks', name: 'Thirty Thanks', hint: 'Write thirty good things', goal: 30, count: (f) => f.thanks, shape: 'stamp', color: 'rose', mark: '30' },
  { id: 'fullheart', name: 'Full Heart', hint: 'Write 200 good things', goal: 200, count: (f) => f.thanks, shape: 'scallop', color: 'rose', mark: '200' },
  { id: 'deeproots', name: 'Deep Roots', hint: 'Six glasses of water on twenty days', goal: 20, count: (f) => f.glasses, shape: 'round', color: 'teal', mark: 'drop' },
  { id: 'wellrested', name: 'Well Rested', hint: 'Seven hours of sleep on twenty nights', goal: 20, count: (f) => f.nights, shape: 'arch', color: 'plum', mark: 'moon' },
  { id: 'freshair', name: 'Fresh Air', hint: 'Move for 600 minutes', goal: 600, count: (f) => f.minutes, shape: 'scallop', color: 'green', mark: 'sun' },
  { id: 'fiftylines', name: 'Fifty Lines', hint: 'One line about fifty days', goal: 50, count: (f) => f.lines, shape: 'stamp', color: 'coral', mark: 'notes' },
  { id: 'foursundays', name: 'Four Sundays', hint: 'Four weekly reviews', goal: 4, count: (f) => f.reviews, shape: 'round', color: 'rose', mark: '4' },
  { id: 'lookingback', name: 'Looking Back', hint: 'Twenty weekly reviews', goal: 20, count: (f) => f.reviews, shape: 'ribbon', color: 'coral', mark: '20' },
  { id: 'clearview', name: 'Clear View', hint: 'Choose a focus for eight weeks', goal: 8, count: (f) => f.focuses, shape: 'arch', color: 'green', mark: 'goals' },
  { id: 'newchapter', name: 'New Chapter', hint: 'Three complete monthly resets', goal: 3, count: (f) => f.resets, shape: 'arch', color: 'coral', mark: 'book' },
  { id: 'sevenrow', name: 'Seven in a Row', hint: 'A seven-day streak', goal: 7, count: (f) => f.streak, shape: 'scallop', color: 'teal', mark: '7' },
  { id: 'thirtyrow', name: 'A Whole Month', hint: 'A thirty-day streak', goal: 30, count: (f) => f.streak, shape: 'stamp', color: 'green', mark: 'month' },
  { id: 'hundredrow', name: 'Hundred Days', hint: 'A hundred-day streak', goal: 100, count: (f) => f.streak, shape: 'ribbon', color: 'rose', mark: '100' },
  { id: 'comeback', name: 'Comeback', hint: 'Return after a week or more away', goal: 1, count: (f) => Number(f.longestGap >= PLAY.comebackDays), shape: 'scallop', color: 'amber', mark: 'repeat' },
  { id: 'kindpause', name: 'Kind Pause', hint: 'Take a gentle day', goal: 1, count: (f) => f.gentle, shape: 'round', color: 'rose', mark: 'leaf' },
  { id: 'curious', name: 'Curious', hint: 'Complete ten quests', goal: 10, count: (f) => f.quests, shape: 'round', color: 'coral', mark: 'star' },
  { id: 'questbook', name: 'Quest Book', hint: 'Complete 150 quests', goal: 150, count: (f) => f.quests, shape: 'stamp', color: 'plum', mark: 'book' },
  { id: 'sayyes', name: 'Say Yes', hint: 'Complete a weekly challenge', goal: 1, count: (f) => f.challenges, shape: 'arch', color: 'teal', mark: 'goals' },
  { id: 'tenyes', name: 'Ten Times Yes', hint: 'Complete ten weekly challenges', goal: 10, count: (f) => f.challenges, shape: 'ribbon', color: 'amber', mark: '10' },
  { id: 'bookworm', name: 'Book Worm', hint: 'Finish five books', goal: 5, count: (f) => f.books, shape: 'stamp', color: 'plum', mark: 'book' },
  { id: 'fullshelf', name: 'Full Shelf', hint: 'Reach your reading goal', goal: 1, count: (f) => Number(!!f.bookGoal && f.bookGoal >= 3 && f.books >= f.bookGoal), shape: 'scallop', color: 'coral', mark: 'library' },
  { id: 'pageturner', name: 'Margin Notes', hint: 'Keep ten notes', goal: 10, count: (f) => f.notes, shape: 'round', color: 'amber', mark: 'notes' },
  { id: 'saver', name: 'Saver', hint: 'Fill your first savings jar', goal: 1, count: (f) => f.jars, shape: 'arch', color: 'green', mark: 'money' },
  { id: 'lighter', name: 'Lighter', hint: 'Pay one debt off', goal: 1, count: (f) => f.debts, shape: 'scallop', color: 'teal', mark: 'leaf' },
  { id: 'firstgraft', name: 'First Graft', hint: 'Reach a milestone of a goal', goal: 1, count: (f) => f.milestones, shape: 'round', color: 'green', mark: 'year' },
  { id: 'orchard', name: 'Orchard', hint: 'Reach ten milestones', goal: 10, count: (f) => f.milestones, shape: 'ribbon', color: 'amber', mark: '10' },
  { id: 'bigwin', name: 'Milestone Petal', hint: 'Complete a yearly goal', goal: 1, count: (f) => f.goals, shape: 'scallop', color: 'rose', mark: 'goals' },
  { id: 'fullcircle', name: 'Full Circle', hint: 'Fill in your wheel in all four quarters', goal: 4, count: (f) => f.quarters, shape: 'round', color: 'plum', mark: 'repeat' },
  { id: 'fourseasons', name: 'Four Seasons', hint: 'Make an entry in every season', goal: 4, count: (f) => f.seasons, shape: 'scallop', color: 'green', mark: 'year' },
];
export const badgeById = (id: string) => BADGES.find((b) => b.id === id);
