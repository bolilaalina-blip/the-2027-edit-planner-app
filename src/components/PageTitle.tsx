import type { ReactNode } from 'react';
import { Ink } from './Ink';
import { Slant } from './Slant';

/** Its handwriting is one of the garden's rewards, see data/decor.ts. */
export function PageTitle({ over, children, line }: { over?: string; children: ReactNode; line?: string }) {
  return (
    <header className="mb-5 lg:mb-6">
      {over && <p className="text-[15px] text-muted">{over}</p>}
      <h1 className="font-display text-[34px] leading-[1.12] md:text-[42px]"><Ink><Slant>{children}</Slant></Ink></h1>
      {line && <p className="mt-1.5 text-[17px] text-muted">{line}</p>}
    </header>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return <div className="mb-2 flex items-baseline justify-between gap-3 px-0.5"><h2 className="font-display text-[21px]"><Slant>{children}</Slant></h2>{aside && <span className="text-sm text-muted">{aside}</span>}</div>;
}
