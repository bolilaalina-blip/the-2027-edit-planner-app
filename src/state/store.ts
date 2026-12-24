import { produce } from 'immer';
import { create } from 'zustand';
import { SLICE_NAMES, emptyData, emptyDay, emptyMonth, emptyWeek, type AppData, type SliceName } from '@/lib/model';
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

function applyTheme(theme: string) {
  document.documentElement.dataset.look = theme;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
  try {
    localStorage.setItem('edit2027:look', theme); // read by index.html before the first paint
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
  applyTheme(useStore.getState().data.settings.theme);

  useStore.subscribe((s, prev) => {
    if (s.data === prev.data) return;
    if (s.data.settings.theme !== prev.data.settings.theme) applyTheme(s.data.settings.theme);
    if (fromOtherTab) return;
    for (const n of SLICE_NAMES) if (s.data[n] !== prev.data[n]) dirty.add(n);
    clearTimeout(timer);
    timer = setTimeout(flush, 300);
  });

  const leaving = () => {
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
}

/** Import and reset both go through here, and both can be undone once. */
export async function replaceData(next: AppData, keep = true) {
  await flush();
  if (keep) await db.keepUndo(useStore.getState().data);
  else await db.clearUndo();
  useStore.setState({ data: next });
  await flush();
}
