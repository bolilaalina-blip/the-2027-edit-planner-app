import { LAST_DAY, addDays, daysInMonth, monthKey, parts, toISO, type ISODate } from './dates';
import type { AppData, Debt, Entry, Jar, Money, Settings, Sub } from './model';

const AFTER = ['zł', 'kr', 'Kč'];
const whole = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 1250 → €12.50. Whole amounts lose their zeros. */
export function formatMoney(cents: number, cur: Settings['currency']) {
  const n = Math.abs(cents);
  const text = n % 100 ? exact.format(n / 100) : whole.format(n / 100);
  return `${cents < 0 ? '−' : ''}${AFTER.includes(cur) ? `${text} ${cur}` : `${cur}${cur.length > 1 ? ' ' : ''}${text}`}`;
}

/** Reads 12, 12.5, 12,50, 1 200 and 1,200.50. Null when it is not an amount above zero. */
export function parseMoney(text: string): number | null {
  const s = text.replace(/[\s'’]/g, '');
  if (!/^\d[\d.,]*$/.test(s)) return null;
  const tail = /[.,](\d{1,2})$/.exec(s);
  const units = (tail ? s.slice(0, tail.index) : s);
  if (/[.,]/.test(units) && !/^\d{1,3}([.,]\d{3})+$/.test(units)) return null;
  const cents = Number(units.replace(/[.,]/g, '')) * 100 + (tail ? Number(tail[1]!.padEnd(2, '0')) : 0);
  return cents > 0 && cents < 1e11 ? cents : null;
}
/** The amount as it is typed into a field. */
export const typed = (cents?: number) => (cents ? (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100)) : '');

const STEP = { month: 1, quarter: 3, year: 12 } as const;
/** Charge dates between two days. The 31st falls on the last day of shorter months. */
export function chargesOf(s: Sub, from: ISODate, to: ISODate): ISODate[] {
  const out: ISODate[] = [];
  const { m, d } = parts(s.first);
  for (let i = 0; ; i++) {
    let x: ISODate;
    if (s.every === 'week') x = addDays(s.first, i * 7);
    else {
      const month = m + i * STEP[s.every];
      if (month > 12) break;
      x = toISO(2027, month, Math.min(d, daysInMonth(month)));
    }
    if (x > to || x > LAST_DAY || (s.stoppedOn && x >= s.stoppedOn)) break;
    if (x >= from) out.push(x);
  }
  return out;
}
export const nextCharge = (s: Sub, today: ISODate) => chargesOf(s, today, LAST_DAY)[0];
/** What a subscription costs in an average month. */
export const perMonth = (s: Sub) => Math.round(s.cents * { week: 52 / 12, month: 1, quarter: 1 / 3, year: 1 / 12 }[s.every]);

/** Saves over old charges: anything already paid stays as it was. */
export function changeSub(m: Money, id: string, next: Omit<Sub, 'id' | 'stoppedOn'>, today: ISODate, newId: string) {
  const s = m.subs.find((x) => x.id === id);
  if (!s) return;
  const paid = chargesOf(s, '2027-01-01', today).at(-1);
  const moved = s.cents !== next.cents || s.every !== next.every || s.first !== next.first;
  // The new terms start after the last charge, never on the same day again.
  const first = paid && chargesOf({ ...next, id }, addDays(paid, 1), LAST_DAY)[0];
  if (paid && moved && first) {
    s.stoppedOn = addDays(paid, 1);
    m.subs.push({ ...next, first, id: newId });
  } else Object.assign(s, next);
}

const total = (list: { cents: number }[]) => list.reduce((n, x) => n + x.cents, 0);
export const savedIn = (j: Jar) => j.start + total(j.adds);
/** How full a jar is, 0 to 1 and beyond. A jar without a goal grows ever more slowly, so there is always room. */
export const fillOf = (j: Jar) => { const s = savedIn(j); return j.target ? s / j.target : Math.min(0.9, Math.log10(1 + Math.max(0, s) / 100) / 5); };
export const MARKS = [0.25, 0.5, 0.75, 1] as const;
/** The highest mark that was passed on the way up, if any. */
export const markPassed = (before: number, after: number): (typeof MARKS)[number] | null => MARKS.filter((m) => before < m && after >= m).at(-1) ?? null;
/** The jar in the room holds all goals together. Only jars with a goal count towards the level. */
export function allJars(m: Money) {
  const goals = m.jars.filter((j) => j.target);
  if (!goals.length) return m.jars.length ? Math.max(...m.jars.map(fillOf)) : 0;
  return goals.reduce((n, j) => n + Math.max(0, Math.min(j.target!, savedIn(j))), 0) / goals.reduce((n, j) => n + j.target!, 0);
}
/** Things that full jars brought into the room, the newest last. Taking money out later does not take them away. */
export const dreamsIn = (m: Money) => m.jars.filter((j) => j.doneOn).sort((a, b) => a.doneOn!.localeCompare(b.doneOn!));
export const leftOf = (d: Debt) => d.start - total(d.pays);

export const GROUPS = [
  { id: 'fixed', label: 'Fixed' },
  { id: 'variable', label: 'Everyday' },
  { id: 'subs', label: 'Subscriptions' },
  { id: 'debt', label: 'Debt' },
  { id: 'save', label: 'Savings' },
] as const;
export type Group = (typeof GROUPS)[number]['id'];
export interface Slice { id: string; name: string; group: Group; cents: number }

/** Everything that came and went in one month. Subscriptions count from the day they are charged. */
export function monthMoney(m: Money, month: string, today: ISODate) {
  const inMonth = <T extends { date: ISODate }>(list: T[]) => list.filter((x) => monthKey(x.date) === month);
  const first = `${month}-01`;
  const last = toISO(2027, parts(first).m, daysInMonth(parts(first).m));
  const entries = inMonth(m.entries);
  const byCategory = (id: string) => total(entries.filter((e) => e.category === id));
  const slices: Slice[] = [];
  let income = 0;
  for (const c of m.categories) {
    const cents = byCategory(c.id);
    if (c.kind === 'income') income += cents;
    else if (cents) slices.push({ id: c.id, name: c.name, group: c.kind, cents });
  }
  let coming = 0;
  for (const s of m.subs) {
    const all = chargesOf(s, first, last);
    const paid = all.filter((x) => x <= today).length;
    coming += (all.length - paid) * s.cents;
    const same = slices.find((x) => x.group === 'subs' && x.name === s.name);
    if (paid && same) same.cents += paid * s.cents;
    else if (paid) slices.push({ id: s.id, name: s.name, group: 'subs', cents: paid * s.cents });
  }
  for (const d of m.debts) { const cents = total(inMonth(d.pays)); if (cents) slices.push({ id: d.id, name: d.name, group: 'debt', cents }); }
  let taken = 0;
  for (const j of m.jars) { const cents = total(inMonth(j.adds)); if (cents > 0) slices.push({ id: j.id, name: j.name, group: 'save', cents }); else taken -= cents; }
  const order = GROUPS.map((g) => g.id);
  slices.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || b.cents - a.cents);
  const sum = (test: (s: Slice) => boolean) => total(slices.filter(test));
  const saved = sum((s) => s.group === 'save') - taken;
  const spent = sum((s) => s.group !== 'save');
  return { income, spent, saved, left: income - spent - saved, slices, coming, entries };
}

