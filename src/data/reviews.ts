import type { AreaId } from '@/lib/model';

export const AREAS: { id: AreaId; name: string; short: string; line: string }[] = [
  { id: 'work', name: 'Work and study', short: 'Work', line: 'What you do and what it gives back' },
  { id: 'money', name: 'Money', short: 'Money', line: 'Calm, not wealth' },
  { id: 'health', name: 'Health', short: 'Health', line: 'How your body feels most days' },
  { id: 'rest', name: 'Rest', short: 'Rest', line: 'Sleep, quiet, time off' },
  { id: 'love', name: 'Love', short: 'Love', line: 'Being close, also with yourself' },
  { id: 'people', name: 'Friends and family', short: 'People', line: 'The ones you call first' },
  { id: 'home', name: 'Home', short: 'Home', line: 'The place you come back to' },
  { id: 'growth', name: 'Joy and growth', short: 'Growth', line: 'Things you do for their own sake' },
];
export const areaName = (id?: AreaId) => AREAS.find((a) => a.id === id)?.name;

export const YEAR_END: { id: string; title: string; hint: string }[] = [
  { id: 'proud', title: 'What am I proud of, big or small?', hint: 'Start with the first thing that comes to mind' },
  { id: 'moments', title: 'Which moments do I want to keep?', hint: 'A dinner, a walk, a sentence' },
  { id: 'changed', title: 'What changed that I did not plan?', hint: 'It counts, too' },
  { id: 'learned', title: 'What did the harder weeks teach me?', hint: 'Only if you feel like it' },
  { id: 'people', title: 'Who made this year better?', hint: 'You could tell them' },
  { id: 'words', title: 'How did my three words show up?', hint: 'Loudly, quietly or not at all' },
  { id: 'leave', title: 'What am I leaving in 2027?', hint: 'A habit, a worry, a drawer full of cables' },
  { id: 'carry', title: 'What comes with me into 2028?', hint: 'Pack light' },
];
