import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { THEME_IDS } from '@/lib/model';
import { contrast, mix, tint } from '@/lib/tint';

/** Glass has no colour of its own, so what an automatic check cannot see on the page is calculated here. */
const css = readFileSync('src/styles/themes.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, on, body]) => ({ on: on!, vars: Object.fromEntries([...body!.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k!, v!.trim()])) }));
const look = (id: string) => Object.assign({}, ...rules.filter((r) => /\[data-look\]/.test(r.on) || r.on.includes(`'${id}'`)).map((r) => r.vars)) as Record<string, string>;
const solid = (v: Record<string, string>, name: string): string => { const x = v[name]!; const ref = /^var\((--[\w-]+)\)$/.exec(x); return ref ? solid(v, ref[1]!) : x; };
const alpha = (x: string) => Number(/\/ ([\d.]+)\)/.exec(x)?.[1] ?? 1);

const TEXT = ['--ink', '--text-muted', '--accent', '--urgent', '--soon', '--h-rose', '--h-coral', '--h-amber', '--h-green', '--h-teal', '--h-plum'];
describe.each(THEME_IDS)('the look %s', (id) => {
  const v = look(id);
  // The brightest light of the page, alone and under a card and a second card inside it
  const lights = ['--bg', '--deep', '--g1', '--g2', '--g3'].map((n) => v[n]!);
  const card = alpha(v['--card']!);
  const grounds = id === 'cream' ? [v['--bg']!, v['--well']!] : [...lights, ...lights.map((c) => mix(c, '#ffffff', card)), v['--paper']!, mix(v['--paper']!, '#ffffff', card), v['--peak']!];

  it('is readable on every ground', () => {
    for (const g of grounds) {
      for (const name of TEXT) expect(contrast(solid(v, name), g), `${name} on ${g}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(v['--control']!, g), `--control on ${g}`).toBeGreaterThanOrEqual(3);
    }
    for (const name of ['--ink', '--text-muted', '--urgent']) expect(contrast(v[name]!, v['--soft']!), `${name} on soft`).toBeGreaterThanOrEqual(4.5);
    for (const [on, under] of [['--on-accent', '--accent'], ['--on-cta', '--cta'], ['--on-pill', '--pill'], ['--bg', '--ink'], ['--on-accent', '--urgent']] as const) expect(contrast(solid(v, on), solid(v, under)), `${on} on ${under}`).toBeGreaterThanOrEqual(4.5);
    for (const name of TEXT.slice(5)) expect(contrast(solid(v, '--on-accent'), v[name]!), `tick on ${name}`).toBeGreaterThanOrEqual(4.5);
    for (const name of ['--m-fixed', '--m-variable', '--m-subs', '--m-debt', '--m-save']) expect(contrast(v[name]!, v['--paper']!), name).toBeGreaterThanOrEqual(3);
  });
  it('stays readable with any colour of your own', () => {
    for (let i = 0; i < 4096; i += 31) {
      const picked = `#${[...i.toString(16).padStart(3, '0')].map((c) => c + c).join('')}`;
      const t = tint(picked, { bg: v['--peak']!, paper: v['--paper']!, ink: v['--ink']! });
      for (const g of grounds) expect(contrast(t.accent, g), `${picked} on ${g}`).toBeGreaterThanOrEqual(4.5);
      expect(contrast(t.onAccent, t.accent), picked).toBeGreaterThanOrEqual(4.5);
      expect(contrast(v['--text-muted']!, t.soft), picked).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it('never writes in a see-through colour', () => {
  // --color-bg and --color-paper are glass: right for a ground, invisible as text. Text on a light pill is text-ground.
  const files = import.meta.glob<string>('../**/*.tsx', { eager: true, query: '?raw', import: 'default' });
  expect(Object.entries(files).filter(([, code]) => /[\s"'`](?:text|fill|stroke)-(?:bg|paper)[\s"'`/]/.test(code)).map(([name]) => name)).toEqual([]);
});