/** The spending plan of a month: its own, or the last one before it. */
export const planFor = (m: Money, month: string) => { const k = Object.keys(m.plans).filter((x) => x <= month).sort().at(-1); return k ? m.plans[k]! : 0; };

/** Regular entries of the month before that this month does not have yet. */
export function regulars(m: Money, month: string): Omit<Entry, 'id'>[] {
  const n = parts(`${month}-01`).m;
  if (n < 2) return [];
  const before = monthKey(toISO(2027, n - 1, 1));
  const kinds = new Map(m.categories.filter((c) => !c.gone && c.kind !== 'variable').map((c) => [c.id, c]));
  const have = new Set(m.entries.filter((e) => monthKey(e.date) === month).map((e) => e.category));
  return m.entries.filter((e) => monthKey(e.date) === before && kinds.has(e.category) && !have.has(e.category)).map(({ id: _, ...e }) => ({ ...e, date: toISO(2027, n, Math.min(parts(e.date).d, daysInMonth(n))) }));
}

/** How much a jar asks for per month to be full by its deadline. The current month counts. */
export function monthlyFor(j: Jar, today: ISODate) {
  const left = (j.target ?? 0) - savedIn(j);
  if (left <= 0 || !j.deadline || j.deadline < today) return null;
  return Math.ceil(left / (parts(j.deadline).m - parts(today).m + 1) / 100) * 100;
}

/** Puts money into a jar or takes it out. A full jar becomes a win. */
export function addToJar(d: AppData, id: string, cents: number, date: ISODate, addId: string) {
  const j = d.money.jars.find((x) => x.id === id);
  if (!j) return false;
  j.adds.push({ id: addId, cents, date });
  return settleJar(d, j, date);
}
/** Marks a jar as full once its goal is reached. True when that happened just now. */
export function settleJar(d: AppData, j: Jar, date: ISODate) {
  if (j.doneOn || !j.target || savedIn(j) < j.target) return false;
  j.doneOn = date;
  d.vision.wins.push({ id: j.id, title: j.name, date, from: 'jar' });
  return true;
}
