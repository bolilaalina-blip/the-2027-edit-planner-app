import type { PictureName } from '@/components/Picture';
import type { RoomId } from '@/lib/model';

export interface HomeSet { id: string; name: string; line: string; icon: PictureName; tasks: [RoomId, string][] }

/** Ready-made lists. They go into the rooms, where every task can be changed or taken out again. */
export const HOME_SETS: HomeSet[] = [
  { id: 'week', name: 'Weekly reset', line: 'The round that keeps everything light', icon: 'basket', tasks: [
    ['kitchen', 'Wipe the counters'], ['kitchen', 'Clear out the fridge'], ['kitchen', 'Mop the floor'],
    ['bathroom', 'Clean the sink and mirror'], ['bathroom', 'Scrub the shower'], ['bathroom', 'Change the towels'],
    ['bedroom', 'Change the sheets'], ['bedroom', 'Put away the chair pile'],
    ['living', 'Dust the surfaces'], ['living', 'Vacuum'], ['living', 'Water the plants'],
    ['other', 'Take out the bins'], ['other', 'Do the laundry']] },
  { id: 'guests', name: 'Guests in an hour', line: 'Only what they will see', icon: 'cup', tasks: [
    ['living', 'Clear the table'], ['living', 'Shake up the cushions'], ['living', 'Open a window'], ['living', 'Light a candle'],
    ['bathroom', 'Put out a fresh hand towel'], ['bathroom', 'Wipe the sink'],
    ['kitchen', 'Load the dishwasher'], ['kitchen', 'Put the kettle on'],
    ['other', 'Make room for coats']] },
  { id: 'spring', name: 'Spring clean', line: 'Once or twice a year, one corner a day', icon: 'leaf', tasks: [
    ['living', 'Wash the windows'], ['living', 'Wash the curtains'], ['living', 'Vacuum behind the sofa'], ['living', 'Give away five books'],
    ['kitchen', 'Descale the kettle'], ['kitchen', 'Clean the oven'], ['kitchen', 'Sort the spice drawer'], ['kitchen', 'Defrost the freezer'],
    ['bedroom', 'Turn the mattress'], ['bedroom', 'Swap the seasons in the wardrobe'], ['bedroom', 'Wash the duvet'],
    ['bathroom', 'Throw out old cosmetics'], ['bathroom', 'Clean the grout'],
    ['other', 'Sort the paper drawer'], ['other', 'Bring a bag to the charity shop']] },
  { id: 'trip', name: 'Before a trip', line: 'Come home to a calm place', icon: 'suitcase', tasks: [
    ['kitchen', 'Use up what will not keep'], ['kitchen', 'Run the dishwasher'], ['kitchen', 'Leave something for the first evening back'],
    ['living', 'Water the plants'], ['living', 'Unplug lamps and chargers'],
    ['bedroom', 'Make the bed with fresh sheets'], ['bathroom', 'Turn off the water if you can'],
    ['other', 'Take out the bins'], ['other', 'Ask someone to check the post'], ['other', 'Close the windows']] },
  { id: 'move', name: 'Moving home', line: 'From the first box to the first night', icon: 'home', tasks: [
    ['other', 'Book the van'], ['other', 'Collect boxes and tape'], ['other', 'Change the address at the bank'], ['other', 'Move the internet and electricity'], ['other', 'Take photos of the meters'], ['other', 'Label every box by room'],
    ['kitchen', 'Pack one plate, one cup and one pan apart'], ['kitchen', 'Empty the freezer'],
    ['bedroom', 'Pack a bag for the first night'], ['bathroom', 'Keep towels and soap within reach'], ['living', 'Take a last photo of the room']] },
];
