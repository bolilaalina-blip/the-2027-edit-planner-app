/** Every number behind the flower. Change them here and nowhere else. */
export const GROWTH = {
  points: { top: 3, task: 1, checkin: 4, review: 6, quest: 1 },
  /** Shared between the habits due that day. */
  habitsPerDay: 8,
  /** Most points one source can give per day. */
  caps: { top: 9, task: 3, habit: 8, checkin: 4, review: 6, quest: 3 },
  /** How many entries of one kind are written down per day. Beyond the points cap they still give experience. */
  perDay: { top: 3, task: 10, habit: 10, checkin: 2, review: 1, quest: 3 },
  /** Bonus when water, sun and nutrients all reach half of their daily norm. */
  balanced: { bonus: 2, share: 0.5, norm: { water: 9, sun: 8, nutrients: 4 } },
  /** Share of the possible points that opens the flower fully. */
  fullBloomAt: 0.74,
  /** Share of the target where each stage begins. */
  stages: [0, 0.08, 0.25, 0.45, 0.7, 1],
  /** Joining late in a month still leaves a real chance. */
  minDays: 10,
  limits: { minText: 3, minSecondsOpen: 10, pastDays: 2 },
} as const;
