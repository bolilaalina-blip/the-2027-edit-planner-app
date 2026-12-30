import { BoxGeometry, BufferAttribute, CircleGeometry, Color, CylinderGeometry, Euler, ExtrudeGeometry, IcosahedronGeometry, LatheGeometry, Matrix4, PlaneGeometry, Quaternion, Shape, TorusGeometry, Vector2, Vector3, type BufferGeometry } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Vec = [number, number, number];
interface Place { at?: Vec; turn?: Vec; size?: Vec }
type Paint = string | ((x: number, y: number, z: number, c: Color) => void);

/**
 * Collects simple shapes and melts them into one geometry with a colour on every corner. A whole bed is one draw call,
 * which is what keeps the room light enough for a phone.
 */
export class Clay {
  private list: BufferGeometry[] = [];

  /** The colour can also be worked out from the place in the room, for soft washes of light. */
  add(shape: BufferGeometry, paint: Paint, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1] }: Place = {}) {
    const g = shape.index ? shape.toNonIndexed() : shape;
    g.deleteAttribute('uv');
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...size)));
    const p = g.getAttribute('position');
    const colors = new Float32Array(p.count * 3);
    const c = new Color(typeof paint === 'string' ? paint : '#fff');
    for (let i = 0; i < p.count; i++) { if (typeof paint !== 'string') paint(p.getX(i), p.getY(i), p.getZ(i), c); c.toArray(colors, i * 3); }
    g.setAttribute('color', new BufferAttribute(colors, 3));
    this.list.push(g);
    return this;
  }
  /** r = 0 gives a plain box, for thin things. */
  box(w: number, h: number, d: number, color: Paint, at: Vec, { r = 0.018, turn, fine = 2 }: { r?: number; turn?: Vec; fine?: number } = {}) {
    return this.add(r ? new RoundedBoxGeometry(w, h, d, fine, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new BoxGeometry(w, h, d), color, { at, turn });
  }
  tube(top: number, bottom: number, h: number, color: Paint, at: Vec, { turn, sides = 14 }: { turn?: Vec; sides?: number } = {}) {
    return this.add(new CylinderGeometry(top, bottom, h, sides), color, { at, turn });
  }
  /** A thin rod between two points: legs, stems, lamp arms. */
  rod(a: Vec, b: Vec, r: number, color: Paint, end = r, sides = 7) {
    const from = new Vector3(...a);
    const way = new Vector3(...b).sub(from);
    const turn = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), way.clone().normalize()));
    return this.tube(end, r, way.length(), color, from.addScaledVector(way, 0.5).toArray(), { turn: [turn.x, turn.y, turn.z], sides });
  }
  ball(r: number, color: Paint, at: Vec, { size, detail = 2, turn }: { size?: Vec; detail?: number; turn?: Vec } = {}) {
    return this.add(new IcosahedronGeometry(r, detail), color, { at, size, turn });
  }
  ring(r: number, thick: number, color: Paint, at: Vec, turn?: Vec, arc = Math.PI * 2) {
    return this.add(new TorusGeometry(r, thick, 8, 28, arc), color, { at, turn });
  }
  disc(r: number, color: Paint, at: Vec, turn: Vec, sides = 24, arc = Math.PI * 2) {
    return this.add(new CircleGeometry(r, sides, 0, arc), color, { at, turn });
  }
  sheet(w: number, h: number, color: Paint, at: Vec, turn: Vec, steps = 14) {
    return this.add(new PlaneGeometry(w, h, steps, steps), color, { at, turn });
  }
  /** A turned pot or vase: pairs of radius and height. */
  pot(line: [number, number][], color: Paint, at: Vec, sides = 22) {
    return this.add(new LatheGeometry(line.map(([x, y]) => new Vector2(x, y)), sides), color, { at });
  }
  slab(shape: Shape, depth: number, color: Paint, place: Place, { soft = 0, segments = 18 }: { soft?: number; segments?: number } = {}) {
    return this.add(new ExtrudeGeometry(shape, { depth, curveSegments: segments, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 3 }), color, place);
  }
  leaf(at: Vec, turn: Vec, long: number, color: Paint, wide = 0.42) {
    return this.ball(long / 2, color, at, { size: [wide, 1, 0.1], turn, detail: 1 });
  }
  get empty() { return !this.list.length; }
  fire() {
    const g = mergeGeometries(this.list)!;
    for (const x of this.list) x.dispose();
    this.list = [];
    return g;
  }
}

export const arch = (w: number, h: number) => { const s = new Shape(); const r = w / 2; s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath(); return s; };
/** The curved back of a tub chair, seen from above. */
export const curve = (out: number, inside: number, open: number) => { const s = new Shape(); const [a, b] = [-Math.PI / 2 + open, (Math.PI * 3) / 2 - open]; s.absarc(0, 0, out, a, b, false); s.absarc(0, 0, inside, b, a, true); s.closePath(); return s; };
