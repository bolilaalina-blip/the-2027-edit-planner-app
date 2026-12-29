import { useState } from 'react';
import { Picture } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { Button, Field } from '@/components/ui';
import { CARE_ICONS, newId, type Ritual } from '@/lib/model';
import { update } from '@/state/store';
import { toast } from '@/state/ui';

const NAMES: Record<Ritual['icon'], string> = { cup: 'Cup', candle: 'Candle', book: 'Book', moon: 'Moon', bloom: 'Flower', walk: 'Steps', bath: 'Bath', music: 'Music', leaf: 'Leaf', wellbeing: 'Heart', notes: 'Page', sun: 'Sun' };

export function RitualSheet({ ritual, onClose }: { ritual?: Ritual; onClose: () => void }) {
  const [name, setName] = useState(ritual?.name ?? '');
  const [note, setNote] = useState(ritual?.note ?? '');
  const [icon, setIcon] = useState<Ritual['icon']>(ritual?.icon ?? 'wellbeing');
  const save = () => {
    const next = { name: name.trim(), note: note.trim(), icon };
    update((d) => {
      const r = d.care.rituals.find((x) => x.id === ritual?.id);
      if (r) Object.assign(r, next);
      else d.care.rituals.push({ id: newId(), ...next });
    });
    onClose();
  };
  const remove = () => {
    const id = ritual!.id;
    let at = 0;
    update((d) => { at = d.care.rituals.findIndex((x) => x.id === id); d.care.rituals = d.care.rituals.filter((x) => x.id !== id); });
    toast('Taken off your tray', () => update((d) => { d.care.rituals.splice(at, 0, ritual!); }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={ritual ? 'Edit ritual' : 'New ritual'}>
      <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) save(); }} className="space-y-4">
        <Field label="What is it?" placeholder="A long bath" value={name} maxLength={40} required onChange={(e) => setName(e.target.value)} />
        <Field label="A small note (optional)" placeholder="With the good salts" value={note} maxLength={60} onChange={(e) => setNote(e.target.value)} />
        <div role="group" aria-label="Icon" className="grid grid-cols-6 gap-1.5">
          {CARE_ICONS.map((i) => <button key={i} type="button" aria-label={NAMES[i]} aria-pressed={icon === i} onClick={() => setIcon(i)} className="grid h-13 place-items-center rounded-control border border-transparent aria-pressed:border-control aria-pressed:bg-soft"><Picture name={i} size={32} /></button>)}
        </div>
        <div className="flex justify-between gap-2.5 pt-1">
          {ritual ? <Button variant="danger" onClick={remove}>Remove</Button> : <span />}
          <Button type="submit" disabled={!name.trim()}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
