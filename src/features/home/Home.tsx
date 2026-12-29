import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { CheckLine } from '@/components/Check';
import { Progress } from '@/components/garden/Progress';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Field, QuickAdd, Select } from '@/components/ui';
import { ROOMS } from '@/data/rooms';
import { deviceToday } from '@/lib/dates';
import { countOf, startAgain, tickHome } from '@/lib/home';
import { newId, type HomeTask, type RoomId } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

const add = (text: string, area: RoomId) => update((d) => { d.home.tasks.push({ id: newId(), area, text, createdAt: Date.now() }); });

export default function Home() {
  const tasks = useData((d) => d.home.tasks);
  const [open, setOpen] = useState<HomeTask | 'new' | null>(null);
  const total = countOf(tasks);
  return (
    <>
      <Banner over="Home" line="Small jobs, room by room. Do one, then sit down." stat={total.all ? { value: `${total.done} of ${total.all}`, label: 'done' } : { value: 0, label: 'tasks so far' }} art="house" action={<Button onClick={() => setOpen('new')}><Icon name="plus" size={18} />Add a task</Button>}>One corner at a time</Banner>
      <div className="grid items-start gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {ROOMS.map((r) => <Room key={r.id} room={r} tasks={tasks.filter((t) => t.area === r.id)} onOpen={setOpen} />)}
      </div>
      {open && <HomeSheet task={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Room({ room, tasks, onOpen }: { room: (typeof ROOMS)[number]; tasks: HomeTask[]; onOpen: (t: HomeTask) => void }) {
  const { done, all } = countOf(tasks);
  const again = () => {
    update((d) => startAgain(d, room.id));
    toast(`${room.name}: ready for another round`, () => update((d) => { for (const t of tasks) { const x = d.home.tasks.find((y) => y.id === t.id); if (x && t.doneOn) x.doneOn = t.doneOn; } }));
  };
  return (
    <section aria-labelledby={`room-${room.id}`} className="rounded-card bg-paper p-4 shadow-card md:p-5">
      <div className="mb-2.5 flex min-h-11 items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-soft"><Icon name={room.icon} /></span>
        <h2 id={`room-${room.id}`} className="min-w-0 flex-1 font-display text-[21px] leading-tight">{room.name}</h2>
        {all > 0 && <p className="shrink-0"><span className="font-display text-xl">{done}</span><span className="text-muted">/{all}<span className="sr-only"> done</span></span></p>}
      </div>
      {all > 0 && <Progress label={`${room.name}: done`} value={done} max={all} />}
      {all > 0 && <ul className="mt-1 divide-y divide-dashed divide-line">{tasks.map((t) => <CheckLine key={t.id} text={t.text} done={!!t.doneOn} onToggle={(v) => update((d) => tickHome(d, t.id, v, deviceToday()))} onOpen={() => onOpen(t)} />)}</ul>}
      <QuickAdd label={`Add to ${room.name.toLowerCase()}`} hint={all ? 'Add a task' : room.hint} onAdd={(text) => add(text, room.id)} />
      {all > 0 && done === all && <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 rounded-control bg-soft py-1 pr-1 pl-3.5"><p>All lovely in here.</p><Button variant="quiet" className="px-3.5 text-[15px] text-ink!" onClick={again}><Icon name="repeat" size={16} />Start again<span className="sr-only">: {room.name}</span></Button></div>}
    </section>
  );
}

function HomeSheet({ task, onClose }: { task?: HomeTask; onClose: () => void }) {
  const [text, setText] = useState(task?.text ?? '');
  const [area, setArea] = useState<RoomId>(task?.area ?? 'living');
  const save = () => {
    if (task) update((d) => { const t = d.home.tasks.find((x) => x.id === task.id); if (t) { t.text = text.trim(); t.area = area; } });
    else add(text.trim(), area);
    onClose();
  };
  const remove = () => {
    update((d) => { d.home.tasks = d.home.tasks.filter((x) => x.id !== task!.id); });
    toast('Task deleted', () => update((d) => { d.home.tasks.push(task!); }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={task ? 'Edit task' : 'New home task'}>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) save(); }} className="space-y-4">
        <Field label="Task" placeholder="Change the light bulb" value={text} maxLength={200} required onChange={(e) => setText(e.target.value)} />
        <Select label="Room" value={area} onChange={(e) => setArea(e.target.value as RoomId)}>{ROOMS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</Select>
        <div className="flex justify-between gap-2.5 pt-1">
          {task ? <Button variant="danger" onClick={remove}>Delete</Button> : <span />}
          <Button type="submit" disabled={!text.trim()}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
