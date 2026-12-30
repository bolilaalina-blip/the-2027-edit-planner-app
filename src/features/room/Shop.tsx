import { useState } from 'react';
import { Coin } from '@/components/Coin';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import { CLOTHES, THINGS, type OutfitId, type ShelfId, type ThingId } from '@/data/shop';
import { bring, buy, coinsOn, DAY_CAP, has, purse, shown, WORTH } from '@/lib/coins';
import { deviceToday } from '@/lib/dates';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

/** The small pictures, by name. */
const STILL = Object.fromEntries(Object.entries(import.meta.glob<string>('./shop/*.webp', { eager: true, import: 'default' })).map(([path, src]) => [path.slice(7, -5), src]));

function Item({ id, name, note, price, wear }: { id: ThingId | OutfitId; name: string; note: string; price: number; wear?: boolean }) {
  const nest = useData((d) => d.nest);
  const worn = useData((d) => d.settings.me.outfit) === id;
  const mine = has(nest, id);
  const short = price - purse(nest);
  const outfit = useData((d) => d.settings.me.outfit);
  const take = () => {
    let ok = false;
    update((d) => { ok = buy(d, id, price); if (ok && wear) d.settings.me.outfit = id as OutfitId; });
    if (ok) toast(wear ? `${name}: on you now` : `${name}: in your room`, () => update((d) => { delete d.nest.bought[id]; d.nest.away = nest.away; if (wear && d.settings.me.outfit === id) d.settings.me.outfit = outfit; }));
  };
  const put = () => update((d) => { if (shown(d.nest, id)) d.nest.away.push(id); else bring(d, id); });
  const small = 'mt-auto w-full px-2! text-[15px]';
  return (
    <li className="flex min-w-0 flex-col rounded-card bg-bg p-2.5 text-center shadow-card">
      <img src={STILL[id]} alt="" width="320" height="320" loading="lazy" className="mx-auto h-auto w-full max-w-[150px]" />
      <span className="mt-1 font-display text-lg leading-tight">{name}</span>
      <span className="mt-0.5 mb-2.5 text-sm text-muted">{note}</span>
      {!mine && short > 0 && <span className="mt-auto flex min-h-11 items-center justify-center gap-1.5 text-[15px]"><Coin size={22} /><span>{price}<span className="text-muted">, {short} to go</span></span></span>}
      {!mine && short <= 0 && <Button className={small} onClick={take}>Get it for {price}<span className="sr-only"> coins: {name}</span></Button>}
      {mine && !wear && <Button variant="outline" className={small} onClick={put}>{shown(nest, id) ? 'Put away' : 'Bring back'}<span className="sr-only">: {name}</span></Button>}
      {mine && wear && <Button variant="outline" className={small} disabled={worn} onClick={() => update((d) => { d.settings.me.outfit = id as OutfitId; })}>{worn ? 'On you now' : 'Wear it'}<span className="sr-only">: {name}</span></Button>}
    </li>
  );
}

/** Coins come from small steps. Nothing here is needed, and nothing is ever taken away. */
export function Shop({ onClose }: { onClose: () => void }) {
  const nest = useData((d) => d.nest);
  const [tab, setTab] = useState<ShelfId | 'wear'>('decor');
  const today = coinsOn(nest.coins[deviceToday()]);
  return (
    <Sheet open onClose={onClose} title="The little shop">
      <p className="flex items-center gap-2"><Coin size={30} /><span className="font-display text-[26px] leading-none">{purse(nest)}</span><span>{purse(nest) === 1 ? 'coin' : 'coins'}</span><span className="ml-auto text-sm text-muted">{today} of {DAY_CAP} today</span></p>
      <p className="mt-2 mb-3 text-[15px] text-muted">A task brings {WORTH.task}, a habit {WORTH.habit}, a ritual {WORTH.care}, something at home {WORTH.home}, a bingo square {WORTH.bingo}, and saving money {WORTH.jar} once a day.</p>
      <div role="group" aria-label="What to see" className="mb-3 grid grid-cols-2 gap-2">{([['decor', 'Little things'], ['furniture', 'Furniture'], ['pets', 'Company'], ['wear', 'To wear']] as const).map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="min-h-11 rounded-full border border-control px-3 text-[15px] hover:bg-soft aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent">{label}</button>)}</div>
      <ul className="grid grid-cols-2 gap-3">{tab === 'wear' ? CLOTHES.map((t) => <Item key={t.id} {...t} wear />) : THINGS.filter((t) => t.shelf === tab).map((t) => <Item key={t.id} {...t} />)}</ul>
      <Button variant="outline" className="mt-4 w-full" onClick={onClose}>Back to the room</Button>
    </Sheet>
  );
}
