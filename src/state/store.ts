import { produce } from 'immer';
import { create } from 'zustand';
import { SLICE_NAMES, emptyData, emptyDay, emptyMonth, emptyWeek, type AppData, type SliceName } from '@/lib/model';
import { deviceToday } from '@/lib/dates';
import { settle } from '@/lib/play';
import { play as playSound } from '@/lib/sound';
import { tintCss } from '@/lib/tint';
import { tellMoments, type Moment } from './ui';
import * as db from '@/lib/storage/db';

interface State {
  data: AppData;
  status: 'loading' | 'ready' | 'failed';
  saveFailed: boolean;
}
export const useStore = create<State>()(() => ({ data: emptyData(), status: 'loading', saveFailed: false }));

/** Select existing objects only: a selector that builds a new array re-renders forever. */
export const useData = <T>(select: (d: AppData) => T) => useStore((s) => select(s.data));

/** The one way to change data. Saving follows by itself. */
export const update = (fn: (d: AppData) => void) => useStore.setState((s) => ({ data: produce(s.data, (d) => { fn(d as AppData); }) }));

export const dayIn = (d: AppData, date: string) => (d.days[date] ??= emptyDay());
export const weekIn = (d: AppData, key: string) => (d.weeks[key] ??= emptyWeek());
export const monthIn = (d: AppData, key: string) => (d.months[key] ??= emptyMonth());

const dirty = new Set<SliceName>();
let timer: ReturnType<typeof setTimeout> | undefined;
let changed = -Infinity;
let fromOtherTab = false;
const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('edit2027');

const patchOf = (names: Iterable<SliceName>) => {
  const { data } = useStore.getState();
  return Object.fromEntries([...names].map((n) => [n, data[n]])) as Partial<AppData>;
};

async function flush() {
  clearTimeout(timer);
  if (!dirty.size) return;
  const names = [...dirty];
  dirty.clear();
  try {
    await db.save(patchOf(names));
    if (useStore.getState().saveFailed) useStore.setState({ saveFailed: false });
    channel?.postMessage(names);
  } catch {
    names.forEach((n) => dirty.add(n));
    useStore.setState({ saveFailed: true });
    timer = setTimeout(flush, 5000);
  }
}

function applyLook({ theme, tint }: AppData['settings']) {
  const root = document.documentElement;
  root.dataset.look = theme;
  root.style.cssText = '';
  const css = getComputedStyle(root);
  const read = (name: string) => css.getPropertyValue(name).trim();
  const bg = read('--bg');
  const own = tint ? tintCss(tint, { bg, paper: read('--paper'), ink: read('--ink') }) : '';
  root.style.cssText = own;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  try {
    localStorage.setItem('edit2027:look', theme); // both are read by index.html before the first paint
    localStorage.setItem('edit2027:tint', own);
  } catch { /* storage is blocked */ }
}

export async function start() {
  try {
    useStore.setState({ data: await db.loadAll(), status: 'ready' });
  } catch (e) {
    console.error(e);
    useStore.setState({ status: 'failed' }); // nothing is written, so the stored data stays untouched
    return;
  }
  applyLook(useStore.getState().data.settings);

  useStore.subscribe((s, prev) => {
    if (s.data === prev.data) return;
    const [look, was] = [s.data.settings, prev.data.settings];
    if (look.theme !== was.theme || look.tint !== was.tint) applyLook(look);
    if (fromOtherTab) return;
    if (s.data.settings.sounds && s.data.garden.awards !== prev.data.garden.awards) playSound('click');
    clearTimeout(tending);
    tending = setTimeout(tend, 250);
    for (const n of SLICE_NAMES) if (s.data[n] !== prev.data[n]) dirty.add(n);
    clearTimeout(timer);
    // A single entry is saved at once: the page may be closed, or busy with the room, a moment later. Typing is saved in pauses.
    const calm = performance.now() - changed > 400;
    changed = performance.now();
    if (calm) queueMicrotask(flush); else timer = setTimeout(flush, 300);
  });

  let seen = deviceToday();
  const newDay = () => { if (deviceToday() !== seen) { seen = deviceToday(); tend(); } };
  setInterval(newDay, 30_000);
  document.addEventListener('visibilitychange', newDay);

  const leaving = () => {
    tend();
    if (!dirty.size) return;
    db.savePending(patchOf(dirty));
    void flush();
  };
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && leaving());
  addEventListener('pagehide', leaving);

  if (channel) channel.onmessage = async (e: MessageEvent<SliceName[]>) => {
    const patch = await db.loadSlices(e.data.filter((n) => !dirty.has(n)));
    fromOtherTab = true;
    useStore.setState((s) => ({ data: { ...s.data, ...patch } }));
    fromOtherTab = false;
  };
  tend();
}

let tending: ReturnType<typeof setTimeout> | undefined;
/** Lets quests, seals and levels catch up with what was just done. */
function tend() {
  clearTimeout(tending);
  const { data } = useStore.getState();
  const next = settle(data, deviceToday());
  if (next === data) return;
  useStore.setState({ data: next });
  const news = newsBetween(data, next);
  if (!news.length) return;
  tellMoments(news);
  if (next.settings.sounds) playSound('chime');
}

/** One card per piece of news. Many seals at once share a card. */
function newsBetween(a: AppData, b: AppData): Moment[] {
  const news: Moment[] = [];
  for (const m of b.play.golden) if (!a.play.golden.includes(m)) news.push({ kind: 'golden', month: m });
  if (b.play.level > a.play.level) news.push({ kind: 'level', level: b.play.level });
  for (const k in b.play.challenges) { const c = b.play.challenges[k]!; if (c.doneOn && !a.play.challenges[k]?.doneOn) news.push({ kind: 'challenge', id: c.id, gift: c.gift }); }
  const seals = Object.keys(b.play.badges).filter((id) => !a.play.badges[id]);
  if (seals.length > 2) news.push({ kind: 'badges', ids: seals });
  else for (const id of seals) news.push({ kind: 'badge', id });
  return news;
}

/** Import and reset both go through here, and both can be undone once. */
export async function replaceData(next: AppData, keep = true) {
  await flush();
  if (keep) await db.keepUndo(useStore.getState().data);
  else await db.clearUndo();
  useStore.setState({ data: next });
  await flush();
}
