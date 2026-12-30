import type { PictureName } from '@/components/Picture';

export interface Section {
  id: string;
  path: string;
  label: string;
  icon: PictureName;
  line: string;
}

export const SECTIONS: Section[] = [
  { id: 'today', path: '/today', label: 'Today', icon: 'today', line: 'One page, one day.' },
  { id: 'week', path: '/week', label: 'Week', icon: 'week', line: 'Seven days, side by side.' },
  { id: 'month', path: '/month', label: 'Month', icon: 'month', line: 'A chapter at a time.' },
  { id: 'year', path: '/year', label: 'Year', icon: 'year', line: 'The whole garden in one view.' },
  { id: 'habits', path: '/habits', label: 'Habits', icon: 'habits', line: 'Small steps count.' },
  { id: 'money', path: '/money', label: 'Money', icon: 'money', line: 'Know where it goes. Choose where it goes next.' },
  { id: 'goals', path: '/goals', label: 'Goals', icon: 'goals', line: 'Big things, cut into small ones.' },
  { id: 'garden', path: '/garden', label: 'Garden', icon: 'garden', line: 'What your small steps have grown.' },
  { id: 'wellbeing', path: '/wellbeing', label: 'Wellbeing', icon: 'wellbeing', line: 'How are you, really?' },
  { id: 'care', path: '/self-care', label: 'Self care', icon: 'candle', line: 'Small things that hold you.' },
  { id: 'home', path: '/home', label: 'Home', icon: 'home', line: 'One corner at a time.' },
  { id: 'library', path: '/library', label: 'Library', icon: 'library', line: 'Read, watched, written down.' },
  { id: 'letters', path: '/letters', label: 'Letters', icon: 'letter', line: 'From you, to you.' },
  { id: 'settings', path: '/settings', label: 'Settings', icon: 'settings', line: 'Make it yours.' },
];

/** Not a section of its own, but a page like the others. */
export const SEARCH: Section = { id: 'search', path: '/search', label: 'Search', icon: 'notes', line: 'Everything you wrote, in one place.' };

export const BOTTOM_IDS = ['today', 'week', 'month', 'year'];
export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id)!;
export const sectionForPath = (path: string) => [...SECTIONS, SEARCH].find((s) => path === s.path || path.startsWith(`${s.path}/`)) ?? SECTIONS[0]!;
