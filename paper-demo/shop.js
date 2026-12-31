// The paper shop: a folder's table with a cutting mat for ground, a shop, lanterns, cranes, boats and pinwheels.
// The shop template's scene. See kit.js for where the pieces come from (xikhar/papercraft, MIT).
import { createScene, P2 } from './kit.js';
import { makeCard } from 'papercraft/lib/paperkit-3d.js';

const C = {
  ground: '#2f7468', wash: '#2a6a60', washLight: '#3a8073', line: '#a5d3c3', path: '#ecd9ae', pathEdge: '#fbf3df', water: '#5f9fc6', deep: '#3f7fae', foam: '#dcedf5',
  red: '#cf4f2c', yellow: '#f2b947', cream: '#fbf3e0', blue: '#2f6299', sky: '#8ab8da', teal: '#1f5a55', mint: '#9ccab8', orange: '#ea8241',
  wall: '#fbf3e0', roof: '#cf4f2c', window: '#ffcf70', door: '#1f5a55', stone: '#c8c2b4', wood: '#b57b46', trunk: '#8a5a33', hill: '#5f9a8a', ink: '#1c2f2e',
};
const pathX = (z) => 15.6 + (z + 6) * 0.12 + Math.sin(z * 0.2) * 1.2;
// the river: a strip of blue paper from the left to the front
const riverZ = (x) => -3.5 + Math.sin(x * 0.2 + 0.6) * 1.5 - x * 0.05, wet = (x, z, m = 0) => x < 9 && Math.abs(z - riverZ(x)) < 3.1 + m;
const SHOP = [18, -10.5], HERO = [pathX(1) + 0.4, 1];

const W = createScene({
  C, heroAt: HERO, subject: [17, -7], pathX, dry: (x, z, m = 0) => !wet(x, z, m), figure: { jacket: '#2f6299', hat: '#f2b947', trousers: '#4a3a30' },
  stock: '#f7f2e6', view: { pitch: 38, dist: 60, target: [11, 3.2, -7], subjectY: 0.36 },
  light: { key: '#fff0d8', keyIntensity: 2.8, fill: '#d6e6ea', fillIntensity: 0.9, sky: '#eef4f0', ground: '#7fa596', skyIntensity: 0.55, leak: '#2a5a56' },
  lens: { haze: '#cfe0d6', saturation: 1.05, greenDesat: 0, exposure: 0.84, contrast: 1.12, focusBand: 0.6 },
});
const { H, K, D, popup, mark, between, rnd } = W, { THREE } = H;

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, bounds = H.bounds }) => {
  washes([C.wash, C.washLight, C.wash]);
  // the grid of the mat
  const { x0, x1, z0, z1 } = H.bounds, line = (a, b, c, d) => { g.beginPath(); g.moveTo(X(a), Z(b)); g.lineTo(X(c), Z(d)); g.stroke(); };
  for (let i = Math.ceil(x0); i <= x1; i++) { const big = i % 4 === 0; g.strokeStyle = P2.rgba(C.line, big ? 0.75 : 0.22); g.lineWidth = (big ? 0.075 : 0.035) * ppu; line(i, z0, i, z1); }
  for (let i = Math.ceil(z0); i <= z1; i++) { const big = i % 4 === 0; g.strokeStyle = P2.rgba(C.line, big ? 0.75 : 0.22); g.lineWidth = (big ? 0.075 : 0.035) * ppu; line(x0, i, x1, i); }
  // the river
  const side = (k) => Array.from({ length: 60 }, (_, i) => { const x = x0 - 2 + (8.6 - x0) * i / 59, end = Math.min(1, (9 - x) / 3); return [x, riverZ(x) + k * 3 * Math.sqrt(Math.max(0, end))]; });
  const river = (k) => [...side(-k), ...side(k).reverse()];
  torn(river(1.05), C.cream, C.cream); torn(river(0.95), C.water, C.foam);
  g.lineCap = 'round';
  for (let i = 0; i < 90; i++) { const x = x0 + rnd() * (7 - x0), z = riverZ(x) + (rnd() - 0.5) * 4.6, l = 0.5 + rnd() * 0.5; g.strokeStyle = P2.rgba(rnd() < 0.5 ? C.foam : C.deep, 0.75); g.lineWidth = 0.09 * ppu; g.beginPath(); g.arc(X(x), Z(z), l * ppu, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
  // a strip of paper leads to the door
  torn(band(pathX, () => 1.5), C.path, C.pathEdge);
  // offcuts
  const cols = [C.red, C.yellow, C.cream, C.blue, C.sky, C.orange];
  for (let i = 0; i < 170; i++) { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0), a = rnd() * 6.28, s = 0.22 + rnd() * 0.45, n = rnd() < 0.5 ? 3 : 4; if (wet(x, z, 0.5) || Math.abs(x - pathX(z)) < 2) continue;
    const pts = Array.from({ length: n }, (_, k) => [X(x + Math.cos(a + k / n * 6.283) * s), Z(z + Math.sin(a + k / n * 6.283) * s)]); g.save(); g.shadowColor = 'rgba(10,30,28,.5)'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.fillStyle = cols[i % cols.length]; g.beginPath(); pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py))); g.fill(); g.restore(); }
});

