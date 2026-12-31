// What the paper scenes share: the stage, the figure, houses, a jetty, hills, and the scattering of small pieces.
// Each scene file brings its own colors, ground, landmarks and weather. Adapted from the countryside example in
// xikhar/papercraft (MIT, see vendor/papercraft/LICENSE). Nobody walks and there is no sound.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, platform } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse, bridge } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness, MOODS } from 'papercraft/templates/popup-3d/harness.js';

export { P2, EX, bridge, MOODS };

const D = P2.draw2;

/** Lets the page answer clicks and scrolling between two pieces: a world takes seconds to cut out. */
let since = performance.now();
export const breathe = async () => {
  if (performance.now() - since < 12) return;
  await new Promise((go) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => { port1.close(); go(); }; port2.postMessage(0); });
  since = performance.now();
};

/**
 * C: the colors (wall, window, door, ink, stone, wood, trunk, hill). heroAt and subject: where the figure stands, and
 * what a narrow screen turns to. pathX(z): the middle of the path. dry(x, z, m): false where there is water.
 */
export function createScene({ C, heroAt, subject, pathX, dry = () => true, figure, ...stage }) {
  const H = createHarness({ ground: C.ground, view: { pitch: 47, dist: 60, target: [11, 1.5, -6], subjectY: 0.42 }, bounds: { x0: -64, x1: 72, z0: -62, z1: 38 },
    play: false, autoOpen: false, roam: false, subject, ...stage });
  window.__paperWorld = H;   // for the live scene on the website
  let stream = P2.rng(101);
  const rnd = () => stream(), between = (a, b) => a + rnd() * (b - a);
  const popup = (pts, paint, o = {}) => H.popup(pts, paint, o);
  const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth });
  const rough = (pts) => P2.roughen(pts, rnd);
  const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.95 + 0.05 * Math.sin(t * 11))]); } p.push([-w / 2, 0]); return p; };

  // where things may stand
  const pathDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s)); return d; };
  const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
  const free = (x, z, m = 0) => dry(x, z, m) && pathDist(x, z) > 1.7 + m && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

  // small pieces: each is a function that returns [outline, print]. A scene adds its own.
  const wood = (color, planks = 1, vertical = false) => EX.paintWood({ wood: color }, { planks, vertical });
  const K = {
    pine: (leaf = C.pine) => { const h = between(6.5, 10); return [rough(EX.shape.pine(rnd, { w: h * 0.6, h })), EX.paintPine({ leaf, trunk: C.trunk, ink: C.ink })]; },
    tree: (leaf, accents) => { const h = between(6.5, 8.5), w = h * between(0.76, 0.86); return [rough(EX.shape.tree(rnd, { w, h, lobes: 7 + Math.floor(rnd() * 3), canopy: 0.76, trunk: 0.26 })), EX.paintTree({ leaf, accents, trunk: C.trunk, ink: C.ink, berry: C.berry }, { trunkTop: 0.24 })]; },
    bush: (leaf, { inner, ...o } = {}) => { const w = between(3.4, 4.8); return [rough(mound(w, w * 0.56, 7, 0.16)), EX.paintBush({ leaf, inner }, { bands: 1, ...o })]; },
    tuft: (leaf, h = 2.2, inner) => [mound(3, h, 8, 0.42), EX.paintBush({ leaf, inner }, { bands: 1, flowers: false, motifs: false })],
    rock: () => { const w = between(3, 4.8); return [rough(mound(w, w * 0.56, 4, 0.1)), EX.paintRock({ stone: C.stone, ink: C.ink })]; },
    fence: () => [EX.shape.fence({ w: 5.4, h: 2.0, pickets: 6 }), wood(C.wood)],
    bench: () => [EX.props.bench(2.0), wood(C.wood)],
    sign: () => [EX.props.signpost(3.2), wood(C.wood)],
    barrel: () => [EX.props.barrel(2.2), wood(P2.shade(C.wood, -0.1), 4, true)],
    stump: () => [P2.fromDrawing((g) => { D.rect(g, -0.8, 0, 1.6, 1.6, 0.1); D.ell(g, 0, 1.62, 0.82, 0.25); }, { w: 2, h: 2, name: 'stump' }), wood(P2.shade(C.trunk, 0.12))],
    mushroom: () => [EX.props.mushroom(between(1.8, 2.4)), EX.paintMushroom()],
    lamp: () => [P2.fromDrawing((g) => { D.rect(g, -0.07, 0, 0.14, 2.3); D.rect(g, -0.22, 2.2, 0.44, 0.5, 0.06); D.poly(g, [[-0.3, 2.68], [0, 2.95], [0.3, 2.68]]); D.rect(g, -0.25, 0, 0.5, 0.14); }, { w: 0.7, h: 3.0, name: 'lamp' }),
      (P) => { const { box, g } = P, pane = (q) => q.fillRect(box.x0 + box.w * 0.25, box.y0 + box.h * 0.75, box.w * 0.5, box.h * 0.12); P.fill(P2.shade(C.ink, 0.12)); P.draw(() => { g.fillStyle = '#ffd27a'; pane(g); }); P.glow((q) => { q.fillStyle = '#ffd27a'; pane(q); }); P.innerShade(C.ink, { alpha: 0.4, blurPx: 4 }); }],
    log: () => { const ends = [[-0.8, 0.46], [0, 0.46], [0.8, 0.46], [-0.4, 1.05], [0.4, 1.05], [0, 1.7]]; return [P2.fromDrawing((g) => { for (const [x, y] of ends) D.ell(g, x, y, 0.44, 0.44); D.rect(g, -1.1, 0, 2.2, 0.4); }, { w: 2.8, h: 2.5, name: 'logs' }),
      (P) => { P.fill(P2.shade(C.wood, -0.25)); P.layer((q) => { for (const [x, y] of ends) { q.beginPath(); q.arc(x, y, 0.36, 0, 7); q.fill(); } }, P2.shade(C.wood, 0.4), { lip: 0.8 }); }]; },
    boat: (sail = '#f6f1e6', hull = C.wood) => [P2.fromDrawing((g) => { D.poly(g, [[-0.95, 0.32], [0.95, 0.32], [0.62, 0], [-0.62, 0]]); D.rect(g, -0.04, 0.3, 0.08, 1.25); D.poly(g, [[0.0, 0.46], [0.0, 1.5], [0.72, 0.52]]); D.poly(g, [[-0.02, 0.5], [-0.02, 1.3], [-0.55, 0.52]]); }, { w: 2.0, h: 1.6, name: 'boat' }),
      (P) => { const { box, g } = P; P.fill(sail); P.felt(0.6); P.draw(() => { g.fillStyle = hull; g.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.2 + 1); }); P.innerShade(P2.shade(hull, -0.4), { alpha: 0.3, blurPx: 6 }); }],
  };

  // a group: different pieces close together, the biggest at the back
  const life = { chimneys: [], flowers: [], creatures: [] };
  const group = (x, z, kinds, size = 1, ok = free) => clusterLayout(x, z, { n: kinds.length, size: size * 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.2)) return;
    const kind = kinds[i], h = popup(...K[kind](), { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, sway: /bush|tuft|flower|fern|lavender|reed/i.test(kind) ? 0.5 : 0 });
    if (/fox|cat|sheep|hen|deer/.test(kind)) life.creatures.push([h, kind === 'fox' || kind === 'deer' ? 'shy' : 'graze']);
    if (/flower|lavender/i.test(kind)) life.flowers.push([c.x, c.z]);
  });
  /** A folded house. More of boxHouse's options go in `o`. */
  const house = (x, z, { w = 5, d = 4, wallH = 3.5, roofH = 2.6, roof = C.roof, yaw = -0.3, seed = 71, keep = 4.2, light = 1, colors = {}, ...o } = {}) => {
    const node = boxHouse({ w, d, wallH, roofH, colors: { wall: C.wall, roof, chimney: C.chimney ?? C.stone, window: C.window, door: C.door, ink: C.ink, trim: C.trim, ...colors }, paper: H.paper, seed, print: H.cardOpts(x, z), ...o });
    const h = popup(null, null, { node, height: wallH + roofH, x, z, yaw, solid: w * 0.6 });
    if (node.userData.chimneyTop) life.chimneys.push(node.userData.chimneyTop);
    H.glowing(h.group); if (light) H.lamp(x + Math.sin(yaw) * 2.6, 2.2, z + Math.cos(yaw) * 2.6, light, 11); mark(x, z, keep);
    return h;
  };
  /** A model of several upright cards: parts = [outline, print, { x, y, z, turn, name }]. Returns the hinge; its cards are in node.userData. */
  const model = (parts, height, o) => {
    const node = new H.THREE.Group();
    parts.forEach(([pts, paint, { x = 0, y = 0, z = 0, turn = 0, tilt = 0, name = '' } = {}], i) => {
      const card = makeCard(pts, { paint, paper: H.paper, thickness: 0.08, edgeWidth: 0.05, seed: (o.seed ?? 500) + i, back: 'mirror', folds: [], ...H.cardOpts(o.x, o.z) });
      card.position.set(x, y, z); card.rotation.set(tilt, turn, 0, 'YXZ'); node.add(card); if (name) node.userData[name] = card;
    });
    const h = popup(null, null, { ...o, node, height }); h.wheelOn = node; H.glowing(h.group); return h;
  };
  /** The sides of a round tower that a model can stand up: radius r0 at the foot, r1 at the top, starting at height y. */
  const tower = (r0, r1, h, y, paint, { sides = 8, lift = 0 } = {}) => {
    const k = 2 * Math.tan(Math.PI / sides), slope = Math.hypot(h, r0 - r1);
    return Array.from({ length: sides }, (_, i) => { const a = (i - sides / 2 + 0.5) / sides * Math.PI * 2;
      return [[[-r0 * k / 2, 0], [r0 * k / 2, 0], [r1 * k / 2 + 0.001, slope], [-r1 * k / 2 - 0.001, slope]], paint(i), { x: Math.sin(a) * (r0 + lift), y, z: Math.cos(a) * (r0 + lift), turn: a, tilt: -Math.atan2(r0 - r1, h) }]; });
  };
  /** A flat piece on the front of a model that can turn about its middle. at: where; middle: its middle in the outline. */
  const wheel = (h, pts, paint, { at, middle: [mx, my] }) => {
    const card = makeCard(pts, { paint, paper: H.paper, thickness: 0.08, edgeWidth: 0.05, seed: 599, back: 'mirror', folds: [], ...H.cardOpts(h.x, h.z) }), axle = new H.THREE.Group();
    card.position.set(-mx, -my, 0); axle.add(card); axle.position.set(...at); h.wheelOn.add(axle);
    return axle;
  };
  const jetty = (x, z, w = 6, d = 2, yaw = 0) => {
    const h = 0.55, posts = (pw, ph) => P2.fromDrawing((gg) => { D.rect(gg, -pw / 2, ph - 0.16, pw, 0.16); const n = Math.round(pw / 0.75); for (let i = 0; i <= n; i++) D.rect(gg, -pw / 2 + (n ? i * (pw - 0.16) / n : 0), 0, 0.16, ph); }, { w: pw + 0.1, h: ph + 0.05, name: 'posts' });
    const node = platform({ w, d, h, paper: H.paper, seed: 141, facePts: posts(w, h), supportPts: posts(w * 0.9, h).map(([px, py]) => [px, py - h]),
      paints: { face: wood(C.wood, 1, true), deck: wood(C.wood, Math.round(w / 0.42), true), support: wood(C.wood, 1, true) }, print: H.cardOpts(x, z) });
    popup(null, null, { node, height: h, x, z, yaw, level: true }); mark(x, z - d / 2, w * 0.55);
  };
  /** Nested curved cards, stepping up to the back. */
  const hillock = (x, z, { w = 4.2, h = 4.6, n = 4, col = C.hill, accent = '#f3e6c8', yaw = 0, lean = 0.2, print = null } = {}) => {
    const layers = Array.from({ length: n }, (_, k) => ({ pts: rough(peak(w * (1 - k * 0.1), h * (1 - k * 0.18), lean + (k % 2 ? 0.08 : -0.04))).map(([px, py]) => [px + (k - 1) * w * 0.12, py]),
      paint: print ? print(k) : EX.paintHill({ ground: P2.shade(col, -0.2 + k * 0.12), accent, ink: C.ink }), z: k * 0.5 }));
    popup(null, null, { node: layeredCard(layers, H.cardOpts(x, z)), height: h, x, z, yaw }); mark(x, z, w * 0.8);
  };
  const doll = () => { const node = dollOf(H, D, figure); H.setHero(popup(null, null, { node, height: 3.1, x: heroAt[0], z: heroAt[1], sway: 0.2, scale: 1.25 }), { stride: node.userData.stride }); mark(...heroAt, 2.4); };

  /**
   * Fills the open ground: woods where a slow noise is high, groups where it is middling, nothing where it is low.
   * Every cell has its own seed, so each screen shape shows the same pieces in the same places.
   */
  const fill = async ({ trees, treeAt = 0.5, dress, small, most = {}, groups = [2, 3], bare = 0.26, front }) => {
    stream = P2.rng(202);
    const cell = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
    const ph = [0, 0, 0, 0].map(() => rnd() * 6.28), pick = (list) => list[Math.floor(rnd() * list.length)];
    const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) + 0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]);
    const stood = [], placed = [], used = {}, may = (k) => (used[k] || 0) < (most[k] ?? Infinity);
    const kinds = (n) => { const out = []; for (let i = 0; i < 40 && out.length < n; i++) { const k = pick(dress); if (!out.includes(k) && may(k)) { out.push(k); used[k] = (used[k] || 0) + 1; } } return out; };
    // nothing tall in front of the figure
    const corridor = (x, z) => z > heroAt[1] - 1 && z < heroAt[1] + 16 && Math.abs(x - heroAt[0]) < 7 + (z - heroAt[1]) * 0.35;
    for (let gz = -46; gz <= 27; gz += 3.1) for (let gx = -46; gx <= 46; gx += 3.1) {
      await breathe();
      stream = P2.rng(cell(gx, gz, 19));
      const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
      if (!H.inFrame(x, z, 0.12, 4) || l < bare || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
      placed.push([x, z]);
      if (trees && l > treeAt && free(x, z, 1.6) && !corridor(x, z) && stood.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.8)) { stood.push([x, z]); popup(...K[pick(trees)](), { x, z, cross: true, sway: 0.6 }); }
      else if (free(x, z, 1.0)) group(x, z, kinds(groups[0] + Math.floor(rnd() * groups[1])), 1.1);
    }
    for (let gz = -30; gz <= 12; gz += 2.0) for (let gx = -40; gx <= 40; gx += 2.0) {
      await breathe();
      stream = P2.rng(cell(gx, gz, 69));
      const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6, l = lush(x, z);
      if (!H.inFrame(x, z, 0.05, 1) || l < bare || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.8)) continue;
      placed.push([x, z]); popup(...K[pick(small)](), { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.65 + rnd() * 0.25 });
    }
    // big, blurred pieces along the bottom edge make the world look small
    stream = P2.rng(303);
    for (const [sx, dz, s, kind, crossed] of front) { await breathe(); const p = H.groundAt(sx, -1); if (p) popup(...K[kind](), { x: p.x, z: p.z + dz, cross: !!crossed, scale: s }); }
    // The prints go to the graphics card one by one, not all with the first picture.
    const maps = new Set();
    H.scene.traverse((o) => { for (const m of [o.material].flat()) if (m) for (const key in m) if (m[key]?.isTexture) maps.add(m[key]); });
    // ?light: a phone needs the memory, so each drawing is thrown away as soon as the last map made of it is on the card.
    const light = new URLSearchParams(location.search).has('light'), waiting = new Map();
    for (const map of maps) waiting.set(map.image, (waiting.get(map.image) ?? 0) + 1);
    for (const map of maps) {
      await breathe(); H.renderer.initTexture(map);
      const drawing = map.image, left = waiting.get(drawing) - 1; waiting.set(drawing, left);
      if (light && !left && drawing instanceof HTMLCanvasElement) drawing.width = drawing.height = 0;
    }
  };

  /** Starts the world. weather(life) adds what moves; night: 0 to 1. */
  const start = (weather, night = 0) => {
    const air = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
    weather(air);
    for (const [h, behaviour] of life.creatures) air.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.2 });
    air.setNight(night); air.reset(H.target);
    H.onStep((t, dt) => air.update(dt, H.target)); H.onRestart(() => air.reset(H.target));
    H.start(); H.recordFlap = () => {}; H.recordStep = () => {};
    return (open) => H.setOpen(open);
  };
  return { H, D, K, rnd, between, rough, mound, peak, wood, popup, mark, free, pathDist, group, house, model, tower, wheel, jetty, hillock, doll, fill, start, life };
}

