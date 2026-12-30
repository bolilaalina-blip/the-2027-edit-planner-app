import { SHOP_OUTFITS } from '@/lib/model';

export type ThingId = 'peonies' | 'tulips' | 'lavender' | 'butterflies' | 'lanterns' | 'moonlamp' | 'mushroom' | 'neon' | 'discoball' | 'wisteria' | 'blossoms' | 'arclamp'
  | 'pouf' | 'checkrug' | 'cloudrug' | 'daisyrug' | 'bench' | 'canopy' | 'gramophone' | 'peacock' | 'shellchair' | 'heartchair' | 'ginger' | 'cat' | 'dog';
export type OutfitId = (typeof SHOP_OUTFITS)[number];
export type ShelfId = 'decor' | 'furniture' | 'pets';
interface Item<T extends string> { id: T; name: string; note: string; price: number }
/** Things with the same `spot` take turns: when one comes in, the other is put away. */
export interface Thing extends Item<ThingId> { shelf: ShelfId; spot?: 'desk' | 'shelf' | 'rug' | 'armchair' }

/** For the room. Each has its own place, so everything fits at once. */
export const THINGS: Thing[] = [
  { id: 'peonies', shelf: 'decor', spot: 'desk', name: 'Peonies', note: 'For the desk', price: 30 },
  { id: 'tulips', shelf: 'decor', spot: 'desk', name: 'Tulips', note: 'For the desk', price: 30 },
  { id: 'lavender', shelf: 'decor', spot: 'desk', name: 'Lavender', note: 'For the desk', price: 30 },
  { id: 'butterflies', shelf: 'decor', name: 'Butterflies', note: 'They found the flower box', price: 40 },
  { id: 'lanterns', shelf: 'decor', name: 'Floor lanterns', note: 'Three soft lights', price: 50 },
  { id: 'moonlamp', shelf: 'decor', spot: 'shelf', name: 'Moon lamp', note: 'On top of the books', price: 60 },
  { id: 'mushroom', shelf: 'decor', spot: 'shelf', name: 'Mushroom lamp', note: 'On top of the books', price: 60 },
  { id: 'neon', shelf: 'decor', name: 'Neon tulip', note: 'Glows over the mirror', price: 70 },
  { id: 'discoball', shelf: 'decor', name: 'Disco ball', note: 'Rolled in from a party', price: 80 },
  { id: 'wisteria', shelf: 'decor', name: 'Wisteria', note: 'Hangs over the window', price: 90 },
  { id: 'blossoms', shelf: 'decor', name: 'Cherry branches', note: 'A tall vase by the window', price: 100 },
  { id: 'arclamp', shelf: 'furniture', name: 'Arc lamp', note: 'Leans over the armchair', price: 110 },
  { id: 'pouf', shelf: 'furniture', name: 'Velvet pouf', note: 'For tired feet', price: 80 },
  { id: 'checkrug', shelf: 'furniture', spot: 'rug', name: 'Checked rug', note: 'In place of the old one', price: 110 },
  { id: 'cloudrug', shelf: 'furniture', spot: 'rug', name: 'Cloud rug', note: 'In place of the old one', price: 120 },
  { id: 'daisyrug', shelf: 'furniture', spot: 'rug', name: 'Daisy rug', note: 'In place of the old one', price: 120 },
  { id: 'bench', shelf: 'furniture', name: 'Velvet bench', note: 'At the foot of the bed', price: 130 },
  { id: 'canopy', shelf: 'furniture', name: 'Bed canopy', note: 'Light as a cloud', price: 150 },
  { id: 'gramophone', shelf: 'furniture', name: 'Gramophone', note: 'For slow evenings', price: 180 },
  { id: 'peacock', shelf: 'furniture', spot: 'armchair', name: 'Peacock chair', note: 'In place of the armchair', price: 200 },
  { id: 'shellchair', shelf: 'furniture', spot: 'armchair', name: 'Shell chair', note: 'In place of the armchair', price: 220 },
  { id: 'heartchair', shelf: 'furniture', spot: 'armchair', name: 'Heart chair', note: 'In place of the armchair', price: 240 },
  { id: 'ginger', shelf: 'pets', name: 'A ginger cat', note: 'Asleep on the bed, always', price: 250 },
  { id: 'cat', shelf: 'pets', name: 'A cat', note: 'Sleeps wherever it likes', price: 300 },
  { id: 'dog', shelf: 'pets', name: 'A little dog', note: 'Happy that you are home', price: 300 },
];
export const thingById = (id: string) => THINGS.find((t) => t.id === id);
/** To wear. They wait at the mirror once they are chosen. */
export const CLOTHES: Item<OutfitId>[] = [
  { id: 'ballet', name: 'Ballet wrap', note: 'With leg warmers', price: 70 },
  { id: 'robe', name: 'Kimono robe', note: 'Silk with a wide belt', price: 80 },
  { id: 'denim', name: 'Dungarees', note: 'With rolled hems', price: 90 },
  { id: 'varsity', name: 'Varsity jacket', note: 'Over good old jeans', price: 90 },
  { id: 'cherry', name: 'Cherry dress', note: 'With a white collar', price: 100 },
  { id: 'meadow', name: 'Meadow dress', note: 'Three soft tiers', price: 110 },
  { id: 'jumpsuit', name: 'Black jumpsuit', note: 'With a golden belt', price: 120 },
  { id: 'western', name: 'Suede fringe', note: 'With tall boots', price: 130 },
  { id: 'fur', name: 'Cloud coat', note: 'Soft all the way down', price: 140 },
  { id: 'redcoat', name: 'Red wool coat', note: 'For the first snow', price: 150 },
  { id: 'tuxedo', name: 'Velvet tuxedo', note: 'With a bow tie', price: 170 },
  { id: 'sequin', name: 'Gold sequins', note: 'For dancing at home', price: 180 },
  { id: 'gown', name: 'Evening gown', note: 'For no reason at all', price: 200 },
  { id: 'tulle', name: 'Tulle dress', note: 'Turns beautifully', price: 220 },
];
