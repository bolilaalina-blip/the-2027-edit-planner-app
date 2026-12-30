import { newId, type Photo } from './model';

export const MOST_PHOTOS = 6;
const SIDE = 720;

/** Makes a picture small on the device. Nothing is sent anywhere. */
export async function shrink(file: Blob, side = SIDE): Promise<Photo> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const el = document.createElement('canvas');
    el.width = Math.max(1, Math.round(img.naturalWidth * k));
    el.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = el.getContext('2d')!;
    g.fillStyle = '#ffffff'; // a see-through picture gets white paper
    g.fillRect(0, 0, el.width, el.height);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, el.width, el.height);
    return { id: newId(), src: el.toDataURL('image/jpeg', 0.82), createdAt: Date.now() };
  } finally { URL.revokeObjectURL(url); }
}
