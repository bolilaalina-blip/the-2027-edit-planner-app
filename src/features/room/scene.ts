import { AdditiveBlending, AmbientLight, BufferGeometry, Color, CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group, HemisphereLight, LatheGeometry, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, Scene, Spherical, Sprite, SpriteMaterial, SRGBColorSpace, Texture, Vector2, Vector3, WebGLRenderer, type Material } from 'three';
import { thingById, type ThingId } from '@/data/shop';
import type { Act } from '@/lib/acts';
import type { DreamId, HabitColor, Me, RoomId, RoomStyle } from '@/lib/model';
import type { Hour, Weather } from '@/lib/weather';
import { dreamShape, PLACES_FREE } from './dreams';
import { BULBS, stringLights } from './extras';
import { COINS, coins, furniture, oneCoin, pinAt, pinned, PINS, type Piece } from './furniture';
import { LOOKS } from './looks';
import { createPerson } from './moves';
import { outside } from './outside';
import { Clay } from './shapes';
import { booksOn, envelope, flame, flameAt, flowerPlace, habitFlower, lights, MOST_BOOKS, MOST_CANDLES, MOST_FLOWERS, newBook, SHINE, stageOf, TRAY, tray } from './signs';
import type { SpotId } from './spots';
import { CAT_HEAD, CAT_TAIL, catBody, catHead, catTail, GLOWS, FEET, PLACE_OF, thing } from './things';

/** Where the camera stands: what it looks at, how far away, turned sideways and up (radians). */
interface View { at: [number, number, number]; far: number; side: number; up: number }
const HOME: View = { at: [-0.12, 1.12, -0.12], far: 25, side: Math.PI / 4, up: 0.56 };
const VIEWS: Record<SpotId, View> = {
  planter: { at: [-2.45, 1.24, 1.08], far: 8.9, side: 1.2, up: 0.42 },
  board: { at: [0.72, 2.3, -2.9], far: 7.6, side: 0.16, up: 0.12 },
  desk: { at: [0.72, 1.2, -2.45], far: 7.4, side: 0.3, up: 0.5 },
  shelf: { at: [1.85, 1.65, -2.7], far: 9.8, side: 0.1, up: 0.36 },
  armchair: { at: [2.05, 0.85, 0.35], far: 7.8, side: -0.3, up: 0.42 },
  jar: { at: [2.35, 0.95, 1.85], far: 5.2, side: 0.72, up: 0.36 },
  mirror: { at: [-1.72, 1.5, 2.62], far: 10.2, side: 0.98, up: 0.1 },
  letter: { at: [-2.2, 1.0, -0.62], far: 7, side: 0.74, up: 0.5 },
};
const FACE: View = { at: [-1.72, 2.38, 2.62], far: 3.35, side: 0.94, up: 0.04 };
/** Where to look when something is played away from the open card. */
const SCENES: Record<Act, View> = {
  desk: VIEWS.desk, water: VIEWS.planter, cup: VIEWS.armchair, read: VIEWS.armchair, mask: VIEWS.armchair, coin: { ...VIEWS.jar, at: [2.05, 1.25, 1.7], far: 9.5 },
  drink: { at: [0.4, 1.4, 0.86], far: 10.5, side: 0.7, up: 0.3 }, sport: { at: [-0.35, 1.45, 2.5], far: 12, side: 0.9, up: 0.24 }, clean: { at: [0.3, 1.3, 2.0], far: 11.5, side: 0.7, up: 0.3 }, sleep: { at: [-1.6, 0.95, -1.4], far: 11, side: 0.72, up: 0.6 },
};
/** These can be played without leaving the card. */
const NEAR: Partial<Record<SpotId, Act[]>> = { planter: ['water'], desk: ['desk'], armchair: ['cup', 'read', 'mask'] };
/** The little mark that sits on each thing. */
const PLACES: Record<SpotId, [number, number, number]> = { planter: [-2.45, 1.45, 1.15], board: [0.72, 2.42, -2.85], desk: [0.5, 1.22, -2.2], shelf: [2.32, 1.6, -2.35], armchair: [2.05, 1.0, 0.4], mirror: [-2.8, 1.5, 2.42], jar: [2.35, 1.1, 1.95], letter: [-2.36, 0.88, -0.44] };
/** The Japanese desk and bed stand low. */
const LOWER: Partial<Record<SpotId, [number, number, number]>> = { desk: [0.5, 0.72, -2.2], letter: [-2.36, 0.71, -0.44] };
const FOV = 20;
const TURN = 0.42; // how far a drag can turn the room

