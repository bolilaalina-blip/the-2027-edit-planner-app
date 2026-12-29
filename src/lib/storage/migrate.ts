import { SCHEMA_VERSION, appData, type AppData } from '../model';
import { SchemaError } from '../schema';

type Raw = Record<string, unknown>;

/** MIGRATIONS[n] turns version n into version n + 1. Never edit an entry after release; add the next one. */
export const MIGRATIONS: Record<number, (d: Raw) => Raw> = {
  // Cream became the first look for new planners. Readers who were here before keep the Rose they started with.
  1: (d) => ({ ...d, settings: { theme: 'rose', ...(d.settings as Raw | undefined) } }),
};

export function migrate(raw: unknown, from: unknown): AppData {
  if (typeof from !== 'number' || !Number.isInteger(from) || from < 1) throw new SchemaError('version: missing');
  if (from > SCHEMA_VERSION) throw new SchemaError('version: made by a newer planner');
  let d = raw as Raw;
  for (let v = from; v < SCHEMA_VERSION; v++) d = MIGRATIONS[v]!(d);
  return appData(d, '');
}
