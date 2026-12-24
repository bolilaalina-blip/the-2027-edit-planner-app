# The 2027 Edit: Phase 0 plan

Status: the Phase 1 visual style was rejected. A new style is being chosen (design/styles.html); sections 6 and 10 will be rewritten after that.

## 1. Stack

| Need | Choice | Why |
|---|---|---|
| App | Vite + React + TypeScript | As specified |
| Styling | Tailwind CSS, colours mapped to CSS variables | A theme swap changes variables only; no hex values in components |
| Routing | React Router, hash routing | As specified; works on any static host |
| State | Zustand, one store per data slice | Small, and testable without React |
| Storage | IndexedDB via `idb-keyval`, localStorage fallback | We load slices into memory, so Dexie's queries are not needed |
| PWA | `vite-plugin-pwa` | Precaches the app shell, fonts and all lazy-loaded sections |
| Tests | Vitest for logic, Playwright for flows | Covers dates, growth, caps, migration, export/import and offline |

No chart, animation, date or icon libraries. Those parts are small and hand-made.

## 2. Project structure

```
the-2027-edit/
  public/                    PWA icons
  src/
    app/                     App, router, layout shell, theme provider
    components/              UI kit (section 5)
      bloom/                 Bloom, 12 flower drawings, vases, graft
    features/
      cover/ onboarding/
      today/ week/ month/ year/
      habits/ money/ goals/ wellbeing/ library/ settings/
      garden/                quests, challenge, achievements, unlocks, Garden Report
    lib/
      dates/                 2027 date utilities + tests
      storage/               persistence, migrations, export/import
      growth/                pure engine: action -> award -> stage, XP
      image/                 postcard SVG -> canvas -> PNG
    data/                    holidays, habit templates, month texts, quests,
                             challenges, badges
    styles/                  tokens.css, themes.css, print.css
    growth.config.ts
    gamification.config.ts
  tests/e2e/
  README.md
```

Rules:
- A feature may import from `components`, `lib` and `data`, never from another feature.
- `lib/growth` is pure functions, so every limit can be tested and `Bloom` can move to the student version.
- Notes live inside `library`; "More" links straight to that tab.

## 3. Routes

`#/cover` `#/welcome` `#/today` `#/day/:date` `#/week/:date` `#/month/:mm` `#/year` (Greenhouse / Stamps / Calendar) `#/habits` `#/money` `#/goals` `#/wellbeing` `#/library/:tab` `#/garden` `#/settings`

## 4. Data schema (version 1)

Dates are `YYYY-MM-DD` strings. Money is stored in integer minor units (cents), which avoids rounding errors.