/** Everything the days have brought into the room. */
export interface RoomState {
  hour: Hour;
  weather: Weather;
  /** 0 to 1. */
  level: number;
  dreams: DreamId[];
  habits: { color: HabitColor; ticks: number }[];
  /** One per ritual, true when it is done today. */
  candles: boolean[];
  shine: RoomId[];
  books: HabitColor[];
  photos: string[];
  things: ThingId[];
  /** A letter has arrived. */
  letter: boolean;
}
/** How the evening colours the light: strength of the sun, the sky and the lamps. */
const EVENING = {
  dusk: { sun: '#ffa878', power: 0.72, sky: '#e8c4c4', ground: '#9a7068', mix: 0.75, fill: 0.62, warm: 0.75, lamp: 2.4, bulbs: 2.6, mirror: '#e6c9ba', shade: '#fff0dc' },
  night: { sun: '#93abea', power: 0.44, sky: '#7f8dcb', ground: '#51405a', mix: 0.88, fill: 0.52, warm: 0.75, lamp: 4.6, bulbs: 7.5, mirror: '#8088ad', shade: '#ffffff' },
} as const;

export interface RoomEvents {
  onTap: (id: SpotId) => void;
  /** Marks in percent of the picture. */
  onMarks: (marks: Record<SpotId, [number, number]>) => void;
  /** Average milliseconds between pictures while the camera was moving. */
  onSpeed: (ms: number) => void;
  onLost: () => void;
}

