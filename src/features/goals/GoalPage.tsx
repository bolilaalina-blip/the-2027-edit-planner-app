import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Progress } from '@/components/garden/Progress';
import { Check, CheckLine } from '@/components/Check';
import { Icon } from '@/components/Icon';
import { Button, Card, IconButton, Lines, QuickAdd, Select } from '@/components/ui';
import { AREAS } from '@/data/reviews';
import { toggleTask } from '@/features/tasks/TaskList';
import { MONTHS, clampToYear, deviceToday, formatShort } from '@/lib/dates';
import { monthsOf, progress, quarterOf } from '@/lib/goals';
import { newId, type AreaId, type Goal, type Milestone, type Quarter, type Step } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { GoalFlower } from './GoalFlower';
import { addAction, toggleGoal, toggleMilestone, toggleStep } from './actions';

const QUARTERS: { q: Quarter; line: string }[] = [{ q: 1, line: 'January to March' }, { q: 2, line: 'April to June' }, { q: 3, line: 'July to September' }, { q: 4, line: 'October to December' }];

export function GoalPage({ goal: g }: { goal: Goal }) {
  const navigate = useNavigate();
  const p = progress(g);
  const edit = (fn: (x: Goal) => void) => update((d) => { const x = d.goals.find((y) => y.id === g.id); if (x) fn(x); });
  const remove = () => {
    void navigate('/goals');
    update((d) => { d.goals = d.goals.filter((x) => x.id !== g.id); });
    toast('Goal deleted', () => update((d) => { d.goals.push(g); }));
  };
  return (
    <>
      <Link to="/goals" className="mb-1 -ml-2 inline-flex min-h-11 items-center gap-1 rounded-full px-2 font-semibold text-accent hover:bg-soft hover:text-ink"><Icon name="left" size={18} />All goals</Link>
      <h1 className="sr-only">{g.title}</h1>
      <textarea aria-label="Goal" value={g.title} rows={1} maxLength={100} onChange={(e) => edit((x) => { x.title = e.target.value.replace(/\n/g, ' '); })} className="mb-4 block min-h-11 w-full resize-none rounded-control bg-transparent font-display text-[34px] leading-[1.15] [field-sizing:content] md:text-[42px]" />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-6">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 md:order-2 lg:gap-6">
          <Card>
            <div className="flex items-center gap-4"><GoalFlower goal={g} size={104} /><p className="font-display text-[34px] leading-tight">{Math.round(p.share * 100)}%</p></div>
            <div className="my-2"><Progress label="Progress" value={Math.round(p.share * 100)} max={100} /></div>
            <p className="mb-3 text-[15px] text-muted">{g.doneOn ? `Complete since ${formatShort(g.doneOn).slice(4)}.` : p.all ? `${p.done} of ${p.all} ${p.all === 1 ? 'step' : 'steps'} done.` : 'A petal opens with every step you tick.'}</p>
            <Button variant={g.doneOn || p.share < 1 ? 'outline' : 'primary'} onClick={() => toggleGoal(g.id, !g.doneOn)}>{g.doneOn ? 'Open it again' : 'Mark as complete'}</Button>
          </Card>
          <Card title="Why it matters"><Lines hideLabel label="Why it matters" rows={3} value={g.why} placeholder="For the days when it feels far away" onChange={(e) => edit((x) => { x.why = e.target.value; })} /></Card>
          <Select label="Part of life" value={g.area ?? ''} onChange={(e) => edit((x) => { if (e.target.value) x.area = e.target.value as AreaId; else delete x.area; })}><option value="">Not set</option>{AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</Select>
          <Button variant="quiet" className="justify-self-start -ml-3 px-3" onClick={remove}>Delete this goal</Button>
        </div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:gap-6">
          {QUARTERS.map(({ q, line }) => (
            <Card key={q} title={`Quarter ${q}`} aside={<span className="text-sm text-muted">{line}</span>}>
              <ul className="space-y-4">{g.milestones.filter((m) => m.quarter === q).map((m) => <MilestoneItem key={m.id} goal={g} m={m} edit={edit} />)}</ul>
              <QuickAdd label={`Add a milestone for quarter ${q}`} hint="Add a milestone" onAdd={(text) => edit((x) => { x.milestones.push({ id: newId(), text, quarter: q, steps: [], createdAt: Date.now() }); })} />
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}

type Edit = (fn: (g: Goal) => void) => void;

function MilestoneItem({ goal, m, edit }: { goal: Goal; m: Milestone; edit: Edit }) {
  const change = (fn: (x: Milestone) => void) => edit((g) => { const x = g.milestones.find((y) => y.id === m.id); if (x) fn(x); });
  const remove = () => { edit((g) => { g.milestones = g.milestones.filter((x) => x.id !== m.id); }); toast('Milestone deleted', () => edit((g) => { g.milestones.push(m); })); };
  const addStep = (text: string) => {
    const now = clampToYear(deviceToday());
    const months = monthsOf(m.quarter);
    const month = quarterOf(now) === m.quarter ? Number(now.slice(5, 7)) : months[0]!;
    change((x) => { x.steps.push({ id: newId(), text, month, createdAt: Date.now() }); delete x.doneOn; });
  };
  return (
    <li className="rounded-control bg-bg p-3">
      <div className="flex items-center gap-1">
        <textarea rows={1} value={m.text} aria-label="Milestone" maxLength={120} onChange={(e) => change((x) => { x.text = e.target.value.replace(/\n/g, ' '); })} className={`min-h-11 min-w-0 flex-1 resize-none rounded-control bg-transparent py-2 text-[17px] leading-snug font-semibold [field-sizing:content] ${m.doneOn ? 'text-muted line-through' : ''}`} />
        <IconButton label={`Delete ${m.text}`} icon="close" className="text-muted" onClick={remove} />
        <span className="pr-2"><Check label={`Milestone: ${m.text}`} done={!!m.doneOn} onToggle={(v) => toggleMilestone(goal.id, m.id, v)} /></span>
      </div>
      {m.steps.length > 0 && <ul className="divide-y divide-dashed divide-line border-t border-dashed border-line">{m.steps.map((s) => <StepItem key={s.id} goal={goal} m={m} s={s} change={change} />)}</ul>}
      <QuickAdd label={`Add a step to ${m.text}`} hint="Add a step" onAdd={addStep} />
    </li>
  );
}

function StepItem({ goal, m, s, change }: { goal: Goal; m: Milestone; s: Step; change: (fn: (x: Milestone) => void) => void }) {
  const [open, setOpen] = useState(false);
  const tasks = useData((d) => d.tasks);
  const actions = tasks.filter((t) => t.step === s.id && !t.repeat);
  const edit = (fn: (x: Step) => void) => change((x) => { const y = x.steps.find((z) => z.id === s.id); if (y) fn(y); });
  const remove = () => { change((x) => { x.steps = x.steps.filter((y) => y.id !== s.id); }); toast('Step deleted', () => change((x) => { x.steps.push(s); })); };
  return (
    <li>
      <div className="flex min-h-13 items-center gap-2 pr-2">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-control py-1.5 text-left">
          <span className={`shrink-0 text-muted transition-transform duration-150 ${open ? '' : '-rotate-90'}`}><Icon name="chevron" size={18} /></span>
          <span className="min-w-0"><span className={`block break-words ${s.doneOn ? 'text-muted line-through' : ''}`}>{s.text}</span><span className="block text-sm text-muted">{s.month ? MONTHS[s.month - 1] : 'Any time'}{actions.length > 0 && `, ${actions.filter((t) => t.doneOn.length).length} of ${actions.length} actions`}</span></span>
        </button>
        <Check label={s.text} done={!!s.doneOn} onToggle={(v) => toggleStep(goal.id, s.id, v)} />
      </div>
      {open && (
        <div className="space-y-3 pb-3 pl-6">
          <input value={s.text} aria-label="Step" maxLength={120} onChange={(e) => edit((x) => { x.text = e.target.value; })} className="min-h-11 w-full rounded-control border border-control bg-paper px-3 text-base" />
          <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><Select label="Month" value={s.month ?? ''} onChange={(e) => edit((x) => { if (e.target.value) x.month = Number(e.target.value); else delete x.month; })}><option value="">Any time</option>{monthsOf(m.quarter).map((n) => <option key={n} value={n}>{MONTHS[n - 1]}</option>)}</Select></div><IconButton label={`Delete ${s.text}`} icon="trash" className="mb-0.5 text-muted" onClick={remove} /></div>
          <div>
            <h4 className="text-[15px] font-medium">Weekly actions</h4>
            {actions.length > 0 && <ul className="divide-y divide-dashed divide-line pr-2">{actions.map((t) => <CheckLine key={t.id} text={t.text} meta={t.date ? formatShort(t.date) : 'Later'} done={t.doneOn.length > 0} onToggle={(v) => toggleTask(t.id, clampToYear(deviceToday()), v)} />)}</ul>}
            <QuickAdd label={`Add an action for ${s.text}`} hint="One thing for this week" onAdd={(text) => addAction(s, text)} />
          </div>
        </div>
      )}
    </li>
  );
}
