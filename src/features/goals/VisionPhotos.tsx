import { useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Button } from '@/components/ui';
import type { Photo } from '@/lib/model';
import { MOST_PHOTOS, shrink } from '@/lib/photos';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

/** The reader's own pictures. They also hang on the board in the room. */
export function VisionPhotos({ small }: { small?: boolean }) {
  const photos = useData((d) => d.photos);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const free = MOST_PHOTOS - photos.length;
  const add = async (files: File[]) => {
    setBusy(true);
    const made: Photo[] = [];
    let missed = 0;
    for (const f of files.slice(0, free)) try { made.push(await shrink(f)); } catch { missed++; }
    setBusy(false);
    if (made.length) update((d) => { d.photos = [...d.photos, ...made].slice(0, MOST_PHOTOS); });
    if (missed) toast('That picture could not be read. A JPG or PNG works best.');
    else if (files.length > free) toast(`The board holds ${MOST_PHOTOS} pictures`);
  };
  const remove = (p: Photo) => { const at = photos.indexOf(p); update((d) => { d.photos = d.photos.filter((x) => x.id !== p.id); }); toast('Picture removed', () => update((d) => { d.photos.splice(at, 0, p); })); };
  return (
    <div>
      {photos.length > 0 && (
        <ul className={`grid grid-cols-3 gap-2.5 ${small ? '' : 'md:grid-cols-6'}`}>
          {photos.map((p, i) => <li key={p.id} className="relative rounded-md bg-bg p-1.5 shadow-card"><img src={p.src} alt={`My picture ${i + 1}`} className="aspect-4/5 w-full rounded-sm object-cover" /><button type="button" aria-label={`Remove picture ${i + 1}`} onClick={() => remove(p)} className="absolute -top-1.5 -right-1.5 grid h-11 w-11 place-items-center"><span className="grid h-7 w-7 place-items-center rounded-full bg-paper shadow-card"><Icon name="close" size={15} /></span></button></li>)}
        </ul>
      )}
      {!photos.length && <p className="text-muted">Pin up to six pictures of what you are moving towards. They stay on this device and hang on the board in your room.</p>}
      <input ref={input} type="file" accept="image/*" multiple hidden aria-hidden="true" tabIndex={-1} data-photos onChange={(e) => { const list = [...e.target.files!]; e.target.value = ''; if (list.length) void add(list); }} />
      {free > 0 && <Button variant="outline" className="mt-3" disabled={busy} onClick={() => input.current!.click()}><Icon name="plus" size={18} />{busy ? 'One moment' : photos.length ? 'Add another picture' : 'Add pictures'}</Button>}
    </div>
  );
}
