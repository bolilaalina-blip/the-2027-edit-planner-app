import { PLAY } from '@/gamification.config';
import { LAST_DAY, addDays, diffDays, weekday } from '@/lib/dates';
import type { Care } from '@/lib/growth';
import { written, type Book } from '@/lib/play/book';
import { habitsOn, openBefore, tasksOn } from '@/lib/tasks';

export interface Quest {
  id: string;
  care: keyof Care;
  text: string;
  /** Fulfilled by itself. Without it the quest has its own box to tick. */
  done?: (b: Book) => boolean;
  /** The section it lives in. Habits also need at least one habit. */
  needs?: 'habits' | 'wellbeing' | 'week' | 'month';
  /** Offered only when this is true. */
  when?: (b: Book) => boolean;
  /** Light enough for Low-energy mode. */
  easy?: true;
}

const { noon } = PLAY.hours;
const dueToday = (b: Book) => habitsOn(b.d.habits, b.today).filter((h) => !h.perWeek);
const top = (b: Book) => b.made(b.today, 'top').length;
const work = (b: Book) => b.made(b.today, 'top', 'task').length;
const stamps = (b: Book) => b.made(b.today, 'habit').length;
const thanks = (b: Book) => b.day(b.today).gratitude.filter(written).length;
const check = (b: Book) => b.day(b.today).checkIn;
const doneTask = (b: Book, test: (t: Book['d']['tasks'][number]) => boolean) => b.made(b.today, 'task').some((m) => { const t = b.d.tasks.find((x) => x.id === m.id); return !!t && test(t); });
const tomorrow = (b: Book) => addDays(b.today, 1);
const missed = (b: Book) => habitsOn(b.d.habits, addDays(b.today, -1)).filter((h) => !h.perWeek && !b.day(addDays(b.today, -1)).habits.includes(h.id));

