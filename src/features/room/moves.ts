import { Bone as Joint, BufferGeometry, CircleGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, Quaternion, Skeleton, SkinnedMesh, Vector3, type Material } from 'three';
import type { Act } from '@/lib/acts';
import type { Me, RoomStyle } from '@/lib/model';
import { faceCream, sleepMask } from './face';
import { LOOKS } from './looks';
import { BONES, PARENT, Y, jointsOf, personShape, type Bone } from './person';
import { Clay, type Vec } from './shapes';

/** In these the figure sits or lies, and stays so while a card is open. */
const SETTLED: Act[] = ['desk', 'cup', 'read', 'mask', 'sleep'];
type Spot = [x: number, z: number, turn: number];

const HOME: Spot = [0.4, 0.86, Math.PI / 4];
const MIRROR: Spot = [-1.72, 2.62, 1.1];
/** Where the standing scenes happen: on the mat, on the free floor, next to the jar. */
const MAT: Spot = [-0.35, 2.5, 1.15];
const FLOOR: Spot = [0.25, 1.95, 0.7];
const JAR: Spot = [1.8, 1.6, 1.15];
/** How long each scene lasts once the figure is there. */
const LAST = 3600;
const PACE = 1.9;

/** A whole body in numbers. Hands and feet say where they want to be, the joints follow. */
interface Pose { hip: Vec; lean: Vec; back: Vec; head: Vec; handL: Vec; handR: Vec; elbowL: Vec; elbowR: Vec; footL: Vec; footR: Vec; toes: Vec }
const STAND: Pose = { hip: [0.012, 1.305, 0], lean: [0, 0, 0.018], back: [0, 0, -0.03], head: [0.02, 0, 0.012], handL: [0.3, 1.26, 0.06], handR: [-0.29, 1.255, 0.05], elbowL: [0.35, 0, -1], elbowR: [-0.35, 0, -1], footL: [0.115, Y.foot, 0.05], footR: [-0.1, Y.foot, -0.02], toes: [0, 0, 0.18] };
const KEYS = Object.keys(STAND) as (keyof Pose)[];
const between = (a: Pose, b: Pose, k: number) => Object.fromEntries(KEYS.map((n) => [n, a[n].map((v, i) => v + (b[n][i]! - v) * k)])) as unknown as Pose;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
/** 0 before `a`, 1 after `b`. */
const from0 = (a: number, b: number, s: number) => ease(clamp((s - a) / (b - a)));
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** Feet stay where they touch the floor: the stride fits the speed. */
const walk = (far: number): Pose => {
  const p = (far / 1.5) % 1;
  const foot = (q: number, x: number): [Vec, number] => { const t = (q + 1) % 1; return t < 0.5 ? [[x, Y.foot, 0.36 - t * 1.5], t > 0.36 ? (t - 0.36) * 2.4 : 0] : [[x, Y.foot + Math.sin((t - 0.5) * Math.PI * 2) * 0.17, -0.39 + ease((t - 0.5) * 2) * 0.75], 0.34 * (1 - (t - 0.5) * 2.6)]; };
  const [l, lt] = foot(p, 0.075);
  const [r, rt] = foot(p + 0.5, -0.075);
  const s = Math.sin(p * Math.PI * 2 + 0.9);
  return { hip: [0, 1.262 + Math.cos(p * Math.PI * 4 + 0.6) * 0.014, 0], lean: [0.03, s * 0.1, 0], back: [0.03, -s * 0.2, 0], head: [-0.02, s * 0.09, 0], handL: [0.27, 1.27 + Math.abs(s) * 0.03, 0.05 - s * 0.24], handR: [-0.27, 1.27 + Math.abs(s) * 0.03, 0.05 + s * 0.24], elbowL: [0.25, 0, -1], elbowR: [-0.25, 0, -1], footL: l, footR: r, toes: [lt, rt, 0.05] };
};
const sit = (seat: number, far: number, more: Partial<Pose>): Pose => ({ ...STAND, hip: [0, seat + 0.115, 0], lean: [0, 0, 0], back: [0, 0, 0], footL: [0.12, Y.foot, far], footR: [-0.11, Y.foot, far - 0.05], elbowL: [0.8, -0.4, -0.5], elbowR: [-0.8, -0.4, -0.5], toes: [0, 0, 0.12], ...more });

const SEATS: Record<RoomStyle, number> = { paris: 0.56, academia: 0.63, cozy: 0.56, japanese: 0.385, boho: 0.565 };

