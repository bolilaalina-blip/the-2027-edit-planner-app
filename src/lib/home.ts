import { earn, takeBack } from './coins';
import type { ISODate } from './dates';
import { ROOM_IDS, type AppData, type HomeTask, type RoomId } from './model';

export const countOf = (tasks: HomeTask[]) => ({ done: tasks.filter((t) => t.doneOn).length, all: tasks.length });
export function tickHome(d: AppData, id: string, done: boolean, today: ISODate) {
  const t = d.home.tasks.find((x) => x.id === id);
  if (!t) return;
  if (done) { t.doneOn = today; earn(d, `home:${id}:${today}`, today); } else { takeBack(d, `home:${id}:${t.doneOn}`); delete t.doneOn; }
}
/** Everything in a room is done, so it sparkles. */
export const shining = (tasks: HomeTask[]) => ROOM_IDS.filter((area) => { const { done, all } = countOf(tasks.filter((t) => t.area === area)); return all > 0 && done === all; });
/** Opens every task of a room for the next round. */
export const startAgain = (d: AppData, area: RoomId) => { for (const t of d.home.tasks) if (t.area === area) delete t.doneOn; };