```ts
type ISODate = string;            // '2027-03-14'
type MonthKey = string;           // '2027-03'
type Level5 = 1 | 2 | 3 | 4 | 5;

interface AppData {
  schemaVersion: 1;
  createdAt: ISODate;
  lastBackupAt?: ISODate;
  settings: Settings;
  days: Record<ISODate, Day>;
  weeks: Record<ISODate, Week>;          // key = Monday, whatever the week-start setting
  months: Record<MonthKey, Month>;
  tasks: Task[];
  events: CalendarEvent[];
  habits: Habit[];
  money: Money;
  goals: Goals;
  library: Library;
  garden: Garden;
}

interface Settings {
  name: string;
  theme: 'cream' | 'midnight' | 'blush' | string;   // string = unlocked themes
  weekStart: 'mon' | 'sun';
  currency: string;  timeFormat: '12' | '24';
  holidayCountry: string | null;
  sections: Record<SectionId, boolean>;
  bloom: boolean;  gamification: boolean;  softSounds: boolean;
  gentleDaysPerMonth: 1 | 2;
  onboarded: boolean;
}

interface Day {
  top3: { id: string; text: string; done: boolean; createdAt: number }[];   // max 3
  blocks: { id: string; start: string; end: string; text: string }[];
  habits: Record<string, 'done' | 'gentle'>;
  checkIn?: { mood?: Level5; energy?: Level5; sleep?: number; water?: number;
              movement?: number; note?: string; at: number };
  line?: string;                          // "One line about today"
  gratitude?: string[];                   // up to 3
  drained?: string;  filled?: string;
}

interface Week  { focus?: string; review?: { worked: string; carry: string; grateful: string; at: number } }
interface Month { goal?: string; results: { id: string; text: string; done: boolean }[];
                  reset?: { wins: string; lessons: string; changing: string } }

interface Task {
  id: string; text: string; date: ISODate | null;   // null = Later / Brain dump
  time?: string; priority: 0 | 1 | 2;
  repeat?: { kind: 'daily' | 'weekdays' | 'weekly' | 'monthly'; days?: number[]; until?: ISODate };
  doneOn: ISODate[]; createdAt: number;             // a list, so repeats finish per date
}
interface CalendarEvent { id: string; title: string; date: ISODate; endDate?: ISODate; time?: string;
                          kind: 'event' | 'deadline' | 'birthday' | 'key'; color: ColorId }

interface Habit { id: string; name: string; icon: IconId; color: ColorId;
                  freq: { kind: 'daily' } | { kind: 'days'; days: number[] } | { kind: 'perWeek'; n: number };
                  reminder?: string; startedOn: ISODate; archivedOn?: ISODate }

interface Money {
  categories: { id: string; name: string; kind: 'income' | 'fixed' | 'variable' | 'savings'; color: ColorId }[];
  transactions: { id: string; amount: number; categoryId: string; date: ISODate; note?: string }[];
  plans: Record<MonthKey, Record<string, number>>;           // budget per category
  subscriptions: { id: string; name: string; amount: number; every: 'week' | 'month' | 'quarter' | 'year';
                   nextDate: ISODate; active: boolean }[];
  savings: { id: string; name: string; target: number; deadline?: ISODate;
             deposits: { date: ISODate; amount: number }[] }[];
  debts: { id: string; name: string; balance: number; payment: number;
           payments: { date: ISODate; amount: number }[] }[];
}

interface Goals {
  vision: { words: [string, string, string]; intention: string; manifesto: string };
  wheel: Record<'Q1' | 'Q2' | 'Q3' | 'Q4', number[] | null>;  // 8 areas, 1-10
  items: { id: string; title: string; why: string; area?: number;
           milestones: { id: string; quarter: 1 | 2 | 3 | 4; text: string; doneAt?: ISODate;
             steps: { id: string; month: MonthKey; text: string; doneAt?: ISODate;
               actions: { id: string; week: ISODate; text: string; doneAt?: ISODate }[] }[] }[] }[];
  quarterReviews: Record<string, { results: string; wins: string; lessons: string; focus: string }>;
  yearReview: Record<string, string>;
}

interface Library {
  bookGoal: number;
  books: { id: string; title: string; author?: string; status: 'want' | 'reading' | 'finished';
           pages?: number; page?: number; rating?: Level5; review?: string; finishedOn?: ISODate }[];
  watch: { id: string; title: string; kind: 'film' | 'series'; status: 'want' | 'watching' | 'watched'; rating?: Level5 }[];
  notes: { id: string; title: string; body: string; tags: string[]; pinned: boolean; updatedAt: number }[];
}

interface Garden {
  awards: Record<string, Award>;          // key = `${date}:${source}:${itemId}`
  xp: number;
  quests: Record<ISODate, { ids: string[]; swapped: boolean; done: string[] }>;
  challenges: Record<ISODate, { id: string; done: boolean }>;
  achievements: Record<string, ISODate>;
  unlocked: string[];
  equipped: { vase: string; frame: string; variants: Record<MonthKey, string> };
  restDaysUsed: ISODate[];  bestStreak: number;
  bloomSeen: MonthKey[];  golden: MonthKey[];
  wins: { id: string; text: string; date: ISODate }[];
}
interface Award { r: 'water' | 'sun' | 'nutrients' | 'bonus'; pts: number; at: number }
```

**Awards ledger.** Each action can earn its key once. Unticking leaves the award in place and re-ticking finds it
already there, so points cannot be farmed and the flower can never shrink. Awards dated more than 2 days back are refused.

