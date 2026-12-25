import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Field, QuickAdd, Segmented } from '@/components/ui';
import { newId, type Watch } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { Rated, Rating } from './Rating';

const LISTS: { id: Watch['status']; title: string; empty: string }[] = [
  { id: 'watching', title: 'Watching', empty: 'Nothing on at the moment.' },
  { id: 'want', title: 'Want to watch', empty: 'For the evenings when nobody can decide.' },
  { id: 'watched', title: 'Watched', empty: 'The credits have not rolled yet.' },
];

export function Watchlist() {
  const list = useData((d) => d.library.watch);
  const [open, setOpen] = useState<Watch | null>(null);
  const add = (title: string) => update((d) => { d.library.watch.push({ id: newId(), title, kind: 'film', status: 'want', createdAt: Date.now() }); });
  return (
    <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {LISTS.map((l) => {
        const items = list.filter((w) => w.status === l.id).sort((a, b) => b.createdAt - a.createdAt);
        return (
          <Card key={l.id} title={l.title} aside={items.length > 0 && <span className="text-sm text-muted">{items.length}</span>}>
            {items.length ? <ul className="divide-y divide-dashed divide-line">{items.map((w) => <li key={w.id}><button type="button" onClick={() => setOpen(w)} className="flex min-h-13 w-full items-center gap-3 rounded-control py-1.5 text-left"><span className="text-muted"><Icon name="film" size={18} /></span><span className="min-w-0 flex-1"><span className="block break-words">{w.title}</span><span className="block text-sm text-muted">{w.kind === 'film' ? 'Film' : 'Series'}</span></span>{w.rating && <Rated value={w.rating} />}</button></li>)}</ul> : <p className="text-muted">{l.empty}</p>}
            {l.id === 'want' && <QuickAdd label="Add a film or series" onAdd={add} />}
          </Card>
        );
      })}
      {open && <WatchSheet item={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function WatchSheet({ item, onClose }: { item: Watch; onClose: () => void }) {
  const [w, setW] = useState(item);
  const put = (patch: Partial<Watch>) => setW({ ...w, ...patch });
  const save = () => {
    const next: Watch = { id: w.id, title: w.title.trim(), kind: w.kind, status: w.status, createdAt: w.createdAt, ...(w.status === 'watched' && w.rating && { rating: w.rating }) };
    update((d) => { d.library.watch = d.library.watch.map((x) => (x.id === w.id ? next : x)); });
    onClose();
  };
  const remove = () => { update((d) => { d.library.watch = d.library.watch.filter((x) => x.id !== item.id); }); toast('Removed from the list', () => update((d) => { d.library.watch.push(item); })); onClose(); };
  return (
    <Sheet open onClose={onClose} title="Film or series">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Field label="Title" value={w.title} maxLength={120} required onChange={(e) => put({ title: e.target.value })} />
        <Segmented label="Kind" value={w.kind} onChange={(kind) => put({ kind })} options={[{ id: 'film', label: 'Film' }, { id: 'series', label: 'Series' }]} />
        <Segmented label="Status" value={w.status} onChange={(status) => put({ status })} options={[{ id: 'want', label: 'Want' }, { id: 'watching', label: 'Watching' }, { id: 'watched', label: 'Watched' }]} />
        {w.status === 'watched' && <Rating value={w.rating} onChange={(rating) => put({ rating })} />}
        <div className="flex justify-between gap-2.5 pt-1"><Button variant="danger" onClick={remove}><Icon name="trash" size={18} />Remove</Button><Button type="submit" disabled={!w.title.trim()}>Save</Button></div>
      </form>
    </Sheet>
  );
}
