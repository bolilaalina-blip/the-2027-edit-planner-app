import type { Section } from '@/data/sections';

/** A section's title page, shown until the section itself is built. */
export default function Opener({ section }: { section: Section }) {
  return (
    <>
      <h1 className="font-display text-[56px] leading-none tracking-[-0.02em] md:text-[96px]">{section.label}</h1>
      <p className="mt-4 max-w-[30ch] font-serif text-2xl text-muted italic md:text-3xl">{section.line}</p>
      <h2 className="mt-12 border-b border-accent pb-2 font-display text-2xl">In this section</h2>
      <ul>
        {section.contents.map((c) => <li key={c} className="border-b border-line py-3 text-[17px]">{c}</li>)}
      </ul>
      <p className="mt-6 rotate-[-1deg] font-pen text-2xl text-cherry">still being written: phase {section.phase}</p>
    </>
  );
}
