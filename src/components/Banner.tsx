import type { ReactNode } from 'react';
import { SCENES, type SceneName } from './art/Scenes';
import { Ink } from './Ink';

interface Props {
  /** The section's own name, or the date. */
  over: string;
  /** The headline. Its handwriting is one of the garden's rewards, see data/decor.ts. */
  children: ReactNode;
  line: string;
  /** One number that shows how things are going. */
  stat: { value: ReactNode; label: string };
  action?: ReactNode;
  art: SceneName | { node: ReactNode };
  nav?: ReactNode;
}

/** The dark banner every section opens with. */
export function Banner({ over, children, line, stat, action, art, nav }: Props) {
  const Art = typeof art === 'string' ? SCENES[art] : null;
  return (
    <header className="banner mb-5 rounded-[24px] p-4 shadow-card md:p-7 lg:mb-6">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="text-[15px] text-muted">{over}</p>
        {nav}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3.5 md:gap-x-8">
        <div className="self-center pt-1">
          <h1 className="font-display text-[29px] leading-[1.12] break-words md:text-[42px]"><Ink>{children}</Ink></h1>
          <p className="mt-1.5 max-w-[44ch] text-[15px] leading-snug text-muted md:text-[17px]">{line}</p>
        </div>
        <div className="banner-art w-[108px] self-center md:row-span-2 md:w-[190px]">{Art ? <Art /> : (art as { node: ReactNode }).node}</div>
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 border-t border-line pt-3 md:col-span-1 md:justify-start md:gap-x-8 md:self-end md:pt-4">
          <p className="flex min-w-0 items-baseline gap-2"><span className="font-display text-[28px] leading-none whitespace-nowrap md:text-[34px]">{stat.value}</span><span className="text-[15px] leading-tight text-muted">{stat.label}</span></p>
          {action && <div className="banner-action">{action}</div>}
        </div>
      </div>
    </header>
  );
}

/** Brings a field on this page into view and puts the cursor in it. When another view has to open first, it waits for that,
    and a moment longer, because the shell moves the focus to the top of a new page. */
export function goToField(selector: string, wait = 0) {
  const el = document.querySelector<HTMLElement>(`main ${selector}`);
  if (!el) { if (wait < 20) setTimeout(() => goToField(selector, wait + 1), 50); return; }
  if (wait && wait < 20) { setTimeout(() => goToField(selector, 20), 80); return; }
  el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  el.focus({ preventScroll: true });
}
