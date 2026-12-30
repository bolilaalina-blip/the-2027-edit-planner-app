import { useEffect, useId, useState, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { Button, Field, Segmented } from '@/components/ui';
import { EYE_TONES, GLASSES_NAMES, HAIR_NAMES, HAIR_TONES, OUTFIT_NAMES, SHAPE_NAMES, SKINS } from '@/data/me';
import { has } from '@/lib/coins';
import { EYE_COLORS, GLASSES, HAIR_COLORS, HAIRS, OUTFITS, SHAPES, SHOP_OUTFITS, type Me } from '@/lib/model';
import { update, useData } from '@/state/store';

type Tab = 'me' | 'hair' | 'face' | 'outfit';
const TABS: { id: Tab; label: string }[] = [{ id: 'me', label: 'Me' }, { id: 'hair', label: 'Hair' }, { id: 'face', label: 'Face' }, { id: 'outfit', label: 'Outfit' }];
const set = (part: Partial<Me>) => update((d) => { Object.assign(d.settings.me, part); });
const any = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
const HIT = 'absolute inset-0 cursor-pointer appearance-none outline-none';
const RING = 'has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent';

const Group = ({ label, children }: { label: string; children: ReactNode }) => <fieldset className="mt-4"><legend className="mb-1.5 text-[15px] font-medium">{label}</legend>{children}</fieldset>;

function Words<T extends string>({ label, list, names, value, onPick }: { label: string; list: readonly T[]; names: Record<T, string>; value: T; onPick: (v: T) => void }) {
  const name = useId();
  return (
    <Group label={label}>
      <div className="flex flex-wrap gap-2">
        {list.map((id) => <label key={id} className={`relative flex min-h-11 items-center rounded-full border border-control px-3.5 text-[15px] has-checked:border-accent has-checked:bg-accent has-checked:text-on-accent ${RING}`}><input type="radio" name={name} checked={value === id} onChange={() => onPick(id)} className={HIT} />{names[id]}</label>)}
      </div>
    </Group>
  );
}

function Tones<T extends string | number>({ label, list, value, onPick }: { label: string; list: { id: T; color: string; name: string }[]; value: T; onPick: (v: T) => void }) {
  const name = useId();
  return (
    <Group label={label}>
      <div className="flex flex-wrap gap-x-1.5 gap-y-1">
        {list.map((x) => (
          <label key={x.id} title={x.name} className={`relative grid h-11 w-11 place-items-center rounded-full has-checked:outline-3 has-checked:-outline-offset-1 has-checked:outline-accent ${RING}`}>
            <input type="radio" name={name} aria-label={x.name} checked={value === x.id} onChange={() => onPick(x.id)} className={HIT} />
            <span aria-hidden="true" className="h-8.5 w-8.5 rounded-full border border-ink/20" style={{ background: x.color }} />
          </label>
        ))}
      </div>
    </Group>
  );
}

/** Everything about the figure in the room. Only a few outfits wait in the shop. */
export function Mirror({ onFace, named = true }: { onFace: (close: boolean) => void; /** The name can be written here too. */ named?: boolean }) {
  const me = useData((d) => d.settings.me);
  const name = useData((d) => d.settings.name);
  const nest = useData((d) => d.nest);
  // What is in the wardrobe: everything but the clothes that still hang in the shop
  const wardrobe = OUTFITS.filter((o) => o === me.outfit || !(SHOP_OUTFITS as readonly string[]).includes(o) || has(nest, o));
  const [tab, setTab] = useState<Tab>('me');
  const near = tab === 'hair' || tab === 'face';
  // Only when it changes: the room is already looking at the whole figure when the mirror opens
  const [was, setWas] = useState(false);
  useEffect(() => { if (near !== was) { setWas(near); onFace(near); } }, [near, was, onFace]);
  const surprise = () => set({ hair: any(HAIRS), hairColor: any(HAIR_COLORS), eyes: any(EYE_COLORS), outfit: any(wardrobe), glasses: Math.random() < 0.6 ? 'none' : any(GLASSES) });
  return (
    <div>
      <div className="[&_legend]:sr-only"><Segmented label="What to change" value={tab} options={TABS} onChange={setTab} /></div>
      {tab === 'me' && (
        <>
          {named && <div className="mt-4"><Field label="Name" value={name} maxLength={40} autoComplete="given-name" onChange={(e) => update((d) => { d.settings.name = e.target.value; })} /></div>}
          <Words label="Figure" list={SHAPES} names={SHAPE_NAMES} value={me.shape} onPick={(shape) => set({ shape })} />
          <Tones label="Skin" list={SKINS.map((color, i) => ({ id: (i + 1) as Me['skin'], color, name: `Skin tone ${i + 1} of ${SKINS.length}, from light to deep` }))} value={me.skin} onPick={(skin) => set({ skin })} />
          <Button variant="outline" className="mt-5" onClick={surprise}><Icon name="swap" size={18} />Surprise me</Button>
        </>
      )}
      {tab === 'hair' && (
        <>
          <Words label="Hairstyle" list={HAIRS} names={HAIR_NAMES} value={me.hair} onPick={(hair) => set({ hair })} />
          <Tones label={me.hair === 'scarf' ? 'Colour of the scarf' : 'Hair colour'} list={HAIR_COLORS.map((id) => ({ id, color: HAIR_TONES[id][0], name: HAIR_TONES[id][1] }))} value={me.hairColor} onPick={(hairColor) => set({ hairColor })} />
        </>
      )}
      {tab === 'face' && (
        <>
          <Tones label="Eyes" list={EYE_COLORS.map((id) => ({ id, color: EYE_TONES[id][0], name: EYE_TONES[id][1] }))} value={me.eyes} onPick={(eyes) => set({ eyes })} />
          <Words label="Glasses" list={GLASSES} names={GLASSES_NAMES} value={me.glasses} onPick={(glasses) => set({ glasses })} />
        </>
      )}
      {tab === 'outfit' && <Words label="Outfit" list={wardrobe} names={OUTFIT_NAMES} value={me.outfit} onPick={(outfit) => set({ outfit })} />}
      <p className="mt-4 text-sm text-muted">Everything goes with everything. Drag sideways to turn around.</p>
    </div>
  );
}
