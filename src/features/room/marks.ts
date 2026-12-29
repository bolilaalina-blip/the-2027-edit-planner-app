import type { SpotId } from './spots';

/** Where the marks sit on room.webp, in percent. */
export const MARKS: Record<SpotId, [number, number]> = { planter: [22.7, 42.5], board: [77.1, 29.8], desk: [70.2, 43.1], shelf: [86.6, 46.2], armchair: [63.6, 63.4], jar: [53.5, 71.9] };
