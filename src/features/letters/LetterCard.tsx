import { useState } from 'react';
import { deviceToday } from '@/lib/dates';
import { arrived } from '@/lib/letters';
import type { Letter } from '@/lib/model';
import { useData } from '@/state/store';
import { Envelope, LetterSheet, longDate } from './LetterSheet';

/** On Today, only on the day a letter arrives and until it is read. */
export function LetterCard() {
  const letters = useData((d) => d.letters);
  const next = arrived(letters, deviceToday())[0];
  const [reading, setReading] = useState<Letter | null>(null);
  return (
    <>
      {next && <button type="button" onClick={() => setReading(next)} className="mb-5 flex w-full items-center gap-4 rounded-card bg-paper p-4 text-left shadow-card hover:bg-soft/50"><Envelope size={72} /><span className="min-w-0"><span className="block font-display text-[21px] leading-tight">A letter from you has arrived</span><span className="mt-0.5 block text-[15px] text-muted">Sealed on {longDate(next.writtenOn)}. Tap to open it.</span></span></button>}
      {reading && <LetterSheet letter={reading} onClose={() => setReading(null)} />}
    </>
  );
}