const trace = (q, pts) => { q.beginPath(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.fill(); };
const flat = (color) => (P) => { P.gradient(P2.shade(color, 0.05), P2.shade(color, -0.07), 0.5); P.felt(0.8); P.innerShade(P2.shade(color, -0.5), { alpha: 0.25, blurPx: 6 }); };
// folded paper: the outline in one color, and facets that are lighter or darker
const folded = (color, facets) => (P) => { P.fill(color); P.felt(0.8); for (const [pts, by] of facets) P.layer((q) => trace(q, pts), typeof by === 'string' ? by : P2.shade(color, by), { lip: 0.4, shadow: 0.35 }); P.innerShade(P2.shade(color, -0.5), { alpha: 0.22, blurPx: 5 }); };
// drawn above the line, then moved down, for what hangs or turns
const lowered = (draw, w, h, by, name) => P2.fromDrawing((g) => { g.save(); g.translate(0, by); draw(g); g.restore(); }, { w, h, name }).map(([x, y]) => [x, y - by]);
const any = (list) => list[Math.floor(rnd() * list.length)];

const fan = (color) => { const r = 1.9, y = 4.2, n = 16, ring = Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * 6.283, q = i % 2 ? r : r * 0.93; return [Math.cos(a) * q, y + Math.sin(a) * q]; });
  return [P2.fromDrawing((g) => { D.rect(g, -0.13, 0, 0.26, 3); D.poly(g, ring); }, { w: 4.1, h: 6.4, name: 'fan' }), (P) => { const { g } = P; P.fill(color); P.felt(0.7);
    P.layer((q) => { for (let i = 0; i < n; i++) trace(q, [[0, y], ring[i * 2], ring[i * 2 + 1]]); }, P2.shade(color, -0.17), { lip: 0.3, shadow: 0.3 }); P.layer((q) => { q.beginPath(); q.arc(0, y, 0.55, 0, 7); q.fill(); }, C.cream, { lip: 0.8 }); P.draw(() => { g.fillStyle = C.trunk; g.fillRect(-0.3, -0.2, 0.6, 2.52); }); P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 }); }]; };
