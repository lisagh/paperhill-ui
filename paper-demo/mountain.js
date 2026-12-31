// The paper mountains: the village's sister scene in snow. Adapted from the countryside example in xikhar/papercraft
// (MIT, see vendor/papercraft/LICENSE).
// Changes: snow, peaks, log cabins and a frozen lake; nobody walks, there is no sound, and the page unfolds it.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, layeredCard, clusterLayout, platform } from 'papercraft/lib/paperkit-3d.js';
import * as EX from 'papercraft/examples/countryside.js';
import { boxHouse } from 'papercraft/examples/built-ground.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from 'papercraft/templates/popup-3d/harness.js';

// ---- 1. palette: a cold morning. Snow in pale blues, deep blue shade, spruce; cabins and scarves are the warm accents.
const C = {
  ground: '#dbe6f1', wash: '#bfd3e7', washWarm: '#e9eff6', path: '#b5c8dd', ice: '#8fc3dd', iceDeep: '#5c9cc4', foam: '#f4f9fd', snow: '#f3f7fb',
  pine: '#2f6675', pineB: '#3f7d86', peak: '#6f93b8', peakB: '#8fabc9', drift: '#d3e0ee', trunk: '#5a4336', wall: '#a8673f', roof: '#e9f0f7', window: '#ffc45a',
  stone: '#8496ad', wood: '#96603c', ink: '#1c2c44', door: '#2f5f8a', red: '#c8452d',
};
// the leading line: a trodden path from the front to the cabins
const pathX = (z) => 6 + z * 0.7 + Math.sin(z * 0.13 + 1) * 2.4 + Math.sin(z * 0.21 + 0.4) * 2.8;  // bottom right -> the bridge -> top left
const HERO_AT = [pathX(3) + 0.2, 3];   // where the hero starts: the subject a frame narrower than 16:9 swings toward
const H = createHarness({ ground: C.ground, stock: '#eef3f8',
  light: { key: '#fff1de', keyIntensity: 2.75, fill: '#cfe0f5', fillIntensity: 0.95, sky: '#e6f0fc', ground: '#93a9c6', skyIntensity: 0.55, leak: '#4a6aa6' },
  lens: { haze: '#c9d9ea', tint: [0.985, 1.0, 1.03], saturation: 1.0, greenDesat: 0, exposure: 0.8, contrast: 1.14, focusBand: 0.42 },
  view: { pitch: 47, dist: 60, target: [11, 1.5, -6], subjectY: 0.42 }, bounds: { x0: -64, x1: 72, z0: -62, z1: 38 },
  play: false, autoOpen: false, roam: false, subject: [pathX(-6) + 4, -6] });
const { walk, flags } = H;
let RES = 1;   // print resolution of the fill (popup res): the ring past the overview prints a little coarser
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// ---- 2. the printed ground: snow in blue washes, a trodden path, a frozen lake ------------------------------------
const POND = { x: pathX(-3) - 9.6, z: -3.4, rx: 6.2, rz: 3.4 };     // a frozen lake with a jetty
const inPond = (x, z, k = 1) => ((x - POND.x) / (POND.rx * k)) ** 2 + ((z - POND.z) / (POND.rz * k)) ** 2 < 1;
const pondPts = (k) => Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2, w = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5); return [POND.x + Math.cos(a) * POND.rx * k * w, POND.z + Math.sin(a) * POND.rz * k * w]; });
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.washWarm, C.wash, C.washWarm, C.snow]);
  // the lake: a rim of snow, the ice, a deeper middle, long pale cracks and skate marks
  torn(pondPts(1.14), C.snow); torn(pondPts(1.0), C.ice, 'rgba(244,249,253,0.5)'); torn(pondPts(0.62), P2.rgba(C.iceDeep, 0.45), 'rgba(0,0,0,0)');
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = 0; k < 9; k++) {
    let a = rnd() * 6.283, x = POND.x + Math.cos(a) * POND.rx * 0.3 * rnd(), z = POND.z + Math.sin(a) * POND.rz * 0.3 * rnd();
    g.strokeStyle = P2.rgba(C.foam, 0.85); g.lineWidth = (0.05 + rnd() * 0.06) * ppu; g.beginPath(); g.moveTo(X(x), Z(z));
    for (let q = 0; q < 6; q++) { a += (rnd() - 0.5) * 0.9; x += Math.cos(a) * 0.95; z += Math.sin(a) * 0.6; if (!inPond(x, z, 0.94)) break; g.lineTo(X(x), Z(z)); }
    g.stroke();
  }
  for (let k = 0; k < 16; k++) { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * 0.7, x = POND.x + Math.cos(a) * POND.rx * q, z = POND.z + Math.sin(a) * POND.rz * q, w = (0.5 + rnd()) * ppu;
    g.strokeStyle = P2.rgba(C.foam, 0.5); g.lineWidth = 0.05 * ppu; g.beginPath(); g.ellipse(X(x), Z(z), w, w * 0.35, rnd() * 3, 0, 2 + rnd() * 2); g.stroke(); }
  // the path: pressed snow, bluer than the rest, with a soft edge and footprints
  torn(band(pathX, (z) => 1.25 + Math.sin(z * 0.5) * 0.12), C.path, C.snow);
  ribbon(pathX, 0.6, P2.rgba(C.wash, 0.7), undefined, undefined, 0.2);
  for (let z = H.bounds.z0, k = 0; z < H.bounds.z1; z += 0.62, k++) { const x = pathX(z) + (k % 2 ? 0.3 : -0.3);
    g.fillStyle = P2.rgba('#7f9cc0', 0.6); g.beginPath(); g.ellipse(X(x), Z(z), 0.13 * ppu, 0.21 * ppu, 0.3, 0, 7); g.fill(); }
  drifts((x, y) => {                                                  // wind ripples and a little sparkle, in drifts
    if (rnd() < 0.7) { const l = 5 + rnd() * 9; g.strokeStyle = P2.rgba('#8fabcb', 0.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 3 - rnd() * 3, x + l, y); g.stroke(); }
    else { g.fillStyle = P2.rgba('#ffffff', 0.9); g.beginPath(); g.arc(x, y, 1.2 + rnd() * 1.2, 0, 7); g.fill(); }
  });
});

