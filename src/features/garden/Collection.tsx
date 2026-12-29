import { useId, useState, type ReactNode } from 'react';
import { Bloom } from '@/components/bloom/Bloom';
import { Pot, type PotKind } from '@/components/bloom/parts';
import { MonthBloom, monthFlower } from '@/components/garden/MonthBloom';
import { Icon } from '@/components/Icon';
import { Button, Card, Select } from '@/components/ui';
import { badgeById } from '@/data/badges';
import { DECOR, DECOR_KINDS, decorById, type Decor } from '@/data/decor';
import { flowerOf } from '@/data/flowers';
import { MONTHS, clampToYear, parts } from '@/lib/dates';
import { lookOf } from '@/lib/play';
import type { Settings } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';
import { FrameArt } from './FrameArt';

const keyOf = (m: number) => `2027-${String(m).padStart(2, '0')}`;
export const howTo = ({ from }: Decor) => ('level' in from ? `Level ${from.level}` : 'badge' in from ? `Seal: ${badgeById(from.badge)!.name}` : 'A weekly challenge');

export function Collection() {
  const play = useData((d) => d.play);
  return (
    <div className="space-y-7">
      <Dresser />
      {DECOR_KINDS.map((k) => {
        const items = DECOR.filter((x) => x.kind === k.id);
        return (
          <section key={k.id} aria-labelledby={`d-${k.id}`}>
            <h2 id={`d-${k.id}`} className="font-display text-[21px]">{k.title}</h2>
            <p className="mb-3 text-muted">{k.line}</p>
            <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:gap-4 xl:grid-cols-6">{items.map((x) => <Item key={x.id} x={x} owned={play.owned.includes(x.id)} />)}</ul>
          </section>
        );
      })}
    </div>
  );
}

function Item({ x, owned }: { x: Decor; owned: boolean }) {
  const wear = useData((d) => d.play.wear);
  const theme = useData((d) => d.settings.theme);
  const on = x.kind === 'theme' ? theme === x.id : x.kind === 'frame' ? wear.frame === x.id : wear.ink === x.id;
  const use = () => update((d) => {
    if (x.kind === 'theme') d.settings.theme = on ? 'cranberry' : (x.id as Settings['theme']);
    else if (x.kind === 'frame' || x.kind === 'ink') { if (on) delete d.play.wear[x.kind]; else d.play.wear[x.kind] = x.id; }
  });
  return (
    <li className={`flex flex-col items-center rounded-card px-2 pt-3 pb-3 text-center ${owned ? 'bg-paper shadow-card' : 'border border-dashed border-control/60'}`}>
      <div aria-hidden="true" className={`grid h-28 w-full place-items-center overflow-hidden rounded-control ${owned ? '' : 'opacity-60'}`}><Preview x={x} /></div>
      <h3 className="mt-1.5 leading-tight font-medium">{x.name}</h3>
      {!owned ? <p className="mt-1 flex items-center gap-1 text-[13px] text-muted"><Icon name="lock" size={14} />{howTo(x)}</p>
        : x.kind === 'flower' || x.kind === 'pot' ? <p className="mt-1 text-[13px] font-semibold text-accent">{x.month ? `Yours, for ${MONTHS[x.month - 1]}` : 'Yours'}</p>
        : <Button variant={on ? 'primary' : 'outline'} aria-pressed={on} className="mt-2 px-4 text-[15px]" onClick={use}>{on ? 'In use' : 'Use'}<span className="sr-only"> {x.name}</span></Button>}
    </li>
  );
}

