import { BufferGeometry, CylinderGeometry } from 'three';
import type { DreamId } from '@/lib/model';
import { Clay, type Vec } from './shapes';

/** What full jars bring into the room. Each thing stands on the floor around 0, 0 and looks towards +z. */
const Q = Math.PI / 2;
const [brass, dark, cream, wood] = ['#b8925a', '#33292a', '#f3eadb', '#8a5f42'];

/** A low round stool for small things. */
const stool = (c: Clay) => { c.tube(0.3, 0.3, 0.05, wood, [0, 0.43, 0], { sides: 30 }); for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; c.rod([Math.sin(a) * 0.2, 0.41, Math.cos(a) * 0.2], [Math.sin(a) * 0.27, 0, Math.cos(a) * 0.27], 0.024, wood, 0.016); } };

const BUILD: Record<DreamId, (c: Clay) => void> = {
  gift(c) {
    c.box(0.62, 0.46, 0.62, '#efd9d2', [0, 0.23, 0], { r: 0.012 }).box(0.68, 0.13, 0.68, '#e6c6bf', [0, 0.51, 0], { r: 0.014 });
    c.box(0.1, 0.47, 0.635, '#8c1d3b', [0, 0.232, 0], { r: 0 }).box(0.635, 0.47, 0.1, '#8c1d3b', [0, 0.232, 0], { r: 0 }).box(0.1, 0.135, 0.692, '#a32a4a', [0, 0.512, 0], { r: 0 }).box(0.692, 0.135, 0.1, '#a32a4a', [0, 0.512, 0], { r: 0 });
    for (const s of [-1, 1]) c.ring(0.11, 0.032, '#a32a4a', [s * 0.11, 0.65, 0], [0.5, 0, s * 0.5]).box(0.07, 0.02, 0.26, '#8c1d3b', [s * 0.09, 0.6, 0.14], { r: 0.006, turn: [0.25, s * 0.5, 0] });
    c.ball(0.05, '#8c1d3b', [0, 0.61, 0]);
  },
  suitcase(c) {
    c.box(0.62, 0.82, 0.3, '#a9553c', [0, 0.5, 0], { r: 0.07, fine: 3 });
    for (let i = -2; i <= 2; i++) c.box(0.035, 0.7, 0.315, '#94472f', [i * 0.115, 0.5, 0], { r: 0.012 });
    c.box(0.63, 0.012, 0.31, brass, [0, 0.5, 0], { r: 0 }).box(0.07, 0.07, 0.02, brass, [0, 0.5, 0.16], { r: 0.008 });
    for (const s of [-1, 1]) { c.rod([s * 0.13, 0.9, -0.08], [s * 0.13, 1.24, -0.08], 0.014, brass); for (const b of [-0.1, 0.1]) c.ball(0.05, dark, [s * 0.24, 0.05, b], { size: [0.6, 1, 1] }); }
    c.box(0.31, 0.04, 0.05, dark, [0, 1.25, -0.08], { r: 0.015 });
    // A straw hat for the way
    c.tube(0.31, 0.32, 0.018, '#e2c791', [0.02, 0.925, 0.03], { sides: 30, turn: [0.05, 0, 0.04] }).ball(0.17, '#e8d09d', [0.02, 0.93, 0.03], { size: [1, 0.72, 1] }).ring(0.168, 0.02, '#5a2039', [0.02, 0.955, 0.03], [Q, 0, 0]);
  },
  camera(c) {
    for (let i = 0; i < 3; i++) { const a = i * 2.09; c.rod([0, 0.92, 0], [Math.sin(a) * 0.36, 0, Math.cos(a) * 0.36], 0.026, wood, 0.018).ball(0.026, dark, [Math.sin(a) * 0.36, 0.02, Math.cos(a) * 0.36], { detail: 1 }); }
    c.tube(0.07, 0.09, 0.07, dark, [0, 0.95, 0]).box(0.5, 0.31, 0.2, dark, [0, 1.15, 0], { r: 0.035, fine: 3 }).box(0.505, 0.1, 0.205, '#cbbfae', [0, 1.27, 0], { r: 0.03, fine: 3 }).box(0.17, 0.09, 0.15, '#cbbfae', [0, 1.35, 0], { r: 0.02 });
    c.tube(0.13, 0.13, 0.15, dark, [0, 1.13, 0.16], { turn: [Q, 0, 0], sides: 28 }).tube(0.115, 0.115, 0.03, brass, [0, 1.13, 0.235], { turn: [Q, 0, 0], sides: 28 }).disc(0.095, '#4d6474', [0, 1.13, 0.252], [0, 0, 0]).disc(0.03, '#b9ccd6', [-0.03, 1.165, 0.254], [0, 0, 0], 12);
    c.tube(0.035, 0.035, 0.04, brass, [0.17, 1.34, 0]);
  },
  laptop(c) {
    stool(c);
    c.box(0.62, 0.028, 0.42, '#c9c6c4', [0, 0.47, 0.02], { r: 0.01 }).box(0.54, 0.004, 0.2, '#58504f', [0, 0.486, -0.04], { r: 0 }).box(0.17, 0.004, 0.1, '#b4b0ae', [0, 0.486, 0.15], { r: 0 });
    c.box(0.62, 0.42, 0.022, '#c9c6c4', [0, 0.68, -0.25], { r: 0.01, turn: [-0.24, 0, 0] }).box(0.57, 0.37, 0.008, '#f1dcd6', [0, 0.681, -0.236], { r: 0, turn: [-0.24, 0, 0] });
    c.box(0.24, 0.02, 0.006, '#8c1d3b', [-0.1, 0.76, -0.249], { r: 0, turn: [-0.24, 0, 0] }).box(0.34, 0.013, 0.006, '#c9a5a3', [-0.05, 0.7, -0.234], { r: 0, turn: [-0.24, 0, 0] }).box(0.3, 0.013, 0.006, '#c9a5a3', [-0.07, 0.66, -0.224], { r: 0, turn: [-0.24, 0, 0] });
  },
  bag(c) {
    stool(c);
    const body = new CylinderGeometry(0.235, 0.33, 0.4, 4, 1).rotateY(Math.PI / 4);
    c.add(body, '#7b2b3f', { at: [0, 0.66, 0], size: [1.35, 1, 0.62] });
    c.box(0.47, 0.03, 0.22, '#651f32', [0, 0.865, 0], { r: 0.01 }).box(0.5, 0.17, 0.018, '#8f3a4f', [0, 0.775, 0.135], { r: 0.008, turn: [-0.14, 0, 0] }).box(0.09, 0.07, 0.03, brass, [0, 0.7, 0.158], { r: 0.012, turn: [-0.14, 0, 0] });
    for (const z of [-0.07, 0.07]) c.ring(0.15, 0.016, '#651f32', [0, 0.87, z], undefined, Math.PI);
  },
  bicycle(c) {
    const [a, b]: [Vec, Vec] = [[-0.5, 0.32, 0], [0.5, 0.32, 0]];
    for (const w of [a, b]) { c.ring(0.3, 0.026, dark, w).ring(0.275, 0.01, brass, w).tube(0.035, 0.035, 0.09, brass, w, { turn: [Q, 0, 0] }); for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2; c.rod(w, [w[0] + Math.cos(t) * 0.28, w[1] + Math.sin(t) * 0.28, 0], 0.004, '#cfc7bd', 0.004, 4); } }
    const [seat, pedal, front]: Vec[] = [[-0.2, 0.78, 0], [-0.08, 0.32, 0], [0.34, 0.82, 0]];
    const frame = '#7f9c94';
    c.rod(seat!, pedal!, 0.022, frame).rod(pedal!, front!, 0.022, frame).rod([-0.18, 0.7, 0], [0.33, 0.76, 0], 0.022, frame).rod(a, pedal!, 0.017, frame).rod(a, [-0.18, 0.7, 0], 0.015, frame).rod(front!, b, 0.02, frame).rod(front!, [0.31, 0.95, 0], 0.017, brass);
    c.rod([0.27, 0.96, -0.22], [0.27, 0.96, 0.22], 0.015, brass).box(0.1, 0.035, 0.09, wood, [0.23, 0.96, -0.24], { r: 0.014 }).box(0.1, 0.035, 0.09, wood, [0.23, 0.96, 0.24], { r: 0.014 }).ball(0.12, wood, [-0.23, 0.83, 0], { size: [1.15, 0.38, 0.75] });
    c.tube(0.07, 0.07, 0.03, brass, [-0.08, 0.32, 0.03], { turn: [Q, 0, 0], sides: 18 }).rod([-0.08, 0.32, 0.05], [-0.02, 0.18, 0.07], 0.012, brass);
    // A basket with a few flowers
    c.tube(0.15, 0.11, 0.2, '#c69b63', [0.52, 0.86, 0], { sides: 16 }).disc(0.14, '#8f6a3f', [0.52, 0.955, 0], [-Q, 0, 0]);
    for (let i = 0; i < 7; i++) c.ball(0.05, ['#e8a5ae', '#fdf4ea', '#b0506a'][i % 3]!, [0.52 + Math.cos(i * 2.4) * 0.08, 1.01 + (i % 3) * 0.03, Math.sin(i * 2.4) * 0.08], { detail: 1 }).leaf([0.52 + Math.cos(i * 1.7) * 0.12, 0.98, Math.sin(i * 1.7) * 0.12], [0.6, i, 0.7], 0.12, '#7f9668');
    c.rod([-0.06, 0.3, 0], [-0.12, 0, 0.2], 0.012, dark);
  },
  house(c) {
    c.box(0.84, 0.05, 0.62, '#8ea07a', [0, 0.025, 0], { r: 0.012 }).box(0.66, 0.5, 0.44, cream, [0, 0.29, 0], { r: 0.008 });
    const roof: BufferGeometry = new CylinderGeometry(0.34, 0.34, 0.78, 3, 1).rotateX(Q).rotateY(Q);
    c.add(roof, '#a34d3a', { at: [0, 0.68, 0], size: [1, 0.8, 0.98] });
    c.box(0.09, 0.26, 0.09, '#8a4534', [0.2, 0.86, -0.08], { r: 0.006 });
    c.box(0.13, 0.27, 0.02, '#5b2a3f', [0, 0.185, 0.222], { r: 0.006 }).ball(0.012, brass, [0.04, 0.18, 0.238], { detail: 1 }).box(0.2, 0.03, 0.09, '#cbbfae', [0, 0.06, 0.26], { r: 0.006 });
    for (const x of [-0.22, 0.22]) { c.box(0.14, 0.16, 0.014, '#ffffff', [x, 0.33, 0.222], { r: 0 }).box(0.115, 0.135, 0.016, '#f3cf86', [x, 0.33, 0.223], { r: 0 }).box(0.012, 0.135, 0.018, '#ffffff', [x, 0.33, 0.224], { r: 0 }).box(0.115, 0.012, 0.018, '#ffffff', [x, 0.33, 0.224], { r: 0 }).box(0.15, 0.045, 0.05, wood, [x, 0.225, 0.245], { r: 0.006 }); for (let i = 0; i < 3; i++) c.ball(0.024, i % 2 ? '#e8a5ae' : '#c65f7c', [x - 0.045 + i * 0.045, 0.262, 0.25], { detail: 1 }); }
    for (const [x, z, h] of [[-0.36, 0.2, 0.2], [0.37, -0.16, 0.26]] as const) c.rod([x, 0.04, z], [x, 0.04 + h * 0.6, z], 0.012, wood).ball(h * 0.42, '#6f875c', [x, 0.05 + h, z], { size: [0.85, 1.25, 0.85] });
  },
  guitar(c) {
    const lean = -0.2;
    const at = (y: number, z: number): Vec => [0, y * Math.cos(lean) - z * Math.sin(lean) + 0.08, y * Math.sin(lean) + z * Math.cos(lean)];
    const part = (r: number, y: number, z: number, deep: number, color: string, w = 1) => c.tube(r, r, deep, color, at(y, z), { turn: [Q + lean, 0, 0], sides: 34 }) && w;
    part(0.27, 0.27, 0, 0.13, '#8a4a28'); part(0.205, 0.6, 0, 0.13, '#8a4a28'); part(0.258, 0.27, 0.07, 0.006, '#d99a56'); part(0.193, 0.6, 0.07, 0.006, '#d99a56');
    part(0.075, 0.5, 0.076, 0.004, dark); part(0.09, 0.5, 0.075, 0.003, brass);
    c.box(0.075, 0.76, 0.045, wood, at(1.09, 0.06), { r: 0.01, turn: [lean, 0, 0] }).box(0.12, 0.2, 0.04, '#5b3a28', at(1.56, 0.055), { r: 0.012, turn: [lean, 0, 0] }).box(0.2, 0.035, 0.03, '#5b3a28', at(0.2, 0.085), { r: 0.008, turn: [lean, 0, 0] });
    for (const x of [-0.02, 0, 0.02]) { const [a, b] = [at(0.2, 0.105), at(1.48, 0.09)]; c.rod([x, a[1], a[2]], [x, b[1], b[2]], 0.003, '#f0e6d6', 0.003, 4); }
    for (const s of [-1, 1]) { for (const y of [1.5, 1.56, 1.62]) { const p = at(y, 0.055); c.ball(0.02, brass, [s * 0.075, p[1], p[2]], { detail: 1 }); } c.rod([s * 0.16, 0.12, 0.13], [s * 0.2, 0, 0.2], 0.014, dark).rod([s * 0.16, 0.12, 0.13], [s * 0.16, 0.12, -0.05], 0.014, dark).rod([s * 0.16, 0.12, -0.05], [s * 0.18, 0, -0.36], 0.014, dark); }
    c.rod([0, 0.85, -0.3], [0, 0.03, -0.4], 0.014, dark);
  },
};
const made: Partial<Record<DreamId, BufferGeometry>> = {};
export const dreamShape = (id: DreamId) => (made[id] ??= (() => { const c = new Clay(); BUILD[id](c); return c.fire(); })());

/** Free places on the floor, the best seen first, none in front of the jar, and the way to the desk, the flowers and the mirror stays open: x, z and how far the thing turns towards the reader. */
export const PLACES_FREE: [number, number, number][] = [[-0.6, 0.36, 0.7], [2.5, -0.95, 0.4], [0.62, -0.42, 0.72], [1.62, -1.32, 0.5], [-1.45, 1.35, 0.8]];