// ---- 3. the pieces: silhouettes + layered prints (the countryside examples), a few drawn here with fromDrawing -----
// Proportions from the shipped frames: the hero ~8 % of the frame height, trees ~2-2.5x the hero, bushes and rocks
// ~0.5-0.9x the hero, houses ~1.7x. Each kind is a function returning [outline, print].
let rnd = P2.rng(101);                // one seeded stream per section: an edit in one section never reshuffles another
const D = P2.draw2, between = (a, b) => a + rnd() * (b - a);
// slotted crosses (trees, pines) are placed without a yaw: the harness turns them as the source game does
const mound = (w, h, lobes = 7, depth = 0.18) => P2.shape.mound(rnd, { w, h, lobes, depth }); // flat base: stands on its fold
const peak = (w, h, lean = 0.15) => { const p = [[w / 2, 0]]; for (let i = 1; i < 28; i++) { const t = i / 28, x = w / 2 - t * w, k = Math.min(1, Math.abs(x / (w / 2) - lean)); p.push([x, h * (1 - Math.pow(k, 1.7)) * (0.95 + 0.05 * Math.sin(t * 11))]); } p.push([-w / 2, 0]); return p; };
// Snow lies on top: the outline itself, moved down a little, cut from white paper with a wavy lower edge.
const snowTop = (P, depth, wave = 0.06) => { const { pts, box } = P;
  P.layer((g) => {
    const at = (x) => { let top = box.y0; pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length];   // the highest edge above x
      if (x >= Math.min(ax, bx) && x <= Math.max(ax, bx)) top = Math.max(top, ax === bx ? Math.max(ay, by) : ay + (by - ay) * (x - ax) / (bx - ax)); }); return top; };
    const x0 = box.x0, x1 = box.x1, n = 32;
    g.beginPath(); g.moveTo(x0 - 1, box.y1 + 1); g.lineTo(x1 + 1, box.y1 + 1);
    for (let i = n; i >= 0; i--) { const x = x0 + (x1 - x0) * i / n; g.lineTo(x, at(x) - box.h * (depth + wave * Math.sin(i * 1.4))); }
    g.closePath(); g.fill();
  }, C.snow, { rim: 0.8, lip: 0.8 }); };
// a spruce with a cap of snow on every tier
const paintSpruce = (leaf) => (P) => { const { box, r } = P, cx = (box.x0 + box.x1) / 2;
  EX.paintPine({ leaf, trunk: C.trunk, ink: C.ink })(P);
  const tips = [0.2, 0.42, 0.62, 0.8].map((t, k) => [box.w * [0.40, 0.31, 0.22, 0.13][k], box.y0 + box.h * t]);
  for (const [hw, y] of tips) P.layer((g) => {
    const h = box.h * 0.13; g.beginPath(); g.moveTo(cx - hw, y);
    for (let i = 0; i < 5; i++) { const a = cx - hw + hw * 2 * i / 5, b = a + hw * 2 / 5; g.quadraticCurveTo((a + b) / 2, y - box.h * (0.035 + r() * 0.02), b, y + (i === 4 ? 0 : box.h * 0.012)); }
    g.quadraticCurveTo(cx + hw * 0.35, y + h * 0.45, cx, y + h); g.quadraticCurveTo(cx - hw * 0.35, y + h * 0.45, cx - hw, y); g.closePath(); g.fill();
  }, C.snow, { rim: 0.8, lip: 0.7 });
};
// a mountain: one lit face, one in shade, and a jagged cap of snow
const alp = (w, h, lean = 0) => { const top = lean * w, p = [[w / 2, 0]], n = 9, j = () => (rnd() - 0.5) * h * 0.07;
  for (let i = 1; i < n; i++) p.push([w / 2 + (top - w / 2) * i / n + j(), h * Math.pow(i / n, 1.12) + j()]);
  p.push([top, h]); for (let i = n - 1; i > 0; i--) p.push([-w / 2 + (top + w / 2) * i / n + j(), h * Math.pow(i / n, 1.12) + j()]); p.push([-w / 2, 0]); return p; };