// the hero: a small 3D PAPER MODEL that reads from every side (it yaws to face the way it walks, so the camera sees
// its front, side and back), designed for this example world: a young gardener. Every body part is a frontal card
// with a profile card standing right BEHIND it (a T, not a cross: from the front no edge line cuts the face; from the
// side the profile shows the depth; slightly different tones, so the build reads as construction): legs and arms on hip
// and shoulder pivots that swing forward and back with the distance walked, the torso, the head (a face in front,
// hair behind), a knitted bobble hat, a basket of greens on the back, a watering can hanging from one hand (it swings
// with that arm, less than the free one). The model faces +z. ~0.4-0.5 of a tree's height.
// Built like a real paper model, so no card ever cuts into another, standing or mid-stride (references/mechanisms.md
// section 12; __papercraft.clips() checks it): overlapping cards sit in their own layers, clear of each other's
// thickness (hat in front of the face in front of the jacket, the legs behind it); limbs hang BESIDE the body, so their
// swing never sweeps through it; each profile card stays wholly behind its front card, and profile cards that share
// the centre plane never overlap (the torso's ends where the basket's begins; the head's is trimmed between the collar
// and the hat's brim; the basket's stands a plane aside where it passes the head's).
function dollOf(H, D, { jacket = '#2f6f8a', jacketSide = P2.shade(jacket, -0.12), hat = '#d9a33a', trousers = '#3c5a3a' } = {}) {
  const g = new H.THREE.Group(), body = new H.THREE.Group(); g.add(body);
  const PROFILE = -Math.PI / 2;                                       // a profile card: its +x points forward (+z)
  const T = 0.05, GAP = 0.03, SIDE = 0.01;                            // card thickness; air between layers; beside each other
  const card = ([pts, paint], seed, { x = 0, y = 0, z = 0, ry = 0, parent = body, back = 'mirror', name = '', cut = null } = {}) => {
    const m = makeCard(pts, { paint, paper: H.paper, thickness: T, edgeWidth: 0.04, pxPerUnit: 64, seed, back, folds: [], geomPts: cut });
    m.position.set(x, y, z); m.rotation.y = ry; m.name = name; parent.add(m); return m;   // named: clips() reports by name
  };
  const ext = ([pts]) => pts.reduce((e, [x, y]) => ({ x0: Math.min(e.x0, x), x1: Math.max(e.x1, x), y0: Math.min(e.y0, y), y1: Math.max(e.y1, y) }), { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity });
  // a profile card's z so its front edge (its outline's +x, which faces forward) stays a gap behind a front card at z0
  const behind = (piece, z0) => z0 - T / 2 - GAP - ext(piece).x1;
  const band = (pts, lo, hi, k = 1) => [[lo, 1], [hi, -1]].reduce((poly, [v, s]) => {   // keep lo <= y (k 0: x) <= hi
    const out = [], ok = (p) => s * (p[k] - v) >= 0;
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (ok(a)) out.push(a); if (ok(a) !== ok(b)) { const t = (v - a[k]) / (b[k] - a[k]); out.push(k ? [a[0] + (b[0] - a[0]) * t, v] : [v, a[1] + (b[1] - a[1]) * t]); } });
    return out;
  }, pts);
  const plain = (c) => (P) => { P.gradient(P2.shade(c, 0.08), P2.shade(c, -0.1), 0.5); P.felt(); P.innerShade(P2.shade(c, -0.5), { alpha: 0.25, blurPx: 8 }); };
  const collar = '#efe2c4', skin = '#f1d9b8', hair = '#9a5a2a';
  // the layers, front to back: hat (z 0.16), face (0.08), jacket and arms (0), legs (-0.16); the profiles behind them
  const Z = { hat: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  // the torso: the jacket front (collar, buttons, a pocket) with its side (a seam, a side pocket) behind it; a plain back
  const jacketFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(collar); D.poly(gg, [[-0.26, 1.28], [0.26, 1.28], [0.1, 1.08], [-0.1, 1.08]]);
    gg.fillStyle = ink(P2.shade(jacket, -0.22), 'print'); D.rect(gg, -0.3, 0.18, 0.2, 0.2, 0.04); D.rect(gg, -0.38, 0.62, 0.76, 0.04);
    gg.fillStyle = ink('#e8c25a', 'print'); D.ell(gg, 0.04, 0.95, 0.035, 0.035); D.ell(gg, 0.04, 0.75, 0.035, 0.035); D.ell(gg, 0.04, 0.45, 0.035, 0.035);
  }, { w: 0.85, h: 1.3, name: 'jacket' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 301, { y: jacketY, z: Z.jacket, back: plain(P2.shade(jacket, -0.06)), name: 'jacket' });
  const jacketSidePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacketSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18);
    gg.fillStyle = ink(P2.shade(jacketSide, -0.22), 'print'); D.rect(gg, -0.02, 0.05, 0.04, 1.1); D.rect(gg, 0.06, 0.2, 0.14, 0.16, 0.03);
  }, { w: 0.55, h: 1.3, name: 'jacket side' });
  const TORSO = 0.32;                                                 // the torso's depth: its side card trimmed to it
  const jacketSideZ = behind(jacketSidePiece, Z.jacket), jacketBack = Z.jacket - T / 2 - GAP - TORSO;
  card(jacketSidePiece, 302, { y: 0.8, z: jacketSideZ, ry: PROFILE, name: 'jacket side', cut: band(jacketSidePiece[0], jacketBack - jacketSideZ, 9, 0) });
  // legs: a frontal + a profile card per leg, from hip pivots set apart (the legs never overlap each other, nor the
  // jacket's side card) and a layer behind the jacket, deeper than the jacket's hem moves through when they swing
  const legFront = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(trousers); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#4a2a18'); D.rect(gg, -0.12, 0, 0.24, 0.22, 0.07); }, { w: 0.3, h: 1.0, name: `leg ${i}` });
  const legSide = (i) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(P2.shade(trousers, -0.08)); D.rect(gg, -0.1, 0.18, 0.2, 0.8, 0.05); gg.fillStyle = ink('#4a2a18'); D.rect(gg, -0.1, 0, 0.3, 0.22, 0.08); }, { w: 0.45, h: 1.0, name: `leg ${i} side` });
  const hipX = ext(legFront(0)).x1 + T / 2 + SIDE;                       // the inner edge clears the jacket's side card
  const legs = [-hipX, hipX].map((x, i) => {
    const hip = new H.THREE.Group(); hip.position.set(x, 0.95, Z.legs); body.add(hip);
    const side = legSide(i);
    card(legFront(i), 310 + i, { y: -0.97, parent: hip, name: `leg ${i}` });
    card(side, 320 + i, { y: -0.97, z: behind(side, 0), ry: PROFILE, parent: hip, name: `leg ${i} side` });
    return hip;
  });
  // the head: a face in front of the jacket (hair printed on its back), its profile behind it, trimmed to the band
  // between the collar and the hat's brim so it shares the centre plane with neither the jacket's side nor the hat's
  const face = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(skin); D.ell(gg, 0, 0.38, 0.36, 0.38);
    gg.fillStyle = ink(hair, 'print'); D.rect(gg, -0.3, 0.5, 0.6, 0.12, 0.06);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, -0.12, 0.35, 0.04, 0.05); D.ell(gg, 0.12, 0.35, 0.04, 0.05);
    gg.fillStyle = ink('#c9845a', 'print'); for (const fx of [-0.2, -0.16, 0.16, 0.2]) D.ell(gg, fx, 0.25, 0.015, 0.015);
    gg.fillStyle = ink('#8a3a22', 'print'); D.rect(gg, -0.07, 0.17, 0.14, 0.03, 0.015);
  }, { w: 0.8, h: 0.8, name: 'face' });
  card(face, 304, { y: 1.88, z: Z.face, back: plain(hair), name: 'face' });
  const hatY = 2.42, headY = 1.86;
  const headSide = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(P2.shade(skin, -0.04)); D.ell(gg, 0, 0.38, 0.34, 0.38);
    gg.fillStyle = ink(hair); D.ell(gg, -0.12, 0.44, 0.24, 0.32);
    gg.fillStyle = ink('#e0b896', 'print'); D.ell(gg, 0.02, 0.36, 0.06, 0.08);
    gg.fillStyle = ink('#2a1608', 'print'); D.ell(gg, 0.22, 0.35, 0.03, 0.045);
  }, { w: 0.75, h: 0.8, name: 'head side' });
  const headSideZ = behind(headSide, Z.face), headBack = headSideZ + ext(headSide).x0;   // the back of the head (hair)
  card(headSide, 305, { y: headY, z: headSideZ, ry: PROFILE, name: 'head side',
    cut: band(headSide[0], jacketTop + GAP - headY, hatY - GAP - headY) });
  // the knitted bobble hat: a frontal crown in front of the face, a profile crown behind it, a pompom on both
  const hatPiece = (c) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(c); D.rect(gg, -0.34, 0, 0.68, 0.36, 0.16);
    gg.fillStyle = ink(P2.shade(c, -0.22)); D.rect(gg, -0.35, 0, 0.7, 0.1, 0.04);
    gg.fillStyle = ink('#c8452d', 'print'); D.rect(gg, -0.34, 0.18, 0.68, 0.05);
    gg.fillStyle = ink('#f3e6c8'); D.ell(gg, 0, 0.42, 0.13, 0.12);
  }, { w: 0.75, h: 0.6, name: 'hat' });
  card(hatPiece(hat), 306, { y: hatY, z: Z.hat, name: 'hat' });
  const hatSide = hatPiece(P2.shade(hat, -0.06));
  card(hatSide, 307, { y: hatY, z: behind(hatSide, Z.face), ry: PROFILE, name: 'hat side' });
  // arms: a frontal + a profile card each, from shoulder pivots just outside the jacket (a swinging arm never sweeps
  // through the body); the right hand carries the watering can, hung just below the hand
  const armArt = (c, name) => P2.drawnPiece((gg, ink) => { gg.fillStyle = ink(c); D.rect(gg, -0.1, 0.14, 0.2, 0.66, 0.09); gg.fillStyle = ink(collar); D.rect(gg, -0.1, 0.12, 0.2, 0.09, 0.04); gg.fillStyle = ink(skin); D.ell(gg, 0, 0.08, 0.09, 0.08); }, { w: 0.3, h: 0.85, name });
  const shoulderX = jx.x1 + ext(armArt(jacket, 'arm')).x1 + SIDE;     // right against the jacket's edge, never over it
  const arms = [-shoulderX, shoulderX].map((x, i) => {
    const sh = new H.THREE.Group(); sh.position.set(x, 1.98, Z.jacket); body.add(sh);
    const side = armArt(jacketSide, `arm ${i} side`);
    card(armArt(jacket, `arm ${i}`), 330 + i, { y: -0.8, parent: sh, name: `arm ${i}` });
    card(side, 340 + i, { y: -0.8, z: behind(side, 0), ry: PROFILE, parent: sh, name: `arm ${i} side` });
    return sh;
  });
  const can = P2.drawnPiece((gg, ink) => {                           // the can, in profile: spout forward, a handle on top
    gg.fillStyle = ink('#9fb0b0'); D.rect(gg, -0.2, 0, 0.4, 0.36, 0.05); D.poly(gg, [[0.16, 0.12], [0.24, 0.16], [0.48, 0.44], [0.44, 0.48]]);
    gg.fillStyle = ink('#7c8c8c'); D.rect(gg, -0.12, 0.34, 0.24, 0.12, 0.04);
    gg.fillStyle = ink('#5f6d6d', 'print'); D.rect(gg, -0.2, 0.1, 0.4, 0.03); D.rect(gg, -0.2, 0.24, 0.4, 0.03);
  }, { w: 1.05, h: 0.55, name: 'watering can' });
  card(can, 350, { y: -0.8 - GAP - ext(can).y1, ry: PROFILE, parent: arms[1], name: 'watering can' });
  // the basket on the back: its side card right behind the torso's (a plane aside where it passes the head's profile),
  // its card behind both (seen from behind: the weave on its back); greens poke up at the shoulders
  const basket = (side) => P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#3f7a3a'); for (const [x, a] of [[-0.18, -0.3], [-0.02, 0.1], [0.14, 0.4]]) D.poly(gg, [[x - 0.05, 0.8], [x + 0.05, 0.8], [x + Math.sin(a) * 0.3 + 0.03, 1.32], [x + Math.sin(a) * 0.3 - 0.03, 1.32]]);
    gg.fillStyle = ink(side ? '#a67c40' : '#b58a4a'); D.rect(gg, side ? -0.22 : -0.32, 0, side ? 0.44 : 0.64, 0.86, 0.1);
    gg.fillStyle = ink('#8a6230', 'print'); for (let k = 0; k < 4; k++) D.rect(gg, side ? -0.22 : -0.32, 0.12 + k * 0.18, side ? 0.44 : 0.64, 0.05);
  }, { w: 0.75, h: 1.4, name: 'basket' });
  const basketSide = basket(true), bs = ext(basketSide), basketY = 0.96, DEPTH = 0.25;   // its depth: the side card trimmed
  const basketSideZ = jacketBack - GAP - bs.x1, basketZ = basketSideZ + bs.x1 - DEPTH - GAP - T / 2;
  card(basketSide, 361, { x: T + SIDE, y: basketY, z: basketSideZ, ry: PROFILE, name: 'basket side', cut: band(basketSide[0], bs.x1 - DEPTH, 9, 0) });
  card(basket(false), 360, { y: basketY, z: Math.min(basketZ, headBack - T / 2 - GAP), name: 'basket' });
  // the stride (motion.md section 8): the phase runs with the distance walked; in the stance a leg's angle is LINEAR in
  // distance, so the planted foot stays put; the swing eases forward; arms swing opposite the legs (the loaded arm
  // less); the body bobs twice per stride. Rotation only, never a scale.
  const legLen = 0.97 * 1.25, stepLen = 1.2, R = stepLen / (2 * legLen);
  const leg = (ph, gait) => { const u = (ph / Math.PI) % 2, A = gait * R; if (u >= 1) return A * (3 - 2 * u); const e = u * u * (3 - 2 * u); return A * (2 * e - 1); };
  g.userData.stride = (walked, gait) => {
    const ph = walked / stepLen * Math.PI, l0 = leg(ph, gait), l1 = leg(ph + Math.PI, gait);
    legs[0].rotation.x = -l0; legs[1].rotation.x = -l1;              // + forward = the foot toward +z
    arms[0].rotation.x = l0 * 0.7; arms[1].rotation.x = l1 * 0.7 * 0.3;   // opposite the leg on its side; the can arm swings less
    body.position.y = Math.abs(Math.sin(ph)) * 0.05 * gait;
  };
  return g;
}
