import { SHOP_OUTFITS } from '@/lib/model';

export type ThingId = 'peonies' | 'tulips' | 'lavender' | 'butterflies' | 'lanterns' | 'moonlamp' | 'mushroom' | 'neon' | 'discoball' | 'wisteria' | 'blossoms' | 'arclamp'
  | 'pouf' | 'checkrug' | 'cloudrug' | 'daisyrug' | 'bench' | 'canopy' | 'gramophone' | 'peacock' | 'shellchair' | 'heartchair' | 'ginger' | 'cat' | 'dog'
  | 'sunflowers' | 'cacti' | 'teddy' | 'moonphases' | 'sunmirror' | 'neonmoon' | 'snowglobe' | 'houselamp' | 'paperstars' | 'monstera' | 'records' | 'pumpkins'
  | 'trunk' | 'strawberry' | 'gardenrug' | 'eggchair' | 'telly' | 'telescope' | 'chandelier' | 'goldfish' | 'bunny';
export type OutfitId = (typeof SHOP_OUTFITS)[number];
export type ShelfId = 'decor' | 'furniture' | 'pets';
interface Item<T extends string> { id: T; name: string; note: string; price: number }
/** Things with the same `spot` take turns: when one comes in, the other is put away. */
export interface Thing extends Item<ThingId> { shelf: ShelfId; spot?: 'desk' | 'shelf' | 'rug' | 'armchair' | 'mirror' | 'window' | 'vase' | 'corner' | 'party' | 'foot' | 'stool' | 'music' | 'overbed' }

