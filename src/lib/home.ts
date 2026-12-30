import { earn, takeBack } from './coins';
import type { ISODate } from './dates';
import { ROOM_IDS, newId, type AppData, type HomeTask, type RoomId } from './model';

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

/** Still to do under the same words. A task that is done makes room for a new round. */
export const isHere = (tasks: HomeTask[], area: RoomId, text: string) => tasks.some((t) => t.area === area && !t.doneOn && t.text.trim().toLowerCase() === text.toLowerCase());
/** Puts a ready-made list into the rooms. A task that was done is opened again instead of written twice. */
export function addSet(d: AppData, list: [RoomId, string][], now: number) {
  list.forEach(([area, text], i) => {
    const old = d.home.tasks.find((t) => t.area === area && t.text.trim().toLowerCase() === text.toLowerCase());
    if (old) delete old.doneOn;
    else d.home.tasks.push({ id: newId(), area, text, createdAt: now + i });
  });
}