Object.assign(K, {
  // trees folded from three triangles
  fir: () => { const h = between(5.5, 8.5), w = h * 0.52, c = any([C.teal, '#2b7f73', '#4c9a83', C.mint]), t = [[0.12, 0.5, 1], [0.36, 0.4, 0.78], [0.6, 0.28, 0.54]];
    return [P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, h * 0.2); for (const [y, , k] of t) D.poly(g, [[-w / 2 * k, h * y], [w / 2 * k, h * y], [0, h * (y + 0.4)]]); }, { w: w + 0.2, h: h + 0.1, name: 'fir' }),
      (P) => { const { g } = P; P.fill(c); P.felt(0.7); t.forEach(([y, , k]) => { P.layer((q) => trace(q, [[-w / 2 * k, h * y], [w / 2 * k, h * y], [0, h * (y + 0.4)]]), c, { lip: 0.7 }); P.layer((q) => trace(q, [[0, h * y], [w / 2 * k, h * y], [0, h * (y + 0.4)]]), P2.shade(c, -0.2), { lip: 0.2, shadow: 0.2 }); }); P.draw(() => { g.fillStyle = C.trunk; g.fillRect(-0.3, -0.1, 0.6, h * 0.12); }); }]; },
  fanRed: () => fan(C.red), fanYellow: () => fan(C.yellow), fanBlue: () => fan(C.sky), fanOrange: () => fan(C.orange),
  cube: () => { const c = any([C.red, C.yellow, C.blue, C.cream, C.orange]), a = 0.85, e = 0.45; return [[[-a, 0], [a * 0.35, 0], [a * 1.25, e], [a * 1.25, e + a * 1.25], [a * 0.1, a * 2 + e * 0.6], [-a, a * 1.4]], folded(c, [[[[a * 0.35, 0], [a * 1.25, e], [a * 1.25, e + a * 1.25], [a * 0.35, a * 1.25]], -0.22], [[[-a, a * 1.4], [a * 0.35, a * 1.25], [a * 1.25, e + a * 1.25], [a * 0.1, a * 2 + e * 0.6]], 0.16]])]; },
  // a pyramid of paper with one side in shade
  peak: () => { const c = any([C.red, C.yellow, C.sky, C.cream, C.orange, C.blue]), w = between(1.2, 1.8), h = between(1.5, 2.6); return [[[-w, 0], [w, 0], [w * 0.1, h]], folded(c, [[[[w * 0.35, 0], [w, 0], [w * 0.1, h]], -0.2]])]; },
  roll: () => { const c = any([C.red, C.yellow, C.sky, C.cream, C.orange, C.blue]), h = between(3.4, 5.6), r = 0.55; return [P2.fromDrawing((g) => { D.rect(g, -r, 0.1, r * 2, h); D.ell(g, 0, h + 0.1, r, 0.24); D.ell(g, 0, 0.16, r, 0.16); }, { w: r * 2 + 0.1, h: h + 0.5, name: 'roll' }),
    (P) => { const { g } = P; P.fill(c); P.felt(0.8); P.layer((q) => q.fillRect(r * 0.3, -0.2, r, h + 0.3), P2.shade(c, -0.18), { lip: 0.2, shadow: 0.1 }); P.layer((q) => { q.beginPath(); q.ellipse(0, h + 0.1, r, 0.24, 0, 0, 7); q.fill(); }, P2.shade(c, 0.25), { lip: 0.4 }); P.draw(() => { g.fillStyle = P2.shade(c, -0.45); g.beginPath(); g.ellipse(0, h + 0.1, r * 0.5, 0.11, 0, 0, 7); g.fill(); }); }]; },
  pencil: () => { const c = any([C.yellow, C.red, C.blue]), h = between(5.4, 7), r = 0.36; return [[[-r, 0], [r, 0], [r, h - 1.1], [0, h], [-r, h - 1.1]], (P) => { const { g } = P; P.fill(c); P.felt(0.6); P.draw(() => { g.fillStyle = P2.shade(c, -0.18); g.fillRect(r * 0.3, 0, r, h - 1.1); g.fillStyle = '#efd2a4'; trace(g, [[-r, h - 1.15], [r, h - 1.15], [0, h + 0.1]]); g.fillStyle = C.ink; trace(g, [[-r * 0.36, h - 0.42], [r * 0.36, h - 0.42], [0, h + 0.1]]); g.fillStyle = '#d8d3c6'; g.fillRect(-1, 0.5, 2, 0.4); g.fillStyle = '#e59a8a'; g.fillRect(-1, -0.1, 2, 0.6); }); }]; },
});