/** For the room, from the smallest price up. */
export const THINGS: Thing[] = [
  { id: 'peonies', shelf: 'decor', spot: 'desk', name: 'Peonies', note: 'For the desk', price: 30 },
  { id: 'tulips', shelf: 'decor', spot: 'desk', name: 'Tulips', note: 'For the desk', price: 30 },
  { id: 'lavender', shelf: 'decor', spot: 'desk', name: 'Lavender', note: 'For the desk', price: 30 },
  { id: 'sunflowers', shelf: 'decor', spot: 'desk', name: 'Sunflowers', note: 'For the desk', price: 30 },
  { id: 'cacti', shelf: 'decor', name: 'Three cacti', note: 'They ask for very little', price: 40 },
  { id: 'butterflies', shelf: 'decor', name: 'Butterflies', note: 'They found the flower box', price: 40 },
  { id: 'lanterns', shelf: 'decor', spot: 'corner', name: 'Floor lanterns', note: 'Three soft lights', price: 50 },
  { id: 'pumpkins', shelf: 'decor', spot: 'corner', name: 'Pumpkins', note: 'For the golden weeks', price: 50 },
  { id: 'snowglobe', shelf: 'decor', spot: 'shelf', name: 'Snow globe', note: 'On top of the books', price: 50 },
  { id: 'teddy', shelf: 'decor', name: 'Old teddy', note: 'Keeps the pillow warm', price: 60 },
  { id: 'moonlamp', shelf: 'decor', spot: 'shelf', name: 'Moon lamp', note: 'On top of the books', price: 60 },
  { id: 'mushroom', shelf: 'decor', spot: 'shelf', name: 'Mushroom lamp', note: 'On top of the books', price: 60 },
  { id: 'houselamp', shelf: 'decor', spot: 'shelf', name: 'Little house lamp', note: 'On top of the books', price: 60 },
  { id: 'moonphases', shelf: 'decor', name: 'Moon garland', note: 'Over the vision board', price: 70 },
  { id: 'neon', shelf: 'decor', spot: 'mirror', name: 'Neon tulip', note: 'Glows over the mirror', price: 70 },
  { id: 'neonmoon', shelf: 'decor', spot: 'mirror', name: 'Neon moon', note: 'Glows over the mirror', price: 70 },
  { id: 'records', shelf: 'decor', spot: 'party', name: 'Box of records', note: 'Side A, then side B', price: 70 },
  { id: 'sunmirror', shelf: 'decor', spot: 'mirror', name: 'Sun mirror', note: 'Shines over the big one', price: 80 },
  { id: 'discoball', shelf: 'decor', spot: 'party', name: 'Disco ball', note: 'Rolled in from a party', price: 80 },
  { id: 'paperstars', shelf: 'decor', spot: 'window', name: 'Paper stars', note: 'Lit up in the window', price: 80 },
  { id: 'wisteria', shelf: 'decor', spot: 'window', name: 'Wisteria', note: 'Hangs over the window', price: 90 },
  { id: 'monstera', shelf: 'decor', spot: 'vase', name: 'Monstera', note: 'Big leaves by the window', price: 90 },
  { id: 'blossoms', shelf: 'decor', spot: 'vase', name: 'Cherry branches', note: 'A tall vase by the window', price: 100 },
  { id: 'pouf', shelf: 'furniture', spot: 'stool', name: 'Velvet pouf', note: 'For tired feet', price: 80 },
  { id: 'strawberry', shelf: 'furniture', spot: 'stool', name: 'Strawberry pouf', note: 'Sweet, and soft to sit on', price: 90 },
  { id: 'arclamp', shelf: 'furniture', name: 'Arc lamp', note: 'Leans over the armchair', price: 110 },
  { id: 'checkrug', shelf: 'furniture', spot: 'rug', name: 'Checked rug', note: 'In place of the old one', price: 110 },
  { id: 'cloudrug', shelf: 'furniture', spot: 'rug', name: 'Cloud rug', note: 'In place of the old one', price: 120 },
  { id: 'daisyrug', shelf: 'furniture', spot: 'rug', name: 'Daisy rug', note: 'In place of the old one', price: 120 },
  { id: 'trunk', shelf: 'furniture', spot: 'foot', name: 'Travel trunk', note: 'At the foot of the bed', price: 120 },
  { id: 'bench', shelf: 'furniture', spot: 'foot', name: 'Velvet bench', note: 'At the foot of the bed', price: 130 },
  { id: 'gardenrug', shelf: 'furniture', spot: 'rug', name: 'Garden rug', note: 'In place of the old one', price: 130 },
  { id: 'canopy', shelf: 'furniture', spot: 'overbed', name: 'Bed canopy', note: 'Light as a cloud', price: 150 },
  { id: 'telly', shelf: 'furniture', spot: 'music', name: 'Little telly', note: 'Only shows sunsets', price: 160 },
  { id: 'gramophone', shelf: 'furniture', spot: 'music', name: 'Gramophone', note: 'For slow evenings', price: 180 },
  { id: 'chandelier', shelf: 'furniture', spot: 'overbed', name: 'Chandelier', note: 'Glass and candlelight', price: 180 },
  { id: 'telescope', shelf: 'furniture', spot: 'music', name: 'Telescope', note: 'For clear nights', price: 190 },
  { id: 'peacock', shelf: 'furniture', spot: 'armchair', name: 'Peacock chair', note: 'In place of the armchair', price: 200 },
  { id: 'shellchair', shelf: 'furniture', spot: 'armchair', name: 'Shell chair', note: 'In place of the armchair', price: 220 },
  { id: 'heartchair', shelf: 'furniture', spot: 'armchair', name: 'Heart chair', note: 'In place of the armchair', price: 240 },
  { id: 'eggchair', shelf: 'furniture', spot: 'armchair', name: 'Hanging egg chair', note: 'In place of the armchair', price: 260 },
  { id: 'goldfish', shelf: 'pets', spot: 'shelf', name: 'Two goldfish', note: 'On top of the books', price: 120 },
  { id: 'ginger', shelf: 'pets', name: 'A ginger cat', note: 'Asleep on the bed, always', price: 250 },
  { id: 'bunny', shelf: 'pets', name: 'A bunny', note: 'Lives by the flowers', price: 250 },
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
