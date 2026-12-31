// The paper camp: tents that glow, a fire and a moonlit lake. The Night colors' scene.
// See kit.js for where the pieces come from (xikhar/papercraft, MIT).
import { createScene, EX, P2, MOODS } from './kit.js';

const C = {
  ground: '#6f8f97', wash: '#5b7c88', washLight: '#87a5a8', path: '#b9b79f', pathEdge: '#d9d4bc', water: '#3c6c86', deep: '#234a66', foam: '#cfe4ea', moon: '#fdf6dc',
  pine: '#2f5c5e', pineB: '#3d6f6a', bush: '#4b7a72', fern: '#477068', hill: '#557a8c', trunk: '#4e4038', wall: '#c9a27c', roof: '#44677a', window: '#ffc65c', door: '#7a4a34', stone: '#8297a3', wood: '#94694a', ink: '#14222b',
  tent: '#e8a64a', tentB: '#c9573a', tentC: '#4f9a92',
};
const pathX = (z) => 9 + z * 0.6 + Math.sin(z * 0.15 + 0.7) * 2 + Math.sin(z * 0.22) * 1.3;
const LAKE = { x: -4.4, z: -9.6, rx: 9.6, rz: 6 };
const ring = (k) => Array.from({ length: 56 }, (_, i) => { const a = i / 56 * Math.PI * 2, w = 1 + 0.08 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2); return [LAKE.x + Math.cos(a) * LAKE.rx * k * w, LAKE.z + Math.sin(a) * LAKE.rz * k * w]; });
const HERO = [pathX(4.4) + 0.2, 4.4], FIRE = [15.6, -2.6];

const W = createScene({
  C, heroAt: HERO, subject: [9.5, -5], pathX, dry: (x, z, m = 0) => ((x - LAKE.x) / (LAKE.rx * 1.12 + m)) ** 2 + ((z - LAKE.z) / (LAKE.rz * 1.15 + m)) ** 2 > 1, figure: { jacket: '#c9573a', hat: '#f0bd55', trousers: '#3a4f5a' },
  stock: '#eef0ea', mood: 'night',
  moods: { night: { ...MOODS.night, key: '#d2e2f4', fill: '#7fa3bd', sky: '#3a6684', skyG: '#22323c', leak: '#1f4a60', post: { ...MOODS.night.post, saturation: 0.98, haze: '#10293a', vignetteColor: '#0a161e', shadowTint: '#12303f' } } },
  light: { key: '#fff1de', keyIntensity: 2.6, fill: '#bcd0ea', fillIntensity: 0.9, sky: '#dfe9f5', ground: '#67808e', skyIntensity: 0.55, leak: '#3b5a7a' },
  lens: { haze: '#8fa9b8', saturation: 1.0, greenDesat: 0, exposure: 0.85, contrast: 1.1, focusBand: 0.42 },
});
const { H, K, D, popup, mark, group, between } = W;

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.wash, C.washLight, C.wash, C.washLight]);
  drifts((x, y) => { const l = 4 + rnd() * 6; g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#3f626c' : '#a9c2bd', 0.6); g.lineWidth = 1.5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 3, y); g.lineTo(x + k * 5, y - l); g.stroke(); } });
  torn(band(pathX, (z) => 1.15 + Math.sin(z * 0.5) * 0.14), C.path, C.pathEdge); ribbon(pathX, 0.5, P2.rgba('#97967f', 0.6), undefined, undefined, 0.2);
  torn(ring(1.12), '#a8b8ae', C.foam); torn(ring(1), C.water, P2.rgba(C.foam, 0.7)); torn(ring(0.72), P2.rgba(C.deep, 0.6), 'rgba(0,0,0,0)');
  // the moon and a few stars on the water
  const mx = LAKE.x + 1.6, mz = LAKE.z - 0.4;
  g.fillStyle = P2.rgba(C.moon, 0.16); g.beginPath(); g.ellipse(X(mx), Z(mz), 2.5 * ppu, 2.2 * ppu, 0, 0, 7); g.fill();
  g.fillStyle = C.moon; g.beginPath(); g.ellipse(X(mx), Z(mz), 1.45 * ppu, 1.3 * ppu, 0, 0, 7); g.fill();
  g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { const w = (1.5 - Math.abs(k - 2) * 0.12) * (0.4 + rnd() * 0.6), z = mz + 1.6 + k * 0.33; g.strokeStyle = P2.rgba(C.moon, 0.85 - k * 0.08); g.lineWidth = 0.13 * ppu; g.beginPath(); g.moveTo(X(mx - w + (rnd() - 0.5) * 0.5), Z(z)); g.lineTo(X(mx + w), Z(z)); g.stroke(); }
  for (let k = 0; k < 34; k++) { const a = rnd() * 6.28, q = Math.sqrt(rnd()) * 0.86, x = LAKE.x + Math.cos(a) * LAKE.rx * q, z = LAKE.z + Math.sin(a) * LAKE.rz * q; if (Math.hypot(x - mx, z - mz) < 3) continue; g.fillStyle = P2.rgba(C.moon, 0.8); g.beginPath(); g.arc(X(x), Z(z), (0.04 + rnd() * 0.06) * ppu, 0, 7); g.fill(); }
  for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, q = 0.45 + rnd() * 0.45, x = LAKE.x + Math.cos(a) * LAKE.rx * q, z = LAKE.z + Math.sin(a) * LAKE.rz * q, l = 0.4 + rnd() * 0.7; g.strokeStyle = P2.rgba(C.foam, 0.4); g.lineWidth = 2.4; g.beginPath(); g.moveTo(X(x - l), Z(z)); g.lineTo(X(x + l), Z(z)); g.stroke(); }
  // trodden earth around the fire
  torn(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283, w = 1 + 0.07 * Math.sin(a * 4); return [FIRE[0] + Math.cos(a) * 3.9 * w, FIRE[1] + Math.sin(a) * 2.9 * w]; }), '#a9a78f', C.pathEdge);
});