const paintAlp = (col, lean = 0) => (P) => { const { box, r, pts } = P, tx = pts.reduce((a, b) => (b[1] > a[1] ? b : a))[0], Y1 = (t) => box.y0 + box.h * t;
  P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.1), 0.5); P.felt(1);
  const ridge = Array.from({ length: 9 }, (_, i) => [tx + (i ? (r() - 0.35) * box.w * 0.1 * (i / 8) : 0) + box.w * 0.05 * i / 8, Y1(1 - i / 8)]);
  P.layer([...ridge, [box.x1 + 1, box.y0 - 1], [box.x1 + 1, box.y1 + 1]], P2.shade(col, -0.26), { lip: 0.4, shadow: 0.5 });
  const teeth = (from, to, low) => { const out = []; for (let i = 0; i <= 8; i++) out.push([from + (to - from) * i / 8, Y1(i % 2 ? low + 0.1 + r() * 0.05 : low - r() * 0.08)]); return out; };
  const cap = [[box.x0 - 1, box.y1 + 1], ...teeth(box.x0 - 1, box.x1 + 1, 0.56), [box.x1 + 1, box.y1 + 1]], trace = (g, line) => { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  P.layer(cap, C.snow, { rim: 1, lip: 1 });
  P.layer((g) => { g.save(); trace(g, cap); g.clip(); trace(g, [...ridge, [box.x1 + 1, box.y0 - 1], [box.x1 + 1, box.y1 + 1]]); g.fill(); g.restore(); }, '#bcd1e8', { lip: 0, shadow: 0 });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.28, blurPx: 14 });
};
const paintDrift = (P) => { P.gradient(C.snow, P2.shade(C.drift, -0.08), 0.35); P.felt(0.7); P.marks('hatch', { color: '#8fabcb', alpha: 0.3, size: 0.05, angle: 0.12 }); P.innerShade('#5f82b0', { alpha: 0.4, blurPx: 12 }); };
const K = {
  pine: () => { const h = between(6.5, 10); return [P2.roughen(EX.shape.pine(rnd, { w: h * 0.62, h }), rnd), paintSpruce(rnd() < 0.6 ? C.pine : C.pineB)]; },
  drift: () => { const w = between(4, 6.5); return [P2.roughen(mound(w, w * 0.3, 3, 0.1), rnd), paintDrift]; },
  shrub: () => { const w = between(3, 4); return [P2.roughen(mound(w, w * 0.55, 7, 0.16), rnd), (P) => { EX.paintBush({ leaf: C.pineB }, { bands: 0, grass: false })(P); snowTop(P, 0.3); }]; },
  berries: () => { const w = between(2.8, 3.6); return [P2.roughen(mound(w, w * 0.6, 7, 0.2), rnd), (P) => { const { box, r } = P; EX.paintBush({ leaf: '#4d7a7c' }, { bands: 0, motifs: false, grass: false })(P);
    P.layer((g) => { for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(box.x0 + box.w * (0.12 + r() * 0.76), box.y0 + box.h * (0.12 + r() * 0.5), box.w * 0.03, 0, 7); g.fill(); } }, C.red, { lip: 0.8 }); snowTop(P, 0.22); }]; },
  rock: () => { const w = between(3.2, 4.8); return [P2.roughen(mound(w, w * 0.58, 4, 0.1), rnd), (P) => { EX.paintRock({ stone: C.stone, ink: C.ink })(P); snowTop(P, 0.24); }]; },
  stump: () => [P2.fromDrawing((g) => { D.rect(g, -0.45, 0, 0.9, 0.9, 0.05); D.ell(g, 0, 0.92, 0.5, 0.2); D.rect(g, 0.4, 0.5, 0.35, 0.1); }, { w: 1.6, h: 1.2, name: 'stump' }).map(([x, y]) => [x * 1.8, y * 1.8]), (P) => { EX.paintWood({ wood: '#7c5238' }, { planks: 1 })(P); snowTop(P, 0.2, 0.02); }],
  fox: () => EX.critter.fox(2.2),
  sign: () => [EX.props.signpost(3.2), EX.paintWood({ wood: '#a87748' }, { planks: 1 })],
  bench: () => [EX.props.bench(2.0), EX.paintWood({ wood: C.wood })],
  barrel: () => [EX.props.barrel(2.2), (P) => { EX.paintWood({ wood: '#8a5232' }, { planks: 4, vertical: true })(P); snowTop(P, 0.12, 0.02); }],
  fence: () => [EX.shape.fence({ w: 5.4, h: 2.0, pickets: 6 }), EX.paintWood({ wood: '#9a6a44' }, { planks: 1 })],
  logs: () => [P2.fromDrawing((g) => { for (const [x, y] of [[-0.8, 0.46], [0, 0.46], [0.8, 0.46], [-0.4, 1.05], [0.4, 1.05], [0, 1.7]]) D.ell(g, x, y, 0.44, 0.44); D.rect(g, -1.1, 0, 2.2, 0.4); }, { w: 2.8, h: 2.5, name: 'logs' }),
    (P) => { const { g } = P; P.fill('#7a4e33'); P.layer((q) => { for (const [x, y] of [[-0.8, 0.46], [0, 0.46], [0.8, 0.46], [-0.4, 1.05], [0.4, 1.05], [0, 1.7]]) { q.beginPath(); q.arc(x, y, 0.36, 0, 7); q.fill(); } }, '#d9ab78', { lip: 0.8 });
      P.draw((q) => { q.strokeStyle = 'rgba(110,64,34,.7)'; q.lineWidth = 0.05; for (const [x, y] of [[-0.8, 0.46], [0, 0.46], [0.8, 0.46], [-0.4, 1.05], [0.4, 1.05], [0, 1.7]]) for (const d of [0.12, 0.24]) { q.beginPath(); q.arc(x, y, d, 0, 7); q.stroke(); } }); snowTop(P, 0.1, 0.02); }],
  snowman: () => [P2.fromDrawing((g) => { D.ell(g, 0, 0.87, 0.95, 0.85); D.ell(g, 0, 2.05, 0.66, 0.62); D.ell(g, 0, 3.0, 0.48, 0.46); D.rect(g, -0.62, 3.3, 1.24, 0.14); D.rect(g, -0.38, 3.35, 0.76, 0.62); D.rect(g, -1.5, 2.2, 3.0, 0.1); }, { w: 3.4, h: 4.3, name: 'snowman' }),
    (P) => { P.gradient(C.snow, '#cfdeed', 0.4); P.felt(0.6);
      P.layer((g) => { g.fillRect(-1.6, 2.15, 1.05, 0.2); g.fillRect(0.55, 2.15, 1.05, 0.2); }, C.trunk, { lip: 0.5 });
      P.layer((g) => { g.fillRect(-0.7, 3.27, 1.4, 1); }, '#2c4468', { lip: 0.8 }); P.layer((g) => { g.fillRect(-0.7, 3.42, 1.4, 0.13); }, C.red, { lip: 0.5 });
      P.layer((g) => { g.fillRect(-0.62, 2.48, 1.24, 0.24); g.fillRect(0.12, 1.75, 0.26, 0.8); }, C.red, { lip: 0.9 });
      P.draw((g) => { g.fillStyle = C.ink; for (const [x, y, q] of [[-0.17, 3.1, 0.055], [0.17, 3.1, 0.055], [0, 1.95, 0.07], [0, 1.6, 0.07], [0, 0.95, 0.08]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.fillStyle = '#ef8a3c'; g.beginPath(); g.moveTo(0, 3.02); g.lineTo(0.4, 2.9); g.lineTo(0, 2.9); g.fill(); });
      P.innerShade('#5f82b0', { alpha: 0.35, blurPx: 8 }); }],
  lamp: () => [P2.fromDrawing((g) => { D.rect(g, -0.07, 0, 0.14, 2.3); D.rect(g, -0.22, 2.2, 0.44, 0.5, 0.06); D.poly(g, [[-0.3, 2.68], [0, 2.95], [0.3, 2.68]]); D.rect(g, -0.25, 0, 0.5, 0.14); }, { w: 0.7, h: 3.0, name: 'lamp' }),
    (P) => { const { box, g } = P; P.fill('#2c3a52'); P.draw(() => { g.fillStyle = '#ffd27a'; g.fillRect(box.x0 + box.w * 0.25, box.y0 + box.h * 0.75, box.w * 0.5, box.h * 0.12); }); P.innerShade('#101826', { alpha: 0.4, blurPx: 4 }); }],
};
// a snowbank: curved cards stepping up, the back one tallest
function hillock(x, z, { w = 4.2, h = 4.6, n = 4, col = '#a9c0da', yaw = 0, lean = 0.2 } = {}) {
  const layers = Array.from({ length: n }, (_, k) => ({
    pts: P2.roughen(peak(w * (1 - k * 0.1), h * (1 - k * 0.18), lean + (k % 2 ? 0.08 : -0.04)), rnd),
    paint: EX.paintHill({ ground: P2.shade(col, -0.06 + k * 0.12), accent: '#ffffff', ink: C.ink }), z: k * 0.5 }));
  return popup(null, null, { node: layeredCard(layers.map((L, k) => ({ ...L, pts: L.pts.map(([px, py]) => [px + (k - 1) * w * 0.12, py]) })), H.cardOpts(x, z, 1, null, RES)), height: h, x, z, yaw, solid: w * 0.45 });
}
const pathDist = (x, z) => { let d = 1e9; for (let s = -5; s <= 5; s += 0.25) d = Math.min(d, Math.hypot(x - pathX(z + s), s)); return d; };
const keepOut = [], mark = (x, z, r) => keepOut.push([x, z, r]);
const free = (x, z, m = 0) => pathDist(x, z) > 1.7 + m && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
// what the world's life needs to know (section 6): chimneys, flower beds, creatures and what each one does
const LIFE = { chimneys: [], flowers: [], floaters: [], creatures: [] };
const BEHAVIOUR = { fox: 'shy' };
// a group: 4-8 DIFFERENT pieces tight together (a door scene may be 2-3), biggest at the back; every member needs room
const BACK_TO_FRONT = ['drift', 'shrub', 'berries', 'rock', 'logs', 'fence', 'barrel', 'stump', 'fox'];
function group(x, z, kinds, size = 1, ok = free) {
  const rank = (k) => { const i = BACK_TO_FRONT.indexOf(k); return i < 0 ? BACK_TO_FRONT.length : i; };
  kinds = kinds.slice().sort((a, b) => rank(a) - rank(b));
  clusterLayout(x, z, { n: kinds.length, size: size * 5.5, seed: Math.round(x * 13 + z * 7) & 1023 }).forEach((c, i) => {
    if (!ok(c.x, c.z, 0.2)) return;
    const [pts, paint] = K[kinds[i]]();
    const h = popup(pts, paint, { x: c.x, z: c.z, yaw: c.yaw, scale: c.scale * size, sway: ['shrub', 'berries'].includes(kinds[i]) ? 0.4 : 0 });
    if (BEHAVIOUR[kinds[i]]) LIFE.creatures.push([h, BEHAVIOUR[kinds[i]]]);
  });
}
const houseColors = (roof) => ({ wall: C.wall, roof, chimney: C.stone, window: C.window, door: C.door, ink: C.ink });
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
const heroDoll = () => {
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
  const jacket = '#2f6f8a', jacketSide = '#2a6178', collar = '#efe2c4', hat = '#d9a33a', trousers = '#3c5a3a', skin = '#f1d9b8', hair = '#9a5a2a';
  // the layers, front to back: hat (z 0.16), face (0.08), jacket and arms (0), legs (-0.16); the profiles behind them
  const Z = { hat: 0.16, face: 0.08, jacket: 0, legs: -0.16 };
  // the torso: the jacket front (collar, buttons, a pocket) with its side (a seam, a side pocket) behind it; a plain back
  const jacketFront = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacket); D.rect(gg, -0.38, 0, 0.76, 1.28, 0.22);
    gg.fillStyle = ink(collar); D.poly(gg, [[-0.26, 1.28], [0.26, 1.28], [0.1, 1.08], [-0.1, 1.08]]);
    gg.fillStyle = ink('#245a72', 'print'); D.rect(gg, -0.3, 0.18, 0.2, 0.2, 0.04); D.rect(gg, -0.38, 0.62, 0.76, 0.04);
    gg.fillStyle = ink('#e8c25a', 'print'); D.ell(gg, 0.04, 0.95, 0.035, 0.035); D.ell(gg, 0.04, 0.75, 0.035, 0.035); D.ell(gg, 0.04, 0.45, 0.035, 0.035);
  }, { w: 0.85, h: 1.3, name: 'jacket' });
  const jacketY = 0.78, jx = ext(jacketFront), jacketTop = jacketY + jx.y1;
  card(jacketFront, 301, { y: jacketY, z: Z.jacket, back: plain(P2.shade(jacket, -0.06)), name: 'jacket' });
  const jacketSidePiece = P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(jacketSide); D.rect(gg, -0.24, 0, 0.48, 1.24, 0.18);
    gg.fillStyle = ink('#1f5064', 'print'); D.rect(gg, -0.02, 0.05, 0.04, 1.1); D.rect(gg, 0.06, 0.2, 0.14, 0.16, 0.03);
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
};