// the shop
{
  const [x, z] = SHOP, w = 9.4, h = 5.2, top = 3.6, d = 6, yaw = -0.16, slope = Math.hypot(w / 2, top) + 0.55, lean = Math.atan2(w / 2, top), box = [[-d / 2, 0], [d / 2, 0], [d / 2, h], [-d / 2, h]];
  const front = (P) => { const { g } = P; P.gradient(C.cream, '#f1e3c6', 0.5); P.felt(0.9);
    P.layer((q) => q.fillRect(-w / 2, -0.1, w, 0.75), C.teal, { lip: 0.8 });
    P.layer((q) => q.fillRect(-4.15, 0.95, 5.4, 2.95), C.teal, { lip: 0.9 });
    const pane = (q) => { q.fillRect(-3.95, 1.15, 5, 2.55); q.fillRect(2.15, 1.7, 1.5, 1.7); q.beginPath(); q.arc(0, 6.7, 0.72, 0, 7); q.fill(); };
    P.layer((q) => { q.beginPath(); q.arc(0, 6.7, 0.95, 0, 7); q.fill(); }, C.teal, { lip: 0.8 });
    P.layer((q) => q.fillRect(1.85, 0, 2.1, 3.75), C.teal, { lip: 1 });
    P.draw(() => { g.fillStyle = C.window; pane(g); }); P.glow((q) => { const v = q.fillStyle; q.fillStyle = 'rgba(255,220,150,.75)'; pane(q); q.fillStyle = v; });
    // paper on the shelves
    const cols = [C.red, C.blue, C.cream, C.orange, C.teal, C.sky, C.yellow];
    P.layer((q) => { q.fillRect(-3.95, 1.15, 5, 0.12); q.fillRect(-3.95, 2.4, 5, 0.12); }, C.wood, { lip: 0.5 });
    cols.forEach((c, i) => P.layer((q) => q.fillRect(-3.75 + i * 0.68, 1.27, 0.44, 0.55 + (i * 37 % 5) * 0.1), c, { lip: 0.5 }));
    [C.yellow, C.red, C.sky, C.cream, C.blue].forEach((c, i) => P.layer((q) => trace(q, [[-3.7 + i * 0.95, 2.52], [-3.05 + i * 0.95, 2.52], [-3.4 + i * 0.95, 3.2]]), c, { lip: 0.5 }));
    P.innerShade(C.ink, { alpha: 0.18, blurPx: 8 }); };
  const roof = (P) => { const { box: b } = P; P.gradient(P2.shade(C.roof, 0.08), P2.shade(C.roof, -0.1), 0.5); P.felt(0.9);
    for (let k = 7; k >= 0; k--) P.layer((q) => { const n = 9, y = b.y0 + b.h * k / 7.4; for (let i = -1; i < n + 1; i++) trace(q, [[b.x0 + b.w * (i + (k % 2) / 2) / n, y + b.h * 0.15], [b.x0 + b.w * (i + 1 + (k % 2) / 2) / n, y + b.h * 0.15], [b.x0 + b.w * (i + 0.5 + (k % 2) / 2) / n, y]]); }, P2.shade(C.roof, k % 2 ? 0.1 : -0.08), { lip: 0.7 }); };
  const awning = (P) => { const { box: b } = P; P.fill(C.cream); P.felt(0.7); P.layer((q) => { for (let i = 0; i < 9; i += 2) q.fillRect(b.x0 + b.w * i / 9, b.y0 - 1, b.w / 9, 9); }, C.red, { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.2, blurPx: 6 }); };
  const scallops = [...Array.from({ length: 73 }, (_, i) => { const t = i / 72; return [-4.7 + 9.4 * t, -0.34 * Math.abs(Math.sin(t * 9 * Math.PI))]; }), [4.7, 2.1], [-4.7, 2.1]];
  // a big folded crane for a sign
  W.model([
    [[[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + top], [-w / 2, h]], front, { z: d / 2 }], [box, flat('#ead9b6'), { x: -w / 2, turn: -Math.PI / 2 }], [box, flat('#e2cfa8'), { x: w / 2, turn: Math.PI / 2 }],
    ...[-1, 1].map((s) => [[[-d / 2 - 0.5, 0], [d / 2 + 0.5, 0], [d / 2 + 0.5, slope], [-d / 2 - 0.5, slope]], roof, { x: s * (w / 2 + 0.45), y: h - 0.34, turn: s * Math.PI / 2, tilt: -lean }]),
    [scallops, awning, { y: 3.75, z: d / 2 + 1.75, tilt: -1.02 }],
  ], h + top, { x, z, yaw, seed: 640, solid: 5 });
  mark(x, z, 7); H.lamp(x - 1.5, 2.6, z + 5, 1.3, 12);
}

