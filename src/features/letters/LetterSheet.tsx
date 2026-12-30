import { useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import { deviceToday, MONTHS, parts, type ISODate } from '@/lib/dates';
import type { Letter } from '@/lib/model';
import { update } from '@/state/store';

export const longDate = (date: ISODate) => { const { y, m, d } = parts(date); return `${d} ${MONTHS[m - 1]} ${y}`; };

/** An envelope with a wax seal. `open` lifts the flap and lets the letter come out. */
export function Envelope({ open, size = 64 }: { open?: boolean; size?: number }) {
  return (
    <svg viewBox={open ? '0 0 120 96' : '0 28 120 66'} width={size} height={size * (open ? 0.8 : 0.55)} aria-hidden="true" className="shrink-0 overflow-visible">
      <path d="M8 34h104v54H8z" fill="var(--soft)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      {open && <g className="anim-letter"><path d="M18 6h84v60H18z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" /><path d="M30 20h40M30 30h60M30 40h54" stroke="var(--accent)" strokeWidth="1.6" strokeLinecap="round" opacity="0.6" /></g>}
      <path d="M8 34v54h104V34L60 66z" fill="var(--soft)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M8 88l38-31M112 88L74 57" stroke="var(--ink)" strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
      {!open && <><path d="M8 34h104L60 70z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="60" cy="63" r="11" fill="var(--accent)" /><path d="M60 57c2.600 3 2.600 6.500 0 12-2.600-5.500-2.600-9 0-12zM54.500 61.500c3 .3 4.800 2.500 5.500 7.500M65.500 61.500c-3 .3-4.800 2.500-5.500 7.500" fill="none" stroke="var(--on-accent)" strokeWidth="1.3" strokeLinecap="round" /></>}
    </svg>
  );
}

/** Reads one letter. A letter that has just arrived is opened first. */
export function LetterSheet({ letter, onClose }: { letter: Letter; onClose: () => void }) {
  const [open, setOpen] = useState(!!letter.openedOn);
  const [fresh, setFresh] = useState(false);
  const unseal = () => { setOpen(true); setFresh(true); update((d) => { const l = d.letters.find((x) => x.id === letter.id); if (l) l.openedOn ??= deviceToday(); }); };
  return (
    <Sheet open onClose={onClose} title={open ? 'Dear me' : 'A letter from you'}>
      {!open ? (
        <div className="grid justify-items-center gap-4 py-3 text-center">
          <Envelope size={190} />
          <p>You sealed this on {longDate(letter.writtenOn)}.</p>
          <Button data-first onClick={unseal}>Open it</Button>
        </div>
      ) : (
        <>
          {fresh && <div className="mb-3 grid justify-items-center pt-1"><Envelope open size={150} /></div>}
          <p className={`text-sm text-muted ${fresh ? 'anim-ink' : ''}`}>Written on {longDate(letter.writtenOn)}</p>
          <p className={`ruled mt-1 text-[17px] break-words whitespace-pre-wrap ${fresh ? 'anim-ink' : ''}`}>{letter.text}</p>
          <Button className="mt-5 w-full" onClick={onClose}>Keep it</Button>
        </>
      )}
    </Sheet>
  );
}
