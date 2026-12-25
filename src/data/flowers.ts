/** One flower per month, January first. The lines are original and appear on the Bloom Day postcard. */
export const FLOWERS = [
  { id: 'snowdrop', name: 'Snowdrop', line: 'You began in the cold, and it was enough.' },
  { id: 'violet', name: 'Violet', line: 'Small, close to the ground, and completely sure.' },
  { id: 'daffodil', name: 'Daffodil', line: 'You turned towards the light and kept going.' },
  { id: 'sweetpea', name: 'Sweet pea', line: 'You climbed a little every day and held on lightly.' },
  { id: 'lily', name: 'Lily of the valley', line: 'Quiet work, and the whole room noticed.' },
  { id: 'rose', name: 'Rose', line: 'You opened slowly, in your own time.' },
  { id: 'larkspur', name: 'Larkspur', line: 'One small bloom above another, all the way up.' },
  { id: 'poppy', name: 'Poppy', line: 'Soft petals, strong stem, a month to remember.' },
  { id: 'aster', name: 'Aster', line: 'When the light got lower, you brought your own.' },
  { id: 'marigold', name: 'Marigold', line: 'You gathered the warm days and kept them.' },
  { id: 'chrysanthemum', name: 'Chrysanthemum', line: 'Layer by layer, this is what patience looks like.' },
  { id: 'hollyrose', name: 'Holly rose', line: 'Even in December, you found something to grow.' },
] as const;

export type FlowerId = (typeof FLOWERS)[number]['id'];
export const flowerOf = (month: number) => FLOWERS[month - 1]!;
