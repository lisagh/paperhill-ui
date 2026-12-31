// The paper lavender fields: rows of lavender, a windmill whose sails turn, and coral roofs. The Berry colors' scene.
// See kit.js for where the pieces come from (xikhar/papercraft, MIT).
import { createScene, EX, P2 } from './kit.js';

const C = {
  ground: '#e8e2ea', wash: '#dad0e2', washLight: '#f3eeee', path: '#f8ead9', pathEdge: '#fff8ef', soil: '#cfc3da', leaf: '#8a9a78', lavender: '#6d50bd', lavenderB: '#8d70d2', bloom: '#b59af0',
  bush: '#a58fc6', hill: '#a996d2', tree: '#8b9b6e', plum: '#8b5fa6', coral: '#e8674f', trunk: '#6a4a52', wall: '#fbf3ea', roof: '#e0644e', window: '#ffd27a', door: '#5a41ad', stone: '#a49bb8', wood: '#b07a5c', ink: '#2a1c44', trim: '#7b67b8', berry: '#e8674f',
};
const pathX = (z) => 8 + z * 0.55 + Math.sin(z * 0.15 + 0.9) * 2.1 + Math.sin(z * 0.24) * 1.2;
const HERO = [pathX(3) + 0.2, 3], MILL = [16.5, -10.5];
// the fields: x0, x1 at the front edge, z0 (back) to z1 (front); the rows lean with the path
const FIELDS = [{ x: -17, w: 17.5, z0: -14, z1: 1.5 }, { x: 15.6, w: 19, z0: -4.6, z1: 8 }, { x: -13, w: 15.5, z0: 7.6, z1: 15 }, { x: 22, w: 22, z0: -22, z1: -13.5 }, { x: -30, w: 24, z0: -34, z1: -19 }];
const ROW = 1.75, at = (f, u, z) => [f.x + u * f.w + (z - f.z1) * 0.5, z];

const W = createScene({
  C, heroAt: HERO, subject: [MILL[0] - 3.5, -6], pathX, figure: { jacket: '#5a41ad', hat: '#f2b3c0', trousers: '#6a4a52' },
  stock: '#f8f1f3',
  light: { key: '#ffe9d2', keyIntensity: 2.8, fill: '#dcd3f2', fillIntensity: 0.9, sky: '#f6ecf6', ground: '#9484ac', skyIntensity: 0.55, leak: '#6f6088' },
  lens: { haze: '#dccfe8', tint: [1.01, 0.995, 1.015], saturation: 1.0, greenDesat: 0, exposure: 0.81, contrast: 1.12, focusBand: 0.42 },
});
const { H, K, D, popup, mark, group, between, rough, mound, rnd: roll } = W;

