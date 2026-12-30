import type { SectionId } from '@/lib/model';

/** What can be tapped in the room, and what it opens. */
export const SPOTS = [
  { id: 'planter', section: 'habits', thing: 'Flower box', name: 'Habits', path: '/habits' },
  { id: 'board', section: 'goals', thing: 'Wall board', name: 'Vision board', path: '/goals/vision' },
  { id: 'desk', section: null, thing: 'Desk', name: 'Today’s tasks', path: '/week' },
  { id: 'shelf', section: 'library', thing: 'Bookshelf', name: 'Books', path: '/library' },
  { id: 'armchair', section: 'care', thing: 'Armchair', name: 'Self care', path: '/self-care' },
  { id: 'mirror', section: null, thing: 'Mirror', name: 'My look', path: null },
  { id: 'letter', section: 'letters', thing: 'Envelope', name: 'Letters', path: '/letters' },
  { id: 'jar', section: 'money', thing: 'Savings jar', name: 'Savings', path: '/money/savings' },
] as const satisfies { id: string; section: SectionId | null; thing: string; name: string; path: string | null }[];
export type SpotId = (typeof SPOTS)[number]['id'];
