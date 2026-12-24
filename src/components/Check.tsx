import { useRef, type ReactNode } from 'react';

/** The box alone, with a 44 px target. */
export function Check({ label, done, onToggle, disabled }: { label: string; done: boolean; onToggle: (v: boolean) => void; disabled?: boolean }) {
  const touched = useRef(false); // no animation for ticks that were already there on load
  return (
    <button type="button" role="checkbox" aria-checked={done} aria-label={label} disabled={disabled} onClick={() => { touched.current = true; onToggle(!done); }} className="-mr-2 grid h-11 w-11 shrink-0 place-items-center disabled:opacity-40">
      <span className={`grid h-7 w-7 place-items-center rounded-[9px] border-2 ${done ? 'border-accent bg-accent text-on-accent' : 'border-control'}`}>
        {done && (
          <svg viewBox="0 0 20 20" className={`h-4.5 w-4.5 ${touched.current ? 'anim-tick' : ''}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 11l4 4 8-10" /></svg>
        )}
      </span>
    </button>
  );
}

/** A line with a box. Tapping the text opens it; tapping the box ticks it. */
export function CheckLine({ text, meta, done, onToggle, onOpen }: { text: string; meta?: ReactNode; done: boolean; onToggle: (v: boolean) => void; onOpen?: () => void }) {
  const body = (
    <>
      <span className={`block break-words hyphens-auto ${done ? 'text-muted line-through' : ''}`}>{text}</span>
      {meta && <span className="flex flex-wrap items-center gap-x-2.5 text-sm text-muted">{meta}</span>}
    </>
  );
  return (
    <li className="flex min-h-13 items-center gap-2">
      {onOpen ? <button type="button" onClick={onOpen} className="min-h-11 min-w-0 flex-1 rounded-control py-1.5 text-left">{body}</button> : <div className="min-w-0 flex-1 py-1.5">{body}</div>}
      <Check label={text} done={done} onToggle={onToggle} />
    </li>
  );
}
