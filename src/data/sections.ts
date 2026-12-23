import type { IconName } from '@/components/Icon';

export interface Section {
  id: string;
  path: string;
  label: string;
  icon: IconName;
  line: string;
  contents: string[];
  phase?: string;
}

export const SECTIONS: Section[] = [
  { id: 'today', path: '/today', label: 'Today', icon: 'today', line: 'One page, one day.', contents: [] },
  { id: 'week', path: '/week', label: 'Week', icon: 'week', line: 'Seven days, side by side.', phase: '2', contents: ['Weekly focus', 'Seven-day spread', 'Sunday review', 'Carry over what is left'] },
  { id: 'month', path: '/month', label: 'Month', icon: 'month', line: 'A chapter at a time.', contents: [] },
  { id: 'year', path: '/year', label: 'Year', icon: 'year', line: 'The whole garden in one view.', phase: '2 and 3a', contents: ['Twelve small calendars', 'Key dates', 'The Greenhouse', 'Year in Stamps'] },
  { id: 'habits', path: '/habits', label: 'Habits', icon: 'habits', line: 'Small steps count.', phase: '3a', contents: ['Your habits', 'The stamp grid', 'Streaks and rest days', 'Ten to start from'] },
  { id: 'money', path: '/money', label: 'Money', icon: 'money', line: 'Know where it goes. Choose where it goes next.', phase: '4', contents: ['This month', 'Subscriptions', 'Savings jars', 'Debt, getting smaller', 'The year in money'] },
  { id: 'goals', path: '/goals', label: 'Goals', icon: 'goals', line: 'Big things, cut into small ones.', phase: '4', contents: ['Three words for 2027', 'Wheel of Life', 'Goals and milestones', 'Quarterly review', 'Year-end review'] },
  { id: 'wellbeing', path: '/wellbeing', label: 'Wellbeing', icon: 'wellbeing', line: 'How are you, really?', phase: '3a', contents: ['Daily check-in', 'Mood and energy', 'Gratitude', 'What drained me, what filled me'] },
  { id: 'library', path: '/library', label: 'Library', icon: 'library', line: 'Read, watched, written down.', phase: '4', contents: ['Books and the shelf', 'Watchlist', 'Notes'] },
  { id: 'settings', path: '/settings', label: 'Settings', icon: 'settings', line: 'Make it yours.', contents: [] },
];

export const BOTTOM_IDS = ['today', 'week', 'month', 'year'];
export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id)!;
export const sectionForPath = (path: string) => SECTIONS.find((s) => path === s.path || path.startsWith(`${s.path}/`)) ?? SECTIONS[0]!;
