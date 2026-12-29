import type { ISODate } from './dates';
import type { AppData, HomeTask, RoomId } from './model';

export const countOf = (tasks: HomeTask[]) => ({ done: tasks.filter((t) => t.doneOn).length, all: tasks.length });
export function tickHome(d: AppData, id: string, done: boolean, today: ISODate) {
  const t = d.home.tasks.find((x) => x.id === id);
  if (!t) return;
  if (done) t.doneOn = today; else delete t.doneOn;
}
/** Opens every task of a room for the next round. */
export const startAgain = (d: AppData, area: RoomId) => { for (const t of d.home.tasks) if (t.area === area) delete t.doneOn; };
