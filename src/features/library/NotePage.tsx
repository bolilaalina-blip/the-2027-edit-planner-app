import { Link, useNavigate } from 'react-router';
import { Icon } from '@/components/Icon';
import { Button, QuickAdd } from '@/components/ui';
import { type Note } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

/** A ruled page. Every page has its own address from the start, and is kept from its first letter on. */
export function NotePage({ id }: { id: string }) {
  const navigate = useNavigate();
  const note = useData((d) => d.library.notes.find((n) => n.id === id));
  const change = (patch: Partial<Note>, touch = true) => update((d) => {
    const now = Date.now();
    const n = d.library.notes.find((x) => x.id === id);
    if (n) Object.assign(n, patch, touch && { updatedAt: now });
    else d.library.notes.push({ id, title: '', text: '', tags: [], pinned: false, createdAt: now, updatedAt: now, ...patch });
  });
  const tags = note?.tags ?? [];
  const remove = () => { void navigate('/library/notes'); update((d) => { d.library.notes = d.library.notes.filter((n) => n.id !== id); }); toast('Note deleted', () => update((d) => { d.library.notes.push(note!); })); };
  return (
    <article className="mx-auto max-w-[760px]">
      <h1 className="sr-only">{note?.title.trim() || 'New note'}</h1>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link to="/library/notes" className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 font-semibold text-accent hover:bg-soft hover:text-ink"><Icon name="left" size={18} />All notes</Link>
        <div className="flex"><Button variant="quiet" className="px-3" aria-pressed={note?.pinned ?? false} disabled={!note} onClick={() => change({ pinned: !note!.pinned }, false)}><Icon name="pin" size={18} />{note?.pinned ? 'Unpin' : 'Pin'}</Button><Button variant="quiet" className="px-3" disabled={!note} onClick={remove}><Icon name="trash" size={18} />Delete</Button></div>
      </div>
      <div className="rounded-card bg-paper px-5 pt-4 pb-6 shadow-card md:px-9 md:pt-7">
        <textarea rows={1} value={note?.title ?? ''} aria-label="Title" placeholder="Title" maxLength={100} onChange={(e) => change({ title: e.target.value.replace(/\n/g, ' ') })} className="mb-2 block min-h-12 w-full resize-none rounded-control [field-sizing:content] leading-tight bg-transparent font-display text-[28px] placeholder:text-muted md:text-[34px]" />
        <textarea value={note?.text ?? ''} aria-label="Note" placeholder="Write here" maxLength={50000} onChange={(e) => change({ text: e.target.value })} className="ruled block min-h-[416px] w-full resize-none border-0 p-0 text-[17px] [field-sizing:content] placeholder:text-muted" />
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {tags.map((t) => <button key={t} type="button" aria-label={`Remove tag ${t}`} onClick={() => change({ tags: tags.filter((x) => x !== t) })} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-soft px-4 text-[15px]">{t}<Icon name="close" size={14} /></button>)}
          {tags.length < 8 && <div className="w-44"><QuickAdd label="Add a tag" onAdd={(text) => { const t = text.replace(/^#+/, '').trim().toLowerCase().slice(0, 24); if (t && !tags.includes(t)) change({ tags: [...tags, t] }); }} /></div>}
        </div>
      </div>
    </article>
  );
}