H.printGround(({ g, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.washLight, C.wash, C.washLight, '#e2e0d2']);
  drifts((x, y) => { const l = 4 + rnd() * 6; g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#9a86bd' : '#fff6fa', 0.6); g.lineWidth = 1.5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 3, y); g.lineTo(x + k * 5, y - l); g.stroke(); } });
  for (const f of FIELDS) {
    torn([at(f, -0.03, f.z0 - 1.2), at(f, 1.03, f.z0 - 1.2), at(f, 1.03, f.z1 + 0.9), at(f, -0.03, f.z1 + 0.9)], C.soil, '#f3eaf4');
    g.lineCap = 'round';
    for (let z = f.z1; z > f.z0; z -= ROW) { const [ax, az] = at(f, 0.01, z), [bx] = at(f, 0.99, z); g.strokeStyle = P2.rgba('#7f68ae', 0.55); g.lineWidth = Math.abs(Z(z + 0.42) - Z(z)); g.beginPath(); g.moveTo(X(ax), Z(az)); g.lineTo(X(bx), Z(az)); g.stroke(); }
  }
  torn(band(pathX, (z) => 1.2 + Math.sin(z * 0.5) * 0.14), C.path, C.pathEdge); ribbon(pathX, 0.5, P2.rgba('#e4cdb8', 0.65), undefined, undefined, 0.2);
});

// one stretch of a lavender row: a low hedge of stems with flower spikes on top
const hedge = (w) => { const n = Math.round(w / 0.42), spikes = Array.from({ length: n }, (_, i) => [-w / 2 + (i + 0.5) * w / n + (roll() - 0.5) * 0.1, 1.25 + roll() * 0.42]);
  return [P2.fromDrawing((g) => { D.rect(g, -w / 2, 0, w, 0.85, 0.2); for (const [x, h] of spikes) D.ell(g, x, h - 0.42, 0.2, 0.46); }, { w: w + 0.3, h: 1.9, name: 'lavender' }),
    (P) => { const { box, g } = P; P.gradient(C.lavenderB, C.leaf, 0.1); P.felt(0.8);
      P.layer((q) => q.fillRect(box.x0 - 1, -1, box.w + 2, 1.72), C.leaf, { lip: 0.6 });
      P.layer((q) => { for (const [x, h] of spikes) { q.beginPath(); q.ellipse(x, h - 0.4, 0.17, 0.4, 0, 0, 7); q.fill(); } }, C.lavender, { lip: 0.7 });
      P.draw(() => { g.fillStyle = C.bloom; for (const [x, h] of spikes) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + (k % 2 ? 0.05 : -0.05), h - 0.66 + k * 0.2, 0.055, 0.075, 0, 0, 7); g.fill(); }
        g.strokeStyle = P2.rgba('#eef0d8', 0.6); g.lineWidth = 0.035; for (const [x] of spikes) { g.beginPath(); g.moveTo(x, 0.08); g.lineTo(x, 0.55); g.stroke(); } });
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 7 }); }]; };
const stock = { ...K };
Object.assign(K, {
  lavender: () => hedge(between(1.8, 2.6)), bush: () => stock.bush(C.bush, { inner: '#e9dcf2' }), tuft: () => stock.tuft('#9a8cc0', between(1.6, 2.2), '#ece4f3'), leafy: () => stock.tuft(C.leaf, between(1.6, 2.2)),
  olive: () => stock.tree(C.tree, ['#f1ecd0', '#6d7f58']), plum: () => stock.tree(C.plum, ['#f3c9d4', '#6b4590']),
  cypress: () => { const h = between(6.4, 8.6); return [rough(P2.fromDrawing((g) => { D.rect(g, -0.16, 0, 0.32, 1); D.ell(g, 0, h * 0.5, h * 0.13, h * 0.44); D.ell(g, 0, h * 0.36, h * 0.15, h * 0.28); }, { w: h * 0.34, h: h * 0.98, name: 'cypress' })), EX.paintBush({ leaf: '#6f7f5e' }, { bands: 1, motifs: false, grass: false })]; },
  basket: () => [P2.fromDrawing((g) => { D.poly(g, [[-0.8, 0.9], [0.8, 0.9], [0.62, 0], [-0.62, 0]]); for (const x of [-0.55, -0.2, 0.15, 0.5]) D.ell(g, x, 1.2, 0.2, 0.5); }, { w: 1.8, h: 1.8, name: 'basket' }), (P) => { const { box, g } = P; P.fill(C.lavenderB); P.felt(0.8); P.layer((q) => q.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.9), '#c99a6c', { lip: 0.8 }); P.draw(() => { g.fillStyle = P2.rgba('#7a5236', 0.5); for (let k = 0; k < 4; k++) g.fillRect(box.x0, 0.14 + k * 0.2, box.w, 0.05); }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 }); }],
});

