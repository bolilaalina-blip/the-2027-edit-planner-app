import { arr, bool, def, match, nullable, num, obj, oneOf, opt, rec, str, type Infer } from './schema';

export const SCHEMA_VERSION = 2;

const DATE = /^2027-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const date = match(DATE, 'a 2027 date');
const time = match(/^([01]\d|2[0-3]):[0-5]\d$/, 'a time');
const level = oneOf(1, 2, 3, 4, 5);

export const ROOM_STYLES = ['paris', 'academia', 'cozy', 'japanese', 'boho'] as const;
/** What a full jar brings into the room. */
export const DREAM_IDS = ['gift', 'suitcase', 'camera', 'laptop', 'bag', 'bicycle', 'house', 'guitar'] as const;
export type DreamId = (typeof DREAM_IDS)[number];
export type RoomStyle = (typeof ROOM_STYLES)[number];
export const SECTION_IDS = ['week', 'month', 'year', 'habits', 'money', 'goals', 'wellbeing', 'care', 'home', 'library', 'letters'] as const;
export type SectionId = (typeof SECTION_IDS)[number];
export const HABIT_ICONS = ['drop', 'walk', 'book', 'sun', 'leaf', 'wellbeing', 'notes', 'moon'] as const;
export const THEME_IDS = ['cranberry', 'moss', 'lagoon', 'citrus', 'espresso', 'sienna', 'cream', 'rose', 'sage', 'lavender', 'midnight', 'seaglass', 'apricot', 'dusk'] as const;
export const HABIT_COLORS = ['rose', 'coral', 'amber', 'green', 'teal', 'plum'] as const;
export type HabitColor = (typeof HABIT_COLORS)[number];

export const SHAPES = ['neutral', 'girl', 'boy'] as const;
export const HAIRS = ['bob', 'long', 'waves', 'pony', 'bun', 'braids', 'curls', 'afro', 'pixie', 'crop', 'buzz', 'scarf'] as const;
export const HAIR_COLORS = ['brown', 'black', 'chestnut', 'auburn', 'copper', 'blonde', 'platinum', 'silver', 'plum', 'rose'] as const;
export const EYE_COLORS = ['brown', 'dark', 'hazel', 'green', 'blue', 'grey'] as const;
export const OUTFITS = ['shirt', 'suit', 'trench', 'tweed', 'leather', 'knit', 'skirt', 'dress', 'preppy', 'linen', 'active', 'pyjamas', 'robe', 'denim', 'fur', 'gown', 'ballet', 'varsity', 'cherry', 'meadow', 'jumpsuit', 'western', 'redcoat', 'tuxedo', 'sequin', 'tulle'] as const;
/** These come from the shop. All the others are open to everyone from the start. */
export const SHOP_OUTFITS = ['robe', 'denim', 'fur', 'gown', 'ballet', 'varsity', 'cherry', 'meadow', 'jumpsuit', 'western', 'redcoat', 'tuxedo', 'sequin', 'tulle'] as const satisfies (typeof OUTFITS)[number][];
export const GLASSES = ['none', 'round', 'square', 'cat'] as const;
/** The figure in the room. Everything goes with everything. */
const me = obj({
  shape: def(oneOf(...SHAPES), () => 'neutral' as const),
  /** Lightest to deepest. */
  skin: def(oneOf(1, 2, 3, 4, 5, 6, 7, 8), () => 3 as const),
  hair: def(oneOf(...HAIRS), () => 'bob' as const),
  hairColor: def(oneOf(...HAIR_COLORS), () => 'brown' as const),
  eyes: def(oneOf(...EYE_COLORS), () => 'brown' as const),
  outfit: def(oneOf(...OUTFITS), () => 'shirt' as const),
  glasses: def(oneOf(...GLASSES), () => 'none' as const),
});
export type Me = Infer<typeof me>;

