import { useState } from 'react';
import { Card, Lines, Segmented } from '@/components/ui';
import { YEAR_END } from '@/data/reviews';
import { clampToYear, deviceToday } from '@/lib/dates';
import { quarterOf } from '@/lib/goals';
import { update, useData } from '@/state/store';

const BLANK = { results: '', wins: '', lessons: '', focus: '' };
type Key = keyof typeof BLANK;
const ASK = (q: number): { id: Key; title: string; hint: string }[] => [
  { id: 'results', title: 'What happened', hint: 'The facts, in a few lines' },
  { id: 'wins', title: 'Wins', hint: 'Also the ones nobody saw' },
  { id: 'lessons', title: 'Lessons', hint: 'What you would tell a friend' },
  { id: 'focus', title: q < 4 ? `Focus for quarter ${q + 1}` : 'Focus for what comes next', hint: 'One thing is enough' },
];
const TABS = ['1', '2', '3', '4', 'year'] as const;

export function Reviews({ open }: { open?: string }) {
  const vision = useData((d) => d.vision);
  const goals = useData((d) => d.goals);
  const [tab, setTab] = useState<(typeof TABS)[number]>(() => TABS.find((t) => t === open) ?? (String(quarterOf(clampToYear(deviceToday()))) as '1'));
  const q = Number(tab);
  const answers = vision.reviews[tab] ?? BLANK;
  const inQuarter = goals.flatMap((g) => g.milestones.filter((m) => m.quarter === q));
  const done = goals.filter((g) => g.doneOn).length;
  return (
    <>
      <div className="mb-5 max-w-[460px] [&_legend]:sr-only"><Segmented label="Review" value={tab} onChange={setTab} options={TABS.map((t) => ({ id: t, label: t === 'year' ? 'Year' : `Q${t}` }))} /></div>
      {tab === 'year' ? (
        <>
          <p className="mb-4 max-w-[60ch] text-[17px]">Your 2027, looked back on. Answer in December or whenever a thought arrives, in any order.{done > 0 && ` ${done} ${done === 1 ? 'goal is' : 'goals are'} complete.`}</p>
          <div className="grid gap-5 md:grid-cols-2 lg:gap-6">{YEAR_END.map((x) => <Card key={x.id} title={x.title}><Lines hideLabel label={x.title} rows={3} placeholder={x.hint} value={vision.yearEnd[x.id] ?? ''} onChange={(e) => update((d) => { d.vision.yearEnd[x.id] = e.target.value; })} /></Card>)}</div>
        </>
      ) : (
        <>
          {inQuarter.length > 0 && <p className="mb-4 text-[17px]">{inQuarter.filter((m) => m.doneOn).length} of {inQuarter.length} {inQuarter.length === 1 ? 'milestone' : 'milestones'} reached in this quarter. {inQuarter.some((m) => !m.doneOn) && 'The rest can take their time.'}</p>}
          <div className="grid gap-5 md:grid-cols-2 lg:gap-6">{ASK(q).map((x) => <Card key={x.id} title={x.title}><Lines hideLabel label={x.title} rows={4} placeholder={x.hint} value={answers[x.id]} onChange={(e) => update((d) => { (d.vision.reviews[tab] ??= { ...BLANK })[x.id] = e.target.value; })} /></Card>)}</div>
        </>
      )}
    </>
  );
}
