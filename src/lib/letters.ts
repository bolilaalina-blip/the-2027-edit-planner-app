import { addDays, type ISODate } from './dates';
import type { Letter } from './model';

/** The day has come and the seal is still closed. The oldest is first. */
export const arrived = (list: Letter[], today: ISODate) => list.filter((l) => !l.openedOn && l.opensOn <= today).sort((a, b) => a.opensOn.localeCompare(b.opensOn));
export const waiting = (list: Letter[], today: ISODate) => list.filter((l) => !l.openedOn && l.opensOn > today).sort((a, b) => a.opensOn.localeCompare(b.opensOn));
export const opened = (list: Letter[]) => list.filter((l) => l.openedOn).sort((a, b) => b.openedOn!.localeCompare(a.openedOn!));
/** The first day a new letter can open. */
export const soonest = (today: ISODate) => addDays(today, 1);
