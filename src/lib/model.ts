import { arr, bool, def, match, nullable, num, obj, oneOf, opt, rec, str, type Infer } from './schema';

export const SCHEMA_VERSION = 1;

const DATE = /^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const date = match(DATE, 'a 2027 date');
const time = match(/^([01]\d|2[0-3]):[0-5]\d$/, 'a time');
const level = oneOf(1, 2, 3, 4, 5);

export const SECTION_IDS = ['week', 'month', 'year', 'habits', 'money', 'goals', 'wellbeing', 'library'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const HABIT_ICONS = ['drop', 'walk', 'book', 'sun', 'leaf', 'wellbeing', 'notes', 'moon'] as const;
export const HABIT_COLORS = ['rose', 'coral', 'amber', 'green', 'teal', 'plum'] as const;

const settings = obj({
  name: def(str, () => ''),
  theme: def(oneOf('rose', 'sage', 'lavender', 'midnight', 'seaglass', 'apricot', 'dusk'), () => 'rose' as const),
  weekStart: def(oneOf('mon', 'sun'), () => 'mon' as const),
  currency: def(oneOf('€', '$', '£', '₴', 'zł', 'CA$', 'A$', 'CHF', 'kr', 'Kč'), () => '€' as const),
  timeFormat: def(oneOf('24', '12'), () => '24' as const),
  holidays: def(nullable(str), () => null),
  hidden: def(arr(oneOf(...SECTION_IDS)), () => []),
  bloom: def(bool, () => true),
  /** Levels, quests, seals and the rest of the garden games. */
  gamification: def(bool, () => true),
  sounds: def(bool, () => false),
  /** How many gentle days a month may have. */
  gentleDays: def(oneOf(1, 2), () => 2 as const),
  onboarded: def(bool, () => false),
  /** Device date of the first launch; scales the first month's target. Can be before 2027. */
  startedOn: def(match(/^\d{4}-\d\d-\d\d$/, 'a date'), () => '2027-01-01'),
  /** The last time a backup was saved, or the reminder was put off. */
  backupOn: opt(match(/^\d{4}-\d\d-\d\d$/, 'a date')),
});

const checkIn = obj({ mood: opt(level), energy: opt(level), sleep: opt(num), water: opt(num), movement: opt(num), note: opt(str) });

const day = obj({
  top3: def(arr(obj({ id: str, text: str, done: bool, createdAt: num })), () => []),
  blocks: def(arr(obj({ id: str, start: time, end: time, text: str })), () => []),
  habits: def(arr(str), () => []),
  checkIn: def(checkIn, () => ({})),
  line: def(str, () => ''),
  gratitude: def(arr(str), () => []),
  drained: def(str, () => ''),
  filled: def(str, () => ''),
  /** A gentle day pauses every habit without breaking a streak. */
  gentle: opt(bool),
});

const week = obj({ focus: def(str, () => ''), worked: def(str, () => ''), carry: def(str, () => ''), grateful: def(str, () => '') });

const month = obj({
  goal: def(str, () => ''),
  results: def(arr(obj({ id: str, text: str, done: bool })), () => []),
  wins: def(str, () => ''),
  lessons: def(str, () => ''),
  changing: def(str, () => ''),
});

const task = obj({
  id: str,
  text: str,
  /** null = Later / Brain dump */
  date: nullable(date),
  time: opt(time),
  priority: oneOf(0, 1, 2),
  repeat: opt(obj({ kind: oneOf('daily', 'days', 'weekly', 'monthly'), days: opt(arr(num)), until: opt(date) })),
  doneOn: arr(date),
  createdAt: num,
  /** The goal step this action belongs to. */
  step: opt(str),
});

const event = obj({ id: str, title: str, date, endDate: opt(date), time: opt(time), kind: oneOf('event', 'deadline', 'birthday', 'key') });

const habit = obj({
  id: str,
  name: str,
  icon: oneOf(...HABIT_ICONS),
  color: def(oneOf(...HABIT_COLORS), () => 'rose' as const),
  /** Weekdays, Monday = 0. All seven when perWeek is set. */
  days: arr(num),
  perWeek: opt(num),
  reminder: opt(str),
  startedOn: date,
  archivedOn: opt(date),
});

const garden = obj({
  awards: def(rec(/^2027-\d\d-\d\d:[a-z]+:[\w-]+$/, obj({ pts: num, at: num })), () => ({})),
  /** Highest stage each month has reached. It only ever goes up. */
  stages: def(rec(/^2027-\d\d$/, oneOf(0, 1, 2, 3, 4, 5)), () => ({})),
  /** Months whose Bloom Day postcard has been shown. */
  seen: def(arr(str), () => []),
  /** Days in Low-energy mode, which ask for less. */
  easy: def(arr(date), () => []),
  /** Milestones and goals that became a branch on a month's flower. They stay, whatever happens to the goal. */
  grafts: def(rec(/^\w+$/, obj({ month: match(/^2027-\d\d$/, 'a month'), kind: oneOf('milestone', 'goal'), at: num })), () => ({})),
});

/** Money is kept in whole cents, so sums are exact. */
const pay = obj({ id: str, cents: num, date });
const money = obj({
  categories: def(arr(obj({ id: str, name: str, kind: oneOf('income', 'fixed', 'variable'), gone: opt(bool) })), () => CATEGORIES()),
  entries: def(arr(obj({ id: str, cents: num, category: str, date, note: opt(str) })), () => []),
  /** Spending plan by month. A month without one uses the plan before it. */
  plans: def(rec(/^2027-\d\d$/, num), () => ({})),
  /** `first` is a charge date; the others follow from it. A changed subscription is closed and opened anew, so past months stay true. */
  subs: def(arr(obj({ id: str, name: str, cents: num, every: oneOf('week', 'month', 'quarter', 'year'), first: date, stoppedOn: opt(date) })), () => []),
  jars: def(arr(obj({ id: str, name: str, target: opt(num), start: def(num, () => 0), deadline: opt(date), adds: def(arr(pay), () => []), doneOn: opt(date) })), () => []),
  debts: def(arr(obj({ id: str, name: str, start: num, payment: opt(num), pays: def(arr(pay), () => []) })), () => []),
});
const starter = (kind: 'income' | 'fixed' | 'variable', names: string[]) => names.map((name) => ({ id: name.toLowerCase().replace(/\W+/g, ''), name, kind }));
const CATEGORIES = () => [
  ...starter('income', ['Salary', 'Side work', 'Other income']),
  ...starter('fixed', ['Rent', 'Bills', 'Phone', 'Insurance']),
  ...starter('variable', ['Groceries', 'Eating out', 'Transport', 'Health', 'Beauty', 'Clothes', 'Home', 'Fun', 'Gifts', 'Learning']),
];

export const AREA_IDS = ['work', 'money', 'health', 'rest', 'love', 'people', 'home', 'growth'] as const;
export type AreaId = (typeof AREA_IDS)[number];
const quarter = oneOf(1, 2, 3, 4);
const QUARTER = /^[1-4]$/;
const step = obj({ id: str, text: str, month: opt(num), doneOn: opt(date), createdAt: num });
const milestone = obj({ id: str, text: str, quarter, steps: def(arr(step), () => []), doneOn: opt(date), createdAt: num });
const goal = obj({ id: str, title: str, why: def(str, () => ''), area: opt(oneOf(...AREA_IDS)), milestones: def(arr(milestone), () => []), doneOn: opt(date), createdAt: num });
const vision = obj({
  words: def(arr(str), () => []),
  intention: def(str, () => ''),
  manifesto: def(str, () => ''),
  /** Scores 1 to 10 by quarter. An area without a score is not rated yet. */
  wheel: def(rec(QUARTER, rec(/^[a-z]+$/, num)), () => ({})),
  reviews: def(rec(QUARTER, obj({ results: def(str, () => ''), wins: def(str, () => ''), lessons: def(str, () => ''), focus: def(str, () => '') })), () => ({})),
  yearEnd: def(rec(/^[a-z]+$/, str), () => ({})),
  /** Hall of Wins. Finished goals and full jars arrive by themselves. */
  wins: def(arr(obj({ id: str, title: str, date, from: oneOf('goal', 'jar', 'own') })), () => []),
});

const book = obj({ id: str, title: str, author: def(str, () => ''), status: oneOf('want', 'reading', 'finished'), percent: def(num, () => 0), rating: opt(level), review: def(str, () => ''), finishedOn: opt(date), color: oneOf(...HABIT_COLORS), createdAt: num });
const watch = obj({ id: str, title: str, kind: oneOf('film', 'series'), status: oneOf('want', 'watching', 'watched'), rating: opt(level), createdAt: num });
const note = obj({ id: str, title: def(str, () => ''), text: def(str, () => ''), tags: def(arr(str), () => []), pinned: def(bool, () => false), createdAt: num, updatedAt: num });
const library = obj({ bookGoal: def(nullable(num), () => null), books: def(arr(book), () => []), watch: def(arr(watch), () => []), notes: def(arr(note), () => []) });

const MONTH = /^2027-\d\d$/;
/** Everything here only grows, apart from `wear`. Experience is worked out from it, see lib/play. */
const play = obj({
  /** Highest level reached, 1 to 7. */
  level: def(num, () => 1),
  bestStreak: def(num, () => 0),
  quests: def(rec(DATE, obj({ ids: arr(str), done: arr(str), swaps: def(num, () => 0) })), () => ({})),
  /** By Monday. */
  challenges: def(rec(/^202[67]-\d\d-\d\d$/, obj({ id: str, doneOn: opt(date), gift: opt(str) })), () => ({})),
  badges: def(rec(/^[a-z0-9]+$/, date), () => ({})),
  owned: def(arr(str), () => []),
  golden: def(arr(match(MONTH, 'a month')), () => []),
  wear: def(obj({ flowers: def(rec(MONTH, str), () => ({})), pots: def(rec(MONTH, str), () => ({})), frame: opt(str), ink: opt(str) }), () => ({ flowers: {}, pots: {} })),
});

export const SLICES = {
  settings: def(settings, () => settings({}, '')),
  days: def(rec(DATE, day), () => ({})),
  weeks: def(rec(/^202[67]-\d\d-\d\d$/, week), () => ({})),
  months: def(rec(/^2027-\d\d$/, month), () => ({})),
  tasks: def(arr(task), () => []),
  events: def(arr(event), () => []),
  habits: def(arr(habit), () => []),
  garden: def(garden, () => garden({}, '')),
  play: def(play, () => play({}, '')),
  money: def(money, () => money({}, '')),
  goals: def(arr(goal), () => []),
  vision: def(vision, () => vision({}, '')),
  library: def(library, () => library({}, '')),
};
export const appData = obj(SLICES);
export type SliceName = keyof typeof SLICES;
export const SLICE_NAMES = Object.keys(SLICES) as SliceName[];

export type AppData = Infer<typeof appData>;
export type Settings = Infer<typeof settings>;
export type Day = Infer<typeof day>;
export type CheckIn = Infer<typeof checkIn>;
export type Week = Infer<typeof week>;
export type Month = Infer<typeof month>;
export type Task = Infer<typeof task>;
export type CalendarEvent = Infer<typeof event>;
export type Habit = Infer<typeof habit>;
export type Garden = Infer<typeof garden>;
export type Play = Infer<typeof play>;
export type Money = Infer<typeof money>;
export type Category = Money['categories'][number];
export type Entry = Money['entries'][number];
export type Sub = Money['subs'][number];
export type Jar = Money['jars'][number];
export type Debt = Money['debts'][number];
export type Goal = Infer<typeof goal>;
export type Milestone = Infer<typeof milestone>;
export type Step = Infer<typeof step>;
export type Quarter = Infer<typeof quarter>;
export type Vision = Infer<typeof vision>;
export type Library = Infer<typeof library>;
export type Book = Infer<typeof book>;
export type Watch = Infer<typeof watch>;
export type Note = Infer<typeof note>;

export const emptyData = (): AppData => appData({}, '');
export const emptyDay = (): Day => day({}, '');
export const emptyWeek = (): Week => week({}, '');
export const emptyMonth = (): Month => month({}, '');
export const newId = () => crypto.getRandomValues(new Uint32Array(2)).reduce((s, n) => s + n.toString(36), '');