/** Lanterns on a string between two posts. They swing from the string. */
const swings = [];
const lanternPiece = (c) => { const n = 5, r = 0.95; return [lowered((g) => { D.rect(g, -0.04, -0.5, 0.08, 0.55); D.rect(g, -0.42, -0.68, 0.84, 0.24, 0.05); D.ell(g, 0, -1.65, r, 1.05); D.rect(g, -0.42, -2.86, 0.84, 0.24, 0.05); D.rect(g, -0.05, -3.5, 0.1, 0.7); }, 2, 3.8, 3.6, 'lantern'),
  (P) => { const { g } = P; P.fill(c); P.felt(0.6); P.draw(() => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? P2.shade(c, 0.22) : c; const a = -r + 2 * r * i / n; g.beginPath(); g.ellipse(0, -1.65, Math.max(0.05, Math.abs(a)), 1.05, 0, 0, 7); g.fill(); } });
    P.glow((q) => { const v = q.fillStyle; q.fillStyle = 'rgba(255,214,140,.55)'; q.beginPath(); q.ellipse(0, -1.65, r * 0.86, 0.95, 0, 0, 7); q.fill(); q.fillStyle = v; }); P.draw(() => { g.fillStyle = C.ink; g.fillRect(-0.6, -0.7, 1.2, 0.28); g.fillRect(-0.6, -2.88, 1.2, 0.28); g.fillStyle = C.red; g.fillRect(-0.2, -3.8, 0.4, 0.9); }); }]; };
const string = (x, z, w, h, yaw, colors, seed) => {
  const at = (t) => [-w / 2 + w * t, h - Math.sin(t * Math.PI) * w * 0.07], post = (s) => [[[-0.16, 0], [0.16, 0], [0.12, h + 0.5], [-0.12, h + 0.5]], W.wood(C.trunk), { x: s * w / 2 }];
  const cord = [...Array.from({ length: 41 }, (_, i) => at(i / 40)).map(([a, b]) => [a, b + 0.05]), ...Array.from({ length: 41 }, (_, i) => at(1 - i / 40)).map(([a, b]) => [a, b - 0.05])];
  const m = W.model([post(-1), post(1), [cord, flat(C.ink), { z: 0.05 }], ...colors.map((c, i) => { const [a, b] = at((i + 0.7) / (colors.length + 0.4)); return [...lanternPiece(c), { x: a, y: b, z: 0.12, name: `l${i}` }]; })], h, { x, z, yaw, seed });
  colors.forEach((_, i) => swings.push([m.wheelOn.userData[`l${i}`], i * 0.9 + seed]));
  mark(x - Math.cos(yaw) * w / 2, z + Math.sin(yaw) * w / 2, 1.2); mark(x + Math.cos(yaw) * w / 2, z - Math.sin(yaw) * w / 2, 1.2);
};
string(5.4, -13.2, 13.5, 8.2, 0.1, [C.orange, C.yellow, C.red, C.orange], 660);
string(31.4, -7, 12.5, 7.6, -0.28, [C.yellow, C.red, C.orange], 680);
H.lamp(5, 5, -11.8, 0.9, 11); H.lamp(31, 5, -5.6, 0.8, 11);

/** A folded crane: a body and two wings that turn on its back. */
const crane = (color, seed, k = 1) => {
  const g = new THREE.Group(), make = (pts, paint, i) => makeCard(pts, { paint, paper: H.paper, thickness: 0.07, edgeWidth: 0.05, seed: seed + i, back: 'mirror', folds: [], ...H.cardOpts(...SHOP) });
  const body = make([[-2.5, 1.5], [-0.75, -0.25], [0.2, -0.75], [1.05, -0.2], [2.2, 1.45], [2.85, 1.1], [2.1, 1.85], [0.75, 0.45], [-0.6, 0.45]], folded(color, [[[[-2.5, 1.5], [-0.75, -0.25], [-0.5, 0.45]], -0.15], [[[-0.75, -0.25], [0.2, -0.75], [1.05, -0.2], [0.2, 0.2]], -0.24], [[[2.2, 1.45], [2.85, 1.1], [2.1, 1.85]], C.red]]), 0);
  g.add(body);
  const wings = [-1, 1].map((s, i) => { const wing = make([[-0.85, 0], [0.85, 0], [0.35, 3.1], [-0.35, 2.6]], folded(color, [[[[0, 0], [0.85, 0], [0.35, 3.1]], -0.13]]), 1 + i), hinge = new THREE.Group(); hinge.position.set(0, 0.2, s * 0.06); hinge.add(wing); g.add(hinge); return [hinge, s]; });
  g.scale.setScalar(k);
  g.userData.flap = (a) => wings.forEach(([hinge, s]) => { hinge.rotation.x = s * (1.0 + a); });
  return g;
};
// Four cranes on one round. In 12 seconds, the length of the film, each one takes the place of the next but one.
{
  const [x, z] = SHOP, anchor = W.model([[[[-0.05, 0], [0.05, 0], [0.05, 0.1], [-0.05, 0.1]], flat(C.cream), {}]], 14, { x: x - 3, z: z + 1, yaw: 0, seed: 700 });
  const birds = Array.from({ length: 4 }, (_, i) => { const b = crane(C.cream, 710 + i * 5, 0.92); anchor.wheelOn.add(b); return b; });
  const place = (t) => birds.forEach((b, i) => { const a = -(i / 4 + t / 24) * 6.2832, bob = Math.sin(t * 6.2832 / 6 + i * 1.7); b.position.set(Math.cos(a) * 14, 10.6 + Math.sin(a * 2 + 0.6) * 0.8 + bob * 0.35, Math.sin(a) * 7.4); b.rotation.set(0, Math.atan2(Math.cos(a) * 7.4, Math.sin(a) * 14), 0.08 + bob * 0.05); b.userData.flap(Math.sin(t * 6.2832 / 1.5 + i * 1.3) * 0.42); });
  place(0); H.onStep(place); H.glowing(anchor.group);
}

