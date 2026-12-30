import type { Me } from '@/lib/model';

/** Lightest to deepest. */
export const SKINS = ['#f3d6c4', '#eac4aa', '#dcac8a', '#c99470', '#ad7753', '#8c5a3d', '#6b422c', '#4d2e21'];
export const HAIR_TONES: Record<Me['hairColor'], [string, string]> = {
  brown: ['#5b3a29', 'Brown'], black: ['#262023', 'Black'], chestnut: ['#7a4a30', 'Chestnut'], auburn: ['#81352a', 'Auburn'], copper: ['#b5602f', 'Copper'],
  blonde: ['#cfa766', 'Blonde'], platinum: ['#e6d8ba', 'Platinum'], silver: ['#aaa6a7', 'Silver'], plum: ['#5f2945', 'Plum'], rose: ['#cf8f97', 'Rose'],
};
export const EYE_TONES: Record<Me['eyes'], [string, string]> = { brown: ['#6d4427', 'Brown'], dark: ['#33211a', 'Dark brown'], hazel: ['#8d7038', 'Hazel'], green: ['#567a53', 'Green'], blue: ['#4c7ba3', 'Blue'], grey: ['#71828b', 'Grey'] };
export const SHAPE_NAMES: Record<Me['shape'], string> = { neutral: 'Neutral', girl: 'Girl', boy: 'Boy' };
export const HAIR_NAMES: Record<Me['hair'], string> = { bob: 'Bob', long: 'Long', waves: 'Waves', pony: 'Ponytail', bun: 'Bun', braids: 'Braids', curls: 'Curls', afro: 'Afro', pixie: 'Pixie', crop: 'Crop', buzz: 'Buzz cut', scarf: 'Headscarf' };
export const OUTFIT_NAMES: Record<Me['outfit'], string> = { shirt: 'White shirt', suit: 'Power suit', trench: 'Trench coat', tweed: 'Tweed set', leather: 'Leather jacket', knit: 'Cashmere knit', skirt: 'Satin skirt', dress: 'Slip dress', preppy: 'Cardigan and pleats', linen: 'Linen waistcoat', active: 'Studio set', pyjamas: 'Silk pyjamas', robe: 'Kimono robe', denim: 'Dungarees', fur: 'Cloud coat', gown: 'Evening gown', ballet: 'Ballet wrap', varsity: 'Varsity jacket', cherry: 'Cherry dress', meadow: 'Meadow dress', jumpsuit: 'Black jumpsuit', western: 'Suede fringe', redcoat: 'Red wool coat', tuxedo: 'Velvet tuxedo', sequin: 'Gold sequins', tulle: 'Tulle dress' };
export const GLASSES_NAMES: Record<Me['glasses'], string> = { none: 'None', round: 'Round', square: 'Square', cat: 'Cat eye' };
