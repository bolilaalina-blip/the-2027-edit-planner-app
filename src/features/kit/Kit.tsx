import { useState, type ReactNode } from 'react';
import { Bloom, STAGE_NAMES, type Stage } from '@/components/bloom/Bloom';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Stamp } from '@/components/Stamp';
import { Button, Card, Field, NoteCard, RuledArea, Segmented, Select, Toggle } from '@/components/ui';
import { ThemePicker } from '@/features/settings/ThemePicker';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mt-14"><h2 className="mb-5 border-b border-accent pb-2 font-display text-[28px]">{title}</h2>{children}</section>;
}

const SWATCHES = ['bg', 'paper', 'ink', 'accent', 'cherry', 'line', 'blush', 'olive'];

export default function Kit() {
  const [stage, setStage] = useState<Stage>(5);
  const [resting, setResting] = useState(false);
  const [on, setOn] = useState(true);
  const [seg, setSeg] = useState<'mood' | 'habits' | 'work'>('mood');
  const [sheet, setSheet] = useState(false);
  const [stamps, setStamps] = useState([true, true, false, true, false, false, false]);

  return (
    <>
      <h1 className="font-display text-[56px] leading-none tracking-[-0.02em] md:text-[96px]">UI kit</h1>
      <p className="mt-4 font-serif text-2xl text-muted italic">Every part of the issue, on one page.</p>

      <Block title="Bloom">
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div className="grid place-items-center"><Bloom stage={stage} resting={resting} size={230} /></div>
          <div>
            <p className="font-display text-4xl" aria-live="polite">{STAGE_NAMES[stage]}</p>
            <p className="mb-4 font-serif text-xl text-muted italic">{resting && stage > 2 ? 'Your bloom is waiting for you.' : `Stage ${stage + 1} of 6`}</p>
            <div className="grid grid-cols-2 gap-2">
              {STAGE_NAMES.map((n, i) => <Button key={n} variant={i === stage ? 'primary' : 'outline'} aria-pressed={i === stage} className="px-2" onClick={() => setStage(i as Stage)}>{n}</Button>)}
            </div>
            <div className="mt-3"><Toggle label="Resting" checked={resting} onChange={setResting} /></div>
          </div>
        </div>
      </Block>

      <Block title="Stamps">
        <div className="flex max-w-[420px] justify-between">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
            <div key={d} className="text-center text-[13px] text-muted">{d}<Stamp label={`Morning walk, ${d}`} checked={stamps[i]!} onChange={(v) => setStamps((s) => s.map((x, j) => (j === i ? v : x)))} /></div>
          ))}
        </div>
      </Block>

      <Block title="Themes"><ThemePicker /></Block>

      <Block title="Colour">
        <ul className="grid grid-cols-4 gap-3 md:grid-cols-8">
          {SWATCHES.map((s) => <li key={s} className="text-[13px] text-muted"><span className="mb-1 block h-16 border border-line" style={{ background: `var(--${s})` }} />{s}</li>)}
        </ul>
      </Block>

      <Block title="Type">
        <p className="font-display text-6xl tracking-[-0.02em]">Bodoni 0123</p>
        <p className="mt-3 font-serif text-3xl italic">Cormorant for the quiet lines</p>
        <p className="mt-3">DM Sans for everything you read and tap.</p>
        <p className="mt-2 font-pen text-2xl text-cherry">Caveat, in pen, sparingly</p>
      </Block>

      <Block title="Buttons">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setSheet(true)}>Open a sheet</Button>
          <Button variant="outline">Swap</Button>
          <Button variant="quiet">Not today</Button>
          <Button disabled>Unavailable</Button>
        </div>
      </Block>

      <Block title="Fields">
        <div className="grid gap-7 md:grid-cols-2">
          <Field label="Name" placeholder="What should we call you?" hint="Only used to say hello." />
          <Select label="Currency"><option>€ Euro</option><option>£ Pound</option><option>$ Dollar</option><option>₴ Hryvnia</option><option>zł Złoty</option></Select>
          <Segmented label="Show" value={seg} onChange={setSeg} options={[{ id: 'mood', label: 'Mood' }, { id: 'habits', label: 'Habits' }, { id: 'work', label: 'Tasks' }]} />
          <Toggle label="Soft sounds" checked={on} onChange={setOn} />
        </div>
      </Block>

      <Block title="Paper">
        <div className="grid gap-6 md:grid-cols-2">
          <Card title="A card"><p>Thin shadow, square corners, plenty of margin.</p></Card>
          <NoteCard tilt={0.3}><RuledArea label="One line about today" placeholder="Write on the lines" /></NoteCard>
        </div>
      </Block>

      <Block title="Care">
        <ul className="flex flex-wrap gap-8">
          {([['drop', 'Water', 'tasks'], ['sun', 'Sun', 'habits'], ['leaf', 'Nutrients', 'rest and reflection']] as const).map(([i, n, t]) => <li key={n} className="flex items-center gap-3"><span className="text-accent"><Icon name={i} size={28} /></span><span>{n}<span className="block font-serif text-[17px] text-muted italic">{t}</span></span></li>)}
        </ul>
      </Block>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="A sheet">
        <p className="mb-5">It rises from the bottom on a phone and sits in the middle on a desktop.</p>
        <Button onClick={() => setSheet(false)}>Done</Button>
      </Sheet>
    </>
  );
}
