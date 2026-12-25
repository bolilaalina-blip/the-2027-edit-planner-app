import type { Habit } from '@/lib/model';

const ALL = [0, 1, 2, 3, 4, 5, 6];
type Template = Pick<Habit, 'name' | 'icon' | 'color' | 'days' | 'perWeek' | 'reminder'>;

/** Ten small ones to start from. */
export const HABIT_TEMPLATES: Template[] = [
  { name: 'Ten minutes outside', icon: 'walk', color: 'green', days: ALL, reminder: 'After lunch' },
  { name: 'A glass of water first', icon: 'drop', color: 'teal', days: ALL, reminder: 'Before coffee' },
  { name: 'Read ten pages', icon: 'book', color: 'plum', days: ALL, reminder: 'In bed, not the phone' },
  { name: 'Phone out of the bedroom', icon: 'moon', color: 'plum', days: ALL, reminder: 'Charger in the kitchen' },
  { name: 'Move for twenty minutes', icon: 'sun', color: 'coral', days: ALL, perWeek: 3 },
  { name: 'Tidy one surface', icon: 'leaf', color: 'amber', days: [0, 1, 2, 3, 4] },
  { name: 'Write three lines', icon: 'notes', color: 'rose', days: ALL, reminder: 'Any three will do' },
  { name: 'Cook something simple', icon: 'sun', color: 'amber', days: ALL, perWeek: 4 },
  { name: 'Message someone you love', icon: 'wellbeing', color: 'rose', days: ALL, perWeek: 2 },
  { name: 'Look at the week ahead', icon: 'notes', color: 'teal', days: [6], reminder: 'Sunday, with tea' },
];
