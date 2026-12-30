import { useEffect, useMemo, useState } from 'react';
import { THINGS } from '@/data/shop';
import { careOn } from '@/lib/care';
import { shown } from '@/lib/coins';
import type { ISODate } from '@/lib/dates';
import { shining } from '@/lib/home';
import { arrived } from '@/lib/letters';
import { allJars, dreamsIn } from '@/lib/money';
import { hourOf, weatherOn } from '@/lib/weather';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';
import type { RoomState } from './scene';

/** Day, dusk or night by the clock of the device. */
export function useHour() {
  const [hour, setHour] = useState(() => hourOf(new Date()));
  useEffect(() => {
    const look = () => setHour(hourOf(new Date()));
    const t = setInterval(look, 30_000);
    document.addEventListener('visibilitychange', look);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', look); };
  }, []);
  return hour;
}

/** Everything in the planner that can be seen in the room. Hidden sections stay out of it. */
export function useRoomState(date: ISODate): RoomState {
  const hour = useHour();
  const today = useDeviceToday();
  const hidden = useData((d) => d.settings.hidden);
  const weather = useData((d) => weatherOn(d, date));
  const [days, habits, care, home, money, books, photos, letters, nest] = [useData((d) => d.days), useData((d) => d.habits), useData((d) => d.care), useData((d) => d.home), useData((d) => d.money), useData((d) => d.library.books), useData((d) => d.photos), useData((d) => d.letters), useData((d) => d.nest)];
  const pictures = useMemo(() => (hidden.includes('goals') ? [] : photos.map((p) => p.src)), [photos, hidden]);
  return useMemo(() => {
    const ticks = new Map<string, number>();
    for (const day of Object.values(days)) for (const id of day.habits) ticks.set(id, (ticks.get(id) ?? 0) + 1);
    const { done } = careOn(care, today);
    const see = (id: (typeof hidden)[number]) => !hidden.includes(id);
    return {
      hour,
      weather: see('wellbeing') ? weather : 'fair',
      level: allJars(money),
      dreams: dreamsIn(money).map((j) => j.dream ?? 'gift'),
      habits: see('habits') ? habits.filter((h) => !h.archivedOn).map((h) => ({ color: h.color, ticks: ticks.get(h.id) ?? 0 })) : [],
      candles: see('care') ? care.rituals.map((r) => done.includes(r.id)) : [],
      shine: see('home') ? shining(home.tasks) : [],
      books: see('library') ? books.filter((b) => b.status === 'finished').sort((a, b) => (a.finishedOn ?? '').localeCompare(b.finishedOn ?? '')).map((b) => b.color) : [],
      photos: pictures,
      things: THINGS.filter((t, i) => shown(nest, t.id) && !(t.spot && THINGS.some((o, k) => k > i && o.spot === t.spot && shown(nest, o.id)))).map((t) => t.id),
      letter: see('letters') && arrived(letters, today).length > 0,
    };
  }, [hour, weather, today, hidden, days, habits, care, home, money, books, pictures, letters, nest]);
}
