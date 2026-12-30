import { DAYS_IN_YEAR as N } from '@/lib/dates';

/**
 * The opening: 365 petals, one for every day of the year. They drift in, write the year, and close up into one flower.
 * Drawn with plain WebGL, so that it is there at once and nothing heavy has to load first.
 */
export interface Tones { core: string; deep: string; petal: string; heart: string; ground: string }
export interface Frame {
  /** Seconds since the start. */
  t: number;
  /** 0 to 1: the flower opens up towards the reader and lets them through. */
  out: number;
  /** 1 shows the open flower at once. */
  gather: number;
}
type Vec = [number, number, number];
type Quat = [number, number, number, number];

const TAU = Math.PI * 2;
const GOLDEN = 2.399963;
const FOV = 0.62;
const FAR = 6; // from the eye to the middle of the picture
const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rgb = (hex: string): Vec => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as Vec;
const blend = (a: Vec, b: Vec, k: number): Vec => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const times = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const about = (axis: 0 | 1 | 2, a: number): Quat => { const q: Quat = [0, 0, 0, Math.cos(a / 2)]; q[axis] = Math.sin(a / 2); return q; };
const between = (a: Quat, b: Quat, k: number): Quat => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; const q = a.map((n, i) => mix(n, b[i]! * s, k)) as Quat; const l = Math.hypot(...q) || 1; return q.map((n) => n / l) as Quat; };
const turn = (q: Quat, [x, y, z]: Vec): Vec => { const [a, b, c, w] = q; const [u, v, s] = [2 * (b * z - c * y), 2 * (c * x - a * z), 2 * (a * y - b * x)]; return [x + w * u + b * s - c * v, y + w * v + c * u - a * s, z + w * s + a * v - b * u]; };
/** The same numbers every time, so that the flower always looks the same. */
const dice = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** 365 places spread evenly over the letters. The font is the planner's own. */
export function lettering(lines: string[], font: string): { at: [number, number][]; step: number; wide: number; high: number } {
  const c = document.createElement('canvas');
  const size = 150;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.font = `700 ${size}px ${font}`;
  const wide = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + 8;
  const row = size * 0.86;
  [c.width, c.height] = [wide, Math.ceil(row * lines.length + 12)];
  g.font = `700 ${size}px ${font}`;
  g.textAlign = 'center';
  lines.forEach((l, i) => g.fillText(l, wide / 2, row * (i + 1) - size * 0.1));
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const ink: [number, number][] = [];
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (px[(y * c.width + x) * 4 + 3]! > 110) ink.push([x, y]);
  const roll = dice(27);
  for (let i = ink.length - 1; i > 0; i--) { const k = Math.floor(roll() * (i + 1)); [ink[i], ink[k]] = [ink[k]!, ink[i]!]; }
  // The widest distance at which there are still enough places
  const pick = (gap: number) => { const got: [number, number][] = []; for (const p of ink) { if (got.length >= N) break; if (got.every(([x, y]) => (x - p[0]) ** 2 + (y - p[1]) ** 2 >= gap * gap)) got.push(p); } return got; };
  let [low, high] = [1, 24];
  for (let i = 0; i < 7; i++) { const mid = (low + high) / 2; if (pick(mid).length >= N) low = mid; else high = mid; }
  const at = pick(low);
  while (at.length < N) at.push(ink[at.length % Math.max(1, ink.length)] ?? [wide / 2, c.height / 2]);
  return { at: at.map(([x, y]) => [(x - wide / 2) / wide, (c.height / 2 - y) / wide]), step: low / wide, wide: 1, high: c.height / wide };
}

