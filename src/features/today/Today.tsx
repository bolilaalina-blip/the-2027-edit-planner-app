import { useState } from 'react';
import { Bloom } from '@/components/bloom/Bloom';
import { PriorityRow } from '@/components/Stamp';
import { FIRST_DAY, MONTHS, WEEKDAYS, dayOfYear, deviceToday, isoWeek, parts, plannerToday, weekday } from '@/lib/dates';
import { EPIGRAPHS } from '@/data/months';

const greeting = (h: number) => (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');

export default function Today() {
  const date = plannerToday();
  const { d, m } = parts(date);
  const early = deviceToday() < FIRST_DAY;
  const [rows, setRows] = useState([
    { text: 'Choose one thing to look forward to', done: true },
    { text: 'Call home', done: false },
    { text: 'Ten quiet minutes with tea', done: false },
  ]);
  return (
    <>
      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="font-serif text-2xl text-muted italic">{greeting(new Date().getHours())}</p>
          <h1 className="mt-1 font-display leading-[1.08] tracking-[-0.02em]">
            <span className="block text-[34px] md:text-5xl">{WEEKDAYS[weekday(date)]},</span>
            <span className="block text-[44px] md:text-[76px]">{d} {MONTHS[m - 1]}</span>
            <span className="sr-only"> 2027</span>
          </h1>
          <p className="mt-4 text-[15px] text-muted">Week {isoWeek(date).week} · Day {dayOfYear(date)} of 365</p>
        </div>
        <div className="shrink-0 [&_svg]:h-[132px] [&_svg]:w-auto md:[&_svg]:h-[210px]"><Bloom stage={early ? 0 : 3} close /></div>
      </div>
      {early && <p className="mt-6 border-l-2 border-accent pl-4 font-serif text-xl italic">Your year opens on 1 January. Until then, plan ahead and take your time.</p>}

      <section className="mt-10">
        <h2 className="border-b border-accent pb-2 font-display text-[28px]">Top 3</h2>
        {rows.map((r, i) => <PriorityRow key={r.text} n={i + 1} text={r.text} done={r.done} onToggle={(done) => setRows((x) => x.map((y, j) => (i === j ? { ...y, done } : y)))} />)}
        <p className="mt-3 text-[13px] text-muted">Sample entries. Yours arrive in phase 2.</p>
      </section>
      <p className="mt-12 text-center font-serif text-[26px] leading-snug italic">{EPIGRAPHS[m - 1]}</p>
    </>
  );
}
