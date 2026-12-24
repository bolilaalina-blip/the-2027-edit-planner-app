import { useRef } from 'react';

/** One task line. The whole row is the tap target. */
export function CheckRow({ text, done, onToggle }: { text: string; done: boolean; onToggle: (v: boolean) => void }) {
  const touched = useRef(false); // no animation for ticks that were already there on load
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      onClick={() => { touched.current = true; onToggle(!done); }}
      className="flex min-h-13 w-full items-center gap-3 rounded-control py-1.5 text-left"
    >
      <span className={`min-w-0 flex-1 break-words ${done ? 'text-muted line-through' : ''}`}>{text}</span>
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-[9px] border-2 ${done ? 'border-accent bg-accent text-on-accent' : 'border-control'}`}>
        {done && (
          <svg viewBox="0 0 20 20" className={`h-4.5 w-4.5 ${touched.current ? 'anim-tick' : ''}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 11l4 4 8-10" />
          </svg>
        )}
      </span>
    </button>
  );
}
