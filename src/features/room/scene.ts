import { AmbientLight, CylinderGeometry, DirectionalLight, Group, HemisphereLight, LatheGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, Raycaster, Scene, Spherical, Vector2, Vector3, WebGLRenderer, type Object3D } from 'three';
import { furniture, type Piece } from './furniture';
import type { SpotId } from './spots';

/** Where the camera stands: what it looks at, how far away, turned sideways and up (radians). */
interface View { at: [number, number, number]; far: number; side: number; up: number }
const HOME: View = { at: [-0.12, 1.12, -0.12], far: 25, side: Math.PI / 4, up: 0.56 };
const VIEWS: Record<SpotId, View> = {
  planter: { at: [-2.5, 1.12, 1.12], far: 8.2, side: 1.2, up: 0.42 },
  board: { at: [0.72, 2.3, -2.9], far: 7.6, side: 0.16, up: 0.12 },
  desk: { at: [0.72, 1.2, -2.45], far: 7.4, side: 0.3, up: 0.5 },
  shelf: { at: [1.85, 1.65, -2.7], far: 9.8, side: 0.1, up: 0.36 },
  armchair: { at: [2.05, 0.85, 0.35], far: 7.8, side: -0.3, up: 0.42 },
  jar: { at: [2.35, 0.95, 1.85], far: 5.2, side: 0.72, up: 0.36 },
};
/** The little mark that sits on each thing. */
const MARKS: Record<SpotId, [number, number, number]> = { planter: [-2.45, 1.45, 1.15], board: [0.72, 2.42, -2.85], desk: [0.5, 1.22, -2.2], shelf: [2.32, 1.6, -2.35], armchair: [2.05, 1.0, 0.4], jar: [2.35, 1.1, 1.95] };
const FOV = 20;
const TURN = 0.42; // how far a drag can turn the room

export interface RoomEvents {
  onTap: (id: SpotId) => void;
  /** Marks in percent of the picture. */
  onMarks: (marks: Record<SpotId, [number, number]>) => void;
  /** Average milliseconds between pictures while the camera was moving. */
  onSpeed: (ms: number) => void;
  onLost: () => void;
}

