import { clampToYear, deviceToday, monthKey, parts, toISO } from '@/lib/dates';
import { tickGoal, tickMilestone, tickStep } from '@/lib/goals';
import { playOn } from '@/lib/play';
import { newId, type Step } from '@/lib/model';
import { update, useStore } from '@/state/store';
import { toast } from '@/state/ui';

const reached = (text: string) => {
  const { settings, garden } = useStore.getState().data;
  const grown = playOn(settings) && Object.values(garden.grafts).some((g) => Date.now() - g.at < 2000);
  toast(grown ? `${text} Your flower has a new branch.` : text);
};

export function toggleStep(goalId: string, id: string, done: boolean) {
  let milestone = false;
  update((d) => { milestone = tickStep(d, goalId, id, done, deviceToday()); });
  if (milestone) reached('Milestone reached.');
}
export function toggleMilestone(goalId: string, id: string, done: boolean) {
  let milestone = false;
  update((d) => { milestone = tickMilestone(d, goalId, id, done, deviceToday()); });
  if (milestone) reached('Milestone reached.');
}
export function toggleGoal(id: string, done: boolean) {
  update((d) => tickGoal(d, id, done, deviceToday()));
  if (done) toast('It is in your Hall of Wins. Take a moment.');
}

/** A weekly action is an ordinary task, so it shows up on Today and in the week. */
export function addAction(step: Step, text: string) {
  const today = clampToYear(deviceToday());
  const later = step.month && step.month > parts(today).m && toISO(2027, step.month, 1);
  update((d) => { d.tasks.push({ id: newId(), text, date: later || today, priority: 0, doneOn: [], createdAt: Date.now(), step: step.id }); });
  toast(later ? `On your page for 1 ${monthName(later)}` : 'On today’s page');
}
const monthName = (date: string) => new Date(`${monthKey(date)}-01T12:00`).toLocaleString('en-GB', { month: 'long' });
