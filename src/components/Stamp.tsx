import { useRef } from 'react';

/** Defined once in the app shell. Gives the ink a slightly uneven edge. */
export function InkFilter() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="ink" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
      </filter>
    </svg>
  );
}

/** Each label always gets the same small angle, so a page of stamps looks hand-pressed. */
const angleFor = (s: string) => ([...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 25) - 12;

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  size?: number;
}

export function Stamp({ checked, onChange, label, size = 34 }: Props) {
  const touched = useRef(false); // no thud for stamps that were already there on load
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => { touched.current = true; onChange(!checked); }}
      className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full"
    >
      <span className="relative grid place-items-center" style={{ width: size, height: size }}>
        <span className="absolute inset-[3px] rounded-full border border-control" />
        {checked && (
          <span className="absolute inset-0" style={{ transform: `rotate(${angleFor(label)}deg)` }}>
            <svg viewBox="0 0 40 40" className={`h-full w-full text-accent ${touched.current ? 'anim-stamp' : ''}`} filter="url(#ink)" aria-hidden="true">
              <circle cx="20" cy="20" r="18.500" fill="currentColor" />
              <circle cx="20" cy="20" r="15" fill="none" stroke="var(--on-accent)" strokeWidth="0.9" strokeDasharray="1.600 1.600" />
              <path d="M12.500 20.500l5.500 5.500 10-12" fill="none" stroke="var(--on-accent)" strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        )}
      </span>
    </button>
  );
}

export function PriorityRow({ n, text, done, onToggle }: { n: number; text: string; done: boolean; onToggle: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-4 border-b border-line py-3">
      <span className="w-7 font-display text-3xl leading-none text-accent" aria-hidden="true">{n}</span>
      <span className={`min-w-0 flex-1 break-words text-[17px] ${done ? 'text-muted line-through decoration-1' : ''}`}>{text}</span>
      <Stamp checked={done} onChange={onToggle} label={text} size={40} />
    </div>
  );
}
