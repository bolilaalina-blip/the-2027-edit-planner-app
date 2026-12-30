/** Every number behind levels, quests, streaks and rest. Change them here and nowhere else. */
export const PLAY = {
  /** Seven levels. The year is their only clock and experience never goes down. */
  levels: [
    { name: 'Seedling', from: 0 },
    { name: 'Sprout', from: 150 },
    { name: 'Gardener', from: 600 },
    { name: 'Florist', from: 2000 },
    { name: 'Botanist', from: 5000 },
    { name: 'Head Gardener', from: 9500 },
    { name: 'Bloom Keeper', from: 15000 },
  ],
  xp: { top: 5, task: 2, habit: 3, checkin: 4, review: 15, quest: 8, challenge: 40, badge: 15, golden: 60, milestone: 25, goal: 80 },
  /** How many milestones a month's flower can show. All of them count. */
  graftsShown: 3,
  quests: { perDay: 3, onEasyDays: 1, swaps: 1, noRepeatDays: 6, weakDays: 7 },
  /** A challenge does not come back for this many weeks. */
  challengeRestWeeks: 14,
  /** Edits still count towards a week for this long after its Sunday. */
  graceDays: 2,
  /** Gentle days, one for every week. They keep every streak: taken by hand, or by themselves on a missed day. */
  gentlePerMonth: 4,
  /** Full bloom, plus this share of the month's days in balance. */
  goldenShare: 0.66,
  /** Low mood or energy (this value or less) for this many days in a row turns on Low-energy mode. */
  easy: { days: 3, atMost: 2, softer: 0.5 },
  hours: { early: 9, noon: 12, late: 21 },
  comebackDays: 7,
} as const;