/** A short line from any place to any place, around the furniture. */
export function route(from: [number, number], to: [number, number], things: [number, number][]): [number, number][] {
  const [size, n, low] = [0.14, 42, -2.94];
  const box = (x: number, z: number, x0: number, x1: number, z0: number, z1: number) => x > x0 - 0.2 && x < x1 + 0.2 && z > z0 - 0.2 && z < z1 + 0.2;
  const round = (x: number, z: number, a: number, b: number, r: number) => Math.hypot(x - a, z - b) < r + 0.2;
  const shut = (x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) > 2.8 || box(x, z, -2.72, -0.74, -3, -0.02) || round(x, z, -0.42, -2.6, 0.25) || box(x, z, -0.1, 1.7, -3, -2.15) || box(x, z, 0.36, 0.94, -2.2, -1.4) || box(x, z, 1.8, 3, -3, -2.4) || round(x, z, 2.12, 0.3, 0.52) || round(x, z, 2.35, 1.85, 0.4) || round(x, z, 1.42, 2.6, 0.26) || round(x, z, 1.36, -0.12, 0.2) || round(x, z, 2.7, 1.1, 0.2) || box(x, z, -3, -2.42, 0.42, 1.88) || things.some(([a, b]) => round(x, z, a, b, 0.32));
  const cell = (v: number) => Math.min(n - 1, Math.max(0, Math.round((v - low) / size)));
  const spot = (i: number): [number, number] => [low + (i % n) * size, low + Math.floor(i / n) * size];
  const [start, end] = [cell(from[0]) + cell(from[1]) * n, cell(to[0]) + cell(to[1]) * n];
  // The ends may stand close to a thing: there the rule is lifted
  const ok = (x: number, z: number) => !shut(x, z) || Math.hypot(x - from[0], z - from[1]) < 0.34 || Math.hypot(x - to[0], z - to[1]) < 0.34;
  const cost = new Float32Array(n * n).fill(Infinity);
  const came = new Int32Array(n * n).fill(-1);
  const open = new Set([start]);
  const guess = (i: number) => { const [x, z] = spot(i); return Math.hypot(x - to[0], z - to[1]); };
  cost[start] = 0;
  while (open.size) {
    let best = -1;
    for (const i of open) if (best < 0 || cost[i]! + guess(i) < cost[best]! + guess(best)) best = i;
    if (best === end) break;
    open.delete(best);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const [x, z] = [(best % n) + a, Math.floor(best / n) + b];
      if ((!a && !b) || x < 0 || z < 0 || x >= n || z >= n) continue;
      const i = x + z * n;
      const c = cost[best]! + Math.hypot(a, b) * size;
      if (c < cost[i]! && ok(...spot(i))) { cost[i] = c; came[i] = best; open.add(i); }
    }
  }
  const all: [number, number][] = [to];
  for (let i = came[end]!; i >= 0 && i !== start; i = came[i]!) all.unshift(spot(i));
  all.unshift(from);
  // Straighten: leave out every corner that can be cut
  const clear = (a: [number, number], b: [number, number]) => { const steps = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.06); for (let i = 1; i < steps; i++) if (!ok(a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps)) return false; return true; };
  const out: [number, number][] = [from];
  for (let i = 0; i < all.length - 1; ) { let j = all.length - 1; while (j > i + 1 && !clear(all[i]!, all[j]!)) j--; out.push(all[j]!); i = j; }
  return out;
}

interface Part { ms: number; run: (t: number, seconds: number) => void; done?: () => void }