export function createRoom(canvas: HTMLCanvasElement, style: RoomStyle, me: Me, open: SpotId[], still: boolean, state: RoomState, on: RoomEvents, /** Empty air above and below the room, in shares of the picture. */ air = { top: 0, bottom: 0 }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  let sharp = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(sharp);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // the furniture stands still, so the shadows are drawn once
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  const day = new HemisphereLight();
  const warm = new AmbientLight('#fff3e8');
  const lamp = new PointLight('#ffb866', 0, 5.5, 1.6);
  lamp.position.set(-0.4, 1.5, -1.95);
  // The string lights, and the candles by the armchair
  const bulbs = new PointLight('#ffc987', 0, 9, 1.1);
  bulbs.position.set(-1.3, 3.0, -1.3);
  const wicks = new PointLight('#ffb35c', 0, 3.2, 1.5);
  wicks.position.set(TRAY[0] - 0.1, 1.05, TRAY[2] + 0.1);
  scene.add(day, warm, lamp, bulbs, wicks);
  const sun = new DirectionalLight();
  sun.position.set(-4.2, 9, 5.2);
  sun.target.position.set(-0.4, 0, -0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 5.5, bottom: -5.5, near: 1, far: 22 });
  sun.shadow.bias = -0.0012;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  const matte = new MeshLambertMaterial({ vertexColors: true });
  // Things that make their own light: the sky, the mirror, the lamps
  const bright = new MeshBasicMaterial({ vertexColors: true });
  const silver = new MeshBasicMaterial({ vertexColors: true });
  const shades = new MeshBasicMaterial({ vertexColors: true });
  const sheer = new MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, side: DoubleSide, depthWrite: false });
  const drawn = lights();
  const halo = new SpriteMaterial({ map: drawn.glow, color: '#ffbe6b', blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.6 });
  const spark = new SpriteMaterial({ map: drawn.star, color: '#ffd98f', depthWrite: false, transparent: true });
  const dots = new PointsMaterial({ map: drawn.glow, color: '#ffc477', size: 0.5, blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.75 });
  const glows = (list: [[number, number, number], number][]) => list.map(([at, wide]) => { const s = new Sprite(halo); s.position.set(...at); s.scale.setScalar(wide); return s; });
  const targets: Mesh[] = [];
  const pieces = {} as Record<Piece, Group>;
  const first = furniture(style);
  for (const name of Object.keys(first.solid) as Piece[]) {
    const mesh = new Mesh(first.solid[name], matte);
    mesh.receiveShadow = true;
    mesh.castShadow = name !== 'shell';
    mesh.name = name;
    pieces[name] = new Group();
    pieces[name].add(mesh);
    scene.add(pieces[name]);
    targets.push(mesh);
  }
  const glowing = Object.entries(first.light).map(([name, shape]) => { const mesh = new Mesh(shape, name === 'mirror' ? silver : shades); mesh.name = name; scene.add(mesh); return mesh; });
  const view = new Mesh(outside(style, state.hour, state.weather), bright);
  scene.add(view);
  const evening = new Group(); // string lights and the glow around every lamp
  scene.add(evening);
  const swags = [matte, shades].map((m) => { const mesh = new Mesh(new BufferGeometry(), m); evening.add(mesh); return mesh; });
  const dotted = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(BULBS.flatMap(([x, y, z]) => [x + 0.02, y - 0.05, z + 0.02]), 3));
  evening.add(new Points(dotted, dots));
  let lampGlow: Sprite[] = [];

  /** The hour colours the light, the weather stands in the window. */
  const shineOn = () => {
    const l = LOOKS[style].light;
    const { hour } = state;
    view.geometry.dispose();
    view.geometry = outside(style, hour, state.weather);
    const dull = { fair: 1, sun: 1.1, cloud: 0.96, mist: 0.86, drizzle: 0.84, rain: 0.78 }[state.weather];
    const e = hour === 'day' ? null : EVENING[hour];
    sun.color.set(l.sun); day.color.set(l.sky); day.groundColor.set(l.ground);
    if (e) { sun.color.lerp(new Color(e.sun), e.mix); day.color.lerp(new Color(e.sky), e.mix); day.groundColor.lerp(new Color(e.ground), e.mix); }
    sun.intensity = l.power * (e ? e.power : dull);
    day.intensity = l.fill * (e ? e.fill : 1);
    warm.intensity = l.warm * (e ? e.warm : 1);
    lamp.intensity = e ? Math.max(l.glow, e.lamp) : l.glow;
    lamp.visible = lamp.intensity > 0;
    bulbs.intensity = e ? e.bulbs : 0;
    bulbs.visible = evening.visible = !!e;
    silver.color.set(e ? e.mirror : '#ffffff');
    shades.color.set(e ? e.shade : '#ffffff');
    evening.remove(...lampGlow);
    const low = style === 'japanese';
    lampGlow = glows([[low ? [-0.42, 0.56, -2.6] : [-0.48, 1.0, -2.6], 1.9], ...((low || style === 'boho') && !state.things.includes('chandelier') ? [[[-1.15, 3.05, -1.55], 2.4] as [[number, number, number], number]] : []), ...state.things.flatMap((id) => GLOWS[id] ?? [])]);
    if (e) evening.add(...lampGlow);
    halo.opacity = hour === 'night' ? 0.62 : 0.42;
  };
  /** Swaps the furniture and the light. The things stay in their places. */
  const dress = (next: RoomStyle) => {
    const { solid, light } = furniture(next);
    for (const m of [...targets, ...glowing, ...swags]) m.geometry.dispose(); // frees the graphics memory, the shapes are kept
    for (const m of targets) m.geometry = solid[m.name as Piece];
    for (const m of glowing) m.geometry = light[m.name as keyof typeof light];
    style = next;
    const [wire, bulb] = [new Clay(), new Clay()];
    if (next !== 'cozy') stringLights(wire, bulb, LOOKS[next]); // Cozy has them all day
    swags[0]!.geometry = next === 'cozy' ? new BufferGeometry() : wire.fire();
    swags[1]!.geometry = next === 'cozy' ? new BufferGeometry() : bulb.fire();
    shineOn();
    renderer.shadowMap.needsUpdate = true;
  };
  dress(style);
  pieces.armchair.position.set(2.12, 0, 0.3);
  pieces.armchair.rotation.y = -0.62;
  pieces.jar.position.set(2.35, 0, 1.85);
  pieces.lid.position.copy(pieces.jar.position);
  const pile = new Mesh(coins(), matte);
  pile.receiveShadow = true;
  pieces.jar.add(pile);
  const loose = Array.from({ length: 7 }, () => { const m = new Mesh(oneCoin(), matte); m.visible = false; pieces.jar.add(m); return m; });
  const things = new Group();
  scene.add(things);
  const glass = new Mesh(new LatheGeometry([[0.001, 0], [0.24, 0], [0.27, 0.03], [0.27, 0.46], [0.24, 0.54], [0.17, 0.59], [0.17, 0.62]].map(([x, y]) => new Vector2(x, y)), 40), new MeshLambertMaterial({ color: '#e4f0ef', transparent: true, opacity: 0.36, depthWrite: false }));
  glass.position.y = 0.712;
  pieces.jar.add(glass);
  const shine = new Mesh(new CylinderGeometry(0.272, 0.272, 0.36, 6, 1, true, 0.3, 0.14), new MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }));
  shine.position.y = 0.96;
  pieces.jar.add(shine);

  const person = createPerson(me, style, matte, still, (a) => began(a), () => over());
  person.root.traverse((x) => { x.receiveShadow = x.name !== 'mirror'; });
  scene.add(person.root);
  const touch = [...targets, person.body, ...glowing.filter((m) => m.name === 'mirror')];

  const camera = new PerspectiveCamera(FOV, 1, 1, 60);
  const look = new Vector3(...HOME.at);
  const spot = { far: HOME.far, side: HOME.side, up: HOME.up };
  let size = { w: 1, h: 1 };
  let turned = 0;
  let current: SpotId | null = null;
  let away = false; // the camera has followed the figure to another place
  let frame = 0;

  /** The room is about as wide as it is high. On a narrow picture the camera steps back until the sides fit. */
  const fit = () => Math.max(1, 1.04 / camera.aspect);
  const place = () => {
    camera.position.setFromSpherical(new Spherical(spot.far * fit(), Math.PI / 2 - spot.up, spot.side + turned)).add(look);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  };
  /** Everything that moves right now: the camera, the coins, the figure. All of it shares one picture. */
  const moving = new Map<string, (now: number) => boolean>();
  const draw = () => { place(); renderer.render(scene, camera); };
  const loop = (now: number) => {
    frame = 0;
    for (const [name, move] of moving) if (!move(now)) moving.delete(name);
    draw();
    if (moving.size) ask();
  };
  const ask = () => { frame ||= requestAnimationFrame(loop); };
  const live = () => { moving.set('person', person.tick); ask(); };
  const marks = () => {
    place();
    const v = new Vector3();
    on.onMarks(Object.fromEntries(open.map((id) => { v.set(...((style === 'japanese' && LOWER[id]) || PLACES[id])).project(camera); return [id, [(v.x + 1) * 50, (1 - v.y) * 50]]; })) as Record<SpotId, [number, number]>);
  };

  const go = (id: SpotId | null, face = false) => {
    if (id !== current) { person.stand(id === 'mirror' ? 'mirror' : 'home'); person.close(!!id && id !== 'mirror'); live(); }
    current = id;
    away = false;
    fly(id ? (face ? FACE : VIEWS[id]) : HOME);
  };
  const act = (what: Act) => {
    if (current && current !== 'mirror') {
      const here = !!NEAR[current]?.includes(what);
      person.close(here);
      if (!here) { away = true; fly(SCENES[what]); }
    }
    person.act(what, ask);
    live();
  };
  /** The scene is over: back to the open card. */
  const over = () => { if (!away || !current) return; away = false; fly(VIEWS[current]); };
  const fly = (to: View) => {
    const end = new Vector3(...to.at);
    const from = { look: look.clone(), ...spot, turned };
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
    moving.set('camera', (now) => {
      if (now > last) gaps.push(now - last);
      last = now;
      const t = Math.min(1, Math.max(0, now - began) / 850);
      put(t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
      if (t < 1) return true;
      marks();
      const ms = gaps.slice(1).reduce((a, b) => a + b, 0) / Math.max(1, gaps.length - 1);
      // A slow phone gets a slightly softer picture and a smooth camera.
      if (ms > 28 && sharp > 1) { sharp = Math.max(1, sharp - 0.5); renderer.setPixelRatio(sharp); renderer.setSize(size.w, size.h, false); ask(); }
      on.onSpeed(ms);
      return false;
    });
    ask();
  };

  // The level of the jar, and what full jars brought.
  const perCoin = pile.geometry.getAttribute('position').count / COINS;
  let level = 0;
  const heap = (n: number) => pile.geometry.setDrawRange(0, Math.round(n) * perCoin);
  /** Money falls into the jar when the figure drops its coin there. */
  let waits: number | null = null;
  let patience: ReturnType<typeof setTimeout> | undefined;
  const pour = () => { clearTimeout(patience); if (waits === null) return; const share = waits; waits = null; setLevel(share, true); };
  const began = (a: Act) => { if (a === 'coin') pour(); };
  const setLevel = (share: number, move: boolean) => {
    const from = level;
    level = Math.max(5, Math.round(Math.min(1, Math.max(0, share)) * COINS));
    moving.delete('coins');
    const rest = () => { heap(level); pieces.lid.position.set(2.35, 0, 1.85); pieces.lid.rotation.set(0, 0, 0); for (const m of loose) m.visible = false; };
    if (!move || still || level === from) { rest(); ask(); return; }
    const began = performance.now();
    const up = level > from;
    const floor = 0.74 + (level / COINS) * 0.4;
    moving.set('coins', (now) => {
      const t = Math.min(1, Math.max(0, now - began) / 1500);
      // The lid goes up and aside, the coins fall, the lid comes back
      const open = Math.min(1, t / 0.18, (1 - t) / 0.18);
      pieces.lid.position.set(2.35 + open * 0.34, open * 0.26, 1.85);
      pieces.lid.rotation.z = open * -0.5;
      heap(from + (level - from) * Math.min(1, Math.max(0, (t - 0.25) / 0.55)));
      if (up) loose.forEach((m, i) => { const f = (t - 0.18 - i * 0.075) / 0.2; m.visible = f > 0 && f < 1; m.position.set(Math.sin(i * 2) * 0.07, 1.95 - (1.95 - floor) * f * f, Math.cos(i * 3) * 0.07); m.rotation.set(f * 5 + i, i, f * 3); });
      if (t < 1) return true;
      rest();
      return false;
    });
    ask();
  };
  /** Puts a shape into the room. Its colours are on it already. */
  const put = (group: Group, shape: BufferGeometry, at: [number, number, number], { turn = 0, name = '', mat = matte as Material, shadow = true } = {}) => {
    const m = new Mesh(shape, mat);
    m.position.set(...at); m.rotation.y = turn; m.name = name;
    m.castShadow = shadow; m.receiveShadow = shadow;
    group.add(m);
    return m;
  };
  /** Something new comes in softly. */
  const pop = (key: string, m: Mesh, from: number, to = 1) => {
    if (still) return;
    const t0 = performance.now();
    m.scale.setScalar(from);
    moving.set(key, (now) => { const t = Math.min(1, Math.max(0, now - t0) / 900); const k = 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; m.scale.setScalar(from + (to - from) * k); if (t >= 1) renderer.shadowMap.needsUpdate = true; return t < 1; });
  };
  const group = () => { const g = new Group(); scene.add(g); return g; };
  const [garden, wax, library, stars, wall, bought] = [group(), group(), group(), group(), group(), group()];
  const mail = put(group(), envelope(style), [0, 0, 0], { name: 'letter' });
  const due = new Sprite(spark);
  mail.parent!.add(due);
  let cat: { body: Mesh; head: Mesh; tail: Mesh; asleep: boolean } | null = null;

  const setThings = () => {
    things.clear(); // the shapes are kept
    bought.clear();
    cat = null;
    const dreams = state.dreams.slice(-PLACES_FREE.length);
    dreams.forEach((id, i) => { const [x, z, turn] = PLACES_FREE[i]!; put(things, dreamShape(id), [x, 0, z], { turn, name: 'jar' }); });
    const inPlace = (spot: string) => state.things.some((id) => thingById(id)?.spot === spot);
    for (const id of state.things) {
      const { at, turn } = PLACE_OF(id, style);
      if (id === 'cat') {
        const asleep = state.hour === 'night';
        const body = put(bought, catBody(asleep), at, { turn, name: 'cat' });
        const head = new Mesh(catHead(asleep), matte);
        const tail = new Mesh(asleep ? new BufferGeometry() : catTail(), matte);
        head.position.set(...CAT_HEAD[asleep ? 'curl' : 'sit']); tail.position.set(...CAT_TAIL);
        if (asleep) head.rotation.set(0.5, 0.5, 0);
        for (const m of [head, tail]) { m.name = 'cat'; m.castShadow = true; body.add(m); }
        body.scale.setScalar(1.12);
        cat = { body, head, tail, asleep };
        continue;
      }
      const made = thing(id, style);
      const name = (thingById(id)?.spot ?? (id === 'butterflies' || id === 'bunny' ? 'planter' : ''));
      put(bought, made.solid, at, { turn, name });
      if (made.lamp) put(bought, made.lamp, at, { turn, mat: shades, shadow: false });
      if (made.sheer) put(bought, made.sheer, at, { turn, mat: sheer, shadow: false });
    }
    pieces.rug.visible = !inPlace('rug');
    pieces.armchair.visible = !inPlace('armchair');
    for (const m of [pieces.over, ...glowing.filter((g) => g.name === 'over')]) m.visible = !state.things.includes('chandelier');
    person.setStyle(style, inPlace('armchair'));
    person.setThings([...dreams.map((_, i): [number, number] => [PLACES_FREE[i]![0], PLACES_FREE[i]![1]]), ...state.things.flatMap((id) => FEET[id] ?? [])]);
  };
  const setGarden = (before?: RoomState) => {
    garden.clear();
    const list = state.habits.slice(0, MOST_FLOWERS);
    list.forEach(({ color, ticks }, i) => {
      const stage = stageOf(ticks);
      const m = put(garden, habitFlower(color, stage), flowerPlace(i, list.length), { name: 'planter' });
      // A little taller with every tick, until the next stage
      const [low, high] = [[0, 1], [1, 4], [4, 10], [10, 25], [25, 60]][stage]!;
      const tall = 0.9 + 0.16 * Math.min(1, (ticks - low!) / (high! - low!));
      m.scale.setScalar(tall);
      const was = before?.habits[i];
      if (was && was.ticks < ticks) pop(`flower${i}`, m, tall * (stageOf(was.ticks) < stage ? 0.55 : 0.86), tall);
    });
  };
  const setWax = (before?: RoomState) => {
    wax.clear();
    const list = state.candles.slice(0, MOST_CANDLES);
    wicks.visible = list.some(Boolean);
    wicks.intensity = list.filter(Boolean).length * (state.hour === 'day' ? 0.25 : 0.7);
    if (!list.length) return;
    put(wax, tray(style, list.length), TRAY, { name: 'armchair' });
    list.forEach((lit, i) => { if (!lit) return; const at = flameAt(i, list.length); const m = put(wax, flame(), at, { mat: shades, shadow: false }); wax.add(...glows([[at, state.hour === 'day' ? 0.34 : 0.62]])); if (before && !before.candles[i]) pop(`flame${i}`, m, 0.05); });
  };
  const setBooks = (before?: RoomState) => {
    library.clear();
    moving.delete('book');
    const list = state.books.slice(-MOST_BOOKS);
    const n = list.length;
    const comes = !!before && !still && state.books.length > before.books.length;
    if (!comes) { put(library, booksOn(list), [0, 0, 0], { name: 'shelf' }); return; }
    put(library, booksOn(list.slice(0, -1), n), [0, 0, 0], { name: 'shelf' });
    const { shape, at } = newBook(list.at(-1)!, n - 1, n);
    const m = put(library, shape, at, { name: 'shelf' });
    const t0 = performance.now();
    moving.set('book', (now) => { const t = Math.min(1, Math.max(0, now - t0) / 1300); const k = 1 - (1 - t) ** 3; m.position.set(at[0], at[1] + 0.3 * (1 - Math.min(1, k * 1.25)), at[2] + 0.75 * (1 - k)); m.rotation.y = (1 - k) * 0.9; if (t >= 1) renderer.shadowMap.needsUpdate = true; return t < 1; });
  };
  const setStars = () => {
    stars.clear();
    for (const id of state.shine) for (const [i, at] of SHINE[id].entries()) { const m = new Sprite(spark); m.position.set(...at); m.userData.size = [0.3, 0.2, 0.24][i]; m.scale.setScalar(m.userData.size as number); stars.add(m); }
  };
  const setMail = () => {
    const low = style === 'japanese' ? -0.17 : 0;
    mail.geometry.dispose();
    mail.geometry = envelope(style);
    if (state.letter) { mail.position.set(-2.4, 0.79 + low, -0.5); mail.rotation.set(-0.2, 0.75, 0, 'YXZ'); } else { mail.position.set(-2.5, 0.795 + low, -0.4); mail.rotation.set(-Math.PI / 2, 0.75, 0, 'YXZ'); }
    due.visible = state.letter;
    due.position.set(-2.1, 1.3 + low, -0.52); due.scale.setScalar(0.3);
  };
  // The reader's own pictures take the places of the drawn ones
  const pictures: { map: Texture; mat: MeshLambertMaterial; shape: PlaneGeometry }[] = [];
  const setWall = () => {
    wall.clear();
    for (const p of pictures) { p.map.dispose(); p.mat.dispose(); p.shape.dispose(); }
    pictures.length = 0;
    PINS.forEach(([, , w, h], i) => {
      const src = state.photos[i];
      put(wall, pinned(style, i, !!src), [0, 0, 0], { name: 'board', shadow: false });
      if (!src) return;
      const img = new Image();
      const map = new Texture(img);
      map.colorSpace = SRGBColorSpace;
      const mat = new MeshLambertMaterial({ map });
      const shape = new PlaneGeometry(w, h);
      pictures.push({ map, mat, shape });
      const m = put(wall, shape, pinAt(i), { name: 'board', mat, shadow: false });
      m.visible = false;
      img.onload = () => { const k = img.width / img.height / (w / h); if (k > 1) { map.repeat.x = 1 / k; map.offset.x = (1 - 1 / k) / 2; } else { map.repeat.y = k; map.offset.y = (1 - k) / 2; } map.needsUpdate = true; m.visible = true; ask(); };
      img.src = src;
    });
  };
  /** Now and then: the stars twinkle, the flames sway, the cat moves its tail. */
  const twinkle = (long = 2400) => {
    if (still || (!stars.children.length && !cat && !state.letter)) return;
    const t0 = performance.now();
    moving.set('twinkle', (now) => {
      const s = Math.max(0, now - t0) / 1000;
      const k = Math.min(1, s * 2, Math.max(0, long / 1000 - s) * 2);
      stars.children.forEach((m, i) => m.scale.setScalar((m.userData.size as number) * (1 + k * 0.5 * Math.sin(s * 5 + i * 2.1))));
      due.scale.setScalar(0.3 * (1 + k * 0.4 * Math.sin(s * 5)));
      if (state.letter) mail.rotation.z = k * 0.05 * Math.sin(s * 7);
      if (cat?.asleep) cat.body.scale.setScalar(1.12 * (1 + k * 0.012 * Math.sin(s * 3)));
      else if (cat) { cat.tail.rotation.y = k * 0.35 * Math.sin(s * 2.6); cat.head.rotation.set(k * 0.06 * Math.sin(s * 2), k * 0.5 * Math.sin(s * 1.7), k * 0.12 * Math.sin(s * 1.7)); }
      return s * 1000 < long;
    });
    ask();
  };
  const everything = () => { setThings(); setGarden(); setWax(); setBooks(); setStars(); setMail(); setWall(); };
  everything();
  setLevel(state.level, false);
  /** Takes over what has changed. */
  const set = (next: RoomState) => {
    const was = state;
    state = next;
    let changed = next.level !== was.level;
    const other = (...keys: (keyof RoomState)[]) => { const yes = keys.some((k) => was[k] !== next[k] && JSON.stringify(was[k]) !== JSON.stringify(next[k])); changed ||= yes; return yes; };
    if (other('hour', 'weather', 'things')) shineOn();
    if (other('dreams', 'things', 'hour')) setThings();
    if (other('habits')) setGarden(was);
    if (other('candles', 'hour')) setWax(was);
    if (other('books')) setBooks(was);
    if (other('shine')) setStars();
    if (other('letter')) setMail();
    if (other('photos')) setWall();
    if (other('shine', 'letter', 'things')) twinkle();
    if (next.level !== was.level) { clearTimeout(patience); waits = next.level; if (still || next.level < was.level) { waits = null; setLevel(next.level, true); } else patience = setTimeout(pour, 6000); }
    if (!changed) return;
    renderer.shadowMap.needsUpdate = true;
    ask();
  };

  const watch = new ResizeObserver(() => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h || (w === size.w && h === size.h)) return;
    size = { w, h };
    const inner = h * (1 - air.top - air.bottom);
    camera.aspect = w / inner;
    if (inner < h) camera.setViewOffset(w, inner, 0, -h * air.top, w, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    marks();
    draw(); // at once: an empty canvas would flash
  });
  watch.observe(canvas);

  // Tap a thing to go there, drag sideways to look around.
  const ray = new Raycaster();
  const under = (e: PointerEvent): SpotId | 'cat' | null => {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), camera);
    const name = ray.intersectObjects([...touch.filter((m) => m.parent?.visible), mail, ...[things, garden, wax, library, wall, bought].flatMap((g) => g.children.filter((m) => m instanceof Mesh))], false)[0]?.object.name.replace('lid', 'jar') as SpotId | 'cat' | undefined;
    return name && (name === 'cat' || open.includes(name)) ? name : null;
  };
  let drag: { x: number; y: number; from: number; moved: boolean } | null = null;
  const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, from: turned, moved: false }; };
  const move = (e: PointerEvent) => {
    if (!drag) { if (e.pointerType === 'mouse') canvas.style.cursor = !current && under(e) ? 'pointer' : 'grab'; return; }
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.hypot(dx, e.clientY - drag.y) < 7) return;
    drag.moved = true;
    canvas.setPointerCapture(e.pointerId);
    if (current === 'mirror') { person.spin((e.clientX - drag.x) * 0.012); drag.x = e.clientX; ask(); return; }
    const most = current ? TURN / 2 : TURN;
    turned = Math.max(-most, Math.min(most, drag.from - dx * 0.005));
    marks();
    ask();
  };
  const up = (e: PointerEvent) => { const d = drag; drag = null; if (!d || d.moved || current) return; const id = under(e); if (id === 'cat') twinkle(1600); else if (id) on.onTap(id); };
  const cancel = () => { drag = null; };
  const lost = (e: Event) => { e.preventDefault(); on.onLost(); };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('webglcontextlost', lost);

  return {
    go,
    set,
    setStyle: (next: RoomStyle) => { if (next === style) return; dress(next); everything(); marks(); ask(); },
    setMe: (next: Me) => { person.wear(next); ask(); },
    act,
    greet: () => { person.greet(); twinkle(); live(); },
    idle: (n: number) => { person.idle(n); twinkle(); live(); },
    /** Only for still pictures and checks. */
    person,
    redraw: ask,
    setOpen: (next: SpotId[]) => { open = next; marks(); },
    dispose() {
      moving.clear();
      clearTimeout(patience);
      person.dispose();
      cancelAnimationFrame(frame);
      watch.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('webglcontextlost', lost);
      for (const m of [glass, shine]) { m.geometry.dispose(); m.material.dispose(); }
      for (const m of [pile, ...loose]) m.geometry.dispose();
      for (const p of pictures) { p.map.dispose(); p.mat.dispose(); p.shape.dispose(); }
      for (const m of [matte, bright, silver, shades, sheer, halo, spark, dots, drawn.glow, drawn.star, dotted, mail.geometry]) m.dispose();
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
export type Room3D = ReturnType<typeof createRoom>;
