import { Seal } from '@/components/garden/Seal';
import { BADGES, factsOf } from '@/data/badges';
import { MONTHS, clampToYear, parts } from '@/lib/dates';
import { openBook } from '@/lib/play';
import { useStore } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

/** Earned seals first, newest at the front. The others show their outline and a hint. */
export function Seals() {
  const data = useStore((s) => s.data);
  const today = clampToYear(useDeviceToday());
  const facts = factsOf(openBook(data, today));
  const { badges } = data.play;
  const earned = BADGES.filter((b) => badges[b.id]).sort((a, b) => badges[b.id]!.localeCompare(badges[a.id]!));
  const locked = BADGES.filter((b) => !badges[b.id]).map((b) => ({ b, n: Math.min(b.goal, Math.floor(b.count(facts))) })).sort((x, y) => y.n / y.b.goal - x.n / x.b.goal);
  const grid = 'grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-4';
  return (
    <div className="space-y-7">
      <section aria-labelledby="earned">
        <h2 id="earned" className="mb-3 font-display text-[21px]">Yours: {earned.length} of {BADGES.length}</h2>
        {earned.length ? <ul className={grid}>{earned.map((b) => { const p = parts(badges[b.id]!); return (
          <li key={b.id} className="grid content-start justify-items-center rounded-card bg-paper px-2 pt-4 pb-3.5 text-center shadow-card">
            <Seal badge={b} size={92} /><h3 className="mt-2 font-display text-lg leading-tight">{b.name}</h3><p className="mt-0.5 text-sm text-balance text-muted">{b.hint}</p><p className="mt-1 text-[13px] text-muted">{p.d} {MONTHS[p.m - 1]}</p>
          </li>); })}</ul> : <p className="text-muted">The first one comes with your first entry of the year.</p>}
      </section>
      {locked.length > 0 && (
        <section aria-labelledby="locked">
          <h2 id="locked" className="mb-3 font-display text-[21px]">Still to find</h2>
          <ul className={grid}>{locked.map(({ b, n }) => (
            <li key={b.id} className="grid content-start justify-items-center rounded-card border border-dashed border-control/60 px-2 pt-4 pb-3.5 text-center">
              <Seal badge={b} size={76} locked /><h3 className="mt-2 font-display text-lg leading-tight">{b.name}</h3><p className="mt-0.5 text-sm text-balance text-muted">{b.hint}</p>{n > 0 && b.goal > 1 && <p className="mt-1 text-[13px] font-semibold">{n} of {b.goal}</p>}
            </li>
          ))}</ul>
        </section>
      )}
    </div>
  );
}