const stock = { ...K };
Object.assign(K, {
  dark: () => stock.pine(C.pine), light: () => stock.pine(C.pineB), bush: () => stock.bush(C.bush, { inner: '#8fb0a4' }), fern: () => stock.tuft(C.fern, between(1.8, 2.5), '#86a79c'), fox: () => EX.critter.fox(2.3),
  lantern: () => stock.lamp(),
  pot: () => [P2.fromDrawing((g) => { D.rect(g, -0.6, 0.15, 1.2, 0.9, 0.2); D.rect(g, -0.7, 0.9, 1.4, 0.16, 0.05); D.rect(g, -0.12, 1.02, 0.24, 0.2); D.rect(g, -0.5, 0, 0.16, 0.3); D.rect(g, 0.34, 0, 0.16, 0.3); }, { w: 1.5, h: 1.3, name: 'pot' }), EX.paintRock({ stone: '#6d7f8a', ink: C.ink })],
});

// a tent: two slopes that lean on each other and a lit front with an open flap
const tent = (x, z, color, { w = 5, h = 4, d = 5.4, yaw = 0, seed = 600 } = {}) => {
  const slope = Math.hypot(w / 2, h), lean = Math.atan2(w / 2, h), side = [[-d / 2, 0], [d / 2, 0], [d / 2, slope + 0.1], [-d / 2, slope + 0.1]];
  const cloth = (P) => { const { box } = P; P.gradient(P2.shade(color, 0.1), P2.shade(color, -0.14), 0.4); P.felt(0.9); P.layer((q) => q.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.35), P2.shade(color, -0.24), { lip: 0.8 }); P.layer((q) => q.fillRect(box.x0 - 1, box.y1 - 0.5, box.w + 2, 1), '#f3e6c8', { lip: 0.7 }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 8 }); };
  const front = (P) => { const { g } = P, open = (q) => { q.beginPath(); q.moveTo(-w * 0.2, 0.1); q.lineTo(w * 0.2, 0.1); q.lineTo(0, h * 0.74); q.fill(); }; P.gradient(P2.shade(color, 0.2), P2.shade(color, 0.02), 0.5); P.felt(0.9);
    P.draw(() => { g.fillStyle = '#ffd27a'; open(g); }); P.glow((q) => { open(q); const v = q.fillStyle; q.fillStyle = 'rgba(255,255,255,0.32)'; q.beginPath(); q.moveTo(-w / 2, 0); q.lineTo(w / 2, 0); q.lineTo(0, h); q.fill(); q.fillStyle = v; });
    P.layer((q) => { q.beginPath(); q.moveTo(w * 0.2, 0.08); q.lineTo(w * 0.36, 0.08); q.lineTo(0, h * 0.76); q.fill(); }, P2.shade(color, -0.16), { lip: 0.8 }); P.innerShade(C.ink, { alpha: 0.2, blurPx: 7 }); };
  const parts = [[[[-w / 2, 0], [w / 2, 0], [0, h]], front, { z: d / 2 }]];
  for (const s of [-1, 1]) parts.push([s > 0 ? side : side, cloth, { x: s * w / 2, turn: s * Math.PI / 2, tilt: -lean }]);
  W.model(parts, h, { x, z, yaw, seed, solid: w * 0.55 }); mark(x, z, w * 0.78);
  H.lamp(x + Math.sin(yaw) * (d / 2 + 1), 1.5, z + Math.cos(yaw) * (d / 2 + 1), 0.8, 9);
};
tent(9.6, -9.4, C.tent, { yaw: 0.32, seed: 600 });
tent(20.6, -8.6, C.tentB, { yaw: -0.42, seed: 610 });
tent(25.4, 0.6, C.tentC, { w: 4.4, h: 3.5, d: 4.8, yaw: -0.75, seed: 620 });
// the fire: crossed logs, three flames, a ring of stones and logs to sit on
{
  const [x, z] = FIRE, flame = (k, color, bright) => [P2.fromDrawing((g) => { D.poly(g, [[-0.62 * k, 0.1], [-0.72 * k, 0.8 * k], [-0.36 * k, 1.3 * k], [-0.3 * k, 0.95 * k], [0, 2.3 * k], [0.28 * k, 1.1 * k], [0.46 * k, 1.5 * k], [0.7 * k, 0.75 * k], [0.55 * k, 0.1]]); }, { w: 1.6 * k, h: 2.4 * k, name: 'flame' }), (P) => { P.fill(color); P.glow((q) => { q.fillStyle = bright; q.fillRect(-9, -9, 18, 18); }); }];
  for (const [k, color, bright, dz] of [[1.2, '#d9441f', '#3a3a3a', -0.18], [0.84, '#ff8a2a', '#707070', 0], [0.5, '#ffe08a', '#ffffff', 0.18]]) { const f = popup(...flame(k, color, bright), { x, z: z + dz, yaw: 0, sway: 1.4 }); H.glowing(f.group); }
  popup(P2.fromDrawing((g) => { D.poly(g, [[-1.3, 0], [-1.15, 0], [1.2, 0.62], [1.1, 0.8]]); D.poly(g, [[1.3, 0], [1.15, 0], [-1.2, 0.62], [-1.1, 0.8]]); D.rect(g, -1.15, 0, 2.3, 0.26, 0.1); }, { w: 2.7, h: 0.9, name: 'firewood' }), W.wood('#6f4a34'), { x, z: z + 0.42, yaw: 0 });
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.08 + i / 6 * 0.84); popup(...K.rock(), { x: x + Math.cos(a) * 1.75, z: z + Math.sin(a) * 1.3, scale: 0.21, yaw: 0 }); }
  const seat = () => [P2.fromDrawing((g) => { D.rect(g, -1.5, 0, 3, 0.8, 0.36); }, { w: 3.1, h: 0.9, name: 'seat' }), W.wood(C.wood)];
  for (const [dx, dz, yaw] of [[-3.1, 0.7, 0.9], [3.2, 0.5, -0.9], [0.4, -2.5, 0]]) popup(...seat(), { x: x + dx, z: z + dz, yaw, scale: 0.95 });
  popup(...K.pot(), { x: x + 2, z: z + 2.1, scale: 0.7 });
  mark(x, z, 4.4); H.lamp(x, 1.6, z + 0.6, 2.3, 15);
}
W.jetty(LAKE.x + LAKE.rx * 0.78, LAKE.z + 3.6, 5.4, 1.9, 0.1);
popup(...K.boat('#f1ead8', '#a8553a'), { x: LAKE.x - 4.4, z: LAKE.z + 0.6, scale: 1.9, yaw: 0.2, sway: 0.6 });
for (const z of [-0.6, 8.6]) { const x = pathX(z) - 2.3; popup(...K.lantern(), { x, z, scale: 1.2 }); mark(x, z, 1.2); H.lamp(x, 3.4, z + 0.3, 0.7, 9); }
popup(...K.sign(), { x: pathX(-14) + 2.4, z: -14, yaw: -0.3 }); mark(pathX(-14) + 2.4, -14, 1.4);
for (const [x, z, k] of [[28, -34, 2.6], [-2, -40, 2.9], [-34, -36, 2.5], [50, -26, 2.2]]) W.hillock(x, z, { w: 6.4 * k, h: 3.8 * k, n: 3, col: C.hill, accent: '#c4d6dc', yaw: -0.05, lean: 0.08 });
for (const [x, z, kind, scale] of [[14.6, -15, 'dark', 1.1], [19, -17, 'light', 1.15], [25, -14, 'dark', 1.2], [29, -9, 'light', 1.1], [9, -20, 'dark', 1.2], [31.5, -4, 'dark', 1.15], [-15.6, -3, 'dark', 1], [-18.4, -9, 'light', 1.15], [-16, -17, 'dark', 1.2], [-6, -20.5, 'light', 1.1], [0, -23, 'dark', 1.3], [21, -25, 'dark', 1.4], [33, -18, 'dark', 1.4], [-26, -22, 'dark', 1.4], [30, 7, 'light', 0.95]]) if (W.free(x, z, -0.6)) { popup(...K[kind](), { x, z, cross: true, sway: 0.5, scale }); mark(x, z, 2.1); }
W.doll();

await W.fill({
  trees: ['dark', 'light', 'dark'], treeAt: 0.44, dress: ['bush', 'fern', 'rock', 'stump', 'fern', 'fox', 'bush'], small: ['fern', 'rock', 'fern', 'bush'], most: { fox: 2, stump: 3, rock: 10 },
  front: [[-1.05, 5.2, 1.8, 'dark', true], [-0.4, 6.8, 1.7, 'fern'], [1.22, 7.6, 1.9, 'dark', true], [0.3, 8.2, 1.6, 'bush']],
});

export const setOpen = W.start((life) => {
  life.motes({ count: 26, colors: ['#ff9a4a', '#ffc65c'], size: [0.05, 0.1], glow: 1.6, rise: 0.25, height: [0.4, 3] });
  life.flyers({ count: 34, glow: 2.2, colors: ['#ffe79a', '#d7f2a0'], size: 0.1, roam: 1.6, height: [0.4, 1.6], night: 1 });
}, 1);
