import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';
import { Slant } from './Slant';

/** Native <dialog>: focus trap, Escape and focus return come from the browser. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) {
      d.showModal();
      d.querySelector<HTMLElement>('[data-first]')?.focus(); // otherwise the close button has the focus
    }
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    return () => before?.focus?.({ preventScroll: true }); // sheets that unmount still give focus back
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto max-h-[92dvh] w-full overflow-y-auto max-w-none rounded-t-[26px] bg-sheet p-0 shadow-float backdrop:bg-[rgb(12_4_8/0.55)] anim-sheet md:m-auto md:w-[460px] md:rounded-[26px]"
    >
      <div className="px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-[26px]"><Slant>{title}</Slant></h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid h-11 w-11 place-items-center"><Icon name="close" /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
