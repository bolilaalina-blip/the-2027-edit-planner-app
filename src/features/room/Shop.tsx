import { useState } from 'react';
import { Picture } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import { CLOTHES, THINGS, type OutfitId, type ThingId } from '@/data/shop';
import { buy, coinsOn, DAY_CAP, has, purse, shown, WORTH } from '@/lib/coins';
import { deviceToday } from '@/lib/dates';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import canopy from './shop/canopy.webp';
import cat from './shop/cat.webp';
import daisyrug from './shop/daisyrug.webp';
import denim from './shop/denim.webp';
import fur from './shop/fur.webp';
import gown from './shop/gown.webp';
import gramophone from './shop/gramophone.webp';
import lanterns from './shop/lanterns.webp';
import moonlamp from './shop/moonlamp.webp';
import peonies from './shop/peonies.webp';
import pouf from './shop/pouf.webp';
import robe from './shop/robe.webp';
import shellchair from './shop/shellchair.webp';

const STILL: Record<ThingId | OutfitId, string> = { canopy, cat, daisyrug, denim, fur, gown, gramophone, lanterns, moonlamp, peonies, pouf, robe, shellchair };

function Item({ id, name, note, price, wear }: { id: ThingId | OutfitId; name: string; note: string; price: number; wear?: boolean }) {
  const nest = useData((d) => d.nest);
  const worn = useData((d) => d.settings.me.outfit) === id;
  const mine = has(nest, id);
  const short = price - purse(nest);
  const outfit = useData((d) => d.settings.me.outfit);
  const take = () => {
    let ok = false;
    update((d) => { ok = buy(d, id, price); if (ok && wear) d.settings.me.outfit = id as OutfitId; });
    if (ok) toast(wear ? `${name}: on you now` : `${name}: in your room`, () => update((d) => { delete d.nest.bought[id]; d.nest.away = d.nest.away.filter((x) => x !== id); if (wear && d.settings.me.outfit === id) d.settings.me.outfit = outfit; }));
  };
  const put = () => update((d) => { d.nest.away = shown(d.nest, id) ? [...d.nest.away, id] : d.nest.away.filter((x) => x !== id); });
  const small = 'mt-auto w-full px-2! text-[15px]';
  return (
    <li className="flex min-w-0 flex-col rounded-card bg-bg p-2.5 text-center shadow-card">
      <img src={STILL[id]} alt="" width="320" height="320" loading="lazy" className="mx-auto h-auto w-full max-w-[150px]" />
      <span className="mt-1 font-display text-lg leading-tight">{name}</span>
      <span className="mt-0.5 mb-2.5 text-sm text-muted">{note}</span>
      {!mine && short > 0 && <span className="mt-auto flex min-h-11 items-center justify-center gap-1.5 text-[15px]"><Picture name="coin" size={22} />{price}<span className="text-muted">, {short} to go</span></span>}
      {!mine && short <= 0 && <Button className={small} onClick={take}>Get it for {price}<span className="sr-only"> coins: {name}</span></Button>}
      {mine && !wear && <Button variant="outline" className={small} onClick={put}>{shown(nest, id) ? 'Put away' : 'Bring back'}<span className="sr-only">: {name}</span></Button>}
      {mine && wear && <Button variant="outline" className={small} disabled={worn} onClick={() => update((d) => { d.settings.me.outfit = id as OutfitId; })}>{worn ? 'On you now' : 'Wear it'}<span className="sr-only">: {name}</span></Button>}
    </li>
  );
}

/** Coins come from small steps. Nothing here is needed, and nothing is ever taken away. */
export function Shop({ onClose }: { onClose: () => void }) {
  const nest = useData((d) => d.nest);
  const [tab, setTab] = useState<'room' | 'wear'>('room');
  const today = coinsOn(nest.coins[deviceToday()]);
  return (
    <Sheet open onClose={onClose} title="The little shop">
      <p className="flex items-center gap-2"><Picture name="coin" size={30} /><span className="font-display text-[26px] leading-none">{purse(nest)}</span><span>{purse(nest) === 1 ? 'coin' : 'coins'}</span><span className="ml-auto text-sm text-muted">{today} of {DAY_CAP} today</span></p>
      <p className="mt-2 mb-3 text-[15px] text-muted">A task brings {WORTH.task}, a habit {WORTH.habit}, a ritual {WORTH.care}, something at home {WORTH.home}, and saving money {WORTH.jar} once a day.</p>
      <div role="group" aria-label="What to see" className="mb-3 flex gap-2">{([['room', 'For the room'], ['wear', 'To wear']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="min-h-11 flex-1 rounded-full border border-control px-3 text-[15px] hover:bg-soft aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent">{label}</button>)}</div>
      <ul className="grid grid-cols-2 gap-3">{tab === 'room' ? THINGS.map((t) => <Item key={t.id} {...t} />) : CLOTHES.map((t) => <Item key={t.id} {...t} wear />)}</ul>
      <Button variant="outline" className="mt-4 w-full" onClick={onClose}>Back to the room</Button>
    </Sheet>
  );
}
