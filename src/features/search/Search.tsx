import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { PageTitle } from '@/components/PageTitle';
import { Button } from '@/components/ui';
import { GROUPS, find, wordsOf, type Hit } from '@/lib/search';
import { useStore } from '@/state/store';

/** Kept while the planner is open, so that the way back leads to the same results. */
let last = '';
const FEW = 5;

export default function Search() {
  const data = useStore((s) => s.data);
  const [query, setQuery] = useState(last);
  const slow = useDeferredValue(query);
  const field = useRef<HTMLInputElement>(null);
  const hits = useMemo(() => find(data, slow), [data, slow]);
  const words = wordsOf(slow);
  useEffect(() => { const t = setTimeout(() => field.current?.focus({ preventScroll: true })); return () => clearTimeout(t); }, []);
  const short = words.join('').length < 2;
  return (
    <div className="max-w-[760px]">
      <PageTitle line="Everything you wrote, in one place.">Search</PageTitle>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"><Icon name="search" size={22} /></span>
        <input ref={field} type="search" value={query} onChange={(e) => { last = e.target.value; setQuery(e.target.value); }} aria-label="Search everything" placeholder="A name, a book, a word" maxLength={80} autoComplete="off" enterKeyHint="search" className="min-h-14 w-full rounded-full border border-control bg-paper pr-4 pl-12 text-[17px] placeholder:text-muted [&::-webkit-search-cancel-button]:grayscale" />
      </div>
      <p role="status" className="mt-4 text-muted">{short ? 'Tasks, dates, notes, books, money, good things and every line of the day.' : hits.length ? `${hits.length} ${hits.length === 1 ? 'thing' : 'things'} found` : 'Nothing found. Try another word, or only its beginning.'}</p>
      {!short && GROUPS.map((g) => { const list = hits.filter((h) => h.group === g); return list.length > 0 && <Results key={g + slow} name={g} list={list} words={words} />; })}
    </div>
  );
}

function Results({ name, list, words }: { name: string; list: Hit[]; words: string[] }) {
  const [all, setAll] = useState(false);
  return (
    <section className="mt-5">
      <h2 className="mb-1.5 font-display text-[21px]">{name}</h2>
      <ul className="divide-y divide-dashed divide-line rounded-card bg-paper px-4 shadow-card">
        {(all ? list : list.slice(0, FEW)).map((h) => (
          <li key={h.key}>
            <Link to={h.to} state={h.state} className="flex min-h-14 items-center gap-3 rounded-control py-2 hover:text-accent">
              <span className="min-w-0 flex-1"><span className="block break-words"><Marked text={h.text} words={words} /></span><span className="block text-sm break-words text-muted">{h.meta}</span></span>
              <Icon name="right" size={18} />
            </Link>
          </li>
        ))}
      </ul>
      {list.length > FEW && !all && <Button variant="quiet" className="mt-1" onClick={() => setAll(true)}>Show all {list.length}</Button>}
    </section>
  );
}

/** The found words stand out. Letters with accents count as their plain ones, so the places stay the same. */
function Marked({ text, words }: { text: string; words: string[] }) {
  const letters = [...text];
  const bare = letters.map((c) => c.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()[0] ?? ' ').join('');
  const on = new Array<boolean>(letters.length).fill(false);
  for (const w of words) for (let i = bare.indexOf(w); i >= 0; i = bare.indexOf(w, i + w.length)) on.fill(true, i, i + w.length);
  const out: ReactNode[] = [];
  for (let i = 0; i < letters.length;) { let j = i; while (j < letters.length && on[j] === on[i]) j++; const s = letters.slice(i, j).join(''); out.push(on[i] ? <mark key={i} className="rounded-[4px] bg-soft text-ink">{s}</mark> : s); i = j; }
  return <>{out}</>;
}