const settings = obj({
  name: def(str, () => ''),
  theme: def(oneOf(...THEME_IDS), () => 'cranberry' as const),
  /** The reader's own colour. Without it the theme keeps its own. */
  tint: opt(match(/^#[0-9a-f]{6}$/, 'a colour')),
  weekStart: def(oneOf('mon', 'sun'), () => 'mon' as const),
  currency: def(oneOf('€', '$', '£', '₴', 'zł', 'CA$', 'A$', 'CHF', 'kr', 'Kč'), () => '€' as const),
  timeFormat: def(oneOf('24', '12'), () => '24' as const),
  holidays: def(nullable(str), () => null),
  hidden: def(arr(oneOf(...SECTION_IDS)), () => []),
  bloom: def(bool, () => true),
  /** The room on Today. */
  room: def(bool, () => true),
  roomStyle: def(oneOf(...ROOM_STYLES), () => 'paris' as const),
  me: def(me, () => me({}, '')),
  /** Levels, quests, seals and the rest of the garden games. */
  gamification: def(bool, () => true),
  sounds: def(bool, () => false),
  /** Not used any more: every month has the same number, see PLAY.gentlePerMonth. Kept for older backups. */
  gentleDays: def(oneOf(1, 2), () => 2 as const),
  /** What goes into the file for the phone's own calendar, see lib/ics.ts. */
  reminders: def(obj({
    dates: def(bool, () => true),
    /** Days ahead for dates. */
    before: def(oneOf(0, 1, 7), () => 1 as const),
    tasks: def(bool, () => true),
    letters: def(bool, () => true),
    charges: def(bool, () => false),
    /** A daily minute for the planner. */
    daily: opt(time),
  }), () => ({ dates: true, before: 1 as const, tasks: true, letters: true, charges: false })),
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
  /** null = Later */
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
  jars: def(arr(obj({ id: str, name: str, target: opt(num), start: def(num, () => 0), deadline: opt(date), adds: def(arr(pay), () => []), doneOn: opt(date), dream: opt(oneOf(...DREAM_IDS)) })), () => []),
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

/** Self care and Home keep the real date of a tick, so days outside 2027 count as themselves. */
const DEVICE_DATE = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
export const CARE_ICONS = ['cup', 'candle', 'book', 'moon', 'bloom', 'walk', 'bath', 'music', 'leaf', 'wellbeing', 'notes', 'sun'] as const;
const ritual = obj({ id: match(/^\w+$/, 'an id'), name: str, note: def(str, () => ''), icon: oneOf(...CARE_ICONS) });
const care = obj({
  rituals: def(arr(ritual), () => RITUALS()),
  /** By day: what got time set aside, and what was enjoyed. */
  days: def(rec(DEVICE_DATE, obj({ chosen: def(arr(str), () => []), done: def(arr(str), () => []) })), () => ({})),
});
const RITUALS = (): Infer<typeof ritual>[] => [
  { id: 'coffee', name: 'Slow coffee', note: 'In the good cup', icon: 'cup' },
  { id: 'candle', name: 'Light a candle', note: 'Any scent you love', icon: 'candle' },
  { id: 'reading', name: 'Read a little', note: 'A few pages', icon: 'book' },
  { id: 'reset', name: 'Evening reset', note: 'Lamp on, phone away', icon: 'moon' },
  { id: 'flowers', name: 'Fresh flowers', note: 'One stem is enough', icon: 'bloom' },
  { id: 'walk', name: 'A walk', note: 'No destination', icon: 'walk' },
];

export const ROOM_IDS = ['living', 'kitchen', 'bedroom', 'bathroom', 'other'] as const;
export type RoomId = (typeof ROOM_IDS)[number];
const home = obj({ tasks: def(arr(obj({ id: str, area: oneOf(...ROOM_IDS), text: str, doneOn: opt(match(DEVICE_DATE, 'a date')), createdAt: num })), () => []) });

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

/** Letters to a future self. Sealed until the day, and kept afterwards. */
const deviceDate = match(DEVICE_DATE, 'a date');
const letter = obj({ id: str, text: str, writtenOn: deviceDate, opensOn: deviceDate, openedOn: opt(deviceDate) });

/** The reader's own pictures on the vision board, made small on the device before they are kept. */
const PICTURE = match(/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/, 'a picture');
const photo = obj({ id: str, src: PICTURE, createdAt: num });

/** How a printed card looks: the paint of its frame, and the picture in its places. Drawn in lib/cardArt.ts. */
export const CARD_PATTERNS = ['stripes', 'gingham', 'grid', 'meadow'] as const;
export const CARD_PICTURES = ['flower', 'heart', 'star', 'cup', 'book', 'leaf', 'shoe', 'glass', 'moon', 'sun', 'apple', 'jar'] as const;

/** Goals on a bingo card. Its pictures live in `snaps`, so that typing a word does not save them again. */
const square = obj({ id: match(/^\w+$/, 'an id'), text: str, /** A yearly goal that this square stands for. */ goal: opt(str), doneOn: opt(deviceDate) });
const bingo = obj({ id: str, title: str, size: oneOf(3, 4, 5), squares: arr(square), pattern: def(oneOf(...CARD_PATTERNS), () => 'gingham' as const), color: def(oneOf(...HABIT_COLORS), () => 'rose' as const), createdAt: num });
/** One picture for a square, by the square's id. */
const snap = obj({ src: PICTURE, createdAt: num });

/** A card with holes for habits, and a treat at the end. The holes are worked out from the days, see lib/punch.ts. */
const punch = obj({
  id: str, name: str, habits: arr(str), holes: oneOf(5, 10, 15, 20), treat: def(str, () => ''),
  picture: def(oneOf(...CARD_PICTURES), () => 'flower' as const), pattern: def(oneOf(...CARD_PATTERNS), () => 'stripes' as const), color: def(oneOf(...HABIT_COLORS), () => 'rose' as const),
  /** Ticks count from this day on. */
  from: date,
  got: def(arr(obj({ on: date, treat: str, holes: num })), () => []),
  createdAt: num,
});

/** Coins and what they brought into the room. Coins are counted from the ticks of each day, so a tick taken back takes its coins along. */
const nest = obj({
  coins: def(rec(DEVICE_DATE, arr(str)), () => ({})),
  /** What each thing cost on the day it was chosen. */
  bought: def(rec(/^[a-z]+$/, num), () => ({})),
  /** Things that wait in the cupboard. */
  away: def(arr(str), () => []),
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
  care: def(care, () => care({}, '')),
  home: def(home, () => home({}, '')),
  letters: def(arr(letter), () => []),
  photos: def(arr(photo), () => []),
  nest: def(nest, () => nest({}, '')),
  bingo: def(arr(bingo), () => []),
  snaps: def(rec(/^\w+$/, snap), () => ({})),
  punch: def(arr(punch), () => []),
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
export type Care = Infer<typeof care>;
export type Ritual = Infer<typeof ritual>;
export type HomeTask = Infer<typeof home>['tasks'][number];

export type Letter = Infer<typeof letter>;
export type Photo = Infer<typeof photo>;
export type Nest = Infer<typeof nest>;
export type BingoCard = Infer<typeof bingo>;
export type BingoSquare = Infer<typeof square>;
export type PunchCard = Infer<typeof punch>;

export const emptyData = (): AppData => appData({}, '');
export const emptyDay = (): Day => day({}, '');
export const emptyWeek = (): Week => week({}, '');
export const emptyMonth = (): Month => month({}, '');
export const newId = () => crypto.getRandomValues(new Uint32Array(2)).reduce((s, n) => s + n.toString(36), '');
