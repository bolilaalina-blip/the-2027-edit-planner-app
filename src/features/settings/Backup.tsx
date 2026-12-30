import { useEffect, useRef, useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button, Card } from '@/components/ui';
import { deviceToday, diffDays, type ISODate } from '@/lib/dates';
import { emptyData, type AppData } from '@/lib/model';
import { fromBackup, saveText, summarise, toBackup } from '@/lib/storage/backup';
import { readUndo } from '@/lib/storage/db';
import { replaceData, update, useData, useStore } from '@/state/store';
import { toast } from '@/state/ui';

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
const describe = (d: AppData) => { const s = summarise(d); return [plural(s.days, 'day'), plural(s.tasks, 'task'), plural(s.events, 'date'), plural(s.habits, 'habit')].join(', '); };

export async function exportBackup() {
  const t = deviceToday();
  const { data } = useStore.getState();
  if (!(await saveText(`the-2027-edit-${t}.json`, toBackup({ ...data, settings: { ...data.settings, backupOn: t } }, t)))) return;
  putOff();
  toast('Backup ready');
}
const putOff = () => update((d) => { d.settings.backupOn = deviceToday(); });

/** Once a month, and only when there is something to keep. */
export function BackupReminder({ today }: { today: ISODate }) {
  const since = useData((d) => d.settings.backupOn ?? d.settings.startedOn);
  const written = useData((d) => Object.keys(d.days).length + Object.keys(d.care.days).length > 6);
  if (!written || diffDays(since, today) < 30) return null;
  return (
    <Card title="A copy for safekeeping">
      <p className="text-muted">Your planner lives only on this device. A backup takes a few seconds.</p>
      <div className="mt-3 flex flex-wrap gap-2.5"><Button variant="outline" onClick={() => void exportBackup()}>Save a backup</Button><Button variant="quiet" onClick={putOff}>Next month</Button></div>
    </Card>
  );
}

export function ImportButton({ label = 'Restore a backup', onDone }: { label?: string; onDone?: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [found, setFound] = useState<ReturnType<typeof fromBackup> | null>(null);
  const [error, setError] = useState('');
  const read = async (file?: File) => {
    if (!file) return;
    setError('');
    try {
      setFound(fromBackup(await file.text()));
    } catch (e) {
      setError((e as Error).message);
    }
  };
  return (
    <>
      <Button variant="outline" onClick={() => input.current!.click()}>{label}</Button>
      <input ref={input} type="file" accept=".json,application/json" aria-label="Backup file" className="hidden" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ''; }} />
      {error && <p role="alert" className="w-full text-(--urgent)">{error}</p>}
      {found && (
        <Sheet open onClose={() => setFound(null)} title="Restore this backup?">
          <p>{describe(found.data)}{found.exportedOn && `, saved on ${found.exportedOn}`}.</p>
          <p className="mt-2 text-muted">It replaces what is in the planner now. You can undo this in Settings.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button onClick={async () => { await replaceData(found.data); setFound(null); toast('Backup restored'); onDone?.(); }}>Restore</Button>
            <Button variant="quiet" onClick={() => setFound(null)}>Cancel</Button>
          </div>
        </Sheet>
      )}
    </>
  );
}

export function BackupPanel() {
  const data = useStore((s) => s.data);
  const [undo, setUndo] = useState<AppData | null>(null);
  const [asking, setAsking] = useState(false);
  const refresh = () => void readUndo().then(setUndo, () => setUndo(null));
  useEffect(refresh, []);
  const reset = async () => {
    const { name, theme, tint, weekStart, currency, timeFormat, holidays, hidden, bloom, room, roomStyle, me, gamification, sounds, opening, gentleDays, onboarded } = data.settings;
    const next = emptyData();
    Object.assign(next.settings, { name, theme, ...(tint && { tint }), weekStart, currency, timeFormat, holidays, hidden, bloom, room, roomStyle, me, gamification, sounds, opening, gentleDays, onboarded, startedOn: deviceToday() });
    next.nest = data.nest;
    await replaceData(next);
    setAsking(false);
    refresh();
    toast('A fresh year');
  };
  return (
    <>
      <p className="max-w-[60ch]">Everything lives in this browser, on this device. Save a backup now and then, and before you change phones or clear browser data.</p>
      <p className="mt-1 text-sm text-muted">In the planner now: {describe(data)}.</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Button onClick={() => void exportBackup()}>Save a backup</Button>
        <ImportButton onDone={refresh} />
        {undo && <Button variant="quiet" onClick={async () => { await replaceData(undo, false); setUndo(null); toast('Brought back'); }}>Undo the last restore or reset</Button>}
      </div>
      <div className="mt-5 border-t border-dashed border-line pt-4"><Button variant="danger" onClick={() => setAsking(true)}>Reset the year</Button></div>
      {asking && (
        <Sheet open onClose={() => setAsking(false)} title="Reset the year?">
          <p>This clears {describe(data)} and all notes. Your name, theme, settings and the things in your room stay.</p>
          <p className="mt-2 text-muted">You can undo it in Settings until the next reset or restore.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Button variant="danger" onClick={() => void reset()}>Reset the year</Button>
            <Button variant="outline" onClick={() => void exportBackup()}>Save a backup first</Button>
            <Button variant="quiet" onClick={() => setAsking(false)}>Cancel</Button>
          </div>
        </Sheet>
      )}
    </>
  );
}
