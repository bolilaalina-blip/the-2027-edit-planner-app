import { useId, useState, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Slant } from './Slant';

/** A card that opens on a tap. Its closed line already says how things are set. */
export function Fold({ title, now, start = false, children }: { title: string; now?: string; start?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(start);
  const id = useId();
  return (
    <section className="rounded-card bg-paper shadow-card">
      <h2>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="flex min-h-15 w-full items-center gap-3 rounded-card px-4 py-2 text-left hover:bg-soft/40 md:px-5">
          <span className="min-w-0 flex-1 font-display text-[21px] leading-tight"><Slant>{title}</Slant></span>
          {now && <span className="max-w-[50%] text-right text-[15px] leading-tight text-muted">{now}</span>}
          <span className={`text-accent transition-transform duration-150 ${open ? 'rotate-180' : ''}`}><Icon name="chevron" size={20} /></span>
        </button>
      </h2>
      <div id={id} hidden={!open} className="px-4 pt-1 pb-4 md:px-5 md:pb-5">{open && children}</div>
    </section>
  );
}