const VERT = `#version 300 es
layout(location=0) in vec2 uv;
layout(location=1) in vec4 place; // xyz and size
layout(location=2) in vec4 turn;
layout(location=3) in vec4 form;  // how far it bends, how cupped, how deep inside the flower, light of its own
layout(location=4) in vec3 low;
layout(location=5) in vec3 top;
uniform vec4 view; // two scales of the lens, near, far
out vec3 vN; out vec3 vP; out vec2 vUv; out vec3 vLow; out vec3 vTop; out vec2 vForm;
vec3 spin(vec4 q, vec3 p){ return p + 2.0*cross(q.xyz, cross(q.xyz, p) + q.w*p); }
vec3 petal(vec2 p){
  float v = p.y;
  float w = 0.36*pow(max(sin(3.14159*pow(v*0.985+0.004, 0.66)),0.0),0.58)*mix(0.72,1.0,v);
  float x = p.x*w;
  float y = v - 0.045*smoothstep(0.86,1.0,v)*(1.0-abs(p.x))*1.0;
  float a = form.x*v;
  float r = abs(form.x) < 0.01 ? 0.0 : 1.0;
  vec3 q = r > 0.5 ? vec3(x, sin(a)/form.x, (cos(a)-1.0)/form.x) : vec3(x, y, 0.0);
  float cup = form.y*p.x*p.x*w*(0.5+0.5*v) + 0.012*sin(p.x*7.0+v*5.0)*v;
  q += cup*vec3(0.0, sin(a), -cos(a));
  return q;
}
void main(){
  vec2 p = vec2(uv.x, uv.y);
  vec3 a = petal(p);
  vec3 b = petal(p + vec2(0.02,0.0));
  vec3 c = petal(vec2(p.x, min(p.y+0.02,1.0)));
  vec3 d = petal(vec2(p.x, max(p.y-0.02,0.0)));
  vec3 across = b - a; if (length(across) < 1e-5) across = vec3(1e-3,0.0,0.0);
  vN = spin(turn, normalize(cross(across, c - d)));
  vec3 w = spin(turn, a*place.w) + place.xyz;
  vP = w; vUv = uv; vLow = low; vTop = top; vForm = form.zw;
  float z = w.z - ${FAR.toFixed(1)};
  gl_Position = vec4(w.x*view.x, w.y*view.y, (view.w+view.z)/(view.z-view.w)*z + 2.0*view.w*view.z/(view.z-view.w), -z);
}`;
const FRAG = `#version 300 es
precision highp float;
in vec3 vN; in vec3 vP; in vec2 vUv; in vec3 vLow; in vec3 vTop; in vec2 vForm;
uniform vec3 ground; uniform float strength;
out vec4 color;
void main(){
  vec3 toEye = normalize(vec3(0.0,0.0,${FAR.toFixed(1)}) - vP);
  vec3 n = normalize(vN); float face = dot(n,toEye) < 0.0 ? -1.0 : 1.0; n *= face;
  vec3 sun = normalize(vec3(-0.45,0.75,0.62));
  float d = dot(n,sun);
  float lit = 0.22 + 0.9*clamp(d*0.62+0.38,0.0,1.0);
  float through = pow(clamp(-d*0.5+0.5,0.0,1.0),2.0)*0.34;
  float v = vUv.y;
  vec3 base = mix(vLow, vTop, smoothstep(mix(0.02,0.3,vForm.x),1.0,v));
  base *= 1.0 - 0.09*pow(abs(sin(vUv.x*13.0)),6.0)*(1.0-v*0.7);
  base = mix(base, min(vTop*1.5+0.05, vec3(1.0)), 0.45*smoothstep(0.82,1.0,max(abs(vUv.x),v)));
  float shade = mix(1.0, mix(0.07,1.12,smoothstep(0.3,1.0,v)*0.75+0.25*smoothstep(0.0,0.6,v)), vForm.x);
  float edge = pow(1.0-abs(dot(n,toEye)),3.0);
  vec3 c = base*(lit*shade + through) + vLow*(1.0-clamp(lit*shade,0.0,1.0))*0.34 + vTop*edge*0.12*shade;
  c += (vForm.y < 0.0 ? vTop*0.9 : vec3(1.0,0.7,0.28)*0.6)*abs(vForm.y)*(0.3+0.8*v);
  float haze = smoothstep(-0.6,-5.0,vP.z)*0.82;
  c = mix(c, ground, haze);
  float grey = dot(c, vec3(0.3,0.55,0.15)); c = max(mix(vec3(grey), c, 1.22), 0.0);
  c = c/(1.0+0.1*c);
  color = vec4(pow(c, vec3(1.0/2.2))*strength, strength);
}`;
const DOTS_V = `#version 300 es
layout(location=0) in vec4 dot_; uniform vec4 view; uniform float t; uniform float px; out float vA;
void main(){
  float y = mod(dot_.y + t*(0.05+0.05*dot_.w) + 3.0, 6.0) - 3.0;
  vec3 w = vec3(dot_.x + 0.15*sin(t*0.4+dot_.w*20.0), y, dot_.z);
  float z = w.z - ${FAR.toFixed(1)};
  gl_Position = vec4(w.x*view.x, w.y*view.y, 0.0, -z);
  gl_PointSize = px*(0.03+0.07*dot_.w*dot_.w)/-z;
  vA = (0.25+0.75*dot_.w)*(0.5+0.5*sin(t*(0.7+dot_.w)+dot_.x*9.0));
}`;
const DOTS_F = `#version 300 es
precision mediump float; in float vA; uniform vec3 tone; uniform float strength; out vec4 color;
void main(){ float d = length(gl_PointCoord-0.5)*2.0; float a = pow(max(1.0-d,0.0),2.2)*vA*0.5*strength; color = vec4(tone*a, a*0.4); }`;

