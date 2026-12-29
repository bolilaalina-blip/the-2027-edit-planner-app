import type { ISODate } from '../dates';
import { SCHEMA_VERSION, type AppData } from '../model';
import { SchemaError } from '../schema';
import { migrate } from './migrate';

const APP = 'the-2027-edit';

export const toBackup = (data: AppData, today: ISODate) => JSON.stringify({ app: APP, schemaVersion: SCHEMA_VERSION, exportedOn: today, data }, null, 1);

/** Throws an Error whose message can be shown to the user. */
export function fromBackup(text: string): { data: AppData; exportedOn: string } {
  let raw: any;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('This file is not a planner backup.');
  }
  if (raw?.app !== APP) throw new Error('This file is not a planner backup.');
  try {
    return { data: migrate(raw.data, raw.schemaVersion), exportedOn: typeof raw.exportedOn === 'string' ? raw.exportedOn : '' };
  } catch (e) {
    if (!(e instanceof SchemaError)) throw e;
    throw new Error(e.message.includes('newer') ? 'This backup was made by a newer version of the planner. Reload the page, then try again.' : `This backup is damaged (${e.message}). Nothing was changed.`);
  }
}

export const summarise = (d: AppData) => ({
  days: Object.keys(d.days).length,
  tasks: d.tasks.length + d.home.tasks.length,
  events: d.events.length,
  habits: d.habits.length,
});

export const saveText = (name: string, text: string) => saveFile(new File([text], name, { type: 'application/json' }));

/** The phone's share sheet where files can be shared, a download elsewhere. */
export async function saveFile(file: File) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return false;
    }
  }
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}
