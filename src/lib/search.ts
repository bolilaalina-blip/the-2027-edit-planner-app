import { MONTHS, formatShort, isoWeek, parts, type ISODate } from './dates';
import type { AppData, SectionId } from './model';
import { formatMoney } from './money';
import { playOn } from './play';

/** A page that can be found by what it is for. */
const PAGES: { to: string; name: string; words: string; open?: string; needs?: SectionId }[] = [
  { to: '/habits', name: 'Habits', words: 'habit streak gentle day pause routine', needs: 'habits' },
  { to: '/habits/cards', name: 'Punch cards', words: 'punch card treat reward holes habit', needs: 'habits' },
  { to: '/money', name: 'Money', words: 'budget expenses spending income plan subscriptions', needs: 'money' },
  { to: '/money/savings', name: 'Savings', words: 'jars saving debt money dream', needs: 'money' },
  { to: '/goals', name: 'Goals', words: 'goals milestones steps', needs: 'goals' },
  { to: '/goals/bingo', name: 'Bingo', words: 'bingo card goals squares photos bucket list wishes', needs: 'goals' },
  { to: '/goals/vision', name: 'Vision board', words: 'vision board photos words intention manifesto', needs: 'goals' },
  { to: '/goals/wheel', name: 'Wheel of life', words: 'wheel life balance areas', needs: 'goals' },
  { to: '/goals/reviews', name: 'Reviews', words: 'quarter year review look back questions', needs: 'goals' },
  { to: '/garden', name: 'Garden', words: 'quests challenge level coins streak report' },
  { to: '/garden/seals', name: 'Seals', words: 'seals badges awards' },
  { to: '/wellbeing', name: 'Wellbeing', words: 'mood energy sleep water gratitude good things check in', needs: 'wellbeing' },
  { to: '/self-care', name: 'Self care', words: 'rituals care rest tonight', needs: 'care' },
  { to: '/home', name: 'Home', words: 'cleaning rooms chores moving guests lists', needs: 'home' },
  { to: '/library', name: 'Library', words: 'books reading shelf', needs: 'library' },
  { to: '/library/watchlist', name: 'Watchlist', words: 'films movies series watch', needs: 'library' },
  { to: '/library/notes', name: 'Notes', words: 'notes pages', needs: 'library' },
  { to: '/letters', name: 'Letters', words: 'letter future self sealed', needs: 'letters' },
  { to: '/year/summary', name: 'Your year in one picture', words: 'year summary look back postcard', needs: 'year' },
  { to: '/settings', name: 'Settings', words: 'theme colour color name currency sections room style sounds' },
  { to: '/settings', open: 'reminders', name: 'Reminders', words: 'reminder calendar notification alarm' },
  { to: '/settings', open: 'backup', name: 'Backup', words: 'backup restore export save copy reset' },
];

export const GROUPS = ['Tasks', 'Dates', 'Notes', 'Goals', 'Habits', 'Money', 'Books and films', 'Your words', 'Home and self care', 'Letters', 'Pages'] as const;
export type Group = (typeof GROUPS)[number];
export interface Hit { key: string; group: Group; text: string; meta: string; to: string; /** Handed to the page: a day, or a card to open. */ state?: { date?: ISODate; open?: string }; when: string }

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const wordsOf = (query: string) => plain(query).split(/\s+/).filter(Boolean);

/** The part of a long text around the first word that was found. */
export function piece(text: string, words: string[], room = 110) {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= room) return flat;
  const at = Math.max(0, plain(flat).indexOf(words[0] ?? ''));
  const from = at < room * 0.6 ? 0 : flat.indexOf(' ', at - 40) + 1;
  const cut = flat.slice(from, from + room);
  return `${from ? '…' : ''}${from + room < flat.length ? `${cut.slice(0, Math.max(cut.lastIndexOf(' '), room - 20))}…` : cut}`;
}