**Saving.** Each slice is stored under its own key with a 300 ms debounce. It also saves at once when the page is
hidden, so closing the app straight after typing loses nothing. Two open tabs stay in sync through `BroadcastChannel`.

**Import.** Validate, migrate, show a summary ("214 days, 38 tasks"), confirm, then replace. The previous data is
kept as one undo copy.

## 5. Components

- **Layout:** AppShell, Cover, Ribbon, SideTabs, BottomBar, RunningHeader, PageTurn, Sheet, Dialog
- **Basics:** Button, IconButton, Card, NoteCard (tilt), RuledPaper, Field, TextArea, Select, Toggle, Segmented, Chip, Toast, EmptyState, Icon
- **Planner:** Stamp, PriorityRow, TaskRow, QuickAdd, TimeBlocks, DayStrip, MonthGrid, MiniMonth, HabitGrid, YearStamps
- **Charts (SVG):** PlateChart, LineDots, YearBars, WheelOfLife, JarProgress, BookShelf
- **Bloom:** Bloom, Vase, Greenhouse, ResourceTrio, BloomPostcard, LevelBadge, QuestCard, Seal, GardenReport

`<Bloom flower stage progress variant? grafts? resting? size />` takes props only and knows nothing about the store.

## 6. Design tokens

### Colour

| Token | Cream | Midnight Edit | Blush |
|---|---|---|---|
| `--bg` | `#F2EDE5` | `#171012` | `#F6E7E3` |
| `--paper` | `#FBF8F3` | `#221719` | `#FDF6F3` |
| `--ink` | `#20201E` | `#F2E9E1` | `#2A1D1F` |
| `--accent` | `#702D3D` | `#D98A9A` | `#7A2E42` |
| `--cherry` | `#A3243B` | `#E8738A` | `#A3243B` |
| `--on-accent` | `#FBF8F3` | `#171012` | `#FDF6F3` |
| `--text-muted` | `#6F6252` | `#B8A698` | `#75595A` |
| `--olive-text` | `#5F6155` | `#A9AC9A` | `#5C5E52` |
| `--control` (input borders, icons) | `#8C7D6B` | `#86706F` | `#97797A` |
| `--line` (decorative only) | `#C4B5A2` | `#4A3436` | `#DDBFBA` |
| `--blush` | `#E8CFCB` | `#4B2A32` | `#EBCBC6` |

Measured contrast, lowest value against page or card:

| Pair | Cream | Midnight | Blush | Needed |
|---|---|---|---|---|
| Ink | 14.00 | 14.54 | 13.49 | 4.5 |
| Accent | 8.45 | 6.68 | 7.60 | 4.5 |
| Cherry | 6.27 | 6.02 | 6.08 | 4.5 |
| Muted text | 5.08 | 7.43 | 5.24 | 4.5 |
| Olive text | 5.42 | 7.52 | 5.49 | 4.5 |
| Control borders | 3.43 | 3.79 | 3.27 | 3.0 |

Two colours in the brief fail AA as text on cream: taupe `#C4B5A2` (1.72) and olive `#77796C` (3.81). Both stay for
lines and fills. Darker relatives, `--text-muted` and `--olive-text`, carry the text.

### Type

| Role | Font | Size, phone to desktop |
|---|---|---|
| Cover numeral | Bodoni Moda | 120 to 320 px |
| Page title, big date | Bodoni Moda | 36 to 64 |
| Section title | Bodoni Moda | 24 to 30 |
| Epigraph, captions | Cormorant Garamond italic | 18 to 22 |
| Body, inputs | DM Sans | 16 (below 16, iOS zooms into inputs) |
| Labels, data | DM Sans | 13 to 14 |
| Pen notes | Caveat | 18, a few words at most |

**Font coverage.** The Bodoni Moda and DM Sans packages have no Cyrillic; Cormorant Garamond and Caveat do. A name or
note typed in Ukrainian will therefore use Cormorant in headings and the system font in body text.

### Shape, space, motion

