/**
 * A scene drawn as you watch, not a film. It has a page of its own inside a frame: three.js loads only when someone
 * asks for it, and closing the frame gives all its memory back. The page around it sends `Settings`.
 */
export type Settings = { hour: number; wind: number; turn: number; moving: boolean };
type Hinge = { x: number; z: number; swayAmp: number; sway: number; wheelOn?: { userData: Record<string, any> } };

const scenes = import.meta.glob<{ setOpen: (open: boolean) => void }>('../../../paper-demo/{camp,coast,forest,lavender,mountain,world}.js');
const name = new URLSearchParams(location.search).get('scene') ?? '';
const tell = (state: 'ready' | 'failed') => parent.postMessage({ scene: name, state }, location.origin);

async function start() {
  const load = scenes[`../../../paper-demo/${name === 'village' ? 'world' : name}.js`];
  if (!load) throw new Error('No such scene');
  const [{ setOpen }, { MOODS }] = await Promise.all([load(), import('papercraft/templates/popup-3d/harness.js')]);
  const H = (window as any).__paperWorld, clock = (window as any).__papercraft, { THREE, camera, view } = H;
  const canvas: HTMLCanvasElement = H.renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');   // the frame has the name

  /* The wind: what the pointer stirs up. Each piece of paper is a spring that a gust pushes and that swings back. */
  let now: Settings = { hour: 1, wind: 1, turn: 0, moving: true };
  const pieces = (H.hinges as Hinge[]).filter((one) => one.swayAmp > 0).map((hinge) => ({ hinge, bend: 0, speed: 0 }));
  const cars = (H.hinges as Hinge[]).flatMap(({ wheelOn }) => Object.entries(wheelOn?.userData ?? {}).filter(([key]) => /^car\d/.test(key)).map(([, car]) => ({ car, bend: 0, speed: 0, at: new THREE.Vector3() })));
  const gust = { x: 0, z: 0, power: 0, side: 1 }, ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5), hit = new THREE.Vector3();
  let last: { x: number; y: number; time: number } | null = null;
  canvas.addEventListener('pointermove', (event) => {
    const box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    ray.setFromCamera(new THREE.Vector2(x / box.width * 2 - 1, 1 - y / box.height * 2), camera);
    if (ray.ray.intersectPlane(ground, hit)) { gust.x = hit.x; gust.z = hit.z; }
    if (last && !event.buttons) {
      const speed = Math.hypot(x - last.x, y - last.y) / Math.max(8, event.timeStamp - last.time);   // pixels in a millisecond
      gust.power = Math.min(1, gust.power + speed * 0.35); gust.side = Math.sign(x - last.x) || gust.side;
    }
    last = { x, y, time: event.timeStamp };
  });
  canvas.addEventListener('pointerleave', () => { last = null; });

  /** One spring: stiff enough to be paper, with so little damping that it trembles before it rests. */
  const swing = (one: { bend: number; speed: number }, push: number, dt: number, stiff: number, damp: number) => {
    const parts = Math.max(1, Math.ceil(dt * 120)), h = dt / parts;
    for (let i = 0; i < parts; i++) { one.speed += (push - stiff * one.bend - damp * one.speed) * h; one.bend += one.speed * h; }
    return one.bend;
  };
  H.onStep((_time: number, dt: number) => {
    for (const one of pieces) {
      const { hinge } = one, near = Math.exp(-((hinge.x - gust.x) ** 2 + (hinge.z - gust.z) ** 2) / 40);
      hinge.sway = hinge.sway * now.wind + Math.max(-0.5, Math.min(0.5, swing(one, 60 * gust.power * near, dt, 70, 3.2)));
    }
    for (const one of cars) {
      const { car } = one; car.getWorldPosition(one.at);
      const near = Math.exp(-((one.at.x - gust.x) ** 2) / 50) * (gust.z < -4 ? 1 : 0.2);
      const bend = swing(one, gust.side * 14 * gust.power * near + 1.2 * (now.wind - 1) * Math.sin(_time * 1.3 + one.at.x), dt, 14, 0.9);
      // It hangs from the rope: it turns about its top, 2.85 above its foot.
      car.rotation.z = bend; car.position.x += Math.sin(bend) * 2.85; car.position.y += (1 - Math.cos(bend)) * 2.85;
    }
    gust.power *= Math.exp(-dt * 5);
  });

  /* The light: four hours of the day, and everything between them. */
  const hours = [MOODS.golden, 'day', MOODS.dusk, MOODS.night];
  const set = (next: Settings) => {
    const old = now; now = next;
    if (next.hour !== old.hour) { const from = Math.min(2, Math.floor(next.hour)); H.mixMood(hours[from], hours[from + 1], next.hour - from); }
    if (next.turn !== old.turn) view.tyaw = next.turn;
    // A scene that rests still answers: it is drawn once with the new light.
    if (!next.moving) { if (next.turn !== old.turn) view.yaw = next.turn; clock.step(0); } else if (!old.moving) clock.resume();
  };
  addEventListener('message', (event) => { if (event.origin === location.origin && event.source === parent) set(event.data as Settings); });
  setOpen(true);
  clock.step(0.01); clock.resume();
  tell('ready');
}
start().catch((error) => { console.error(error); tell('failed'); });
