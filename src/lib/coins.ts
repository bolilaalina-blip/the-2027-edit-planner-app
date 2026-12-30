import { THINGS, thingById } from '@/data/shop';
import type { ISODate } from './dates';
import type { AppData, Nest } from './model';

/** What a tick is worth. */
export const WORTH = { task: 5, habit: 8, care: 4, home: 5, jar: 5, bingo: 10 } as const;
export const DAY_CAP = 60;
type Source = keyof typeof WORTH;
/** `source:id`, with the day behind it for things that come back. */
export type CoinKey = `${Source}:${string}`;

/** One day in coins. Putting money away counts once, however many times it is done. */
export function coinsOn(keys: string[] = []) {
  let sum = 0;
  let jar = false;
  for (const k of keys) { const s = k.slice(0, k.indexOf(':')) as Source; if (s === 'jar') jar = true; else sum += WORTH[s] ?? 0; }
  return Math.min(DAY_CAP, sum + (jar ? WORTH.jar : 0));
}

export function earn(d: AppData, key: CoinKey, today: ISODate) {
  const days = d.nest.coins;
  if (Object.values(days).some((keys) => keys.includes(key))) return;
  (days[today] ??= []).push(key);
}
export function takeBack(d: AppData, key: CoinKey) {
  for (const [day, keys] of Object.entries(d.nest.coins)) {
    if (!keys.includes(key)) continue;
    d.nest.coins[day] = keys.filter((k) => k !== key);
    if (!d.nest.coins[day].length) delete d.nest.coins[day];
  }
}

/** What one tick has just brought: null without a new tick, 0 when the day is already full. */
export function gained(was: Nest, now: Nest, today: ISODate): number | null {
  if (was.coins === now.coins) return null;
  const before = was.coins[today] ?? [];
  const after = now.coins[today] ?? [];
  if (after.length !== before.length + 1 || before.some((k, i) => after[i] !== k)) return null;
  const n = coinsOn(after) - coinsOn(before);
  return n || coinsOn(after) === DAY_CAP ? n : null;
}

/** Never below zero: what is in the room stays in the room. */
export const purse = (n: Nest) => Math.max(0, Object.values(n.coins).reduce((sum, keys) => sum + coinsOn(keys), 0) - Object.values(n.bought).reduce((a, b) => a + b, 0));

export const has = (n: Nest, id: string) => id in n.bought;
export const shown = (n: Nest, id: string) => has(n, id) && !n.away.includes(id);
/** Brings a thing back into the room. Whatever stands in its place is put away, not lost. */
export function bring(d: AppData, id: string) {
  const spot = thingById(id)?.spot;
  const others = spot ? THINGS.filter((t) => t.spot === spot && t.id !== id && shown(d.nest, t.id)).map((t) => t.id) : [];
  d.nest.away = [...d.nest.away.filter((x) => x !== id), ...others];
}
export function buy(d: AppData, id: string, price: number) {
  if (has(d.nest, id) || purse(d.nest) < price) return false;
  d.nest.bought[id] = price;
  bring(d, id);
  return true;
}
