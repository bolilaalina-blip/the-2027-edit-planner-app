import type { IconName } from '@/components/Icon';
import type { RoomId } from '@/lib/model';

export const ROOMS: { id: RoomId; name: string; icon: IconName; hint: string }[] = [
  { id: 'living', name: 'Living room', icon: 'sofa', hint: 'Water the plants' },
  { id: 'kitchen', name: 'Kitchen', icon: 'pot', hint: 'Clear one shelf' },
  { id: 'bedroom', name: 'Bedroom', icon: 'bed', hint: 'Fresh sheets' },
  { id: 'bathroom', name: 'Bathroom', icon: 'bath', hint: 'New towels' },
  { id: 'other', name: 'Other', icon: 'basket', hint: 'Post the parcel' },
];
