# The 2027 Edit: Phase 0 plan

Status: version 1.0.0, all six phases built. Results and open points: `docs/QA.md`.

**What changed against the plan below (the code is the source of truth, see `src/lib/model.ts`):**
- One Zustand store with separately saved slices. Types are inferred from the validators, so a backup file and the types cannot drift apart.
- `settings.hidden` lists the hidden sections. `money`, `goals` and `library` join the schema in phase 4; missing fields fill in with defaults.
- An award needs the item to be 10 seconds old, not 60, so that quick real tasks count.
- Full bloom is at 74% of the possible points, counting only the sections in use (`growth.config.ts`).
- Holiday lists are checked against Easter and weekday rules in tests, but still need a check against government pages (`verified: false`).
- Gentle days belong to the day (`day.gentle`), not to a single habit, and pause every streak. One or two a month, set in Settings.
- A check-in and a gratitude line share one daily portion of nutrients, so either is enough.
- The postcard is encoded with `toDataURL`. `toBlob` hung for seconds in testing.
- Time blocks are added by tapping an hour; dragging is not built.

## 1. Stack

| Need | Choice | Why |
|---|---|---|
| App | Vite + React + TypeScript | As specified |
| Styling | Tailwind CSS, colours mapped to CSS variables | A theme swap changes variables only; no hex values in components |
| Routing | React Router, hash routing | As specified; works on any static host |
| State | Zustand, one store per data slice | Small, and testable without React |
| Storage | IndexedDB via `idb-keyval`, localStorage fallback | We load slices into memory, so Dexie's queries are not needed |
| PWA | Own small build plugin, `build/offline.ts` | Saves the app, fonts and all lazy-loaded sections for offline use |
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

`#/cover` `#/welcome` `#/today` `#/day/:date` `#/week/:date` `#/month/:mm` `#/year` (Greenhouse / Stamps / Calendar) `#/habits` `#/money` `#/goals` `#/wellbeing` `#/self-care` `#/home` `#/library/:tab` `#/garden` `#/settings`

## 4. Data schema (version 2)

The shape that counts is `src/lib/model.ts`. Version 2 (edition 1.1) adds two parts and changes nothing in the others:

- `care`: `rituals` (name, note, icon) and `days` (what got time set aside, what was enjoyed).
- `home`: `tasks` with an `area` (living, kitchen, bedroom, bathroom, other) and `doneOn`.
- `settings.tint`: the reader's own colour, if one was picked.
- `money.jars[].dream`: what a savings jar looks like in the room once it is full. A jar without one brings a gift box.
- `settings.room` and `settings.roomStyle`: whether Today shows the room, and which bedroom it is.
- `settings.me`: the figure in the room (shape, skin tone, hairstyle and colour, eyes, outfit, glasses). Its name is `settings.name`. Planners without it get a neutral one.

Entries from version 1 pass through `MIGRATIONS[1]`: they stay as they are, and a reader without a saved theme keeps Rose.
A version 1 planner refuses a version 2 backup, so nothing gets lost on the way. The first draft of the schema follows.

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

- **Layout:** AppShell (sidebar and bottom bar), Cover, PageTitle, SectionTitle, Sheet, Dialog
- **Basics:** Button, IconButton, Card, RuledArea, Field, TextArea, Select, Toggle, Segmented, Chip, Toast, EmptyState, Icon
- **Planner:** CheckRow, Ring, QuickAdd, TimeBlocks, DayStrip, MonthGrid, MiniMonth, HabitGrid, YearStamps
- **Charts (SVG):** PlateChart, LineDots, YearBars, WheelOfLife, JarProgress, BookShelf
- **Bloom:** Bloom, Vase, Greenhouse, ResourceTrio, BloomPostcard, LevelBadge, QuestCard, Seal, GardenReport

`<Bloom flower stage progress variant? grafts? resting? size />` takes props only and knows nothing about the store.

## 6. Design: the look of The Content Room

Since edition 1.1 the planner shares the look of The Content Room: six palettes, Libre Bodoni for headings, Outfit for
everything else, a solid coloured side bar (bottom bar on a phone) with a pill for the open section, pill buttons and
near-white cards with a thin line. New planners open in **Cranberry & Plum**. The earlier looks (Cream, Rose, Sage, Lavender,
Midnight and the earned ones) stay in Settings, and nobody's saved theme changes. A picked colour goes through `lib/tint.ts`,
which darkens or lightens it until text is at least 4.5:1. Three tints are a little lighter or darker than on the content
site, because small text sits on them here. Dark banners with drawings were tried at the top of every section and taken out
again: the plain titles stay.

