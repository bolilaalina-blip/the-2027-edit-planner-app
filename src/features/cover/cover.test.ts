import { beforeEach, describe, expect, test, vi } from 'vitest';
import { emptyData } from '@/lib/model';
import { openingFor } from './opening';
import { petalOf, wordsOf, WORDS } from './words';

const settings = (s = {}) => ({ ...emptyData().settings, onboarded: true, ...s });
const device = (day: string, { calm = false, hash = '#/today' } = {}) => {
  vi.setSystemTime(new Date(`${day}T09:00:00`));
  vi.stubGlobal('matchMedia', () => ({ matches: calm }));
  vi.stubGlobal('location', { hash });
};

describe('when the opening plays', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
    return () => { vi.useRealTimers(); vi.unstubAllGlobals(); };
  });
  test('the whole story once, then the short one on every new day', () => {
    device('2027-03-10');
    expect(openingFor(settings())).toBe('story');
    expect(openingFor(settings())).toBeNull();
    device('2027-03-11');
    expect(openingFor(settings())).toBe('daily');
    expect(openingFor(settings())).toBeNull();
    device('2027-03-12', { hash: '' });
    expect(openingFor(settings())).toBe('daily');
  });
  test('a new planner always starts with the cover', () => {
    device('2027-03-10', { calm: true });
    expect(openingFor(settings({ onboarded: false, opening: false }))).toBe('story');
  });
  test('never on another page, when switched off, or when the device asks for less movement', () => {
    device('2027-03-10', { hash: '#/week' });
    expect(openingFor(settings())).toBeNull();
    device('2027-03-11', { calm: true });
    expect(openingFor(settings())).toBeNull();
    device('2027-03-12');
    expect(openingFor(settings({ opening: false }))).toBeNull();
  });
  test('without storage it does not come back at every visit', () => {
    device('2027-03-10');
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('closed'); }, setItem: () => undefined });
    expect(openingFor(settings())).toBeNull();
  });
});

test('the petals are counted before, during and after the year', () => {
  expect(petalOf('2026-12-30')).toEqual({ day: 0, line: 'The first petal opens in 2 days' });
  expect(petalOf('2026-12-31').line).toBe('The first petal opens tomorrow');
  expect(petalOf('2027-01-01')).toEqual({ day: 1, line: 'Petal 1 of 365' });
  expect(petalOf('2027-12-31')).toEqual({ day: 365, line: 'Petal 365 of 365' });
  expect(petalOf('2028-01-01').day).toBe(365);
});

test('the petals carry the reader’s own words first', () => {
  const goal = { id: 'g', why: '', createdAt: 1, milestones: [] };
  const w = wordsOf({ ...emptyData(), goals: [{ ...goal, title: 'Run ten' }, { ...goal, id: 'h', title: 'A goal with a very long name indeed' }, { ...goal, id: 'i', title: 'Call Mum' }] });
  expect(w[0]).toBe('Run ten');
  expect(w).toHaveLength(WORDS);
  expect(new Set(w).size).toBe(WORDS);
  expect(w.every((x) => x.length <= 20)).toBe(true);
});
