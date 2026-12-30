import { FIRST_DAY, LAST_DAY, addDays, clampToYear, parts, weekday, type ISODate } from './dates';
import type { AppData, CalendarEvent, Letter, Task } from './model';
import { chargesOf, formatMoney } from './money';
import { occursOn } from './tasks';

/**
 * Reminders without a server: a calendar file (RFC 5545) that the phone's own calendar takes in and rings for.
 * Every entry keeps its id, so that a calendar can recognise it when a newer file is added.
 */
export interface Item {
  id: string;
  title: string;
  date: ISODate;
  endDate?: ISODate;
  time?: string;
  minutes?: number;
  rule?: string;
  /** When to ring, counted from the start: a duration such as -P1D. */
  alarm: string;
}
const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const flat = (s: string) => s.replace(/[-:]/g, '');
/** Whole days ring at nine in the morning. */
const AT_NINE = { 0: 'PT9H', 1: '-PT15H', 7: '-P6DT15H' } as const;
const EARLIER = { 0: '-PT1H', 1: '-P1D', 7: '-P7D' } as const;
type Before = keyof typeof AT_NINE;

export const ofEvent = (e: CalendarEvent, before: Before): Item => ({
  id: e.id, title: e.title, date: e.date, minutes: 60,
  ...(e.endDate && { endDate: e.endDate }), ...(e.time && { time: e.time }),
  alarm: (e.time ? EARLIER : AT_NINE)[before],
});

export function ofTask(t: Task): Item | null {
  if (!t.date || !t.time) return null;
  const last = t.repeat?.until ?? LAST_DAY;
  let date = t.date;
  // Days chosen by hand need not hold the day the task was written on
  if (t.repeat) while (date <= last && !occursOn(t, date)) date = addDays(date, 1);
  if (date > last) return null;
  const until = `;UNTIL=${flat(last)}T235959`;
  const { d } = parts(t.date);
  const rule = !t.repeat ? undefined
    : t.repeat.kind === 'daily' ? `FREQ=DAILY${until}`
    : t.repeat.kind === 'weekly' ? `FREQ=WEEKLY;BYDAY=${DAYS[weekday(t.date)]}${until}`
    : t.repeat.kind === 'days' ? `FREQ=WEEKLY;BYDAY=${[...(t.repeat.days ?? [])].sort().map((n) => DAYS[n]).join(',')}${until}`
    // The 31st falls on the last day of shorter months
    : `FREQ=MONTHLY;BYMONTHDAY=${d > 28 ? `${Array.from({ length: d - 27 }, (_, i) => 28 + i).join(',')};BYSETPOS=-1` : d}${until}`;
  return { id: t.id, title: t.text, date, time: t.time, minutes: 30, alarm: 'PT0M', ...(rule && { rule }) };
}
const ofLetter = (l: Letter): Item => ({ id: l.id, title: 'A letter from you can be opened today', date: l.opensOn, alarm: AT_NINE[0] });

/** Everything from today on that the reader wants to hear about. What is done stays out. */
export function itemsOf(d: AppData, today: ISODate): Item[] {
  const r = d.settings.reminders;
  const from = clampToYear(today);
  const list: (Item | null)[] = [];
  if (r.dates) list.push(...d.events.filter((e) => (e.endDate ?? e.date) >= from).map((e) => ofEvent(e, r.before)));
  if (r.tasks) list.push(...d.tasks.filter((t) => (t.repeat ? (t.repeat.until ?? LAST_DAY) >= from : (t.date ?? '') >= from && !t.doneOn.length)).map(ofTask));
  if (r.letters && !d.settings.hidden.includes('letters')) list.push(...d.letters.filter((l) => !l.openedOn && l.opensOn > today).map(ofLetter));
  if (r.charges && !d.settings.hidden.includes('money')) list.push(...d.money.subs.flatMap((s) => chargesOf(s, from, LAST_DAY).map((date): Item => ({ id: `${s.id}-${flat(date)}`, title: `${s.name}: ${formatMoney(s.cents, d.settings.currency)}`, date, alarm: AT_NINE[1] }))));
  if (r.daily) list.push({ id: 'daily', title: 'A minute for your planner', date: from > FIRST_DAY ? from : FIRST_DAY, time: r.daily, minutes: 5, rule: `FREQ=DAILY;UNTIL=${flat(LAST_DAY)}T235959`, alarm: 'PT0M' });
  return list.filter((x) => x !== null).sort((a, b) => a.date.localeCompare(b.date));
}

const safe = (s: string) => s.replace(/\\/g, '\\\\').replace(/[;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
/** A line may hold 75 bytes; the rest goes on behind a space. */
function fold(line: string) {
  const bytes = new TextEncoder();
  const out: string[] = [];
  let part = '';
  let size = 0;
  for (const ch of line) {
    const n = bytes.encode(ch).length;
    if (size + n > (out.length ? 74 : 75)) { out.push(part); part = ''; size = 0; }
    part += ch; size += n;
  }
  return [...out, part].join('\r\n ');
}

export function toIcs(items: Item[], now = new Date()) {
  const stamp = `${flat(now.toISOString().slice(0, 19))}Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//HerPlanToBloom//2027 Planner//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const x of items) {
    lines.push('BEGIN:VEVENT', `UID:${x.id}@2027-planner`, `DTSTAMP:${stamp}`, `SUMMARY:${safe(x.title)}`);
    if (x.time) lines.push(`DTSTART:${flat(x.date)}T${flat(x.time)}00`, ...(x.endDate ? [`DTEND:${flat(x.endDate)}T235900`] : [`DURATION:PT${x.minutes ?? 30}M`]));
    else lines.push(`DTSTART;VALUE=DATE:${flat(x.date)}`, `DTEND;VALUE=DATE:${flat(addDays(x.endDate ?? x.date, 1))}`, 'TRANSP:TRANSPARENT');
    if (x.rule) lines.push(`RRULE:${x.rule}`);
    lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${safe(x.title)}`, `TRIGGER:${x.alarm}`, 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return `${lines.map(fold).join('\r\n')}\r\n`;
}
