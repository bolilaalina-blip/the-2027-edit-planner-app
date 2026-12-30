import type { Habit, Ritual } from './model';

export const ACTS = ['desk', 'water', 'cup', 'drink', 'read', 'sport', 'sleep', 'mask', 'clean', 'coin'] as const;
/** What the figure in the room can do. */
export type Act = (typeof ACTS)[number];

/** Words that say more than the place where they were ticked. The first match counts. */
const WORDS: [Act, RegExp][] = [
  ['water', /\bwater(ed|ing)?\b.*\b(plants?|flowers?|garden|herbs?|tree|orchids?|roses?)\b|\b(plants?|flowers?|garden(ing)?|bouquet|seeds?|repot)\b/],
  ['drink', /\b(water|hydrat\w*|drink|vitamins?|smoothie)\b/],
  ['sleep', /\b(sleep|bed ?time|nap|early night|in bed|to bed|lights out|bed by)\b/],
  ['read', /\b(read|reading|books?|pages?|chapter|novel|library)\b/],
  ['sport', /\b(yoga|gym|work ?out|exercis\w*|run|running|walk\w*|stretch\w*|pilates|steps|swim\w*|dance|dancing|sport|training|cardio|squats?|bike|cycling|hike|tennis)\b/],
  ['mask', /\b(mask|skin ?care|facial|face|spa|bath|shower|sunscreen|spf|manicure|nails|hair)\b/],
  ['cup', /\b(coffee|tea|matcha|cocoa|candle|breathe|breathing|meditat\w*|rest|journal(ing)?)\b/],
  ['clean', /\b(clean\w*|tidy\w*|laundry|wash\w*|dishes|vacuum\w*|dust\w*|mop\w*|sweep\w*|declutter\w*|iron(ing)?|bins?|sheets|wardrobe|fridge|descale|shelf|shelves)\b/],
  ['coin', /\b(sav(e|ing|ings)|budget|deposit|piggy bank)\b/],
];
const said = (text: string) => { const t = text.toLowerCase(); return WORDS.find(([, re]) => re.test(t))?.[0]; };

const HABITS: Record<Habit['icon'], Act> = { drop: 'drink', walk: 'sport', book: 'read', sun: 'sport', leaf: 'water', wellbeing: 'mask', notes: 'desk', moon: 'sleep' };
const RITUALS: Record<Ritual['icon'], Act> = { cup: 'cup', candle: 'cup', book: 'read', moon: 'sleep', bloom: 'water', walk: 'sport', bath: 'mask', music: 'cup', leaf: 'water', wellbeing: 'mask', notes: 'desk', sun: 'sport' };

export const actForTask = (text: string): Act => said(text) ?? 'desk';
export const actForHabit = (h: Pick<Habit, 'name' | 'icon'> | undefined): Act => (h ? said(h.name) ?? HABITS[h.icon] : 'water');
export const actForRitual = (r: Pick<Ritual, 'name' | 'icon'> | undefined): Act => (r ? said(r.name) ?? RITUALS[r.icon] : 'cup');
export const actForHome = (text: string): Act => { const a = said(text); return a === 'water' ? a : 'clean'; };
