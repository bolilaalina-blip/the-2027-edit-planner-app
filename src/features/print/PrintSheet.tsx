import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** A page made for paper. On screen it does not exist; in print it is all there is. Always in ink on white. */
export function PrintSheet({ children }: { children: ReactNode }) {
  return createPortal(<div className="print-sheet" data-look="rose" aria-hidden="true"><style>{'@page { size: landscape; margin: 10mm; }'}</style>{children}</div>, document.body);
}
export const PrintLines = ({ title, text, rows }: { title: string; text: string; rows: number }) => (
  <div><h3>{title}</h3>{text.trim() ? <p className="print-text">{text}</p> : Array.from({ length: rows }, (_, i) => <div key={i} className="print-line" />)}</div>
);
export const Tick = ({ done }: { done: boolean }) => <svg width="9" height="9" viewBox="0 0 10 10" className="print-tick"><rect x="0.700" y="0.700" width="8.600" height="8.600" rx="2" fill="none" stroke="currentColor" />{done && <path d="M2.500 5.200l1.800 1.800 3.200-4" fill="none" stroke="currentColor" strokeWidth="1.300" />}</svg>;