**The room** (`src/features/room`) is a 3D bedroom on Today, built from simple shapes and loaded on its own after the page.
Five styles: Paris, Dark academia, Cozy, Japanese, Boho chic. `looks.ts` holds the colours, light and kinds of furniture,
`furniture.ts` and `extras.ts` build them, `scene.ts` draws. Things keep their places in every style, so the dots and the
camera stay the same. Without 3D the same buttons sit on a picture from `stills/`; after a change to a room, make its picture again.

The notes below describe Rose, the first look.

A sister to the student planner: dotted background, soft rounded cards, a pink accent and a flower in a terracotta pot.
It replaces the Cream Editorial direction of the original brief (cover frame, ribbon, side tabs, paper grain, Bodoni).

- **Colours** live in `src/styles/themes.css`. Themes: Cranberry & Plum (default), Moss & Blush, Lagoon & Melon, Citrus Garden, Espresso & Sky, Sienna & Mint, Cream, Rose, Sage, Lavender, Midnight. Every text pair is at
  least 4.5:1 and every control border at least 3:1 in all of them.
- **Type:** Libre Bodoni for headings and numbers, Outfit for everything else, Pinyon Script for a rare flourish, 16 px in inputs. Neither font covers Ukrainian
  letters, so Cyrillic text uses the device's own font.
- **Shape:** cards 14 px, controls 12 px, buttons fully round, tap targets at least 44 px.
- **Layout:** left sidebar from 1000 px, bottom bar below that.
- **Motion:** 200 ms page, 220 ms tick, 700 ms unfurl, slow sway; none under `prefers-reduced-motion`.
- **Kept from the brief:** Bloom, Greenhouse (pots on a shelf), Year in Stamps, original monthly lines, no emoji, no stock art.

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

### Gamification (phase 3b)

All numbers live in `src/gamification.config.ts`, all texts in `src/data/{quests,challenges,badges,decor}.ts`.

- **Levels** start at 0, 150, 600, 2000, 5000, 9500 and 15000 XP. In a simulated year, steady use (about 75%) reaches the
  last one in mid-October; light use (about 35%) reaches level 5.
- **Limits:** every action pays once a day, repeated ticking pays nothing, each source has a daily cap, one swap a day.
- **Rest days:** two a month, used automatically, never counted as a loss.
- **Golden Bloom:** full bloom plus balance on 66% of the month's days.
- **Low-energy mode:** three days in a row with mood or energy at 1 or 2 give one simple quest and softer daily goals.
- **Off switch:** hides quests, seals, levels and the Garden page. Nothing earned is deleted.

### Offline, print and checks (phase 5)

- **Service worker** is written by our own small build plugin, `build/offline.ts`. The first visit saves every file. A new
  edition waits until the reader chooses Refresh, so nothing changes while someone is writing.
- **Print:** month and week have their own paper layout (landscape, one sheet, A4 and Letter). Other pages print without
  the navigation.
- **Backup reminder:** a card on Today, once a month at most, only after more than six written days. A backup file
  carries the date it was made, so a restored planner does not ask again at once.
- **Checks:** `npm test` for the rules and dates, `npm run build && npm run e2e` for the browser: offline, print,
  accessibility, layout, keyboard, motion and backup. Stop `npm run preview` first, Vite allows one per project.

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
| 1 Skeleton | Cover, navigation, 4 themes, UI kit page, first flower drawing; screenshots at 360, 820 and 1440 px |
| 2 Core | Onboarding, Today, Week, Month, Year, settings, export/import; date and storage tests |
| 3a Habits, Wellbeing, Bloom | 12 flowers, 6 stages, Greenhouse, Bloom Day, Year in Stamps |
| 3b Gamification | XP, 60 quests, 30 challenges, 52 seals, unlocks, Garden Report, limit tests |
| 4 Money, Goals, Library | Month, savings and year in money; goals, vision, wheel and reviews; books, watchlist and notes; milestones grafted onto the flower |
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
