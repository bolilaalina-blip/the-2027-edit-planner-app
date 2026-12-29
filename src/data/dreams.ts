import type { PictureName } from '@/components/Picture';
import type { DreamId } from '@/lib/model';

/** What a full jar brings into the room. */
export const DREAMS: { id: DreamId; label: string; picture: PictureName }[] = [
  { id: 'gift', label: 'Surprise', picture: 'gift' },
  { id: 'suitcase', label: 'A trip', picture: 'suitcase' },
  { id: 'camera', label: 'Camera', picture: 'camera' },
  { id: 'laptop', label: 'Laptop', picture: 'laptop' },
  { id: 'bag', label: 'Bag', picture: 'bag' },
  { id: 'bicycle', label: 'Bicycle', picture: 'bicycle' },
  { id: 'house', label: 'A home', picture: 'home' },
  { id: 'guitar', label: 'Guitar', picture: 'guitar' },
];
export const dreamOf = (id: DreamId | undefined) => DREAMS.find((x) => x.id === id) ?? DREAMS[0]!;
