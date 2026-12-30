import type { RoomStyle } from '@/lib/model';
import type { SpotId } from './spots';

type Marks = Record<SpotId, [number, number]>;
const MARKS: Marks = { planter: [22.7, 42.5], board: [77.1, 29.8], desk: [70.2, 43.1], shelf: [86.6, 46.2], armchair: [63.6, 63.4], mirror: [9.6, 45.7], jar: [53.5, 71.9], letter: [36.1, 41.9] };
/** Where the marks sit on the still picture, in percent. The Japanese desk stands low. */
export const marksOn = (style: RoomStyle): Marks => (style === 'japanese' ? { ...MARKS, desk: [70, 47.7], letter: [36.2, 43.5] } : MARKS);