export function createRoom(canvas: HTMLCanvasElement, open: SpotId[], still: boolean, on: RoomEvents) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  let sharp = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(sharp);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // nothing moves in the room yet, so the shadows are drawn once
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  scene.add(new HemisphereLight('#fffaf3', '#c9ab98', 1.7), new AmbientLight('#fff3e8', 0.45));
  const sun = new DirectionalLight('#fff2df', 1.9);
  sun.position.set(-4.2, 9, 5.2);
  sun.target.position.set(-0.4, 0, -0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 22 });
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  const { solid, light } = furniture();
  const matte = new MeshLambertMaterial({ vertexColors: true });
  const bright = new MeshBasicMaterial({ vertexColors: true });
  const targets: Object3D[] = [];
  const pieces = {} as Record<Piece, Group>;
  for (const [name, shape] of Object.entries(solid) as [Piece, (typeof solid)[Piece]][]) {
    const mesh = new Mesh(shape, matte);
    mesh.receiveShadow = true;
    mesh.castShadow = name !== 'shell';
    mesh.name = name;
    pieces[name] = new Group();
    pieces[name].add(mesh);
    scene.add(pieces[name]);
    targets.push(mesh);
  }
  pieces.armchair.position.set(2.12, 0, 0.3);
  pieces.armchair.rotation.y = -0.62;
  pieces.jar.position.set(2.35, 0, 1.85);
  for (const g of Object.values(light)) scene.add(new Mesh(g, bright));
  const glass = new Mesh(new LatheGeometry([[0.001, 0], [0.24, 0], [0.27, 0.03], [0.27, 0.46], [0.24, 0.54], [0.17, 0.59], [0.17, 0.62]].map(([x, y]) => new Vector2(x, y)), 40), new MeshLambertMaterial({ color: '#e4f0ef', transparent: true, opacity: 0.36, depthWrite: false }));
  glass.position.y = 0.712;
  pieces.jar.add(glass);
  const shine = new Mesh(new CylinderGeometry(0.272, 0.272, 0.36, 6, 1, true, 0.3, 0.14), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }));
  shine.position.y = 0.96;
  pieces.jar.add(shine);

  const camera = new PerspectiveCamera(FOV, 1, 1, 60);
  const look = new Vector3(...HOME.at);
  const spot = { far: HOME.far, side: HOME.side, up: HOME.up };
  let size = { w: 1, h: 1 };
  let turned = 0;
  let current: SpotId | null = null;
  let frame = 0;

  /** The room is about as wide as it is high. On a narrow picture the camera steps back until the sides fit. */
  const fit = () => Math.max(1, 1.04 / camera.aspect);
  const place = () => {
    camera.position.setFromSpherical(new Spherical(spot.far * fit(), Math.PI / 2 - spot.up, spot.side + turned)).add(look);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  };
  const draw = () => { frame = 0; place(); renderer.render(scene, camera); };
  const ask = () => { frame ||= requestAnimationFrame(draw); };
  const marks = () => {
    place();
    const v = new Vector3();
    on.onMarks(Object.fromEntries(open.map((id) => { v.set(...MARKS[id]).project(camera); return [id, [(v.x + 1) * 50, (1 - v.y) * 50]]; })) as Record<SpotId, [number, number]>);
  };

  let run = 0;
  const go = (id: SpotId | null) => {
    current = id;
    const to = id ? VIEWS[id] : HOME;
    const end = new Vector3(...to.at);
    const from = { look: look.clone(), ...spot, turned };
    cancelAnimationFrame(run);
    const put = (k: number) => {
      look.lerpVectors(from.look, end, k);
      spot.far = from.far + (to.far - from.far) * k;
      spot.side = from.side + (to.side - from.side) * k;
      spot.up = from.up + (to.up - from.up) * k;
      turned = from.turned * (1 - k);
    };
    if (still) { put(1); marks(); ask(); return; }
    const began = performance.now();
    let last = began;
    const gaps: number[] = [];
    const step = (now: number) => {
      if (now > last) gaps.push(now - last);
      last = now;
      const t = Math.min(1, Math.max(0, now - began) / 850);
      put(t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
      draw();
      if (t < 1) { run = requestAnimationFrame(step); return; }
      marks();
      const ms = gaps.slice(1).reduce((a, b) => a + b, 0) / Math.max(1, gaps.length - 1);
      // A slow phone gets a slightly softer picture and a smooth camera.
      if (ms > 28 && sharp > 1) { sharp = Math.max(1, sharp - 0.5); renderer.setPixelRatio(sharp); renderer.setSize(size.w, size.h, false); ask(); }
      on.onSpeed(ms);
    };
    run = requestAnimationFrame(step);
  };

  const watch = new ResizeObserver(() => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === size.w && h === size.h)) return;
    size = { w, h };
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    marks();
    cancelAnimationFrame(frame);
    draw(); // at once: an empty canvas would flash
  });
  watch.observe(canvas);

  // Tap a thing to go there, drag sideways to look around.
  const ray = new Raycaster();
  const under = (e: PointerEvent): SpotId | null => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
    const name = ray.intersectObjects(targets, false)[0]?.object.name as SpotId | undefined;
    return name && open.includes(name) ? name : null;
  };
  let drag: { x: number; y: number; from: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, from: turned, moved: false }; };
  const move = (e: PointerEvent) => {
    if (!drag) { if (e.pointerType === 'mouse') canvas.style.cursor = !current && under(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) < 7) return;
    drag.moved = true;
    canvas.setPointerCapture(e.pointerId);
    const most = current ? TURN / 2 : TURN;
    turned = Math.max(-most, Math.min(most, drag.from - dx * 0.005));
    marks();
    ask();
  };
  const up = (e: PointerEvent) => { const d = drag; drag = null; if (!d || d.moved || current) return; const id = under(e); if (id) on.onTap(id); };
  const cancel = () => { drag = null; };
  const lost = (e: Event) => { e.preventDefault(); on.onLost(); };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('webglcontextlost', lost);

  return {
    go,
    setOpen: (next: SpotId[]) => { open = next; marks(); },
    dispose() {
      cancelAnimationFrame(run);
      cancelAnimationFrame(frame);
      watch.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('webglcontextlost', lost);
      for (const m of [glass, shine]) { m.geometry.dispose(); m.material.dispose(); }
      matte.dispose();
      bright.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
export type Room3D = ReturnType<typeof createRoom>;