- Spacing: 4, 8, 12, 16, 24, 32, 48, 72
- Corners: 2 px on cards, round only on stamps
- Shadow: `0 1px 2px` plus `0 6px 18px`, both ink at 6% opacity
- Tilt: -0.3 or 0.3 degrees, notes and stickers only
- Tap target: 44 px minimum
- Breakpoints: 360 base, 768 tablet, 1100 desktop
- Motion: 160 ms fade, 220 ms stamp and page, 750 ms unfurl; none under `prefers-reduced-motion`

## 7. Bloom: starting numbers

| Source | Points per day |
|---|---|
| Water: Top 3 | 3 each, max 9 |
| Water: other tasks | 1 each, max 3 for growth |
| Sun: habits | 8 x share of due habits done |
| Nutrients: check-in | 4 |
| Nutrients: gratitude | 2 |
| Balanced day (all three at 50% or more) | 2 |
| Weekly review | 6 per week |

- **Monthly target:** 21.5 x days in the month. With 73% completed evenly, a 28, 30 or 31-day month reaches full bloom.
- **Stages** start at 0, 8, 25, 45, 70 and 100% of the target.
- **Fair start:** joining mid-month scales the target to the days left, with a minimum of 10 days.
- **Hidden sections:** if habits or wellbeing are off, their weight moves to the others, so full bloom stays reachable.
- **Anti-exploit:** text under 3 characters, or a task finished within 60 seconds of being created, earns nothing.
- **Separate caps:** growth counts 3 ordinary tasks a day; XP counts up to 10.

## 8. Decisions made for unclear points

1. **Week numbers.** By ISO rules, 1-3 January 2027 is week 53 of 2026, and week 1 starts on 4 January. The planner shows
   the ISO number. With a Sunday start only the layout changes, not the number.
2. **All 12 flowers** get their own drawing. "Holly rose" becomes a winter rose with holly leaves.
3. **Two mercy systems** (gentle days for one habit, rest tokens for the overall streak) stay separate inside, but share the
   wording "rest day".
4. **Holidays:** national dates only, no regional ones: Ireland, UK, USA, Ukraine, Poland, Germany, Canada, Australia,
   France. Every date carries `verified: false` until you check it. Doubtful dates are a TODO and are not shown.
5. **Install before writing.** On iPhone, an installed web app does not share data with Safari, and Safari may clear a site's
   data after 7 days of browser use without a visit. Onboarding therefore opens with "Add to Home Screen" on iPhone and
   iPad, and a monthly reminder suggests a backup.
6. **Save as image** uses the share sheet on phones and a download on desktop.

## 9. Phases and what you will see

| Phase | Result to review |
|---|---|
| 1 Skeleton | Cover, ribbon, navigation, 3 themes, UI kit page, first flower drawing; screenshots at 360, 820 and 1440 px |
| 2 Core | Onboarding, Today, Week, Month, Year, settings, export/import; date and storage tests |
| 3a Habits, Wellbeing, Bloom | 12 flowers, 6 stages, Greenhouse, Bloom Day, Year in Stamps |
| 3b Gamification | XP, 60 quests, 30 challenges, about 40 badges, unlocks, Garden Report, limit tests |
| 4 Money, Goals, Library | All three sections, plus goals grafted onto the flower |
| 5 Polish | Offline, print, accessibility, motion, Lighthouse scores |
| 6 Packaging | Checklist results, README, deployment guide, Etsy screenshots |

## 10. Voice samples

- January: *Begin quietly. There is room for all of it.*
- June: *Leave a window open in the plan.*
- November: *Keep the lamp low and the list short.*
- Resting flower: *Your bloom is waiting for you.*

## 11. Answers

1. **Web address:** undecided. The build uses relative paths, so it runs on any host. It must be final before the first sale.
2. **Before 1 January 2027:** buyers can set up and plan ahead; the flower starts growing on 1 January.
3. **HerPlanToBloom:** a small line on the cover and in "About".
4. **Phase 3:** split into 3a and 3b, with a review after each.
5. **Repository:** a new GitHub repository, private by default.
