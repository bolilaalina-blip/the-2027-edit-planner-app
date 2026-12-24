import { useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { useData } from '@/state/store';

export function Notes() {
  const notes = useData((d) => d.library.notes);
  const [search, setSearch] = useState('');
  const [tag, setTag] = useState<string | null>(null);
  const tags = [...new Set(notes.flatMap((n) => n.tags))].sort();
  const chosen = tag && tags.includes(tag) ? tag : null;
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = notes
    .filter((n) => (!chosen || n.tags.includes(chosen)) && words.every((w) => `${n.title} ${n.text} ${n.tags.join(' ')}`.toLowerCase().includes(w)))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);
  return (
    <>
      <div className="mb-4 flex gap-3">
        <div className="relative min-w-0 flex-1 md:max-w-[400px]"><span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"><Icon name="search" size={20} /></span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search notes" placeholder="Search" className="min-h-12 w-full rounded-full border border-control bg-paper pr-4 pl-11 text-base placeholder:text-muted" /></div>
        <Link to="/library/notes/new" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-accent px-5 font-semibold text-on-accent hover:brightness-110"><Icon name="plus" size={18} />New<span className="sr-only"> note</span></Link>
      </div>
      {tags.length > 0 && <div role="group" aria-label="Tags" className="mb-5 flex flex-wrap gap-2">{tags.map((t) => <button key={t} type="button" aria-pressed={chosen === t} onClick={() => setTag(chosen === t ? null : t)} className="min-h-11 rounded-full border border-control bg-paper px-4 text-[15px] aria-pressed:border-accent aria-pressed:bg-soft aria-pressed:font-semibold">{t}</button>)}</div>}
      {shown.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {shown.map((n) => (
            <li key={n.id}>
              <Link to={`/library/notes/${n.id}`} className="flex h-full min-h-36 flex-col rounded-card bg-paper p-4 shadow-card hover:bg-soft/40">
                <span className="flex items-start justify-between gap-2"><span className="min-w-0 font-display text-xl leading-tight break-words">{n.title.trim() || 'Untitled'}</span>{n.pinned && <span className="text-accent"><Icon name="pin" size={18} /><span className="sr-only">Pinned</span></span>}</span>
                <span className="mt-1.5 line-clamp-4 break-words whitespace-pre-line text-muted">{n.text.trim() || 'An empty page'}</span>
                {n.tags.length > 0 && <span className="mt-auto pt-3 text-sm font-medium text-accent">{n.tags.join(', ')}</span>}
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="rounded-card bg-paper p-4 text-muted shadow-card" role="status">{notes.length ? 'Nothing found. Try another word.' : 'Recipes, gift ideas, that one sentence from the podcast. Start a page.'}</p>}
    </>
  );
}
