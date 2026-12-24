import { clampToYear, parts, type ISODate } from './dates';
import { award, graft } from './growth';
import type { AppData, Goal, Milestone, Quarter } from './model';

export const quarterOf = (date: ISODate) => Math.ceil(parts(date).m / 3) as Quarter;
export const monthsOf = (q: Quarter) => [q * 3 - 2, q * 3 - 1, q * 3];

/** A milestone counts through its steps, or as one step when it has none. */
const units = (m: Milestone) => (m.steps.length ? { done: m.doneOn ? m.steps.length : m.steps.filter((s) => s.doneOn).length, all: m.steps.length } : { done: Number(!!m.doneOn), all: 1 });
export function progress(g: Goal) {
  const t = g.milestones.map(units).reduce((a, b) => ({ done: a.done + b.done, all: a.all + b.all }), { done: 0, all: 0 });
  return { ...t, share: g.doneOn ? 1 : t.all ? t.done / t.all : 0 };
}

const find = (d: AppData, goalId: string, id: string) => d.goals.find((g) => g.id === goalId)?.milestones.find((m) => m.id === id || m.steps.some((s) => s.id === id));

/** Returns true when the milestone was reached just now. */
export function tickMilestone(d: AppData, goalId: string, id: string, done: boolean, today: ISODate, now = Date.now()) {
  const m = find(d, goalId, id);
  if (!m) return false;
  if (!done) { delete m.doneOn; return false; }
  m.doneOn = clampToYear(today);
  const had = !!d.garden.grafts[m.id];
  graft(d, { id: m.id, kind: 'milestone', text: m.text, createdAt: m.createdAt }, today, now);
  return !had;
}

/** The last open step finishes its milestone. */
export function tickStep(d: AppData, goalId: string, id: string, done: boolean, today: ISODate, now = Date.now()) {
  const m = find(d, goalId, id);
  const s = m?.steps.find((x) => x.id === id);
  if (!m || !s) return false;
  if (!done) { delete s.doneOn; delete m.doneOn; return false; }
  s.doneOn = clampToYear(today);
  award(d, { source: 'task', id: `s${id}`, date: today, text: s.text, createdAt: s.createdAt }, today, now);
  return m.steps.every((x) => x.doneOn) && !m.doneOn && tickMilestone(d, goalId, m.id, true, today, now);
}

export function tickGoal(d: AppData, id: string, done: boolean, today: ISODate, now = Date.now()) {
  const g = d.goals.find((x) => x.id === id);
  if (!g) return;
  d.vision.wins = d.vision.wins.filter((w) => w.id !== id);
  if (!done) { delete g.doneOn; return; }
  g.doneOn = clampToYear(today);
  d.vision.wins.push({ id, title: g.title, date: g.doneOn, from: 'goal' });
  graft(d, { id, kind: 'goal', text: g.title, createdAt: g.createdAt }, today, now);
}

/** Open steps planned for a month, with their goals. */
export const stepsIn = (goals: Goal[], month: number) =>
  goals.filter((g) => !g.doneOn).flatMap((goal) => goal.milestones.flatMap((m) => m.steps.filter((s) => s.month === month).map((step) => ({ goal, step }))));
