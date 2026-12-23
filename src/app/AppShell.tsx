import { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { Icon } from '@/components/Icon';
import { Ribbon } from '@/components/Ribbon';
import { Sheet } from '@/components/Sheet';
import { InkFilter } from '@/components/Stamp';
import { BOTTOM_IDS, SECTIONS, sectionById, sectionForPath } from '@/data/sections';
import { MONTHS, dayOfYear, parts, plannerToday } from '@/lib/dates';
import { Cover } from '@/features/cover/Cover';
import { usePrefs } from './prefs';

function runningHeader(path: string, label: string) {
  const m = path.match(/^\/month\/(\d\d)/)?.[1];
  const month = m ? Number(m) : /^\/(today|month)/.test(path) ? parts(plannerToday()).m : null;
  return month ? `2027 · Chapter ${String(month).padStart(2, '0')} · ${MONTHS[month - 1] ?? ''}` : `2027 · The Edit · ${label}`;
}

export function AppShell() {
  const { pathname } = useLocation();
  const { coverOpened, setCoverOpened } = usePrefs();
  const [more, setMore] = useState(false);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const section = pathname === '/kit' ? sectionById('settings') : sectionForPath(pathname);
  const label = pathname === '/kit' ? 'UI kit' : section.label;
  const inMore = !BOTTOM_IDS.includes(section.id);

  useEffect(() => {
    document.title = `${label} · The 2027 Edit`;
    setMore(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname, label]);

  const title = (
    <button type="button" onClick={() => setCoverOpened(false)} aria-label="The 2027 Edit, back to the cover" className="min-h-11 text-left font-display text-[22px] leading-[1.05] lg:text-[34px]">
      The 2027 <span className="lg:block">Edit</span>
    </button>
  );

  return (
    <>
      <InkFilter />
      <div inert={!coverOpened} className="grain relative min-h-dvh bg-bg">
        <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only z-40 bg-accent px-4 py-3 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to the page</a>

        <div className="relative z-2 mx-auto max-w-[1360px] lg:grid lg:grid-cols-[200px_minmax(0,1fr)_124px] lg:px-6">
          <aside className="hidden lg:block">
            <div className="sticky top-0 flex h-dvh flex-col justify-between pb-10">
              <Ribbon key={section.id} section={section} big />
              <div>
                {title}
                <p className="mt-2 font-serif text-lg text-muted italic">Issue 01</p>
                <p className="mt-6 text-[13px] text-muted">HerPlanToBloom</p>
              </div>
            </div>
          </aside>

          <header className="flex h-16 items-center px-5 md:px-10 lg:hidden">
            {title}
            <div className="absolute top-0 right-5 z-10 md:right-10"><Ribbon key={section.id} section={section} /></div>
          </header>

          <main ref={main} id="main" tabIndex={-1} className="px-5 pb-32 md:px-10 lg:my-8 lg:min-h-[calc(100dvh-4rem)] lg:bg-paper lg:px-14 lg:pt-7 lg:pb-8 lg:shadow-paper">
            <p className="mb-7 border-line pr-14 text-[13px] text-muted lg:mb-10 lg:border-b lg:pr-0 lg:pb-3">{runningHeader(pathname, label)}</p>
            <div key={pathname} className="anim-page">
              <Suspense fallback={<p className="font-serif text-xl text-muted italic">Turning the page…</p>}><Outlet /></Suspense>
            </div>
            <p className="mt-16 text-center font-display text-lg text-muted" aria-hidden="true">{pathname === '/today' ? dayOfYear(plannerToday()) : SECTIONS.indexOf(section) + 1}</p>
          </main>

          <nav aria-label="Sections" className="hidden lg:block">
            <ul className="sticky top-16 mt-16 space-y-1">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <NavLink to={s.path} className={({ isActive }) => `flex min-h-11 items-center rounded-r-[6px] border border-l-0 px-4 text-[15px] transition-[width,background-color] duration-150 ${isActive ? 'w-[124px] border-accent bg-accent text-on-accent' : 'w-[108px] border-line bg-bg hover:w-[116px] hover:bg-paper'}`}>
                    {s.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <nav aria-label="Main" inert={!coverOpened} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-[640px] grid-cols-5">
          {BOTTOM_IDS.map(sectionById).map((s) => (
            <li key={s.id}>
              <NavLink to={s.path} className={({ isActive }) => `flex h-15 flex-col items-center justify-center gap-1 border-t-2 text-[13px] ${isActive ? 'border-accent text-accent' : 'border-transparent'}`}>
                <Icon name={s.icon} />{s.label}
              </NavLink>
            </li>
          ))}
          <li>
            <button type="button" aria-haspopup="dialog" onClick={() => setMore(true)} className={`flex h-15 w-full flex-col items-center justify-center gap-1 border-t-2 text-[13px] ${inMore ? 'border-accent text-accent' : 'border-transparent'}`}>
              <Icon name="more" />More
            </button>
          </li>
        </ul>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} title="More">
        <ul>
          {[...SECTIONS.filter((s) => !BOTTOM_IDS.includes(s.id) && s.id !== 'settings'), { ...sectionById('library'), id: 'notes', path: '/library/notes', label: 'Notes', icon: 'notes' as const }, sectionById('settings')].map((s) => (
            <li key={s.id} className="border-b border-line last:border-0">
              <NavLink to={s.path} end onClick={() => setMore(false)} className="flex min-h-12 items-center gap-4 aria-[current=page]:text-accent"><Icon name={s.icon} />{s.label}</NavLink>
            </li>
          ))}
        </ul>
      </Sheet>

      {!coverOpened && <Cover onOpened={() => setCoverOpened(true)} />}
    </>
  );
}
