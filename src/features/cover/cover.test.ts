import { beforeEach, describe, expect, test, vi } from 'vitest';
import { emptyData } from '@/lib/model';
import { openingFor } from './opening';
import { wordsOf, WORDS } from './words';

const settings = (onboarded: boolean) => ({ ...emptyData().settings, onboarded });
const device = ({ calm = false, hash = '#/today' } = {}) => {
  vi.stubGlobal('matchMedia', () => ({ matches: calm }));
  vi.stubGlobal('location', { hash });
};

describe('when the opening plays', () => {
  beforeEach(() => {
    const kept = new Map<string, string>();
    vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
    device();
    return () => vi.unstubAllGlobals();
  });
  test('the first time on a device, and never again by itself', () => {
    expect(openingFor(settings(true))).toBe(true);
    expect(openingFor(settings(true))).toBe(false);
  });
  test('a new planner always starts with it', () => {
    device({ calm: true });
    expect(openingFor(settings(false))).toBe(true);
    expect(openingFor(settings(false))).toBe(true);
  });
  test('not over another page, and not when the device asks for less movement', () => {
    device({ hash: '#/week' });
    expect(openingFor(settings(true))).toBe(false);
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined });
    device({ calm: true });
    expect(openingFor(settings(true))).toBe(false);
  });
  test('without storage it does not come back at every visit', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('closed'); }, setItem: () => undefined });
    expect(openingFor(settings(true))).toBe(false);
  });
});

test('the petals carry the reader’s own words first', () => {
  const goal = { id: 'g', why: '', createdAt: 1, milestones: [] };
  const w = wordsOf({ ...emptyData(), goals: [{ ...goal, title: 'Run ten' }, { ...goal, id: 'h', title: 'A goal with a very long name indeed' }, { ...goal, id: 'i', title: 'Call Mum' }] });
  expect(w[0]).toBe('Run ten');
  expect(w).toHaveLength(WORDS);
  expect(new Set(w).size).toBe(WORDS);
  expect(w.every((x) => x.length <= 20)).toBe(true);
});
