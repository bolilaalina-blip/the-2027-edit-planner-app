import type { ISODate } from './dates';
import type { AppData } from './model';

export type Hour = 'day' | 'dusk' | 'night';
/** Follows the clock of the device. */
export const hourOf = (now: Date): Hour => { const h = now.getHours() + now.getMinutes() / 60; return h < 6 || h >= 20.5 ? 'night' : h < 7.5 || h >= 18 ? 'dusk' : 'day'; };

export const WEATHERS = ['fair', 'sun', 'cloud', 'mist', 'drizzle', 'rain'] as const;
/** What is outside the window. Rain is as good as any weather, and it comes with a rainbow. */
export type Weather = (typeof WEATHERS)[number];
const BY_MOOD: Record<1 | 2 | 3 | 4 | 5, Weather> = { 5: 'sun', 4: 'cloud', 3: 'mist', 2: 'drizzle', 1: 'rain' };
/** Without a check-in the day is simply fair. */
export const weatherOn = (d: AppData, date: ISODate): Weather => { const mood = d.days[date]?.checkIn.mood; return mood ? BY_MOOD[mood] : 'fair'; };