/** Sixty small ones, twenty for each resource. */
export const QUESTS: Quest[] = [
  // Water: plans and tasks
  { id: 'topone', care: 'water', text: 'Finish one of your Top 3', done: (b) => top(b) >= 1, easy: true },
  { id: 'topall', care: 'water', text: 'Finish your Top 3', done: (b) => top(b) >= 3 },
  { id: 'topwrite', care: 'water', text: 'Write down your three priorities', done: (b) => b.day(b.today).top3.filter((p) => written(p.text)).length >= 3 },
  { id: 'taskone', care: 'water', text: 'Tick off one small thing', done: (b) => work(b) >= 1, easy: true },
  { id: 'taskthree', care: 'water', text: 'Finish any three things', done: (b) => work(b) >= 3 },
  { id: 'taskfive', care: 'water', text: 'Finish five things, big or tiny', done: (b) => work(b) >= 5, when: (b) => tasksOn(b.d.tasks, b.today).length >= 3 },
  { id: 'beforenoon', care: 'water', text: 'Finish one thing before noon', done: (b) => b.made(b.today, 'top', 'task').some((m) => m.hour < noon), when: () => new Date().getHours() < noon - 1 },
  { id: 'important', care: 'water', text: 'Do one task you marked as important', done: (b) => doneTask(b, (t) => t.priority > 0), when: (b) => tasksOn(b.d.tasks, b.today).some((t) => t.priority > 0 && !t.doneOn.includes(b.today)) },
  { id: 'earlier', care: 'water', text: 'Finish one thing left from an earlier day', done: (b) => doneTask(b, (t) => !!t.date && !t.repeat && t.date < b.today), when: (b) => openBefore(b.d.tasks, b.today).some((t) => !t.doneOn.length) },
  { id: 'hourone', care: 'water', text: 'Give one hour of today a plan', done: (b) => b.day(b.today).blocks.some((x) => written(x.text)) },
  { id: 'hourthree', care: 'water', text: 'Sketch three hours of your day', done: (b) => b.day(b.today).blocks.filter((x) => written(x.text)).length >= 3 },
  { id: 'tomorrow', care: 'water', text: 'Put one thing on tomorrow’s page', done: (b) => tasksOn(b.d.tasks, tomorrow(b)).some((t) => !t.repeat) || b.day(tomorrow(b)).top3.some((p) => written(p.text)), when: (b) => b.today < LAST_DAY },
  { id: 'later', care: 'water', text: 'Move one loose thought into Later', done: (b) => b.d.tasks.some((t) => !t.date && written(t.text)) },
  { id: 'focus', care: 'water', text: 'Choose a focus for this week', done: (b) => written(b.week(b.monday).focus), needs: 'week' },
  { id: 'monthgoal', care: 'water', text: 'Write one goal for this month', done: (b) => written(b.month(b.today).goal), needs: 'month' },
  { id: 'lookforward', care: 'water', text: 'Add a date to look forward to', done: (b) => b.d.events.some((e) => e.date >= b.today && diffDays(b.today, e.date) <= 60) },
  { id: 'tenminutes', care: 'water', text: 'Give ten minutes to the thing you keep moving' },
  { id: 'reset', care: 'water', text: 'Do a ten-minute reset of one room' },
  { id: 'message', care: 'water', text: 'Answer one message that is waiting', easy: true },
  { id: 'bag', care: 'water', text: 'Empty your bag or clear your desk' },

  // Sun: habits and moving
  { id: 'stampone', care: 'sun', text: 'Stamp one habit', done: (b) => stamps(b) >= 1, needs: 'habits', easy: true },
  { id: 'stamptwo', care: 'sun', text: 'Stamp two habits', done: (b) => stamps(b) >= 2, needs: 'habits', when: (b) => habitsOn(b.d.habits, b.today).length >= 2 },
  { id: 'stampall', care: 'sun', text: 'Stamp every habit of the day', done: (b) => dueToday(b).length > 0 && dueToday(b).every((h) => b.day(b.today).habits.includes(h.id)), needs: 'habits', when: (b) => dueToday(b).length >= 2 },
  { id: 'stampearly', care: 'sun', text: 'Stamp a habit before noon', done: (b) => b.made(b.today, 'habit').some((m) => m.hour < noon), needs: 'habits', when: () => new Date().getHours() < noon - 1 },
  { id: 'again', care: 'sun', text: 'Pick up a habit that rested yesterday', done: (b) => missed(b).some((h) => b.day(b.today).habits.includes(h.id)), needs: 'habits', when: (b) => missed(b).some((h) => dueToday(b).includes(h)) },
  { id: 'move', care: 'sun', text: 'Move for twenty minutes and log it', done: (b) => (check(b).movement ?? 0) >= 20, needs: 'wellbeing' },
  { id: 'moveten', care: 'sun', text: 'Move for ten minutes and log it', done: (b) => (check(b).movement ?? 0) >= 10, needs: 'wellbeing' },
  { id: 'smallest', care: 'sun', text: 'Do the smallest version of one habit', needs: 'habits', easy: true },
  { id: 'walk', care: 'sun', text: 'Take a ten-minute walk' },
  { id: 'window', care: 'sun', text: 'Open a window and stretch for a minute', easy: true },
  { id: 'outside', care: 'sun', text: 'Step outside before lunch', when: () => new Date().getHours() < noon },
  { id: 'phone', care: 'sun', text: 'Leave your phone in another room for an hour' },
  { id: 'pages', care: 'sun', text: 'Read a few pages of anything' },
  { id: 'cook', care: 'sun', text: 'Make one simple thing to eat' },
  { id: 'stairs', care: 'sun', text: 'Take the stairs once' },
  { id: 'song', care: 'sun', text: 'Dance to one song, badly if you like' },
  { id: 'plant', care: 'sun', text: 'Water a plant, or greet one on the way' },
  { id: 'layout', care: 'sun', text: 'Lay out what you need for tomorrow' },
  { id: 'lights', care: 'sun', text: 'Turn the lights down half an hour earlier' },
  { id: 'surface', care: 'sun', text: 'Clear one surface you see every day' },

  // Nutrients: looking after yourself
  { id: 'mood', care: 'nutrients', text: 'Log your mood', done: (b) => !!check(b).mood, needs: 'wellbeing', easy: true },
  { id: 'energy', care: 'nutrients', text: 'Log your energy', done: (b) => !!check(b).energy, needs: 'wellbeing', easy: true },
  { id: 'both', care: 'nutrients', text: 'Log your mood and your energy', done: (b) => !!check(b).mood && !!check(b).energy, needs: 'wellbeing' },
  { id: 'waterfour', care: 'nutrients', text: 'Drink 4 glasses of water', done: (b) => (check(b).water ?? 0) >= 4, needs: 'wellbeing' },
  { id: 'watersix', care: 'nutrients', text: 'Drink 6 glasses of water', done: (b) => (check(b).water ?? 0) >= 6, needs: 'wellbeing' },
  { id: 'sleep', care: 'nutrients', text: 'Write down how long you slept', done: (b) => (check(b).sleep ?? 0) > 0, needs: 'wellbeing' },
  { id: 'thankone', care: 'nutrients', text: 'Write one line of gratitude', done: (b) => thanks(b) >= 1, needs: 'wellbeing', easy: true },
  { id: 'thankthree', care: 'nutrients', text: 'Find three good things', done: (b) => thanks(b) >= 3, needs: 'wellbeing' },
  { id: 'line', care: 'nutrients', text: 'Write one line about today', done: (b) => written(b.day(b.today).line), easy: true },
  { id: 'filled', care: 'nutrients', text: 'Name one thing that filled you up', done: (b) => written(b.day(b.today).filled), needs: 'wellbeing' },
  { id: 'drained', care: 'nutrients', text: 'Name one thing that drained you', done: (b) => written(b.day(b.today).drained), needs: 'wellbeing' },
  { id: 'note', care: 'nutrients', text: 'Add a short note to your check-in', done: (b) => written(check(b).note), needs: 'wellbeing' },
  { id: 'review', care: 'nutrients', text: 'Write a line of your weekly review', done: (b) => [b.week(b.monday).worked, b.week(b.monday).carry, b.week(b.monday).grateful].some(written), when: (b) => weekday(b.today) >= 5, needs: 'week' },
  { id: 'glass', care: 'nutrients', text: 'Drink a glass of water right now', easy: true },
  { id: 'meal', care: 'nutrients', text: 'Eat one meal without a screen' },
  { id: 'breaths', care: 'nutrients', text: 'Take ten slow breaths', easy: true },
  { id: 'someone', care: 'nutrients', text: 'Message someone you like' },
  { id: 'music', care: 'nutrients', text: 'Listen to a song you loved at sixteen' },
  { id: 'nothing', care: 'nutrients', text: 'Do nothing at all for five minutes', easy: true },
  { id: 'kind', care: 'nutrients', text: 'Say one kind sentence to yourself', easy: true },
];
export const questById = (id: string) => QUESTS.find((q) => q.id === id);
export const isPossible = (b: Book, q: Quest) => !q.needs || (!b.d.settings.hidden.includes(q.needs) && (q.needs !== 'habits' || b.used.includes('sun')));
