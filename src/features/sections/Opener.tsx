import { Bloom } from '@/components/bloom/Bloom';
import { PageTitle } from '@/components/PageTitle';
import { Card } from '@/components/ui';
import type { Section } from '@/data/sections';

/** A section's first page, shown until the section itself is built. */
export default function Opener({ section }: { section: Section }) {
  return (
    <>
      <PageTitle line={section.line}>{section.label}</PageTitle>
      <Card className="flex max-w-[680px] items-end justify-between gap-4">
        <div className="min-w-0 flex-1 self-start">
          <h2 className="mb-1 font-display text-[21px]">Growing here soon</h2>
          <ul className="divide-y divide-dashed divide-line">{section.contents.map((c) => <li key={c} className="py-2.5">{c}</li>)}</ul>
          <p className="mt-2 text-sm text-muted">Arrives in phase {section.phase}.</p>
        </div>
        <div className="w-24 shrink-0 md:w-36 [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={1} label="A small sprout" /></div>
      </Card>
    </>
  );
}
