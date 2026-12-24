/** Tiny validators. Types are inferred from them, so the file format and the TypeScript types cannot drift apart. */
export type V<T> = (x: unknown, path: string) => T;
type Shape = Record<string, V<any>>;
type OptKeys<S extends Shape> = { [K in keyof S]: undefined extends ReturnType<S[K]> ? K : never }[keyof S];
type Obj<S extends Shape> = { [K in Exclude<keyof S, OptKeys<S>>]: ReturnType<S[K]> } & { [K in OptKeys<S>]?: ReturnType<S[K]> };
export type Infer<X> = X extends V<infer T> ? T : never;

export class SchemaError extends Error {}
const fail = (path: string, want: string): never => {
  throw new SchemaError(`${path || 'file'}: expected ${want}`);
};

export const str: V<string> = (x, p) => (typeof x === 'string' ? x : fail(p, 'text'));
export const num: V<number> = (x, p) => (typeof x === 'number' && Number.isFinite(x) ? x : fail(p, 'a number'));
export const bool: V<boolean> = (x, p) => (typeof x === 'boolean' ? x : fail(p, 'true or false'));
export const match = (re: RegExp, want: string): V<string> => (x, p) => (typeof x === 'string' && re.test(x) ? x : fail(p, want));
export const oneOf = <const T extends readonly (string | number | null)[]>(...all: T): V<T[number]> => (x, p) => (all.includes(x as never) ? (x as T[number]) : fail(p, all.join(' / ')));
export const opt = <T>(v: V<T>): V<T | undefined> => (x, p) => (x === undefined ? undefined : v(x, p));
export const nullable = <T>(v: V<T>): V<T | null> => (x, p) => (x === null ? null : v(x, p));
/** A missing value becomes the default, so a field added later does not break an older backup. */
export const def = <T, U extends T = T>(v: V<T>, make: () => U): V<T> => (x, p) => (x === undefined ? make() : v(x, p));
export const arr = <T>(v: V<T>): V<T[]> => (x, p) => (Array.isArray(x) ? x.map((y, i) => v(y, `${p}[${i}]`)) : fail(p, 'a list'));

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
export const obj = <S extends Shape>(shape: S): V<Obj<S>> => (x, p) => {
  if (!isObj(x)) return fail(p, 'an object');
  const out: Record<string, unknown> = {};
  for (const k in shape) {
    const v = shape[k]!(Object.hasOwn(x, k) ? x[k] : undefined, p ? `${p}.${k}` : k);
    if (v !== undefined) out[k] = v;
  }
  return out as Obj<S>;
};
export const rec = <T>(key: RegExp, v: V<T>): V<Record<string, T>> => (x, p) => {
  if (!isObj(x)) return fail(p, 'an object');
  const out: Record<string, T> = {};
  for (const k of Object.keys(x)) {
    if (!key.test(k) || k === '__proto__') fail(`${p}.${k}`, 'a valid key');
    out[k] = v(x[k], `${p}.${k}`);
  }
  return out;
};
