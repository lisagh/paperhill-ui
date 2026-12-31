// The paper coast: a lighthouse on a rocky headland, in grays with one line of vermilion. The Graphite colors' scene.
// See kit.js for where the pieces come from (xikhar/papercraft, MIT).
import { createScene, EX, P2 } from './kit.js';

const C = {
  ground: '#dcdedd', wash: '#cbcfcf', washLight: '#eceded', path: '#f3f2ee', pathEdge: '#ffffff', sand: '#e9e7e0', sea: '#8b9ba8', deep: '#5d7182', foam: '#fbfcfc',
  grass: '#8c968c', grassB: '#a5ada2', hill: '#9aa3a8', trunk: '#5d5a58', wall: '#f7f6f2', roof: '#4d545c', chimney: '#7c848b', window: '#ffcf70', door: '#d2492a', stone: '#868e95', wood: '#8f8478', ink: '#23282d', red: '#d2492a', trim: '#5c656d', pine: '#5c6b68',
};
const pathX = (z) => 11 + z * 0.42 + Math.sin(z * 0.16 + 0.6) * 1.8;
const SHORE = P2.pathLine([[-12, 46], [-7, 30], [-5, 19], [-1.5, 10], [-4, 3], [1, -3], [-0.5, -9], [2, -15], [8, -20.5], [17, -21], [25, -18], [33, -21], [46, -19], [76, -25]]).pts;
const SEA = [...SHORE, [78, -66], [-70, -66], [-70, 46]];
const inside = (x, z) => { let c = false; for (let i = 0, j = SEA.length - 1; i < SEA.length; j = i++) { const [xi, zi] = SEA[i], [xj, zj] = SEA[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
const dry = (x, z, m = 0) => !inside(x, z) && SHORE.every(([sx, sz], i) => i % 2 || Math.hypot(x - sx, z - sz) > 1.5 + m);
const HERO = [pathX(3.4) + 0.2, 3.4], LIGHT = [9, -11.5];

const W = createScene({
  C, heroAt: HERO, subject: [LIGHT[0] - 1, -10], pathX, dry, figure: { jacket: '#c9462a', hat: '#f0eee8', trousers: '#3b434b' },
  stock: '#f4f4f1', view: { pitch: 47, dist: 62, target: [11, 1.5, -8.6], subjectY: 0.42 },
  light: { key: '#fff4e6', keyIntensity: 2.7, fill: '#d9e1e8', fillIntensity: 0.9, sky: '#f0f3f5', ground: '#8d949a', skyIntensity: 0.55, leak: '#6b747c' },
  lens: { haze: '#d5dadd', tint: [1.0, 1.0, 1.005], saturation: 0.98, greenDesat: 0, exposure: 0.8, contrast: 1.13, focusBand: 0.42 },
});
const { H, K, D, popup, mark, group, between, rough, mound } = W;

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.washLight, C.wash, C.washLight]);
  torn(band(pathX, (z) => 1.15 + Math.sin(z * 0.5) * 0.12), C.path, C.pathEdge); ribbon(pathX, 0.5, P2.rgba('#d3d1ca', 0.7), undefined, undefined, 0.2);
  drifts((x, y) => { const l = 4 + rnd() * 6; g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#9aa19c' : '#ffffff', 0.6); g.lineWidth = 1.5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 3, y); g.lineTo(x + k * 5, y - l); g.stroke(); } });
  // the sea: sand, then torn sheets, each a little further out and a little darker
  const line = SHORE.map(([x, z]) => [x + (rnd() - 0.5) * 0.3, z + (rnd() - 0.5) * 0.3]);
  const along = (reach, color) => { g.strokeStyle = color; g.lineWidth = reach * 2 * ppu; g.beginPath(); line.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.stroke(); };
  g.lineCap = g.lineJoin = 'round'; along(1.5, C.foam); along(1.38, C.sand);
  torn(SEA, C.deep, C.foam);
  g.save(); g.beginPath(); SEA.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.clip();
  for (const [reach, color, edge] of [[14, P2.shade(C.deep, 0.1), 0.25], [9, P2.shade(C.sea, -0.06), 0.35], [5, P2.shade(C.sea, 0.06), 0.6], [2.2, P2.shade(C.sea, 0.2), 0.95]]) { along(reach + 0.13, P2.rgba(C.foam, edge)); along(reach, color); }
  along(0.5, C.foam); g.restore();
  g.lineCap = 'round';
  for (let k = 0; k < 520; k++) { const x = -46 + rnd() * 100, z = -52 + rnd() * 88; if (!inside(x, z) || dry(x, z, 1)) continue; if (SHORE.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 2.4)) continue;
    const l = 0.5 + rnd() * 0.9; g.strokeStyle = P2.rgba(C.foam, 0.35 + rnd() * 0.35); g.lineWidth = 2.6; g.beginPath(); g.moveTo(X(x - l), Z(z)); g.quadraticCurveTo(X(x - l / 2), Z(z - 0.28), X(x), Z(z)); g.quadraticCurveTo(X(x + l / 2), Z(z - 0.28), X(x + l), Z(z)); g.stroke(); }
});