// the windmill: eight folded sides, a coral cap, and four sails that turn
let turning;
{
  const [x, z] = MILL, face = (i) => (P) => { const { box, g } = P; P.gradient('#fffaf2', '#efe2dc', 0.4); P.felt(0.9);
    P.layer((q) => q.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 0.55 + 1), C.stone, { lip: 0.8 });
    if (i === 4) P.layer((q) => { q.fillRect(-0.55, 0.5, 1.1, 1.5); q.beginPath(); q.arc(0, 2, 0.55, 0, 7); q.fill(); }, C.door, { lip: 0.9 });
    if (i === 3 || i === 4) { const y = i === 3 ? 2.6 : 3.9; P.layer((q) => q.fillRect(-0.38, y, 0.76, 0.95), C.coral, { lip: 0.8 }); const pane = (q) => q.fillRect(-0.24, y + 0.14, 0.48, 0.67); P.draw(() => { g.fillStyle = C.window; pane(g); }); P.glow(pane); }
    P.innerShade(C.ink, { alpha: 0.2, blurPx: 9 }); };
  const cap = () => (P) => { P.gradient(P2.shade(C.coral, 0.06), P2.shade(C.coral, -0.1), 0.4); P.felt(0.8); P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 }); };
  const L = 4.7, sails = P2.fromDrawing((g) => { for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, c = Math.cos(a), s = Math.sin(a), p = (u, v) => [L + 0.1 + c * u - s * v, L + 0.1 + s * u + c * v]; D.poly(g, [p(0, -0.13), p(L, -0.13), p(L, 0.13), p(0, 0.13)]); D.poly(g, [p(1.05, 0.05), p(L, 0.05), p(L, 1.3), p(1.05, 1.0)]); } D.ell(g, L + 0.1, L + 0.1, 0.42, 0.42); }, { w: 4 * L + 0.8, h: 2 * L + 0.4, name: 'sails' });
  const print = (P) => { const { g } = P; P.fill('#fff6ea'); P.felt(0.7); P.draw(() => { g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4, c = Math.cos(a), s = Math.sin(a), line = (u, v, u2, v2, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(L + 0.1 + c * u - s * v, L + 0.1 + s * u + c * v); g.lineTo(L + 0.1 + c * u2 - s * v2, L + 0.1 + s * u2 + c * v2); g.stroke(); };
    g.strokeStyle = C.wood; line(0, 0, L, 0, 0.24); g.strokeStyle = P2.rgba(C.wood, 0.8); line(1.1, 0.55, L, 0.66, 0.06); for (let u = 1.2; u < L; u += 0.58) line(u, 0.05, u, 1.25, 0.06); }
    g.fillStyle = C.coral; g.beginPath(); g.arc(L + 0.1, L + 0.1, 0.42, 0, 7); g.fill(); }); };
  // The sails turn about their middle, so their outline is moved to sit around it.
  const node = W.model([...W.tower(2.35, 1.6, 6.8, 0, face), ...W.tower(2.0, 0.05, 2.1, 6.7, cap)], 12.4, { x, z, yaw: -0.3, seed: 540, solid: 2.8 });
  turning = W.wheel(node, sails, print, { at: [0, 6.9, 2.35], middle: [L + 0.1, L + 0.1] });
  mark(x, z, 4.4); H.lamp(x, 2.4, z + 3.4, 0.7, 10);
  group(x - 3.6, z + 3.8, ['basket', 'barrel'], 0.62); mark(x - 3.6, z + 3.8, 1.8);
}
{ const x = pathX(-12) + 5.2, z = -13.5; W.house(x, z, { w: 5.2, d: 4.2, wallH: 3.4, roofH: 2.6, yaw: -0.15, seed: 71 }); }
{ const x = pathX(-21) + 6, z = -23; W.house(x, z, { w: 4.6, d: 3.8, wallH: 3.2, roofH: 2.4, roof: '#d9808a', yaw: 0.15, seed: 79, windows: 1 }); }
// the rows, cut in stretches so they follow the ground
for (const f of FIELDS) {
  for (let z = f.z1; z > f.z0; z -= ROW) for (let u = 0; u < f.w; u += 2.9) { const [x] = at(f, (u + 1.45) / f.w, z); if (u + 2.7 > f.w || W.pathDist(x, z) < 3 || !H.inFrame(x, z, 0.14, 3) || Math.hypot(x - MILL[0], z - MILL[1]) < 4.6 || !W.free(x, z, 0)) continue; popup(...hedge(2.7), { x, z, yaw: 0, sway: 0.25 }); W.life.flowers.push([x, z]); }
  for (let z = f.z1; z > f.z0 - 1; z -= 2) for (let u = 0; u <= 1; u += 0.12) mark(...at(f, u, z), 1.6);
}
popup(...K.bench(), { x: pathX(7) + 3, z: 10.4, yaw: -0.3 }); mark(pathX(7) + 3, 10.4, 2.2);
popup(...K.sign(), { x: pathX(-2) + 2.4, z: -2, yaw: -0.3 }); mark(pathX(-2) + 2.4, -2, 1.4);
popup(...K.basket(), { x: HERO[0] + 2.7, z: 3.9, yaw: -0.2, scale: 0.9 }); mark(HERO[0] + 2.7, 3.9, 1.4);
for (const [x, z, k] of [[30, -34, 2.4], [2, -42, 2.7], [-34, -42, 2.4], [50, -30, 2]]) W.hillock(x, z, { w: 6.6 * k, h: 3.2 * k, n: 3, col: P2.shade(C.hill, 0.14), accent: '#fbeef4', yaw: -0.05, lean: 0.08 });
for (const [x, z] of [[24.5, -9], [27.5, -10.5], [30.5, -9.4], [-1.6, -17], [21.5, -26]]) { popup(...K.cypress(), { x, z, cross: true, sway: 0.5 }); mark(x, z, 1.4); }
W.doll();

await W.fill({
  trees: ['olive', 'olive', 'plum', 'olive'], treeAt: 0.45, dress: ['bush', 'lavender', 'tuft', 'leafy', 'rock', 'tuft'], small: ['tuft', 'leafy', 'lavender', 'tuft'], most: { rock: 5 },
  front: [[-1.05, 5.2, 1.7, 'plum', true], [-0.4, 6.8, 1.7, 'lavender'], [1.05, 7.2, 1.7, 'olive', true], [0.3, 8.2, 1.6, 'tuft']],
});

H.onStep((t, dt) => { turning.rotation.z -= dt * Math.PI / 12; });   // a quarter turn in 6 seconds: the film's loop ends as it began
export const setOpen = W.start((life) => {
  life.flyers({ count: 16, colors: ['#fff6ea', '#ffd27a'], size: 0.25, anchors: W.life.flowers.filter((_, i) => i % 9 === 0) });
  life.motes({ count: 40, colors: ['#fff3e4', '#e6d8fb'], size: [0.05, 0.09] });
  life.flock({ size: 4, height: 3.8, colors: ['#ffffff', '#f6e9ee'] });
  life.puffs({ at: W.life.chimneys, colors: ['#fffaf6', '#efe2ee'] });
  life.cloudShadows({ count: 4 });
});