// ---- 4. ?test: the material on a few cards under the final light and lens (workflow step 2) ----------------------
buildWorld();

// ---- 6. a living world: falling snow, smoke from the chimneys, a few birds, cloud shadows
{
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 41, wind: [0.94, 0.34] });
  life.fallers({ count: 150, cut: 'disc', colors: ['#ffffff', '#f0f6fc'], size: [0.1, 0.2], fall: [0.35, 0.65], sway: 0.35, land: 3 });
  life.flock({ size: 4, height: 3.4, colors: ['#2c4468', '#3d5a80'] });
  life.puffs({ at: LIFE.chimneys, perEmitter: 3, life: 4.5, rise: 0.45, size: [0.2, 0.45], colors: ['#f7fafd', '#dfe9f4'] });   // paper discs with a cut spiral, just above the chimney
  life.cloudShadows({ count: 4 });
  for (const [h, behaviour] of LIFE.creatures) life.critter(h.group, { behaviour, hero: H.hero.group.position, walk: H.walk, roam: 1.2 });
  life.setNight({ night: 1, dusk: 0.5 }[flags.MOOD] ?? 0);   // butterflies sleep, fewer birds, no smoke at night
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
}

// ---- 5. the world: landmarks and built ground by hand, then the fill ------------------------------------------------
function buildWorld() {
  const side = () => 1;
  const at = (z, off) => [pathX(z) + side(z) * off, z];
  // the hamlet: box-fold houses (gables open first, then the roof), a well, life at the doors
  const homes = [[at(-11, 5.5), { w: 5.4, d: 4.2, wallH: 3.7, roofH: 2.7 }, '#e6eef6', 71, -0.25, 3.4, 4.4], [at(-4.5, 7), { w: 4.2, d: 3.6, wallH: 3.1, roofH: 2.3, windows: 1 }, '#dbe7f2', 73, -0.5, 2.9, 3.8], [at(-17.5, 6.5), { w: 4.8, d: 3.8, wallH: 3.4, roofH: 2.5 }, '#eef4f9', 79, 0.2, 3.1, 4]];
  for (const [[x, z], dims, roof, seed, yaw, solid, keep] of homes) {
    const node = boxHouse({ ...dims, colors: houseColors(roof), paper: H.paper, seed, print: H.cardOpts(x, z) });
    const h = popup(null, null, { node, height: dims.wallH + dims.roofH, x, z, yaw, solid });   // print quality follows the lens
    if (node.userData.chimneyTop) LIFE.chimneys.push(node.userData.chimneyTop);
    H.glowing(h.group); H.lamp(x + Math.sin(yaw) * 2.6, 2.2, z + Math.cos(yaw) * 2.6, 1, 11); mark(x, z, keep);   // a warm pool at the door at dusk
  }
  // a small scene beside each door (2-3 different pieces, never the same set twice): a home reads as lived in
  const DOOR = [['logs', 'barrel'], ['bench', 'berries'], ['logs', 'shrub']];
  homes.forEach(([[x, z], dims, , , yaw], i) => {                    // at the front corner away from the path
    const u = side(z) * (dims.w / 2 + 1.3), v = dims.d / 2 + 1.1, gx = x + u * Math.cos(yaw) + v * Math.sin(yaw), gz = z - u * Math.sin(yaw) + v * Math.cos(yaw);
    group(gx, gz, DOOR[i], 0.6, (px, pz) => pathDist(px, pz) > 1.7); mark(gx, gz, 1.8);
  });
  { const [x, z] = at(-7.5, 3.4); group(x + 2.6, z, ['barrel', 'drift', 'fox']); mark(x + 2.6, z, 2.6); }
  { const [x, z] = at(-1, 11); group(x, z, ['shrub', 'drift', 'stump']); mark(x, z, 2.4); }
  { const [x, z] = at(1.5, 6.4); popup(...K.snowman(), { x, z, yaw: -0.15, scale: 1.05, solid: 1 }); mark(x, z, 2.4); }
  for (const z of [0, 4.2]) { const [x] = at(z, 2.6); popup(...K.fence(), { x, z, yaw: -0.55 + (z > 2 ? 0.25 : 0) }); mark(x, z, 2.2); }
  for (const [z, sd] of [[-6, 1], [-15, -1]]) { const x = pathX(z) + side(z) * sd * 1.9; popup(...K.lamp(), { x, z, scale: 1.25 }); mark(x, z, 1); H.lamp(x, 3.6, z + 0.3, 0.66, 9); }
  { const z = -21, [x] = at(z, 2.2); popup(...K.sign(), { x, z, yaw: -0.4 }); mark(x, z, 1.2); }
  // the pond and its jetty: an OPEN construction (a posts face, a plank deck, a posts support: platform() with the
  // deck's walk surface), low over the ice.
  {
    const JW = 6, JD = 2, JH = 0.55, x0 = POND.x + POND.rx * 0.95, jx = x0 - JW / 2 + 0.4, jz = POND.z + JD / 2;
    const posts = (w, h) => P2.fromDrawing((gg) => { D.rect(gg, -w / 2, h - 0.16, w, 0.16); const n = Math.round(w / 0.75); for (let i = 0; i <= n; i++) D.rect(gg, -w / 2 + (n ? i * (w - 0.16) / n : 0), 0, 0.16, h); }, { w: w + 0.1, h: h + 0.05, name: 'posts' });
    const wood = (n, vertical) => EX.paintWood({ wood: C.wood }, { planks: n, vertical });
    const jetty = platform({ w: JW, d: JD, h: JH, paper: H.paper, seed: 141, facePts: posts(JW, JH), supportPts: posts(JW * 0.9, JH).map(([px, py]) => [px, py - JH]),
      paints: { face: wood(1, true), deck: wood(Math.round(JW / 0.42), true), support: wood(1, true) }, print: H.cardOpts(jx, jz) });
    jetty.name = 'jetty';
    const j = popup(null, null, { node: jetty, height: JH, x: jx, z: jz, level: true });
    walk.add(jetty); H.spots.jetty = [jx, jz, JW, JD, JH];
    const o = j.order + 0.5;
    for (const dx of [-JW / 2 + 0.2, -JW / 2 + 1.4]) popup(posts(0.18, 1.1), wood(1, true), { parent: jetty.userData.deck, x: dx, z: 0.05, order: o });   // mooring posts
    walk.block((x, z) => inPond(x, z, 0.98));
    mark(POND.x, POND.z, Math.max(POND.rx, POND.rz) * 1.08);
  }
  // the mountains: ranges of three cards each, the back ones tallest and palest; one of them close enough to be sharp
  for (const [mx, mz, k, n] of [[24, -15, 1.1, 3], [-24, -34, 1.25, 3], [2, -40, 1.45, 3], [30, -42, 1.4, 3], [-46, -26, 1.1, 2]]) {
    for (let i = 0; i < n; i++) { const w = (15 - i * 2.2) * k, h = (15 - i * 4.2) * k, lean = [0.04, -0.12, 0.14][i];
      popup(P2.roughen(alp(w, h, lean), rnd), paintAlp(P2.shade(i % 2 ? C.peakB : C.peak, 0.14 - i * 0.08)), { x: mx + [0, -5.2, 5.4][i] * k, z: mz + i * 1.9, yaw: -0.06 }); }
    mark(mx, mz + 2, 9.5 * k);
  }
  // spruces at their feet
  for (const [x, z, k] of [[14.5, -11, 0.8], [19, -6.5, 0.62], [31, -8, 0.85], [27.5, -5, 0.6], [35, -5.5, 0.75]]) { popup(...K.pine(), { x, z, cross: true, sway: 0.4, scale: k }); mark(x, z, 2); }
  for (const [x, z, o] of [[29, -1, { yaw: -0.25 }], [-17, 4, { w: 3.8, h: 3.4, yaw: 0.3 }], [22, 6, { w: 4.6, h: 3.2, n: 3, yaw: -0.15 }]])
    if (free(x, z, 1.5)) { hillock(x, z, o); mark(x, z, (o.w || 4.2) * 0.8); }
  // the hero, off-centre on the path (lower right third), and a bench to rest on
  const doll = heroDoll(), hero = popup(null, null, { node: doll, height: 3.1, x: HERO_AT[0], z: HERO_AT[1], sway: 0.2, scale: 1.25 }); H.setHero(hero, { stride: doll.userData.stride });
  { const [x, z] = at(6.5, 3); popup(...K.bench(), { x, z, yaw: -0.3 }); mark(x, z, 2.2); mark(pathX(3), 3, 2.4); }

  // the fill: a slow noise decides woods (high), groups (middle) and clearings (low), only where the camera can see:
  // first the overview (inFrame), then the ring past it that the walking camera can bring (inReach minus inFrame).
  // Every cell draws from its own seed, so each frame shape (16:9, 9:16, 1:1) and each camera sees the same pieces at
  // the same places: the frame only decides which cells are built
  rnd = P2.rng(202);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.12 + ph[0]) * Math.sin(z * 0.14 + ph[1]) + 0.16 * Math.sin(x * 0.21 + z * 0.15 + ph[2]) + 0.1 * Math.sin(x * 0.05 - z * 0.31 + ph[3]);
  const trees = [], placed = [];
  const DRESS = ['drift', 'drift', 'shrub', 'berries', 'rock', 'rock', 'stump', 'fox'];
  const CAP = { fox: 2 }, used = {};   // at most a few identical props or creatures in view: clones read as a demo
  const kindsFor = (n) => { const out = []; n = Math.min(n, [...new Set(DRESS)].filter((k) => (used[k] || 0) < (CAP[k] ?? Infinity)).length); while (out.length < n) { const k = DRESS[Math.floor(rnd() * DRESS.length)]; if (!out.includes(k) && (used[k] || 0) < (CAP[k] ?? Infinity)) { out.push(k); used[k] = (used[k] || 0) + 1; } } return out; };   // never more kinds than are left
  // tall pieces in FRONT of the subject hide it in a down-looking view: keep a low-dress corridor before the hero
  const [hx0, hz0] = [hero.group.position.x, hero.group.position.z];
  const corridor = (x, z) => z > hz0 - 1 && z < hz0 + 16 && Math.abs(x - hx0) < 7 + (z - hz0) * 0.35;
  const fillGroups = (see) => { for (let gz = -46; gz <= 18; gz += 3.1) for (let gx = -46; gx <= 46; gx += 3.1) {
    rnd = P2.rng(cellSeed(gx, gz, 19));
    const x = gx + (rnd() - 0.5) * 2.6, z = gz + (rnd() - 0.5) * 2.6, l = lush(x, z);
    if (!see(x, z, 0.12, 4) || l < 0.26 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.0)) continue;
    placed.push([x, z]);
    if (l > 0.47 && free(x, z, 1.6) && !corridor(x, z) && trees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > 4.8)) {   // canopies never stack
      trees.push([x, z]);
      popup(...K.pine(), { x, z, cross: true, sway: 0.4 });
    } else if (free(x, z, 1.0)) group(x, z, kindsFor(2 + Math.floor(rnd() * 3)), 1.1);
  } };
  fillGroups(H.inFrame);
  // small fillers between the groups (tufts, flowers, mushrooms, stones), never in the clearings: the sharp band of the
  // shipped frames is ~45-55 % open ground (measure.py barePct)
  const fillSmall = (see, z0 = -30, x0 = 40) => { for (let gz = z0; gz <= 12; gz += 2.0) for (let gx = -x0; gx <= x0; gx += 2.0) {
    rnd = P2.rng(cellSeed(gx, gz, 69));
    const x = gx + (rnd() - 0.5) * 1.6, z = gz + (rnd() - 0.5) * 1.6, l = lush(x, z);
    if (!see(x, z, 0.05, 1) || l < 0.26 || !free(x, z, 0.4) || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 1.8)) continue;
    placed.push([x, z]);
    const k = ['drift', 'berries', 'drift', 'stump', 'rock'][Math.floor(rnd() * 5)];
    popup(...K[k](), { x, z, yaw: (rnd() - 0.5) * 0.7, scale: 0.65 + rnd() * 0.25, sway: 0 });
  } };
  fillSmall(H.inFrame);
  // big, blurred pieces overlapping the bottom edge sell the miniature scale
  rnd = P2.rng(303);
  // placed across THIS frame's bottom edge (screen x -1..1), a few units nearer than the page there, so every format
  // (a narrow 9:16 frame too) gets them
  for (const [sx, dz, s, kind] of [[-1.05, 5.2, 1.9, 'pine'], [-0.38, 6.7, 1.8, 'drift'], [1.05, 7.2, 2.0, 'pine'], [0.3, 8.2, 1.6, 'drift']]) {
    const p = H.groundAt(sx, -1); if (!p) continue;
    const x = p.x, z = p.z + dz;
    popup(...K[kind](), { x, z, cross: kind === 'pine', scale: s, sway: kind === 'pine' ? 0.4 : 0 });
  }
  // the ring the walk can bring into view (after the overview, so the overview's own draws never change)
  // (the overview's own margin already covers most of the drift: the ring is what the drift shows beyond it)
  const ring = (x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y);
  RES = 0.75; fillGroups(ring); fillSmall(ring, -36, 44); RES = 1;
}

H.start();

// ---- the page drives the world: fold, unfold, day and night -------------------------------------------------------
H.recordFlap = () => {};   // no sound: a form should not surprise anyone with noise
H.recordStep = () => {};
const clock = window.__papercraft;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const settle = () => { if (still) clock.step(8, 30); };
export function setOpen(open) { if (still && !open) return; H.setOpen(open); settle(); }
export function setNight(night) { H.mixMood(night ? 'night' : 'day'); settle(); }