const stock = { ...K };
Object.assign(K, {
  grass: () => stock.tuft(C.grass, between(1.6, 2.4), '#d9dcd6'), grassB: () => stock.tuft(C.grassB, between(1.3, 2), '#e4e5e0'),
  bush: () => stock.bush(C.grass, { flowers: false, motifs: false, inner: '#ccd1cb' }),
  buoy: () => [P2.fromDrawing((g) => { D.poly(g, [[-0.5, 0], [0.5, 0], [0.22, 1.3], [-0.22, 1.3]]); D.ell(g, 0, 1.5, 0.2, 0.2); }, { w: 1.1, h: 1.8, name: 'buoy' }), (P) => { const { box, g } = P; P.fill(C.red); P.felt(0.7); P.draw(() => { g.fillStyle = '#f7f6f2'; g.fillRect(box.x0 - 1, box.y0 + box.h * 0.32, box.w + 2, box.h * 0.2); }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 }); }],
  net: () => [P2.fromDrawing((g) => { D.rect(g, -1.4, 0, 0.14, 1.9); D.rect(g, 1.26, 0, 0.14, 1.9); D.rect(g, -1.4, 0.5, 2.8, 1.2); }, { w: 3, h: 2, name: 'net' }), (P) => { const { box, g } = P; P.fill('#c9ccca'); P.draw(() => { g.strokeStyle = P2.rgba(C.ink, 0.5); g.lineWidth = 0.03; for (let x = box.x0 - 2; x < box.x1 + 2; x += 0.24) { g.beginPath(); g.moveTo(x, box.y0); g.lineTo(x + 1.9, box.y1); g.moveTo(x + 1.9, box.y0); g.lineTo(x, box.y1); g.stroke(); } }); }],
});

