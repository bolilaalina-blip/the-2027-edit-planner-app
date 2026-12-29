import { useState } from 'react';
import { Bloom, GrowthBar, STAGE_NAMES, type Stage } from '@/components/bloom/Bloom';
import type { PotKind } from '@/components/bloom/parts';
import { LevelBadge, Seal } from '@/components/garden/Seal';
import { BADGES } from '@/data/badges';
import { DECOR } from '@/data/decor';
import { FLOWERS } from '@/data/flowers';
import { CheckLine } from '@/components/Check';
import { Banner } from '@/components/Banner';
import { SCENES } from '@/components/art/Scenes';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Field, Lines, Segmented, Select, Toggle } from '@/components/ui';
import { ThemePicker } from '@/features/settings/ThemePicker';

const SWATCHES = ['bg', 'paper', 'ink', 'accent', 'soft', 'leaf', 'petal', 'pot'];

export default function Kit() {
  const [stage, setStage] = useState<Stage>(5);
  const [resting, setResting] = useState(false);
  const [on, setOn] = useState(true);
  const [seg, setSeg] = useState<'mood' | 'habits' | 'tasks'>('mood');
  const [sheet, setSheet] = useState(false);
  const [done, setDone] = useState(true);

  return (
    <>
      <Banner over="UI kit" line="Every part of the planner, on one page." stat={{ value: FLOWERS.length, label: 'flowers' }} art="flower" action={<Button onClick={() => setSheet(true)}>Main button</Button>}>All the parts</Banner>
      <div className="banner mb-5 grid grid-cols-4 gap-4 rounded-[24px] p-5">{Object.entries(SCENES).map(([k, Scene]) => <Scene key={k} />)}</div>
      <div className="grid gap-5 md:grid-cols-2">
        <Card title="Bloom" className="md:col-span-2">
          <div className="grid items-center gap-5 md:grid-cols-2">
            <div className="grid place-items-center"><Bloom stage={stage} resting={resting} size={220} /></div>
            <div>
              <p className="font-display text-3xl" aria-live="polite">{STAGE_NAMES[stage]}</p>
              <p className="mb-3 text-muted">{resting ? 'Your bloom is waiting for you.' : `Stage ${stage + 1} of 6`}</p>
              <GrowthBar stage={stage} />
              <div className="mt-4 grid grid-cols-2 gap-2">
                {STAGE_NAMES.map((n, i) => <Button key={n} variant={i === stage ? 'primary' : 'outline'} aria-pressed={i === stage} className="px-2" onClick={() => setStage(i as Stage)}>{n}</Button>)}
              </div>
              <div className="mt-2"><Toggle label="Resting" checked={resting} onChange={setResting} /></div>
            </div>
          </div>
        </Card>
        <Card title="Twelve flowers" className="md:col-span-2">
          <ul className="space-y-6">{FLOWERS.map((f) => <li key={f.id} data-sheet><p className="font-display text-lg">{f.name}</p><div className="grid grid-cols-6 [&_svg]:h-auto [&_svg]:w-full">{STAGE_NAMES.map((n, i) => <Bloom key={n} flower={f.id} stage={i as Stage} still />)}</div></li>)}</ul>
        </Card>
        <Card title="Rare flowers and pots" className="md:col-span-2"><ul className="grid grid-cols-4 gap-2 sm:grid-cols-7 [&_svg]:h-auto [&_svg]:w-full">{DECOR.map((x) => x.kind === 'flower' ? <li key={x.id}><Bloom flower={x.plant} variety={x.plant === 'orchid' ? undefined : x.id} stage={5} still label={x.name} /></li> : x.kind === 'pot' ? <li key={x.id}><Bloom pot={x.id as PotKind} golden stage={5} still label={x.name} /></li> : null)}</ul></Card>
        <Card title="Seals" className="md:col-span-2"><div className="flex flex-wrap gap-3">{BADGES.map((b) => <Seal key={b.id} badge={b} size={72} />)}{[1, 2, 3, 4, 5, 6, 7].map((n) => <LevelBadge key={n} level={n} size={72} />)}</div></Card>
        <div className="md:col-span-2"><ThemePicker /></div>
        <Card title="Colour"><ul className="grid grid-cols-4 gap-3">{SWATCHES.map((s) => <li key={s} className="text-center text-[13px] text-muted"><span className="mx-auto mb-1 block h-12 w-12 rounded-full border border-line" style={{ background: `var(--${s})` }} />{s}</li>)}</ul></Card>
        <Card title="Type"><p className="font-display text-4xl">Gloock 0123</p><p className="mt-2 text-lg">Figtree for everything you read and tap.</p><p className="mt-1 text-sm text-muted">Small notes stay quiet.</p></Card>
        <Card title="Buttons"><div className="flex flex-wrap gap-2.5"><Button onClick={() => setSheet(true)}>Open a sheet</Button><Button variant="outline">Swap</Button><Button variant="quiet">Not today</Button><Button disabled>Unavailable</Button></div></Card>
        <Card title="Tasks"><ul><CheckLine text="Water the plant" done={done} onToggle={setDone} /></ul></Card>
        <Card title="Fields"><div className="space-y-4"><Field label="Name" placeholder="What should we call you?" hint="Only used to say hello." /><Select label="Currency"><option>€ Euro</option><option>£ Pound</option><option>$ Dollar</option><option>₴ Hryvnia</option><option>zł Złoty</option></Select></div></Card>
        <Card title="Choices"><div className="space-y-4"><Segmented label="Show" value={seg} onChange={setSeg} options={[{ id: 'mood', label: 'Mood' }, { id: 'habits', label: 'Habits' }, { id: 'tasks', label: 'Tasks' }]} /><Toggle label="Soft sounds" checked={on} onChange={setOn} /><Lines label="One line about today" placeholder="Write on the lines" rows={3} /></div></Card>
      </div>
      <Sheet open={sheet} onClose={() => setSheet(false)} title="A sheet">
        <p className="mb-5">It rises from the bottom on a phone and sits in the middle on a desktop.</p>
        <Button onClick={() => setSheet(false)}>Done</Button>
      </Sheet>
    </>
  );
}