// boats of folded paper on the river
const boats = [[-1.5, 1.35, C.cream], [4.6, 1.05, C.yellow], [-8.5, 1.2, C.red], [-16, 1.3, C.cream], [-24, 1.2, C.sky]].map(([x, k, color], i) => {
  const hull = [[-2.4, 1.35], [-1.3, 0], [1.3, 0], [2.4, 1.35], [0.85, 0.95], [0, 2.5], [-0.85, 0.95]], z = riverZ(x) + (i % 2 ? 0.7 : -0.3);
  const m = W.model([[hull, folded(color, [[[[-0.85, 0.95], [0, 2.5], [0, 0.6]], -0.08], [[[0.85, 0.95], [0, 2.5], [0, 0.6]], -0.22], [[[-2.4, 1.35], [-1.3, 0], [1.3, 0], [2.4, 1.35], [0, 0.6]], 0.06]]), { name: 'boat' }]], 2.6 * k, { x, z, yaw: i % 2 ? -0.15 : 0.12, scale: k, seed: 740 + i });
  mark(x, z, 2); return [m.wheelOn.userData.boat, i * 1.9];
});

// pinwheels
const wheels = [[11.2, -2.6, 1, C.red, C.yellow], [24.6, -3.2, 1.05, C.blue, C.cream], [27.2, 1.6, 0.85, C.yellow, C.orange], [9.2, 5.2, 0.9, C.sky, C.red]].map(([x, z, k, a, b], i) => {
  const vane = (n) => { const q = n * Math.PI / 2, r = (px, py) => [px * Math.cos(q) - py * Math.sin(q), px * Math.sin(q) + py * Math.cos(q)]; return [r(0, 0), r(1.5, 0.1), r(1.45, 1.25), r(0.35, 0.95)]; };
  const m = W.model([[[[-0.09, 0], [0.09, 0], [0.07, 4], [-0.07, 4]], W.wood(C.trunk), {}]], 5.4 * k, { x, z, yaw: -0.1, scale: k, seed: 780 + i }); mark(x, z, 1.5);
  const pts = lowered((g) => { for (let n = 0; n < 4; n++) D.poly(g, vane(n)); D.ell(g, 0, 0, 0.3, 0.3); }, 4.2, 4.2, 2.1, 'pinwheel');
  const axle = W.wheel(m, pts, (P) => { const { g } = P; P.fill(a); P.felt(0.6); P.draw(() => { g.fillStyle = b; for (let n = 0; n < 4; n++) { const v = vane(n); trace(g, [v[0], v[2], v[3]]); } }); P.layer((q) => { q.beginPath(); q.arc(0, 0, 0.24, 0, 7); q.fill(); }, C.cream, { lip: 0.8 }); }, { at: [0, 3.9, 0.16], middle: [0, 0] });
  return [axle, i];
});
H.onStep((t) => {
  for (const [card, at] of swings) card.rotation.z = Math.sin(t * 6.2832 / 4 + at) * 0.13;
  for (const [boat, at] of boats) { boat.rotation.z = Math.sin(t * 6.2832 / 4 + at) * 0.1; boat.position.y = Math.sin(t * 6.2832 / 3 + at) * 0.1; }
  for (const [axle, i] of wheels) axle.rotation.z = -t * 6.2832 / (i % 2 ? 6 : 4);
});

