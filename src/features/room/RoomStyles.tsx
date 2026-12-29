import { useId } from 'react';
import type { RoomStyle } from '@/lib/model';
import { update, useData } from '@/state/store';
import academia from './stills/academia.webp';
import boho from './stills/boho.webp';
import cozy from './stills/cozy.webp';
import japanese from './stills/japanese.webp';
import paris from './stills/paris.webp';

export const ROOMS: { id: RoomStyle; label: string; note: string; still: string }[] = [
  { id: 'paris', label: 'Paris', note: 'Panelled walls and plum velvet', still: paris },
  { id: 'academia', label: 'Dark academia', note: 'Leather, gold frames and old books', still: academia },
  { id: 'cozy', label: 'Cozy', note: 'String lights and soft wool', still: cozy },
  { id: 'japanese', label: 'Japanese', note: 'Tatami, paper screens and blossom', still: japanese },
  { id: 'boho', label: 'Boho chic', note: 'Rattan, terracotta and plants', still: boho },
];
export const roomOf = (id: RoomStyle) => ROOMS.find((r) => r.id === id)!;

/** Five bedrooms. The things and what they open stay the same in each of them. */
export function RoomStyles() {
  const style = useData((d) => d.settings.roomStyle);
  const name = useId();
  return (
    <fieldset>
      <legend className="sr-only">Bedroom style</legend>
      <div className="grid grid-cols-2 gap-3">
        {ROOMS.map((r) => (
          <label key={r.id} className="relative flex flex-col rounded-card bg-bg p-2.5 text-center shadow-card last:odd:col-span-2 has-checked:bg-soft has-checked:outline-3 has-checked:outline-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent">
            <input type="radio" name={name} checked={style === r.id} onChange={() => update((d) => { d.settings.roomStyle = r.id; })} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
            <img src={r.still} alt="" width="900" height="866" loading="lazy" className="mx-auto h-auto w-full max-w-[190px]" />
            <span className="mt-1 font-display text-lg leading-tight">{r.label}</span>
            <span className="mt-0.5 text-sm text-muted">{r.note}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
