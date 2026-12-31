/**
 * A scene drawn as you watch, not a film. It has a page of its own inside a frame: three.js loads only when it is
 * wanted, and closing the frame gives all its memory back. World.tsx, around it, sends what the visitor does.
 */
export type Order =
  | { set: { hour: number; moving: boolean } }
  /** Where the pointer is, in pixels of this frame, and how far it came since the last time. */
  | { stir: { x: number; y: number; dx: number; speed: number } }
  /** A gust: at a place, or from one side to the other. */
  | { gust: { x: number; y: number } | 'across' };
export type State = 'ready' | 'failed' | 'slow';
type Hinge = { x: number; z: number; swayAmp: number; sway: number; wheelOn?: { userData: Record<string, any> } };
type Spring = { bend: number; speed: number };

const scenes = import.meta.glob<{ setOpen: (open: boolean) => void }>('../../../paper-demo/{camp,coast,forest,lavender,mountain,world}.js');
const query = new URLSearchParams(location.search), name = query.get('scene') ?? '';
const tell = (state: State, speed?: number) => parent.postMessage({ scene: name, state, speed }, location.origin);

/** Stiff enough to be paper, with so little damping that it trembles before it rests. */
const swing = (one: Spring, push: number, dt: number, stiff: number, damp: number) => {
  const parts = Math.max(1, Math.ceil(dt * 120)), h = dt / parts;
  for (let i = 0; i < parts; i++) { one.speed += (push - stiff * one.bend - damp * one.speed) * h; one.bend += one.speed * h; }
  return one.bend;
};

async function start() {
  const load = scenes[`../../../paper-demo/${name === 'village' ? 'world' : name}.js`];
  if (!load) throw new Error('No such scene');
  const [{ setOpen }, { MOODS }] = await Promise.all([load(), import('papercraft/templates/popup-3d/harness.js')]);
  const H = (window as any).__paperWorld, clock = (window as any).__papercraft, { THREE, camera, view } = H;
  const canvas: HTMLCanvasElement = H.renderer.domElement;

  if (query.has('light')) H.scene.traverse((one: any) => { if (one.isLight && one.shadow?.mapSize.x > 2048) { one.shadow.mapSize.set(2048, 2048); one.shadow.map?.dispose(); one.shadow.map = null; } });

  if (query.has('light')) {
    // The shadows are half of the work, and nobody sees that they are drawn at every third frame only.
    H.renderer.shadowMap.autoUpdate = false; let turn = 0;
    H.onStep(() => { if (turn++ % 3 === 0) H.renderer.shadowMap.needsUpdate = true; });
  }
  canvas.addEventListener('webglcontextlost', () => tell('failed'));

  /* The wind. Each piece of paper is a spring that a gust pushes and that swings back. */
  const pieces = (H.hinges as Hinge[]).filter((one) => one.swayAmp > 0).map((hinge) => ({ hinge, bend: 0, speed: 0 }));
  const cars = (H.hinges as Hinge[]).flatMap(({ wheelOn }) => Object.entries(wheelOn?.userData ?? {}).filter(([key]) => /^car\d/.test(key)).map(([, car]) => ({ car, bend: 0, speed: 0, at: new THREE.Vector3() })));
  const gust = { x: 0, z: 0, power: 0, side: 1 };
  let front = Infinity;   // where a gust that goes across is now
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5), hit = new THREE.Vector3();
  const aim = (x: number, y: number) => {
    ray.setFromCamera(new THREE.Vector2(x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2), camera);
    if (ray.ray.intersectPlane(ground, hit)) { gust.x = hit.x; gust.z = hit.z; }
  };
  H.onStep((_time: number, dt: number) => {
    if (front < 60) front += dt * 55;
    const wave = (x: number, z: number) => Math.exp(-((x + z * 0.3 - front) ** 2) / 60);
    for (const one of pieces) {
      const { hinge } = one, near = gust.power * Math.exp(-((hinge.x - gust.x) ** 2 + (hinge.z - gust.z) ** 2) / 40);
      hinge.sway += Math.max(-0.5, Math.min(0.5, swing(one, 60 * near + 45 * wave(hinge.x, hinge.z), dt, 70, 3.2)));
    }
    for (const one of cars) {
      const { car } = one; car.getWorldPosition(one.at);
      const near = gust.side * gust.power * Math.exp(-((one.at.x - gust.x) ** 2) / 50) * (gust.z < -4 ? 1 : 0.2);
      const bend = Math.max(-0.7, Math.min(0.7, swing(one, 14 * near + 14 * wave(one.at.x, -13), dt, 14, 0.9)));
      // It hangs from the rope: it turns about its top, 2.85 above its foot.
      car.rotation.z = bend; car.position.x += Math.sin(bend) * 2.85; car.position.y += (1 - Math.cos(bend)) * 2.85;
    }
    gust.power *= Math.exp(-dt * 5);
  });

  /* The light: four hours of the day, and everything between them. */
  const hours = [MOODS.golden, 'day', MOODS.dusk, MOODS.night];
  let hour = 1, moving = true;
  addEventListener('message', (event) => {
    if (event.origin !== location.origin || event.source !== parent) return;
    const order = event.data as Order;
    if ('set' in order) {
      const next = order.set;
      if (next.hour !== hour) { hour = next.hour; const from = Math.min(2, Math.floor(hour)); H.mixMood(hours[from], hours[from + 1], hour - from); }
      // A scene that rests still answers: it is drawn once with the new light.
      if (!next.moving) clock.step(0); else if (!moving) clock.resume();
      moving = next.moving;
    } else if ('stir' in order) {
      const { x, y, dx, speed } = order.stir;
      aim(x, y); gust.power = Math.min(1, gust.power + speed * 0.35); gust.side = Math.sign(dx) || gust.side;
      view.tyaw = (0.5 - x / canvas.clientWidth) * 9;   // one looks around a little by moving
    } else if (order.gust === 'across') front = -50;
    else { aim(order.gust.x, order.gust.y); gust.power = 2.2; }
  });

  if (query.has('light')) { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: Math.min(devicePixelRatio, 1.5) }); dispatchEvent(new Event('resize')); }
  setOpen(true);
  // It takes the place of a film in which everything stands already.
  if (query.has('standing')) for (let i = 0; i < 16; i++) { clock.step(0.5, 60); await new Promise((next) => setTimeout(next)); }
  else clock.step(0.01);
  clock.resume();
  tell('ready');
  // Too slow here? Fewer pixels first. On the first page the film takes over if that does not help either.
  const full = Math.min(devicePixelRatio, query.has('light') ? 1.5 : 2);
  const sharp = (part: number) => { Object.defineProperty(window, 'devicePixelRatio', { configurable: true, value: full * part }); dispatchEvent(new Event('resize')); };
  const rate = () => new Promise<number>((done) => {
    let frames = 0; const from = performance.now();
    const count = () => { frames += 1; const time = performance.now() - from; if (document.hidden || !moving) done(NaN); else if (time < 1500) requestAnimationFrame(count); else done(frames / time * 1000); };
    requestAnimationFrame(count);
  });
  await new Promise((next) => setTimeout(next, 800));   // the first frames are always slow
  for (const part of [0.7, 0.5, 0.35].filter((one) => full * one >= 0.5)) { if (!(await rate() < 40)) return; sharp(part); }
  if (query.has('standing') && !query.has('asked')) { const speed = await rate(); if (speed < (query.has('light') ? 6 : 15)) tell('slow', Math.round(speed)); }
}
start().catch((error) => { console.error(error); tell('failed'); });