// stacks of paper: a front with the edges of the sheets, two sides and a top
const stack = (x, z, w, h, d, colors, yaw = 0, seed = 800) => {
  const edge = (P) => { const { box: b } = P, n = Math.max(6, Math.round(h * 4)); P.fill(C.cream); P.felt(0.6); for (let i = 0; i < n; i++) P.layer((q) => q.fillRect(b.x0 - 1, b.y0 + b.h * i / n, b.w + 2, b.h / n * 0.86), colors[i % colors.length], { lip: 0.4, shadow: 0.4 }); };
  const rect = (a, b) => [[-a / 2, 0], [a / 2, 0], [a / 2, b], [-a / 2, b]];
  W.model([[rect(w, h), edge, { z: d / 2 }], [rect(d, h), edge, { x: w / 2, turn: Math.PI / 2 }], [rect(d, h), edge, { x: -w / 2, turn: -Math.PI / 2 }], [rect(w, d), flat(colors[0]), { y: h, z: d / 2, tilt: -Math.PI / 2 }]], h, { x, z, yaw, seed, solid: w / 2 }); mark(x, z, Math.max(w, d) * 0.62);
};
stack(28.6, -14.5, 6, 2.4, 4.5, [C.sky, C.cream, C.blue], -0.3, 800); stack(2.4, 3.6, 4.6, 1.5, 3.4, [C.yellow, C.cream, C.orange], 0.25, 810); stack(-6, -13.5, 6, 3, 4.4, [C.red, C.cream, C.orange], 0.2, 820);
stack(-15, 6, 6, 2, 4.2, [C.sky, C.cream], 0.3, 830); stack(36, 1, 5, 2, 4, [C.red, C.cream], -0.35, 840);

// big sheets of paper behind it all, folded once: the hills of this place
for (const [x, z, w, h, c] of [[-24, -31, 19, 13, C.sky], [-9, -34, 20, 16, '#f0d9a6'], [6, -31, 17, 12, C.orange], [21, -35, 21, 17, C.mint], [37, -31, 19, 13, C.yellow], [51, -34, 19, 15, C.sky], [-37, -34, 19, 15, C.mint], [-2, -26, 11, 7, C.mint], [31, -26, 12, 8, '#f0d9a6'], [13, -26, 12, 8, C.sky], [-16, -25, 11, 8, C.yellow]])
  popup([[-w / 2, 0], [w / 2, 0], [w * 0.06, h]], folded(c, [[[[w * 0.12, 0], [w / 2, 0], [w * 0.06, h]], -0.17], [[[-w * 0.28, 0], [w * 0.12, 0], [w * 0.06, h]], 0.07]]), { x, z, yaw: 0 });
for (const [x, z] of [[24.6, -17.2], [26, -18.4], [23.2, -18.8], [-11.5, -12], [-12.8, -13.2], [10, -18], [8.8, -19]]) { popup(...K.roll(), { x, z, yaw: 0, scale: 1.15 }); mark(x, z, 1); }
for (const [x, z, k] of [[33.8, -14, 1.1], [35.2, -14.8, 1.2], [-1, -17.5, 1.1], [0.6, -18.3, 1.25]]) { popup(...K.pencil(), { x, z, yaw: 0, scale: k }); mark(x, z, 1); }
W.doll();

await W.fill({
  trees: ['fir'], treeAt: 0.56, dress: ['cube', 'peak', 'fanRed', 'peak', 'fanYellow', 'fanBlue', 'cube', 'fanOrange'], small: ['peak', 'cube', 'peak'], most: { fanRed: 2, fanYellow: 2, fanBlue: 2, fanOrange: 2 }, groups: [1, 2], bare: 0.5,
  front: [[-1.05, 5.2, 1.7, 'fir', true], [-0.4, 7, 1.7, 'peak'], [1.2, 7.4, 1.8, 'fanYellow'], [0.35, 8.2, 1.6, 'cube']],
});

export const setOpen = W.start((life) => { life.motes({ count: 26, colors: ['#fff3d6'], size: [0.03, 0.05] }); life.fallers({ count: 26, cut: 'confetti', colors: [C.red, C.yellow, C.cream, C.sky], size: [0.16, 0.26], fall: [0.6, 1], sway: 0.6, land: 4 }); });
