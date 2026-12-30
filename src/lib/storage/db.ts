import { createStore, get, getMany, promisifyRequest, set, type UseStore } from 'idb-keyval';
import { SCHEMA_VERSION, SLICE_NAMES, emptyData, type AppData, type SliceName } from '../model';
import { migrate } from './migrate';

/**
 * Each slice has its own key. IndexedDB is the main store and localStorage the fallback.
 * PENDING is a synchronous safety copy: it is written when the page is being hidden, because the
 * browser may stop an IndexedDB write halfway while the app closes.
 */
const PREFIX = 'edit2027:';
const PENDING = `${PREFIX}pending`;
const VERSION = 'schemaVersion';

let idb: UseStore | null = null;
type Patch = Partial<AppData>;

export async function loadAll(): Promise<AppData> {
  const keys = [VERSION, ...SLICE_NAMES];
  let values: unknown[];
  try {
    idb = createStore('edit2027', 'planner');
    values = await getMany(keys, idb);
  } catch {
    idb = null;
    values = keys.map((k) => JSON.parse(localStorage.getItem(PREFIX + k) ?? 'null') ?? undefined);
  }
  const pending = readPending();
  if (values[0] === undefined && !pending) return emptyData();
  const raw = Object.fromEntries(SLICE_NAMES.map((k, i) => [k, values[i + 1]]));
  const data = migrate({ ...raw, ...pending?.patch }, pending?.version ?? values[0]);
  if (pending || values[0] !== SCHEMA_VERSION) await save(data);
  return data;
}

function readPending(): { version: number; patch: Patch } | null {
  try {
    return JSON.parse(localStorage.getItem(PENDING) ?? 'null');
  } catch {
    return null;
  }
}

export async function save(patch: Patch) {
  const entries: [string, unknown][] = [[VERSION, SCHEMA_VERSION], ...Object.entries(patch)];
  if (idb) await idb('readwrite', (store) => {
    for (const [k, v] of entries) store.put(v, k);
    store.transaction.commit?.(); // finishes even while the page is busy drawing the room, or closing
    return promisifyRequest(store.transaction);
  });
  else for (const [k, v] of entries) localStorage.setItem(PREFIX + k, JSON.stringify(v));
  try {
    localStorage.removeItem(PENDING);
  } catch { /* storage is blocked */ }
}

export function savePending(patch: Patch) {
  try {
    localStorage.setItem(PENDING, JSON.stringify({ version: SCHEMA_VERSION, patch }));
  } catch { /* too large or blocked: the normal save is already on its way */ }
}

export async function loadSlices(names: SliceName[]): Promise<Patch> {
  if (!idb) return {};
  const values = await getMany(names, idb);
  return Object.fromEntries(names.map((n, i) => [n, values[i]]).filter(([, v]) => v !== undefined));
}

/** One copy of the data from before the last import or reset. */
export const keepUndo = async (d: AppData) => { if (idb) await set('undo', { version: SCHEMA_VERSION, data: d }, idb); };
export const clearUndo = async () => { if (idb) await set('undo', null, idb); };
export async function readUndo(): Promise<AppData | null> {
  const u = idb ? await get(`undo`, idb) : null;
  return u ? migrate(u.data, u.version) : null;
}