export interface Petals {
  size: (w: number, h: number, ratio: number) => void;
  draw: (f: Frame) => void;
  /** Where the words are on screen: x and y in pixels and how close they are, 0 to 1. */
  words: (n: number) => [number, number, number][];
  /** The middle of the flower on screen. */
  heart: () => [number, number];
  dispose: () => void;
}
export interface Plan {
  tones: Tones;
  /** Writes the year first. Without it the petals come straight to the flower. */
  year: boolean;
  /** Days that have come: these petals have their full colour, and the last of them is golden. Null colours all of them. */
  day: number | null;
  font: string;
}

/** Returns null on a device without WebGL 2. */
export function createPetals(canvas: HTMLCanvasElement, plan: Plan): Petals | null {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const program = (v: string, f: string) => {
    const p = gl.createProgram();
    for (const [kind, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const s = gl.createShader(kind)!; gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); }
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const main = program(VERT, FRAG);
  const dots = program(DOTS_V, DOTS_F);
  if (!main || !dots) return null;
  const spot = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name);

  // One petal, 7 by 11 points
  const [across, along] = [6, 10];
  const grid: number[] = [];
  const order: number[] = [];
  for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) grid.push((i / across) * 2 - 1, j / along);
  for (let j = 0; j < along; j++) for (let i = 0; i < across; i++) { const a = j * (across + 1) + i; order.push(a, a + 1, a + across + 1, a + 1, a + across + 2, a + across + 1); }
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  const buffer = (data: BufferSource, target: number = gl.ARRAY_BUFFER, use: number = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, use); return b; };
  buffer(new Float32Array(grid));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  buffer(new Uint16Array(order), gl.ELEMENT_ARRAY_BUFFER);
  const WIDTH = 18;
  const live = new Float32Array(N * WIDTH);
  const liveBuffer = buffer(live, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW);
  ([[1, 4, 0], [2, 4, 4], [3, 4, 8], [4, 3, 12], [5, 3, 15]] as const).forEach(([at, n, from]) => { gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, WIDTH * 4, from * 4); gl.vertexAttribDivisor(at, 1); });
  const roll = dice(2027);
  const air = gl.createVertexArray();
  gl.bindVertexArray(air);
  const AIR = 80;
  buffer(new Float32Array(Array.from({ length: AIR }, () => [(roll() - 0.5) * 9, (roll() - 0.5) * 6, -3 + roll() * 5, roll()]).flat()));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);

  const tones = Object.fromEntries(Object.entries(plan.tones).map(([k, v]) => [k, rgb(v)])) as Record<keyof Tones, Vec>;
  const white: Vec = [1, 0.9, 0.82];
  const each = Array.from({ length: N }, (_, i) => {
    const k = i / (N - 1);
    const r = [roll(), roll(), roll(), roll(), roll(), roll()] as [number, number, number, number, number, number];
    const come = plan.day === null || i >= N - plan.day; // a flower opens from the outside
    const gold = plan.day !== null && i === N - plan.day;
    // Deep in the middle, light at the rim. Days still to come wait in a pale shade.
    const top = blend(blend(blend(tones.core, tones.deep, 0.25), tones.petal, smooth(0.05, 0.7, k)), white, 0.42 * smooth(0.45, 1, k) + Math.max(0, r[0] - 0.6) * 0.2);
    const low = blend(blend(tones.core, tones.ground, 0.3), tones.deep, smooth(0.15, 1, k) * 0.9);
    const pale = blend(tones.petal, white, 0.72);
    return { k, r, gold, top: gold ? blend(tones.heart, white, 0.15) : plan.day === null ? top : come ? blend(tones.petal, tones.deep, 0.25 + r[0] * 0.55) : pale, low: gold ? tones.heart : plan.day === null ? low : come ? tones.core : blend(tones.petal, white, 0.3) };
  });

  let [w, h] = [1, 1];
  let [halfW, halfH] = [1, 1];
  let lens: [number, number] = [1, 1];
  let text = { at: [] as [number, number][], step: 0.01, wide: 1, high: 1 };
  let written = 1; // width of the year on screen
  let bloom = 1; // radius of the flower
  let centre: Vec = [0, 0, 0];
  const spots: Vec[] = each.map(() => [0, 0, 0]);
  const size: Petals['size'] = (cw, ch, ratio) => {
    [w, h] = [cw, ch];
    [canvas.width, canvas.height] = [Math.round(cw * ratio), Math.round(ch * ratio)];
    halfH = FAR * Math.tan(FOV / 2);
    halfW = (halfH * cw) / ch;
    lens = [FAR / halfW, FAR / halfH];
    const tall = ch > cw * 1.05;
    text = plan.year ? lettering(tall ? ['20', '27'] : ['2027'], plan.font) : text;
    written = Math.min(halfW * 2 * (tall ? 0.8 : 0.74), (halfH * 2 * 0.72) / text.high);
    bloom = tall ? Math.min(halfW * 0.88, halfH * 0.5) : Math.min(halfW * 0.5, halfH * 0.86);
    centre = tall ? [0, halfH * 0.3, 0] : [halfW * 0.42, 0, 0];
    if (tall && plan.year) {
      // Between the name on top and the words below
      const room = ch - 52 - (ch < 640 ? 318 : 372);
      const unit = (halfH * 2) / ch;
      bloom = Math.min(halfW * 0.88, room * 0.54 * unit);
      centre = [0, halfH - (52 + room * 0.47) * unit, 0];
    }
  };

  const drift = (i: number, t: number): { at: Vec; turn: Quat; size: number } => {
    const { r } = each[i]!;
    const word = i % 23 === 5 ? (i - 5) / 23 : -1; // these carry the words, so they keep clear of each other
    const z = word >= 0 ? 0.2 + r[2] * 0.5 : -3.4 + r[2] * 5.6;
    const [bw, bh] = [halfW * (1.25 - z * 0.12), halfH * (1.3 - z * 0.1)];
    let [x, y] = [(r[0] * 2 - 1) * bw, (r[1] * 2 - 1) * bh];
    if (word >= 0) { const rows = 8; const row = word % rows; x = ((word < rows ? -0.86 : 0.08) + r[0] * 0.18 + (row % 2) * 0.1) * halfW; y = (row < 4 ? 0.78 - row * 0.17 : -0.2 - (row - 4) * 0.17) * halfH; }
    y -= word >= 0 ? (t - 1.6) * 0.05 : ((t * (0.12 + r[3] * 0.16)) % (bh * 2));
    if (y < -bh) y += bh * 2;
    x += Math.sin(t * (0.5 + r[4] * 0.6) + r[5] * TAU) * (word >= 0 ? 0.03 : 0.16);
    return { at: [x, y, z], turn: times(times(about(1, r[3] * TAU + t * (0.4 + r[0])), about(0, r[4] * TAU + t * (0.3 + r[1] * 0.8))), about(2, r[5] * TAU)), size: 0.17 + r[5] * 0.13 };
  };
  const year = (i: number, t: number): { at: Vec; turn: Quat; size: number } => {
    const { r } = each[i]!;
    const [x, y] = text.at[i] ?? [0, 0];
    const wave = Math.sin(t * 2.2 - x * 7 + r[1] * 1.4);
    const long = text.step * written * 1.9;
    const lie = about(2, r[0] * TAU);
    const mid = turn(lie, [0, long / 2, 0]);
    return { at: [x * written - mid[0], y * written - mid[1], 0.5 + (r[2] - 0.5) * 0.14], turn: times(times(about(0, wave * 0.34), about(1, (r[3] - 0.5) * 1.1)), lie), size: long };
  };
  const lean = about(0, 1.08);
  const flower = (i: number, t: number, open: number): { at: Vec; turn: Quat; size: number; bend: number; cup: number } => {
    const { k, r, gold } = each[i]!;
    const far = k ** 0.8;
    const tilt = mix(mix(0.02, 0.36, far), mix(0.06, 1.78, k ** 0.86) + (r[0] - 0.5) * 0.2, open) - (gold ? 0.34 * k * open : 0); // today's petal lies over its neighbours
    const long = mix(0.2, 1.0, k ** 0.8) * (gold ? 1.16 : 0.9 + r[1] * 0.2);
    const q = times(about(1, i * GOLDEN + t * 0.13), about(0, tilt));
    const base = turn(about(1, i * GOLDEN + t * 0.13), [0, 0.3 * (1 - k) - 0.16, 0.02 + 0.12 * Math.sqrt(k)]);
    const breath = 1 + Math.sin(t * 1.1 + k * 3) * 0.008;
    const p = turn(lean, base);
    return { at: [centre[0] + p[0] * bloom, centre[1] + p[1] * bloom, centre[2] + p[2] * bloom], turn: times(lean, q), size: long * bloom * breath, bend: mix(mix(0.9, 0.7, k), mix(1.3, -0.5, smooth(0.05, 1, k)), open), cup: mix(1.5, 0.34, smooth(0, 0.8, k)) };
  };

  const draw: Petals['draw'] = ({ t, out, gather }) => {
    const [A, B] = plan.year ? [3.1, 5.9] : [-9, 0]; // when the year is written, and when it turns into the flower
    each.forEach((e, i) => {
      const { r, k } = e;
      const p1 = plan.year ? smooth(0, 1, (t - A - r[4] * 0.55) / 1.25) : 0;
      const late = e.gold ? 1.05 : 0;
      const p2 = Math.max(gather, smooth(0, 1, (t - B - k * 0.75 - r[3] * 0.2 - late) / (plan.year ? 1.35 : 1.15)));
      const open = Math.max(gather, smooth(0, 1, (t - B - 0.55 - k * 0.5 - late) / (plan.year ? 2.1 : 1.5)));
      let s: { at: Vec; turn: Quat; size: number; bend?: number; cup?: number } = drift(i, t);
      const born = Math.max(gather, plan.year ? smooth(0, 1, (t - r[1] * 0.9) / 0.9) : smooth(0, 1, (t - r[1] * 0.2) / 0.4));
      s.size *= born;
      if (p1 > 0 && p2 < 1) { const y = year(i, t); const lift = Math.sin(p1 * Math.PI); s = { at: [mix(s.at[0], y.at[0], p1), mix(s.at[1], y.at[1], p1) + lift * (r[0] - 0.5) * 0.7, mix(s.at[2], y.at[2], p1)], turn: between(s.turn, y.turn, p1), size: mix(s.size, y.size, p1) }; }
      let [bend, cup, inside] = [0.7 * (r[2] - 0.2), 0.9, 0];
      if (p2 > 0) {
        const f = flower(i, t, open);
        const wind = Math.sin(p2 * Math.PI);
        // They turn around a point that travels with them, so that the swarm stays in the picture
        const [mx, my] = [centre[0] * p2, centre[1] * p2];
        const [dx, dy] = [mix(s.at[0], f.at[0], p2) - mx, mix(s.at[1], f.at[1], p2) - my];
        const a = (1 - p2) * p2 * 5.2;
        const wide = 1 + wind * 0.18;
        s = { at: [mx + (dx * Math.cos(a) - dy * Math.sin(a)) * wide, my + (dx * Math.sin(a) + dy * Math.cos(a)) * wide, mix(s.at[2], f.at[2], p2) + wind * (0.3 + r[5] * 0.9)], turn: between(s.turn, f.turn, p2), size: mix(s.size, f.size, p2) };
        bend = mix(bend, f.bend, p2); cup = mix(cup, f.cup, p2); inside = p2 ** 3;
      }
      if (out > 0) {
        // Every petal goes its own way past the reader, the outer ones first
        const go = clamp((out - (1 - k) * 0.18) / 0.82);
        const far = go * go;
        const a = i * GOLDEN;
        const side = [s.at[0] - centre[0], s.at[1] - centre[1]] as const;
        const l = Math.hypot(...side) || 1;
        const reach = far * (2.2 + r[1] * 2.4) * Math.max(1, halfW);
        s.at = [s.at[0] + (side[0] / l * 0.75 + Math.cos(a) * 0.25) * reach, s.at[1] + (side[1] / l * 0.75 + Math.sin(a) * 0.25) * reach, s.at[2] + far * (1.6 + r[2] * 3.4)];
        s.turn = times(about(r[3] > 0.5 ? 0 : 1, go * (r[4] - 0.5) * 5), s.turn);
        inside *= 1 - go;
      }
      spots[i] = s.at;
      live.set([...s.at, Math.max(0.0001, s.size), ...s.turn, bend, cup, inside, (e.gold ? 0.24 + 0.14 * Math.sin(t * 2.4) : 0) - p1 * (1 - p2) * 0.6, ...e.low, ...e.top], i * WIDTH);
    });
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const strength = 1 - smooth(0.72, 1, out);
    gl.useProgram(main);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.uniform4f(spot(main, 'view'), lens[0], lens[1], 0.15, 16);
    gl.uniform3f(spot(main, 'ground'), ...tones.ground);
    gl.uniform1f(spot(main, 'strength'), strength);
    gl.bindVertexArray(shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, liveBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, live);
    gl.drawElementsInstanced(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0, N);
    gl.useProgram(dots);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform4f(spot(dots, 'view'), lens[0], lens[1], 0, 0);
    gl.uniform1f(spot(dots, 't'), t);
    gl.uniform1f(spot(dots, 'px'), canvas.height * lens[1] * 0.5 * 2);
    gl.uniform3f(spot(dots, 'tone'), ...blend(tones.heart, white, 0.4));
    gl.uniform1f(spot(dots, 'strength'), smooth(0, 1.2, t + gather * 9) * (1 - out));
    gl.bindVertexArray(air);
    gl.drawArrays(gl.POINTS, 0, AIR);
  };
  const seen = ([x, y, z]: Vec): [number, number] => [w / 2 + ((x * lens[0]) / (FAR - z)) * (w / 2), h / 2 - ((y * lens[1]) / (FAR - z)) * (h / 2)];
  return {
    size, draw,
    words: (n) => Array.from({ length: n }, (_, k) => { const at = spots[k * 23 + 5]!; return [...seen(at), clamp(at[2] / 0.7)]; }),
    heart: () => seen(centre),
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}