function Preview({ x }: { x: Decor }): ReactNode {
  const small = 'h-28 [&_svg]:h-full [&_svg]:w-auto';
  switch (x.kind) {
    case 'flower': return <div className={small}><Bloom flower={x.plant} variety={x.plant === 'orchid' ? undefined : x.id} stage={5} still label="" /></div>;
    case 'pot': return <svg viewBox="36 122 88 72" className="h-24" data-pot={x.id}><Pot kind={x.id as PotKind} /></svg>;
    case 'frame': return <FrameArt id={x.id} />;
    case 'theme': return <div data-look={x.id} className="dotted grid h-24 w-full max-w-[140px] place-items-center rounded-control [&_svg]:h-20 [&_svg]:w-auto"><Bloom stage={5} still label="" /></div>;
    case 'ink': return x.id === 'margin' ? <span className="-rotate-4 font-script text-[36px] leading-none text-accent">no rush</span>
      : x.id === 'swash' ? <span className="relative font-display text-[28px]">Today<svg viewBox="0 0 200 14" preserveAspectRatio="none" fill="none" stroke="var(--accent)" strokeWidth="2.4" strokeLinecap="round" className="absolute -bottom-2 left-0 h-2.5 w-full"><path d="M3 8C40 2 86 3 122 6S182 9 197 4M30 12C70 7 120 9 158 11" vectorEffect="non-scaling-stroke" /></svg></span>
      : <svg viewBox="0 0 44 40" fill="none" stroke="var(--accent)" strokeWidth="1.800" strokeLinecap="round" strokeLinejoin="round" className="h-16"><path d="M12 12l3 6 6 1-5 4 1 6-5-3-6 3 1-6-4-5 6-1zM32 6q1 5 5 5-4 1-5 5-1-4-5-5 4 0 5-5M31 26c-5-5 2-7 3-3 2-4 8-1 3 4l-3 3z" /></svg>;
  }
}

/** Chooses the flower and the pot of one month. */
function Dresser() {
  const play = useData((d) => d.play);
  const now = parts(clampToYear(useDeviceToday())).m;
  const [m, setM] = useState(now);
  const month = keyOf(m);
  const look = lookOf(play, month);
  const own = play.owned.map(decorById).filter((x): x is Decor => !!x);
  const flowers = own.filter((x) => x.kind === 'flower' && (!x.month || x.month === m));
  const pots = own.filter((x) => x.kind === 'pot');
  const set = (part: 'flowers' | 'pots', id: string) => update((d) => { if (id) d.play.wear[part][month] = id; else delete d.play.wear[part][month]; });
  const everywhere = () => {
    const was = play.wear.pots;
    update((d) => { d.play.wear.pots = look.pot ? Object.fromEntries(MONTHS.map((_, i) => [keyOf(i + 1), look.pot!])) : {}; });
    toast('Same pot for every month', () => update((d) => { d.play.wear.pots = was; }));
  };
  return (
    <Card title="Dress a month">
      <div className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)]">
        <div className="mx-auto w-36 md:w-44 [&_svg]:h-auto [&_svg]:w-full"><MonthBloom month={month} stage={5} /><p className="mt-1 text-center font-display text-lg leading-tight">{monthFlower(play, month).name}</p></div>
        <div className="space-y-4">
          <div className="max-w-[280px]"><Select label="Month" value={m} onChange={(e) => setM(Number(e.target.value))}>{MONTHS.map((n, i) => <option key={n} value={i + 1}>{n}</option>)}</Select></div>
          <Choice label="Flower" value={look.flower?.id ?? ''} onChange={(id) => set('flowers', id)} options={[{ id: '', name: flowerOf(m).name }, ...flowers]} />
          <Choice label="Pot" value={look.pot ?? ''} onChange={(id) => set('pots', id)} options={[{ id: '', name: 'Everyday' }, ...pots]} />
          {pots.length > 0 && <Button variant="outline" onClick={everywhere}>Use this pot for every month</Button>}
          {!flowers.length && !pots.length && <p className="text-muted">Your first extra pot comes with level 2.</p>}
        </div>
      </div>
    </Card>
  );
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: { id: string; name: string }[]; onChange: (id: string) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-[15px] font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.id} className="relative flex min-h-11 items-center rounded-full border border-control bg-paper px-4 text-[15px] has-checked:border-accent has-checked:bg-soft has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none" />{o.name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
