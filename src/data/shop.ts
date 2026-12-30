import { SHOP_OUTFITS } from '@/lib/model';

export type ThingId = 'peonies' | 'lanterns' | 'moonlamp' | 'pouf' | 'daisyrug' | 'canopy' | 'gramophone' | 'shellchair' | 'cat';
export type OutfitId = (typeof SHOP_OUTFITS)[number];
interface Item<T extends string> { id: T; name: string; note: string; price: number }

/** For the room. Each has its own place, so everything fits at once. */
export const THINGS: Item<ThingId>[] = [
  { id: 'peonies', name: 'Peonies', note: 'For the desk', price: 30 },
  { id: 'lanterns', name: 'Floor lanterns', note: 'Three soft lights', price: 50 },
  { id: 'moonlamp', name: 'Moon lamp', note: 'On top of the books', price: 60 },
  { id: 'pouf', name: 'Velvet pouf', note: 'For tired feet', price: 80 },
  { id: 'daisyrug', name: 'Daisy rug', note: 'In place of the old one', price: 120 },
  { id: 'canopy', name: 'Bed canopy', note: 'Light as a cloud', price: 150 },
  { id: 'gramophone', name: 'Gramophone', note: 'For slow evenings', price: 180 },
  { id: 'shellchair', name: 'Shell chair', note: 'In place of the armchair', price: 220 },
  { id: 'cat', name: 'A cat', note: 'Sleeps wherever it likes', price: 300 },
];
/** To wear. They wait at the mirror once they are chosen. */
export const CLOTHES: Item<OutfitId>[] = [
  { id: 'robe', name: 'Kimono robe', note: 'Silk with a wide belt', price: 80 },
  { id: 'denim', name: 'Dungarees', note: 'With rolled hems', price: 90 },
  { id: 'fur', name: 'Cloud coat', note: 'Soft all the way down', price: 140 },
  { id: 'gown', name: 'Evening gown', note: 'For no reason at all', price: 200 },
];