// the lighthouse: eight folded sides, one band of vermilion, a gallery, a lit lantern
{
  const [x, z] = LIGHT, face = (i) => (P) => { const { box, g } = P; P.gradient('#ffffff', '#e6e6e2', 0.4); P.felt(0.9);
    P.layer((q) => q.fillRect(box.x0 - 1, box.y0 + box.h * 0.4, box.w + 2, box.h * 0.2), C.red, { lip: 0.8 });
    P.layer((q) => q.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, box.h * 0.055 + 1), C.stone, { lip: 0.8 });
    if (i === 4) { P.layer((q) => { q.fillRect(-0.46, box.y0 + box.h * 0.055, 0.92, 1.5); q.beginPath(); q.arc(0, box.y0 + box.h * 0.055 + 1.5, 0.46, 0, 7); q.fill(); }, C.roof, { lip: 0.9 }); }
    if (i === 3 || i === 4) for (const t of i === 3 ? [0.24, 0.7] : [0.8]) { P.layer((q) => q.fillRect(-0.3, box.y0 + box.h * t, 0.6, 0.85), C.roof, { lip: 0.8 }); const pane = (q) => q.fillRect(-0.18, box.y0 + box.h * t + 0.13, 0.36, 0.6); P.draw(() => { g.fillStyle = C.window; pane(g); }); P.glow(pane); }
    P.innerShade(C.ink, { alpha: 0.22, blurPx: 9 }); };
  const rail = () => (P) => { const { box, g } = P; P.fill(C.roof); P.draw(() => { g.fillStyle = P2.rgba('#ffffff', 0.35); for (let q = box.x0 + 0.12; q < box.x1; q += 0.24) g.fillRect(q, box.y0 + box.h * 0.35, 0.05, box.h * 0.5); }); };
  const lit = () => (P) => { const { box, g } = P, pane = (q) => q.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.08, box.w * 0.76, box.h * 0.84); P.fill(C.roof); P.draw(() => { g.fillStyle = '#ffd982'; pane(g); }); P.glow(pane); };
  const cap = () => (P) => { P.gradient(P2.shade(C.red, 0.06), P2.shade(C.red, -0.12), 0.4); P.felt(0.8); P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 }); };
  const base = 0;
  W.model([...W.tower(2.15, 1.35, 9.6, base, face), ...W.tower(1.85, 1.85, 0.75, 9.55, rail), ...W.tower(1.05, 1.05, 1.5, 9.7, lit), ...W.tower(1.45, 0.05, 1.35, 11.1, cap)], 12.5, { x, z, yaw: -0.18, seed: 520, solid: 2.6 });
  mark(x, z, 3.6); H.lamp(x, 10.5, z + 1.5, 0.8, 12);
  // the rocks it stands on
  const rock = (rx, rz, k, yaw = 0) => { popup(...K.rock(), { x: rx, z: rz, yaw, scale: k }); mark(rx, rz, 1.6 * k); };
  for (const [rx, rz, k, yaw] of [[-3.3, 1.6, 1.15, 0.3], [3.4, 1.9, 1.05, -0.25], [-4.6, -1, 1.35, 0.2], [4.6, -0.8, 1.4, -0.15], [0.3, -3, 1.7, 0]]) rock(x + rx, z + rz, k, yaw);
}
{ const x = pathX(-7) + 9.6, z = -7; W.house(x, z, { w: 5.2, d: 4, wallH: 3.2, roofH: 2.5, yaw: -0.35, seed: 71 }); group(x - 0.8, z + 4.8, ['barrel', 'net'], 0.62); mark(x, z + 4.6, 1.8); }
{ const x = 27, z = -13; W.house(x, z, { w: 4.2, d: 3.6, wallH: 2.9, roofH: 2.2, roof: '#6b747c', yaw: -0.1, seed: 79, windows: 1 }); }
W.jetty(-5.2, 4.2, 7, 2, 0.12);
// rocks along the water, in the water, and boats
for (const [x, z, k] of [[-2.4, 8.6, 1], [0.6, -4.8, 0.9], [-1.4, -8.8, 1.1], [0.2, -13.4, 1.1], [-8, -14, 1.3], [-10.6, -12.8, 0.8], [-4.8, 14, 1.2], [-9.2, 16.6, 1], [15, -23, 1.3], [-14.6, 7.6, 0.9], [23, -20, 1.2]]) { popup(...K.rock(), { x, z, yaw: between(-0.3, 0.3), scale: k }); mark(x, z, 1.4 * k); }
for (const [x, z, k, sail, yaw] of [[-9.6, -4.4, 2.5, C.red, 0.2], [-17, -17, 2.7, '#f7f6f2', -0.2], [-3, -29, 2.8, '#f7f6f2', 0.15], [-16.5, 1.6, 2.1, '#f7f6f2', 0.25], [14, -35, 3, '#e3e5e4', 0]]) popup(...K.boat(sail, C.roof), { x, z, yaw, scale: k, sway: 0.7 });
popup(...K.buoy(), { x: -6.6, z: -9.4, sway: 0.7, scale: 0.95 });
for (const [x, z] of [[pathX(-1) + 3, -1], [pathX(4) - 3.4, 5.4]]) { popup(...K.fence(), { x, z, yaw: -0.4 }); mark(x, z, 2.6); }
popup(...K.bench(), { x: pathX(8) - 3.6, z: 9, yaw: 0.35 }); mark(pathX(8) - 3.6, 9, 2.2);
popup(...K.sign(), { x: pathX(-3.4) - 2.3, z: -3.4, yaw: 0.3 }); mark(pathX(-3.4) - 2.3, -3.4, 1.4);
for (const [x, z, k] of [[-36, -40, 2.2], [40, -42, 2.6], [-14, -46, 1.9]]) W.hillock(x, z, { w: 7 * k, h: 3 * k, n: 3, col: P2.shade(C.hill, 0.14), accent: '#ffffff', lean: 0.1 });
for (const [x, z, k] of [[29, -2, 1], [23, 5, 0.9], [35, -7, 1.2]]) W.hillock(x, z, { w: 4.4 * k, h: 3 * k, n: 3, col: C.stone, accent: '#e8eaea', yaw: -0.2 });
W.doll();

await W.fill({
  dress: ['grass', 'grass', 'grassB', 'rock', 'bush', 'rock'], small: ['grassB', 'grass', 'grassB', 'rock'], most: { rock: 12 },
  front: [[-0.5, 6.7, 1.8, 'grass'], [1.05, 7.2, 1.8, 'bush'], [0.3, 8.2, 1.6, 'grass']],
});

export const setOpen = W.start((life) => {
  life.flock({ size: 5, height: 4, every: 11, cross: 13, colors: ['#ffffff', '#f1f2f1'] });
  life.puffs({ at: W.life.chimneys, colors: ['#fbfbfa', '#e4e6e6'] });
  life.cloudShadows({ count: 5 });
});
