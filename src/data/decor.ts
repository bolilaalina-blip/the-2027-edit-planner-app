import { FLOWERS, type FlowerId } from './flowers';

export type DecorKind = 'flower' | 'pot' | 'frame' | 'theme' | 'ink';
export interface Decor {
  id: string;
  kind: DecorKind;
  name: string;
  /** For flowers: the plant that is drawn, and the month it can grow in. No month means any. */
  plant?: FlowerId | 'orchid';
  month?: number;
  /** Where it comes from. */
  from: { level: number } | { badge: string } | { challenge: true };
}

const challenge = { challenge: true } as const;
const variety = (month: number, id: string, name: string, from: Decor['from'] = challenge): Decor => ({ id, kind: 'flower', name, plant: FLOWERS[month - 1]!.id, month, from });

/** Only for looks: no part of the planner is ever locked. */
export const DECOR: Decor[] = [
  variety(1, 'honeysnowdrop', 'Honey Snowdrop'),
  variety(2, 'whiteviolet', 'White Violet'),
  variety(3, 'peachdaffodil', 'Peach Daffodil'),
  variety(4, 'midnightpea', 'Midnight Sweet Pea'),
  variety(5, 'blushlily', 'Blush Lily of the Valley'),
  variety(6, 'goldenrose', 'Golden Rose', { badge: 'golden' }),
  variety(7, 'dawnlarkspur', 'Dawn Larkspur'),
  variety(8, 'lemonpoppy', 'Lemon Poppy'),
  variety(9, 'snowaster', 'Snow Aster'),
  variety(10, 'embermarigold', 'Ember Marigold'),
  variety(11, 'greenteamum', 'Green Tea Chrysanthemum'),
  variety(12, 'inkhellebore', 'Ink Holly Rose'),
  { id: 'midnightorchid', kind: 'flower', name: 'Midnight Orchid', plant: 'orchid', from: { level: 7 } },

  { id: 'ceramic', kind: 'pot', name: 'Glazed ceramic', from: { level: 2 } },
  { id: 'minimal', kind: 'pot', name: 'Plain white', from: { badge: 'firstbloom' } },
  { id: 'painted', kind: 'pot', name: 'Hand-painted', from: { badge: 'stamps100' } },
  { id: 'basket', kind: 'pot', name: 'Woven basket', from: { badge: 'balancedweek' } },
  { id: 'vintage', kind: 'pot', name: 'Vintage urn', from: { level: 5 } },
  { id: 'cup', kind: 'pot', name: 'Tea cup', from: challenge },
  { id: 'enamel', kind: 'pot', name: 'Enamel bucket', from: challenge },

  { id: 'double', kind: 'frame', name: 'Double line', from: { badge: 'firststep' } },
  { id: 'postage', kind: 'frame', name: 'Postage stamp', from: { badge: 'halfgarden' } },
  { id: 'corners', kind: 'frame', name: 'Leafy corners', from: { badge: 'thirtyrow' } },
  { id: 'arch', kind: 'frame', name: 'Garden arch', from: challenge },

  { id: 'seaglass', kind: 'theme', name: 'Sea Glass', from: { level: 4 } },
  { id: 'apricot', kind: 'theme', name: 'Apricot', from: { level: 6 } },
  { id: 'dusk', kind: 'theme', name: 'Dusk', from: { badge: 'comeback' } },

  { id: 'swash', kind: 'ink', name: 'Underline', from: { level: 3 } },
  { id: 'margin', kind: 'ink', name: 'Margin notes', from: { badge: 'foursundays' } },
  { id: 'doodles', kind: 'ink', name: 'Doodles', from: challenge },
];
export const decorById = (id: string | undefined) => DECOR.find((x) => x.id === id);
export const DECOR_KINDS: { id: DecorKind; title: string; line: string }[] = [
  { id: 'flower', title: 'Rare flowers', line: 'Each one grows in its own month.' },
  { id: 'pot', title: 'Pots', line: 'For any month you like.' },
  { id: 'frame', title: 'Postcard frames', line: 'For your Bloom Day pictures.' },
  { id: 'theme', title: 'Themes', line: 'New colours for the whole planner.' },
  { id: 'ink', title: 'Handwriting', line: 'Small marks next to your page titles.' },
];
