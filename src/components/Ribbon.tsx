import { SECTIONS, type Section } from '@/data/sections';

/** Hangs from the top and carries the section name. It hangs longer the deeper you are in the issue. */
export function Ribbon({ section, big = false }: { section: Section; big?: boolean }) {
  const depth = SECTIONS.indexOf(section);
  const w = big ? 46 : 32;
  const h = big ? 190 + depth * 22 : 104 + depth * 3;
  return (
    <div key={section.id} className="anim-ribbon pointer-events-none relative" style={{ width: w, height: h }} aria-hidden="true">
      <svg width={w} height={h + 40} viewBox={`0 0 ${w} ${h + 40}`} className="absolute -top-10 left-0 text-accent" style={{ filter: 'drop-shadow(0 3px 4px var(--shadow))' }}>
        <path d={`M0 0H${w}V${h + 40}L${w / 2} ${h + 40 - w * 0.42}L0 ${h + 40}Z`} fill="currentColor" />
        <path d={`M4 0V${h + 33}M${w - 4} 0V${h + 33}`} stroke="var(--on-accent)" strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="3 2.500" />
      </svg>
      <span className="absolute inset-x-0 bottom-0 flex items-center justify-start font-serif text-on-accent italic [writing-mode:vertical-rl]" style={{ height: h, paddingTop: big ? 24 : 10, fontSize: big ? 24 : 17, lineHeight: `${w}px` }}>
        {section.label}
      </span>
    </div>
  );
}
