import { useState } from 'react';
import { Progress } from '@/components/garden/Progress';
import { Button } from '@/components/ui';
import { formatMoney, parseMoney, planFor, typed } from '@/lib/money';
import { update, useData } from '@/state/store';
import { Amount } from './Amount';

/** One number for the month. It carries over until it is changed. */
export function PlanBar({ month, spent }: { month: string; spent: number }) {
  const plan = useData((d) => planFor(d.money, month));
  const cur = useData((d) => d.settings.currency);
  const [text, setText] = useState<string | null>(null);
  const cents = parseMoney(text ?? '');
  if (text !== null || !plan) {
    return (
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (cents) { update((d) => { d.money.plans[month] = cents; }); setText(null); } }}>
        <Amount label="I would like to spend about" value={text ?? ''} onChange={setText} bad={!!text?.trim() && !cents} />
        <div className="flex gap-2.5"><Button type="submit" disabled={!cents}>Set the plan</Button>{plan > 0 && <Button variant="quiet" onClick={() => setText(null)}>Cancel</Button>}</div>
      </form>
    );
  }
  const left = plan - spent;
  return (
    <>
      <div className="flex items-baseline justify-between gap-3"><p><span className="font-semibold">{formatMoney(spent, cur)}</span> <span className="text-muted">of {formatMoney(plan, cur)}</span></p><Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setText(typed(plan))}>Change</Button></div>
      <Progress label="Spent from the plan" value={spent} max={plan} />
      <p className="mt-2 text-[15px] text-muted">{left >= 0 ? `${formatMoney(left, cur)} left in the plan.` : `${formatMoney(-left, cur)} over the plan. Plans can change, too.`}</p>
    </>
  );
}