/** `began_` is told when a scene starts and `ended_` when it is over, so the room can join in. */
export function createPerson(first: Me, style: RoomStyle, matte: Material, still: boolean, began_: (a: Act) => void = () => {}, ended_: () => void = () => {}) {
  const root = new Group();
  root.rotation.order = 'YXZ'; // first the way it faces, then lying down
  const bones = Object.fromEntries(BONES.map((b) => [b, new Joint()])) as Record<Bone, Joint>;
  for (const b of BONES) { const up = PARENT[b]; if (up) bones[up].add(bones[b]); }
  const mesh = new SkinnedMesh(new BufferGeometry(), matte);
  mesh.frustumCulled = false;
  mesh.add(bones.hips);
  root.add(mesh);
  // A plain shape that is easy to hit with a finger
  const body = new Mesh(new CylinderGeometry(0.34, 0.3, 2.7, 8), matte);
  body.position.y = 1.35;
  body.visible = false;
  body.name = 'mirror';
  root.add(body);
  // A soft shadow on the floor. The real ones are drawn once, for things that stand still.
  const round = new CircleGeometry(0.42, 28);
  round.setAttribute('color', new Float32BufferAttribute(Array.from({ length: round.getAttribute('position').count }, (_, i) => [0.16, 0.08, 0.07, i ? 0 : 0.5]).flat(), 4));
  const shade = new Mesh(round, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  shade.rotation.x = -Math.PI / 2;
  shade.position.set(0.05, 0.058, 0.02);
  root.add(shade);

  let joints = jointsOf(first.shape);
  let seat = SEATS[style];
  let low = style === 'japanese';
  const wear = (me: Me) => {
    joints = jointsOf(me.shape);
    for (const b of BONES) { const up = PARENT[b]; const [x, y, z] = joints[b]; const [a, c, d] = up ? joints[up] : [0, 0, 0]; bones[b].position.set(x - a, y - c, z - d); bones[b].quaternion.identity(); }
    mesh.geometry.dispose();
    mesh.geometry = personShape(me);
    for (const [m, make] of [[cream, faceCream], [blind, sleepMask]] as const) { m.geometry.dispose(); m.geometry = make(me.shape); m.position.set(0, -joints.head[1], 0); }
    mesh.updateMatrixWorld(true);
    mesh.bind(new Skeleton(BONES.map((b) => bones[b]), BONES.map((b) => new Matrix4().makeTranslation(-joints[b][0], -joints[b][1], -joints[b][2]))), new Matrix4());
    show(now);
  };

  // Things for the hands
  const onHead = () => { const m = new Mesh(new BufferGeometry(), matte); m.visible = false; bones.head.add(m); return m; };
  const [cream, blind] = [onHead(), onHead()];
  const prop = (make: (c: Clay) => void) => { const c = new Clay(); make(c); const m = new Mesh(c.fire(), matte); m.visible = false; root.add(m); return m; };
  const pen = prop((c) => c.rod([0, -0.05, 0.02], [0.02, 0.1, -0.05], 0.007, '#b8935a').ball(0.008, '#4a2536', [0.02, 0.1, -0.05], { detail: 1 }));
  const cup = prop((c) => c.pot([[0, 0], [0.045, 0], [0.058, 0.025], [0.06, 0.1], [0.052, 0.1], [0.048, 0.085]], '#f5eee4', [0, -0.05, 0]).disc(0.05, '#7a4b32', [0, 0.036, 0], [-Math.PI / 2, 0, 0]).ring(0.028, 0.008, '#f5eee4', [-0.072, 0.0, 0]));
  const can = prop((c) => {
    const [tin, dark] = ['#b8935a', '#94713d'];
    c.tube(0.095, 0.105, 0.19, tin, [0, -0.17, 0], { sides: 26 }).tube(0.099, 0.099, 0.014, dark, [0, -0.075, 0], { sides: 26 }).tube(0.109, 0.109, 0.014, dark, [0, -0.265, 0], { sides: 26 });
    c.ring(0.075, 0.01, dark, [0, -0.068, 0], [0, Math.PI / 2, 0], Math.PI).rod([0, -0.22, 0.09], [0, -0.04, 0.33], 0.02, tin, 0.013).tube(0.036, 0.016, 0.04, dark, [0, -0.025, 0.348], { turn: [0.9, 0, 0], sides: 16 });
  });
  const drops = prop((c) => { for (let i = 0; i < 16; i++) c.ball(0.009, i % 3 ? '#bcd6dc' : '#e6f2f3', [((i * 7) % 5 - 2) * 0.012, -i * 0.032, i * 0.006 + ((i * 3) % 4) * 0.012], { size: [0.8, 1.7, 0.8], detail: 0 }); });

  const glass = prop((c) => c.pot([[0, 0], [0.036, 0], [0.044, 0.12], [0.039, 0.12], [0.034, 0.012]], '#d6e6e8', [0, -0.055, 0]).disc(0.038, '#a9cbd2', [0, 0.035, 0], [-Math.PI / 2, 0, 0]));
  const book = prop((c) => { for (const k of [-1, 1]) { const turn: Vec = [0, k * 0.3, 0]; c.box(0.19, 0.27, 0.014, '#7a2b45', [k * 0.093, 0, 0.024], { r: 0.004, turn }).box(0.175, 0.25, 0.022, '#f6efe3', [k * 0.09, 0, 0.008], { r: 0.004, turn }); for (let i = 0; i < 8; i++) c.box(i === 7 ? 0.07 : 0.13, 0.004, 0.002, '#b9a898', [k * 0.09, 0.09 - i * 0.025, -0.0045], { r: 0, turn }); } });
  const leaf = prop((c) => c.box(0.17, 0.246, 0.002, '#fffaf1', [0.086, 0, 0], { r: 0 }));
  const broom = prop((c) => {
    c.rod([0, 0.24, 0], [0, 1.68, 0], 0.014, '#b98d5e', 0.013, 9).ball(0.02, '#8c1d3b', [0, 1.69, 0], { detail: 1 }).tube(0.03, 0.075, 0.09, '#8c1d3b', [0, 0.24, 0], { sides: 14 });
    for (let i = 0; i < 15; i++) { const a = i / 7 - 1; c.rod([a * 0.06, 0.21, ((i % 3) - 1) * 0.02], [a * 0.17, -0.02, ((i % 3) - 1) * 0.04], 0.013, i % 2 ? '#dcbd86' : '#cfab70', 0.015, 5); }
  });
  const penny = prop((c) => c.tube(0.055, 0.055, 0.014, '#cfa45c', [0, 0, 0], { turn: [Math.PI / 2, 0, 0], sides: 18 }).tube(0.04, 0.04, 0.017, '#d9b16c', [0, 0, 0], { turn: [Math.PI / 2, 0, 0], sides: 18 }));
  const cloth = new MeshLambertMaterial({ vertexColors: true });
  const quilt = prop((c) => {
    const soft: (x: number, y: number, z: number, col: { setRGB: (r: number, g: number, b: number) => unknown }) => void = (x, y, _z, col) => { const k = 1 - 0.07 * Math.max(0, Math.sin(y * 13 + x * 4)); col.setRGB(k, k, k); };
    c.box(1.0, 1.72, 0.5, soft, [0, 0.68, 0.05], { r: 0.17, fine: 6 }).box(1.02, 0.2, 0.42, (_x, _y, _z, col) => col.setRGB(1.25, 1.22, 1.18), [0, 1.45, 0.055], { r: 0.1, fine: 4 });
  });
  quilt.material = cloth;
  const all = [pen, cup, can, drops, glass, book, leaf, broom, penny, quilt];

  // From numbers to joints
  const [v1, v2, v3, vx, vz, m4, q1, q2] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Matrix4(), new Quaternion(), new Quaternion()];
  const aim = (bone: Joint, way: Vector3, side: Vector3) => { const y = v3.copy(way).negate().normalize(); vx.copy(side).addScaledVector(y, -side.dot(y)).normalize(); vz.crossVectors(vx, y); q1.setFromRotationMatrix(m4.makeBasis(vx, y, vz)); bone.parent!.getWorldQuaternion(q2).premultiply(rootTurn); bone.quaternion.copy(q2.invert().multiply(q1)); bone.updateMatrixWorld(true); };
  const rootTurn = new Quaternion();
  /** Two bones reach for a place; the middle joint points towards `pole`. */
  const reach = (upper: Joint, lower: Joint, [a, b]: [number, number], to: Vec, pole: Vec, knee: boolean) => {
    const from = root.worldToLocal(upper.getWorldPosition(new Vector3()));
    const way = v1.set(...to).sub(from);
    const d = Math.min(a + b - 0.002, Math.max(Math.abs(a - b) + 0.02, way.length()));
    way.normalize();
    const out = v2.set(...pole);
    out.addScaledVector(way, -out.dot(way)).normalize();
    const c = (a * a + d * d - b * b) / (2 * a * d);
    const first_ = way.clone().multiplyScalar(c).addScaledVector(out, Math.sqrt(Math.max(0, 1 - c * c)));
    const second = way.clone().multiplyScalar(d).addScaledVector(first_, -a);
    const side = knee ? new Vector3().crossVectors(out, way) : new Vector3().crossVectors(way, out);
    aim(upper, first_, side);
    aim(lower, second, side);
  };
  const HANDS = { L: 0, R: 1 };
  function show(p: Pose) {
    now = p;
    root.updateMatrixWorld(true);
    rootTurn.copy(root.getWorldQuaternion(new Quaternion())).invert();
    bones.hips.position.set(...p.hip);
    bones.hips.rotation.set(...p.lean);
    bones.spine.rotation.set(p.back[0] * 0.5, p.back[1] * 0.5, p.back[2] * 0.5);
    bones.chest.rotation.set(p.back[0] * 0.5, p.back[1] * 0.5, p.back[2] * 0.5);
    bones.neck.rotation.set(p.head[0] * 0.4, p.head[1] * 0.4, p.head[2] * 0.4);
    bones.head.rotation.set(p.head[0] * 0.6, p.head[1] * 0.6, p.head[2] * 0.6);
    bones.hips.updateMatrixWorld(true);
    reach(bones.legL, bones.shinL, [Y.leg - Y.shin, Y.shin - Y.foot], p.footL, [0.12, 0.1, 1], true);
    reach(bones.legR, bones.shinR, [Y.leg - Y.shin, Y.shin - Y.foot], p.footR, [-0.12, 0.1, 1], true);
    for (const k of ['L', 'R'] as const) { const foot = bones[`foot${k}`]; q1.setFromAxisAngle(vx.set(1, 0, 0), p.toes[HANDS[k]]!); q2.setFromAxisAngle(vx.set(0, 1, 0), (k === 'L' ? 1 : -1) * p.toes[2]); foot.parent!.getWorldQuaternion(foot.quaternion).premultiply(rootTurn).invert().multiply(q2).multiply(q1); }
    reach(bones.armL, bones.foreL, [Y.arm - Y.fore, Y.fore - Y.hand], p.handL, p.elbowL, false);
    reach(bones.armR, bones.foreR, [Y.arm - Y.fore, Y.fore - Y.hand], p.handR, p.elbowR, false);
    root.updateMatrixWorld(true);
  }
  let now: Pose = STAND;
  const palm = (k: 'L' | 'R', to: Vector3) => root.worldToLocal(to.set(0, -0.075, 0.012).applyMatrix4(bones[`hand${k}`].matrixWorld));

  let turn = HOME[2];
  /** `tilt` lays the whole body down. */
  const set = (x: number, z: number, t: number, y = 0, tilt = 0) => { root.position.set(x, y, z); root.rotation.set(tilt, turn = t, 0); shade.visible = !tilt && y < 0.1; };
  const nearest = (a: number, b: number) => b + Math.round((a - b) / (Math.PI * 2)) * Math.PI * 2;

  // A scene is a list of parts that follow each other
  let parts: Part[] = [];
  let began = 0;
  let last = 0;
  let next: Act | 'home' | 'mirror' | null = null;
  let where: Act | 'home' | 'mirror' = 'home';
  let things: [number, number][] = [];
  /** `after` places what is in the hands. */
  const hold = (ms: number, pose: (s: number) => Pose, prepare?: () => void, after?: (s: number) => void): Part => { let from: Pose | null = null; return { ms, run: (t, s) => { if (!from) { from = now; prepare?.(); } const k = ease(clamp((t * ms) / 420)); show(k < 1 ? between(from, pose(s), k) : pose(s)); after?.(s); } }; };
  const travel = ([x, z, t]: Spot): Part[] => {
    const list: Part[] = [];
    let far = 0;
    const path = route([root.position.x, root.position.z], [x, z], things);
    const legs = path.slice(1).map((b, i) => ({ a: path[i]!, b, long: Math.hypot(b[0] - path[i]![0], b[1] - path[i]![1]) })).filter((l) => l.long > 0.02);
    const all = legs.reduce((n, l) => n + l.long, 0);
    let from: Pose | null = null;
    if (all > 0.12) list.push({ ms: (all / PACE) * 1000, run: (k, _s) => {
      from ??= now;
      far = k * all;
      let left = far;
      let leg = legs[0]!;
      for (const l of legs) { leg = l; if (left <= l.long) break; left -= l.long; }
      const q = clamp(left / leg.long);
      const wish = nearest(turn, Math.atan2(leg.b[0] - leg.a[0], leg.b[1] - leg.a[1]));
      set(leg.a[0] + (leg.b[0] - leg.a[0]) * q, leg.a[1] + (leg.b[1] - leg.a[1]) * q, turn + (wish - turn) * step(9));
      const soft = Math.min(1, far / 0.3, (all - far) / 0.25);
      show(between(soft < 1 && far < 0.3 ? from : STAND, walk(far), clamp(soft)));
    } });
    let start = 0;
    let had: Pose | null = null;
    list.push({ ms: 380, run: (k) => { if (!had) { had = now; start = nearest(turn, t); } set(x, z, start + (t - start) * ease(k)); show(between(had, STAND, ease(k))); } });
    return list;
  };
  let gap = 0.016;
  /** How far to follow in this moment, the same on fast and slow phones. */
  const step = (speed: number) => 1 - Math.exp(-speed * gap);
  const slide = (to: Vec, t: number, pose: Pose, ms: number, tilt = 0): Part => { let from: { p: Vec; t: number; pose: Pose; tilt: number } | null = null; return { ms, run: (k) => { from ??= { p: root.position.toArray(), t: nearest(turn, t), pose: now, tilt: root.rotation.x }; const e = ease(k); set(from.p[0] + (to[0] - from.p[0]) * e, from.p[2] + (to[2] - from.p[2]) * e, from.t + (t - from.t) * e, from.p[1] + (to[1] - from.p[1]) * e, from.tilt + (tilt - from.tilt) * e); const [a, b] = [from.pose, pose]; const mid = between(a, b, e); mid.back = [mid.back[0] + Math.sin(e * Math.PI) * 0.32, mid.back[1], mid.back[2]]; show(mid); } }; };
  const drop = () => { for (const p of [...all, cream, blind]) p.visible = false; };
  /** Into the armchair and out of it again. */
  const armchair = (pose: (s: number) => Pose, prepare: () => void, after: (s: number) => void) => {
    const a = -0.62;
    const front: Spot = [2.12 + Math.sin(a) * 0.78, 0.3 + Math.cos(a) * 0.78, a];
    return { in: [...travel(front), slide([2.12 + Math.sin(a) * 0.08, 0, 0.3 + Math.cos(a) * 0.08], a, pose(0), 720)], act: { ...hold(LAST, pose, prepare, after), done: drop }, out: [slide([front[0], 0, front[1]], a, STAND, 620)] };
  };
  const standing = (at: Spot, pose: (s: number) => Pose, prepare?: () => void, after?: (s: number) => void) => ({ in: travel(at), act: { ...hold(LAST, pose, prepare, after), done: drop }, out: [hold(450, () => STAND)] });

  const DO: Record<Act, () => { in: Part[]; act: Part; out: Part[] }> = {
    desk: () => {
      const h = low ? 0.14 : 0.685;
      const top = low ? 0.61 : 1.112;
      const write = (s: number): Pose => {
        const w = Math.sin(s * 7) * 0.02;
        const line = ((s * 0.09) % 0.16) - 0.08;
        const p = sit(h, 0.4, { lean: [0.14, 0, 0], back: [0.2, 0, 0], head: [0.42 + Math.sin(s * 1.3) * 0.03, -0.08 + line, 0], handL: [0.2, top + 0.03, 0.5], handR: [-0.05 + line + w * 0.4, top + 0.045 + Math.abs(w) * 0.3, 0.53 + w * 0.5], elbowL: [1, -0.5, -0.3], elbowR: [-1, -0.5, -0.3] });
        return low ? { ...p, hip: [0, h + 0.2, -0.05], footL: [0.09, h + 0.05, -0.2], footR: [-0.09, h + 0.05, -0.2], toes: [1.35, 1.35, 0] } : p;
      };
      const seated: Vec = [0.64, 0, low ? -1.62 : -1.7];
      const side: Spot = [0.06, -1.62, Math.PI];
      return {
        in: [...travel(side), slide(seated, Math.PI, write(0), 720)],
        act: { ms: LAST, run: (_t, s) => { pen.visible = true; show(write(s)); palm('R', pen.position); pen.position.y += 0.012; }, done: drop },
        out: [slide([side[0], 0, side[1]], Math.PI, STAND, 620)],
      };
    },
    water: () => standing([-2.02, 0.34, -0.62], (s) => ({ ...STAND, lean: [0.05, 0, 0], back: [0.14, 0.12 + Math.sin(s * 1.5) * 0.16, 0], head: [0.26, Math.sin(s * 1.5) * 0.1, 0], handR: [-0.08 + Math.sin(s * 1.5) * 0.13, 1.62, 0.42], elbowR: [-0.9, -0.6, -0.4], handL: [0.24, 1.33, 0.08] }), () => { can.visible = true; }, (s) => {
      const tilt = clamp((s - 0.45) * 2.2) * clamp((LAST / 1000 - 0.25 - s) * 3);
      palm('R', can.position);
      can.rotation.set(tilt * 0.62, Math.sin(s * 1.5) * 0.16, 0);
      drops.visible = tilt > 0.8;
      drops.position.set(0, -0.05, 0.38).applyEuler(can.rotation).add(can.position);
      drops.position.y -= (s * 0.9) % 0.032;
    }),
    cup: () => armchair((s) => {
      const k = sip(s);
      return sit(seat, 0.5, { hip: [0, seat + 0.115, -0.02], lean: [-0.1, 0, 0], back: [0.02 - k * 0.04, 0, 0], head: [0.12 - k * 0.2, 0.06, 0.03], handR: [-0.13 + k * 0.05, seat + 0.62 + k * 0.37, 0.33 - k * 0.07], handL: [0.17, seat + 0.24, 0.33], elbowR: [-0.9, -0.7, -0.2], elbowL: [0.9, -0.6, -0.4] });
    }, () => { cup.visible = true; }, () => { palm('R', cup.position); cup.position.z += 0.05; cup.rotation.x = -clamp((now.handR[1] - seat - 0.68) * 2.4) * 0.5; }),
    drink: () => standing(HOME, (s) => {
      const k = sip(s);
      return { ...STAND, back: [-k * 0.05, 0, -0.03], head: [0.04 - k * 0.22, 0, 0.012], handR: [-0.2 + k * 0.13, 1.72 + k * 0.42, 0.3 - k * 0.03], elbowR: [-0.9, -0.7, -0.2], handL: [0.29, 1.27, 0.06] };
    }, () => { glass.visible = true; }, () => { palm('R', glass.position); glass.position.z += 0.045; glass.rotation.x = -clamp((now.handR[1] - 1.78) * 3) * 0.75; }),
    read: () => armchair((s) => {
      const flip = from0(1.5, 1.9, s) * (1 - from0(1.9, 2.3, s));
      const line = Math.sin(s * 2.4) * 0.05;
      return sit(seat, 0.5, { hip: [0, seat + 0.115, -0.02], lean: [-0.08, 0, 0], back: [0.06, 0, 0], head: [0.4, line, 0.02], handR: [-0.14 + flip * 0.05, seat + 0.63, 0.4 - flip * 0.03], handL: [0.14, seat + 0.63, 0.4], elbowR: [-1, -0.7, -0.2], elbowL: [1, -0.7, -0.2] });
    }, () => { book.visible = leaf.visible = true; }, (s) => {
      const [a, b] = [palm('L', new Vector3()), palm('R', new Vector3())];
      book.position.set(0, (a.y + b.y) / 2 + 0.05, a.z + 0.03);
      book.rotation.set(0.62, Math.PI, 0);
      leaf.position.copy(book.position);
      leaf.rotation.set(0.62, Math.PI, 0);
      leaf.rotateY(0.25 - from0(1.5, 2.2, s) * (Math.PI + 0.5));
    }),
    mask: () => armchair((s) => sit(seat, 0.56, { hip: [0, seat + 0.115, 0.03], lean: [-0.2, 0, 0], back: [-0.06 + Math.sin(s * 1.8) * 0.012, 0, 0], head: [-0.12, 0.05, 0.04], handR: [-0.36, seat + 0.46, 0.3], handL: [0.36, seat + 0.46, 0.3], elbowR: [-1, -0.4, -0.6], elbowL: [1, -0.4, -0.6] }), () => { cream.visible = true; }, () => {}),
    sport: () => standing(MAT, (s) => {
      // To one side, to the other, then a long step with the arms up
      const low_ = from0(2.1, 2.7, s) * (1 - from0(3.25, 3.6, s));
      const bend = Math.sin(from0(0.25, 1.95, s) * Math.PI * 2) * 0.42;
      const arm = (k: 1 | -1): Vec => [-Math.sin(bend) * 1.12 + k * 0.1, 1.56 + Math.cos(bend) * 1.14 - low_ * 0.34, 0.03];
      return { ...STAND, hip: [bend * 0.12, 1.3 - low_ * 0.34, 0], lean: [0, 0, 0], back: [-low_ * 0.08, 0, bend], head: [-0.08 * low_, 0, bend * 0.3], handL: arm(1), handR: arm(-1), elbowL: [1, 0, 0.2], elbowR: [-1, 0, 0.2], footL: [0.11, Y.foot, 0.05 + low_ * 0.42], footR: [-0.1, Y.foot + low_ * 0.05, -0.02 - low_ * 0.5], toes: [0, low_ * 0.8, 0.12] };
    }),
    clean: () => {
      const sweep = (s: number) => Math.sin(s * 3.6) * clamp(s * 2);
      const ends = (s: number) => { const w = sweep(s); return [new Vector3(0.05 + w * 0.34, 0.05, 0.6 + Math.abs(w) * 0.05), new Vector3(-0.14 - w * 0.03, 1.72, 0.2)] as const; };
      const at = (s: number, k: number): Vec => { const [a, b] = ends(s); return a.lerp(b, k).add(new Vector3(0, 0.06, -0.03)).toArray(); };
      return standing(FLOOR, (s) => ({ ...STAND, lean: [0.08, 0, 0], back: [0.16, sweep(s) * 0.2, 0], head: [0.24, sweep(s) * 0.12, 0], handR: at(s, 0.93), handL: at(s, 0.66), elbowL: [1, -0.5, -0.3], elbowR: [-1, -0.4, -0.3], footL: [0.15, Y.foot, 0.12], footR: [-0.12, Y.foot, -0.1] }), () => { broom.visible = true; }, (s) => {
        const [a, b] = ends(s);
        broom.position.copy(a);
        broom.quaternion.setFromUnitVectors(v1.set(0, 1, 0), v2.copy(b).sub(a).normalize());
      });
    },
    coin: () => standing(JAR, (s) => {
      const k = from0(0, 0.6, s) * (1 - from0(1.3, 1.8, s));
      const glad = from0(1.8, 2.2, s);
      return { ...STAND, back: [0.1 * k, 0, 0], head: [0.24 * k + 0.06, 0, 0.05 * glad], handR: [-0.28 + k * 0.26 + glad * 0.21, 1.26 + k * 0.46 + glad * 0.42, 0.06 + k * 0.5 + glad * 0.2], elbowR: [-0.9, -0.6, -0.3], handL: [0.3 - glad * 0.23, 1.26 + glad * 0.42, 0.06 + glad * 0.2], elbowL: [0.9, -0.6, -0.3] };
    }, () => { penny.visible = true; }, (s) => { palm('R', penny.position); penny.position.z += 0.02; penny.position.y -= 0.03 + Math.max(0, s - 0.85) ** 2 * 5; penny.rotation.x = Math.max(0, s - 0.85) * 9; penny.visible = s < 1.15; }),
    sleep: () => {
      const top = (low ? -0.17 : 0) + 0.78;
      const side: Spot = [-0.42, -1.08, Math.PI / 2];
      const edge: Vec = [-0.98, 0, -1.08];
      const seated = sit(top - 0.02, 0.42, { handL: [0.24, top + 0.13, 0.08], handR: [-0.24, top + 0.13, 0.08] });
      const lie = (s: number): Pose => { const b = Math.sin(s * 1.7) * 0.012; return { hip: [0, 1.3, 0], lean: [0.05, 0, 0], back: [0.3 + b, 0, 0], head: [0.06, 0.16, 0.05], handL: [0.1, 1.52, 0.27 + b], handR: [-0.12, 1.49, 0.26 + b], elbowL: [1, -0.3, 0.1], elbowR: [-1, -0.3, 0.1], footL: [0.1, 0.12, 0.02], footR: [-0.1, 0.12, 0.02], toes: [0.9, 0.9, 0.1] }; };
      return {
        in: [...travel(side), slide(edge, Math.PI / 2, seated, 640), slide([-1.72, top + 0.13, 0], 0, lie(0), 900, -Math.PI / 2)],
        act: { ...hold(LAST, lie, () => { quilt.visible = blind.visible = true; }), done: drop },
        out: [slide(edge, Math.PI / 2, seated, 800), slide([side[0], 0, side[1]], Math.PI / 2, STAND, 560)],
      };
    },
  };
  /** Up to the lips and down again. */
  const sip = (s: number) => ease(clamp(Math.sin(((s - 0.45) / 1.65) * Math.PI) * 1.7)) * (s > 0.45 ? 1 : 0);

  let plan: ReturnType<(typeof DO)[Act]> | null = null;
  /** The camera is close to a thing: then the figure stays there, instead of walking half out of the picture. */
  let near = false;
  let paused = false;
  const start = (to: typeof where) => {
    where = to;
    began = 0;
    paused = false;
    if (to === 'home' || to === 'mirror') { plan = null; parts = travel(to === 'home' ? HOME : MIRROR); return; }
    plan = DO[to]();
    const { in: enter, act: scene, out } = plan;
    const run = scene.run;
    let told = false;
    scene.run = (t, sec) => { if (!told) { told = true; began_(to); } run(t, sec); };
    const { done } = scene;
    scene.done = () => { done?.(); ended_(); };
    parts = [...enter, scene, ...out];
  };
  const leave = () => { if (!paused) return; paused = false; parts[0]?.done?.(); parts.shift(); if (!parts.length) next ??= base; };
  /** Moves on to this moment. True while there is more to come. */
  const tick = (time: number): boolean => {
    if (paused && !next) return false;
    if (paused) leave();
    if (!parts.length) { if (!next) return false; const to = next; next = null; start(to); }
    if (!began) { began = time; last = time; }
    gap = Math.min(0.05, Math.max(0.001, (time - last) / 1000));
    last = time;
    const part = parts[0]!;
    const t = clamp((time - began) / part.ms);
    part.run(t, (time - began) / 1000);
    if (t < 1) return true;
    began = 0;
    // Seated with the pen or the cup still in hand, or standing by the flowers
    if (near && !next && plan && (SETTLED.includes(where as Act) ? part === plan.act : parts.length === 1)) { paused = true; return false; }
    part.done?.();
    parts.shift();
    if (parts.length) return true;
    if (!next && where !== 'home' && where !== 'mirror') next = base;
    return next !== null;
  };
  /** Where the figure goes when nothing else is on: the rug, or the mirror while that is open. */
  let base: 'home' | 'mirror' = 'home';

  const tone = new Color();
  wear(first);
  set(...HOME);
  show(STAND);
  /** Without movement: straight to the place, and back when the time is over. */
  const jump = (to: typeof where) => {
    drop();
    parts = [];
    if (to === 'home' || to === 'mirror') { set(...(to === 'home' ? HOME : MIRROR)); show(STAND); where = to; return; }
    plan = DO[to]();
    for (const p of plan.in) p.run(1, 1);
    plan.act.run(0.5, 1.3);
    began_(to);
    where = to;
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  return {
    root,
    body,
    tick,
    wear,
    act(to: Act, redraw: () => void) {
      if (still) { jump(to); clearTimeout(timer); timer = setTimeout(() => { ended_(); if (near) return; jump(base); redraw(); }, LAST); return; }
      if (where === to && paused && plan) { const again = DO[to](); parts = [again.act, ...again.out]; plan = again; paused = false; began = 0; began_(to); return; }
      if (where === to && parts.length) return; // already on it
      if (where === 'home' || where === 'mirror') parts = [];
      next = to;
    },
    /** A wave on arrival, and now and then a look around. */
    greet() { if (!still && !parts.length && !next && where === 'home') { began = 0; parts = [hold(1900, (s) => ({ ...STAND, back: [0, 0, 0.03], head: [-0.03, 0, -0.07], handR: [-0.4 + Math.sin(s * 9) * 0.07, 2.2, 0.16], elbowR: [-1, -0.6, -0.1] })), hold(500, () => STAND)]; } },
    idle(n: number) { if (!still && !parts.length && !next && where === 'home') { began = 0; const k = n % 2 ? 1 : -1; parts = [hold(1700, (s) => ({ ...STAND, hip: [-0.02 * k, 1.303, 0], lean: [0, 0, -0.02 * k], head: [0.02, Math.sin(clamp(s / 1.7) * Math.PI) * 0.5 * k, 0.02 * k] })), hold(600, () => STAND)]; } },
    /** Turns on the spot in front of the mirror. */
    spin(by: number) { if (where === 'mirror' && !parts.length) set(MIRROR[0], MIRROR[1], turn + by); },
    /** The camera comes close to a thing, or leaves it. */
    close(on: boolean) { near = on; if (on) return; leave(); if (still && where !== base) { clearTimeout(timer); jump(base); } },
    stand(at: 'home' | 'mirror') {
      if (base === at) return;
      base = at;
      if (still) { clearTimeout(timer); jump(at); } else next = at;
      if (!still && (where === 'home' || where === 'mirror')) parts = [];
    },
    setThings(list: [number, number][]) { things = list; },
    setStyle(to: RoomStyle, shell = false) { seat = shell ? 0.56 : SEATS[to]; low = to === 'japanese'; cloth.color.set(LOOKS[to].duvet).lerp(tone.set(LOOKS[to].main), 0.12); },
    /** Only for tests and still pictures. */
    jump,
    dispose() { clearTimeout(timer); mesh.geometry.dispose(); mesh.skeleton.dispose(); round.dispose(); (shade.material as MeshBasicMaterial).dispose(); body.geometry.dispose(); for (const p of [...all, cream, blind]) p.geometry.dispose(); cloth.dispose(); },
  };
}
export type Person = ReturnType<typeof createPerson>;