/** Looks through everything the reader wrote. A sealed letter stays sealed, and hidden sections stay out of the way. */
export function find(d: AppData, query: string): Hit[] {
  const words = wordsOf(query);
  if (!words.length || words.join('').length < 2) return [];
  const hits: Hit[] = [];
  const on = (s: SectionId) => !d.settings.hidden.includes(s);
  const look = (group: Group, key: string, text: string, meta: string, to: string, when = '', also = '', state?: Hit['state']) => {
    const all = plain(`${text} ${also}`);
    if (text.trim() && words.every((w) => all.includes(w))) hits.push({ key: `${group}${key}`, group, text: piece(text, words), meta, to, when, ...(state && { state }) });
  };

  for (const t of d.tasks) look('Tasks', t.id, t.text, `${t.date ? formatShort(t.date) : 'Later'}${t.repeat ? ', repeats' : t.doneOn.length ? ', done' : ''}`, t.date ? `/day/${t.date}` : '/today', t.date ?? '');
  for (const e of d.events) look('Dates', e.id, e.title, formatShort(e.date), `/day/${e.date}`, e.date, e.kind);
  for (const [date, x] of Object.entries(d.days)) {
    for (const p of x.top3) look('Tasks', p.id, p.text, `${formatShort(date)}, Top 3${p.done ? ', done' : ''}`, `/day/${date}`, date);
    for (const b of x.blocks) look('Tasks', b.id, b.text, `${formatShort(date)}, ${b.start}`, `/day/${date}`, date);
    look('Your words', `l${date}`, x.line, `One line, ${formatShort(date)}`, `/day/${date}`, date);
    if (!on('wellbeing')) continue;
    x.gratitude.forEach((g, i) => look('Your words', `g${date}${i}`, g, `Good thing, ${formatShort(date)}`, '/wellbeing', date, '', { date }));
    for (const [k, name] of [['drained', 'What drained me'], ['filled', 'What filled me']] as const) look('Your words', k + date, x[k], `${name}, ${formatShort(date)}`, '/wellbeing', date, '', { date });
    look('Your words', `c${date}`, x.checkIn.note ?? '', `Check-in, ${formatShort(date)}`, '/wellbeing', date, '', { date });
  }
  if (on('week')) for (const [date, w] of Object.entries(d.weeks)) for (const [k, name] of [['focus', 'Focus'], ['worked', 'What worked'], ['carry', 'To carry over'], ['grateful', 'Grateful for']] as const) look('Your words', k + date, w[k], `${name}, week ${isoWeek(date).week}`, `/week/${date < '2027-01-01' ? '2027-01-01' : date}`, date);
  if (on('month')) for (const [key, m] of Object.entries(d.months)) {
    const mm = key.slice(5);
    const name = MONTHS[Number(mm) - 1]!;
    look('Goals', `m${key}`, m.goal, `Goal for ${name}`, `/month/${mm}`, key);
    for (const r of m.results) look('Goals', r.id, r.text, `Key result, ${name}`, `/month/${mm}`, key);
    for (const [k, title] of [['wins', 'Wins'], ['lessons', 'Lessons'], ['changing', 'Changing']] as const) look('Your words', k + key, m[k], `${title}, ${name}`, `/month/${mm}`, key);
  }
  if (on('habits')) for (const h of d.habits) look('Habits', h.id, h.name, h.archivedOn ? 'Stopped' : h.reminder ?? 'Habit', '/habits', '', h.reminder ?? '');
  if (on('habits')) for (const c of d.punch) look('Habits', c.id, c.name, 'Punch card', '/habits/cards', '', c.treat);
  if (on('goals')) {
    for (const c of d.bingo) for (const s of c.squares) if (!s.goal) look('Goals', s.id, s.text, `${c.title}${s.doneOn ? ', done' : ''}`, '/goals/bingo');
    for (const g of d.goals) {
      const to = `/goals/goal/${g.id}`;
      look('Goals', g.id, g.title, g.doneOn ? 'Goal, reached' : 'Goal', to, '', g.why);
      for (const m of g.milestones) { look('Goals', m.id, m.text, `Milestone, ${g.title}`, to); for (const s of m.steps) look('Goals', s.id, s.text, `Step, ${g.title}`, to); }
    }
    const v = d.vision;
    look('Goals', 'words', v.words.filter((w) => w.trim()).join(', '), 'Words of the year', '/goals/vision');
    look('Goals', 'intention', v.intention, 'Intention', '/goals/vision');
    look('Goals', 'manifesto', v.manifesto, 'Manifesto', '/goals/vision');
    for (const w of v.wins.filter((x) => x.from === 'own')) look('Goals', w.id, w.title, `Win, ${formatShort(w.date)}`, '/goals/vision', w.date);
    for (const [q, r] of Object.entries(v.reviews)) for (const [k, t] of Object.entries(r)) look('Your words', `r${q}${k}`, t, `Review of quarter ${q}`, '/goals/reviews');
    for (const [k, t] of Object.entries(v.yearEnd)) look('Your words', `y${k}`, t, 'Year review', '/goals/reviews/year');
  }
  if (on('library')) {
    const { books, watch, notes } = d.library;
    for (const n of notes) look('Notes', n.id, `${n.title.trim()}${n.title.trim() && n.text.trim() ? ': ' : ''}${n.text}`, n.tags.join(', ') || 'Note', `/library/notes/${n.id}`, String(n.updatedAt).padStart(15, '0'), n.tags.join(' '));
    for (const b of books) look('Books and films', b.id, b.title, b.author || 'Book', '/library', b.finishedOn ?? '', `${b.author} ${b.review}`);
    for (const w of watch) look('Books and films', w.id, w.title, w.kind === 'film' ? 'Film' : 'Series', '/library/watchlist');
  }
  if (on('money')) {
    const m = d.money;
    const cash = (c: number) => formatMoney(c, d.settings.currency);
    const names = new Map(m.categories.map((c) => [c.id, c.name]));
    for (const e of m.entries) { const name = names.get(e.category) ?? ''; look('Money', e.id, e.note || name, `${cash(e.cents)}, ${formatShort(e.date)}${e.note ? `, ${name}` : ''}`, `/money/${e.date.slice(5, 7)}`, e.date, `${name} ${e.cents / 100}`); }
    for (const s of m.subs) look('Money', s.id, s.name, `Subscription, ${cash(s.cents)}`, '/money');
    for (const j of m.jars) look('Money', j.id, j.name, 'Savings jar', '/money/savings');
    for (const x of m.debts) look('Money', x.id, x.name, 'Debt', '/money/savings');
  }
  if (on('home')) for (const t of d.home.tasks) look('Home and self care', t.id, t.text, t.doneOn ? 'Home, done' : 'Home', '/home');
  if (on('care')) for (const r of d.care.rituals) look('Home and self care', r.id, r.name, r.note || 'Self care', '/self-care', '', r.note);
  if (on('letters')) for (const l of d.letters) if (l.openedOn) { const { d: day, m, y } = parts(l.writtenOn); look('Letters', l.id, l.text, `Written on ${day} ${MONTHS[m - 1]} ${y}`, '/letters', l.writtenOn); }
  for (const p of PAGES) if ((!p.needs || on(p.needs)) && (!p.to.startsWith('/garden') || playOn(d.settings))) look('Pages', p.name, p.name, 'Page', p.to, '', p.words, p.open ? { open: p.open } : undefined);

  // The latest first within a group
  return hits.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || b.when.localeCompare(a.when));
}
