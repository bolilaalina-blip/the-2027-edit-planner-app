import type { ReactNode } from 'react';

/** One word of a title in italics: the last one before a comma. Titles of a single word and dates stay upright. */
export function Slant({ children }: { children: ReactNode }) {
  if (typeof children !== 'string') return children;
  const m = /^([^,]*\s)([^\s,\d]{2,}?)([.?!]?)(,.*)?$/.exec(children);
  return m ? <>{m[1]}<i className="text-accent italic">{m[2]}{m[3]}</i>{m[4]}</> : children;
}
