import { useState } from 'react';
import { Picture } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { SectionTitle } from '@/components/PageTitle';
import { Button } from '@/components/ui';
import { HOME_SETS, type HomeSet } from '@/data/homeSets';
import { ROOMS } from '@/data/rooms';
import { addSet, isHere } from '@/lib/home';
import type { HomeTask } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

export function HomeSets({ tasks }: { tasks: HomeTask[] }) {
  const [open, setOpen] = useState<HomeSet | null>(null);
  return (
    <section className="my-7 first:mt-0">
      <SectionTitle>Ready-made lists</SectionTitle>
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {HOME_SETS.map((s) => <li key={s.id}><button type="button" onClick={() => setOpen(s)} className="flex h-full min-h-17 w-full items-center gap-3 rounded-card bg-paper px-4 py-2.5 text-left shadow-card hover:bg-soft/40"><Picture name={s.icon} size={36} /><span className="min-w-0"><span className="block font-display text-[19px] leading-tight">{s.name}</span><span className="text-[15px] text-muted">{s.line}</span></span></button></li>)}
      </ul>
      {open && <SetSheet set={open} tasks={tasks} onClose={() => setOpen(null)} />}
    </section>
  );
}

/** Everything is chosen at first. What is already on a list stays there once. */
function SetSheet({ set, tasks, onClose }: { set: HomeSet; tasks: HomeTask[]; onClose: () => void }) {
  const [out, setOut] = useState<string[]>([]);
  const before = useData((d) => d.home.tasks);
  const fresh = set.tasks.filter(([area, text]) => !isHere(tasks, area, text));
  const chosen = fresh.filter(([area, text]) => !out.includes(area + text));
  const add = () => {
    update((d) => addSet(d, chosen, Date.now()));
    toast(`${chosen.length} ${chosen.length === 1 ? 'task' : 'tasks'} added`, () => update((d) => { d.home.tasks = before; }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={set.name}>
      <p className="text-muted">Untick what you do not need. You can change every task later.</p>
      {ROOMS.map((r) => {
        const list = set.tasks.filter(([area]) => area === r.id);
        return list.length > 0 && (
          <fieldset key={r.id} className="mt-3">
            <legend className="font-display text-[19px]">{r.name}</legend>
            {list.map(([area, text]) => {
              const here = isHere(tasks, area, text);
              const key = area + text;
              return <label key={text} className="flex min-h-11 items-center gap-3 border-b border-dashed border-line"><input type="checkbox" className="h-5 w-5 shrink-0 accent-(--accent)" disabled={here} checked={!here && !out.includes(key)} onChange={(e) => setOut(e.target.checked ? out.filter((x) => x !== key) : [...out, key])} /><span className="min-w-0 flex-1 py-1.5">{text}</span>{here && <span className="text-sm text-muted">On your list</span>}</label>;
            })}
          </fieldset>
        );
      })}
      <div className="sticky bottom-0 -mx-5 mt-4 bg-paper px-5 py-2"><Button className="w-full" disabled={!chosen.length} onClick={add}>{fresh.length ? `Add ${chosen.length} ${chosen.length === 1 ? 'task' : 'tasks'}` : 'All of it is on your list'}</Button></div>
    </Sheet>
  );
}
