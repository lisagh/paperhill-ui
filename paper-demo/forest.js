// The paper forest: a stream through summer woods, a cabin, a footbridge and hills behind. The Green colors' scene.
// See kit.js for where the pieces come from (xikhar/papercraft, MIT).
import { createScene, EX, P2, bridge } from './kit.js';

const C = {
  ground: '#c9d8b9', wash: '#b4c9a2', washLight: '#dbe5cd', path: '#e6dfc6', pathEdge: '#f3efdf', water: '#7fb5ae', deep: '#4c8d8a', foam: '#f2f7ee',
  pine: '#2f6650', pineB: '#437a5c', oak: '#6c9a5b', oakB: '#8db06a', birch: '#a9bf72', bush: '#5d8f62', fern: '#4f8558', hill: '#86ab8c', trunk: '#6d5240',
  wall: '#f1ead8', roof: '#3f6f5c', window: '#ffc961', door: '#a8553a', stone: '#a3aca2', wood: '#a27850', ink: '#1f3129', berry: '#c8503a',
};
const pathX = (z) => 7 + z * 0.62 + Math.sin(z * 0.14 + 0.8) * 2.2 + Math.sin(z * 0.23) * 1.6;
// the stream comes down from the back left, passes under the path and leaves at the front left
const STREAM = P2.pathLine([[-34, -50], [-24, -36], [-20, -25], [-9, -17], [-4, -9.5], [-9, -2], [-13, 6], [-10, 14], [-14, 24], [-22, 40]]).pts;
const half = (t) => 1.5 + 1.1 * t + 0.35 * Math.sin(t * 17);
const wet = (x, z, m = 0) => STREAM.some(([sx, sz], i) => i % 2 === 0 && Math.hypot(x - sx, z - sz) < half(i / STREAM.length) + 0.9 + m);
const HERO = [pathX(3) + 0.2, 3];

const W = createScene({
  C, heroAt: HERO, subject: [pathX(-6), -6], pathX, dry: (x, z, m) => !wet(x, z, m * 0.6), figure: { jacket: '#c8603a', hat: '#e9c46a', trousers: '#3d5247' },
  stock: '#f6f5e8',
  light: { key: '#fff0cf', keyIntensity: 2.8, fill: '#cfe3dc', fillIntensity: 0.85, sky: '#eef6e6', ground: '#7f947c', skyIntensity: 0.55, leak: '#5d7c50' },
  lens: { haze: '#cfdfca', tint: [1.0, 1.0, 0.985], saturation: 1.0, greenDesat: 0, exposure: 0.82, contrast: 1.12, focusBand: 0.42 },
});
const { H, K, D, popup, mark, group, between, rough, mound } = W;

H.printGround(({ g, X, Z, rnd, washes, torn, band, ribbon, drifts, bandOf }) => {
  washes([C.wash, C.washLight, C.wash, C.washLight, '#bfd1a4']);
  torn(band(pathX, (z) => 1.2 + Math.sin(z * 0.5) * 0.14), C.path, C.pathEdge); ribbon(pathX, 0.5, P2.rgba('#cfc4a0', 0.6), undefined, undefined, 0.2);
  torn(bandOf(STREAM, (t) => half(t) + 0.55), '#e9ead6', C.foam); torn(bandOf(STREAM, half), C.water, P2.rgba(C.foam, 0.8)); torn(bandOf(STREAM, (t) => half(t) * 0.45), P2.rgba(C.deep, 0.5), 'rgba(0,0,0,0)');
  g.lineCap = 'round';
  STREAM.forEach(([x, z], i) => { if (i % 3) return; const j = Math.min(i + 3, STREAM.length - 1), [bx, bz] = STREAM[j], o = (rnd() - 0.5) * 1.8; g.strokeStyle = P2.rgba(C.foam, 0.75); g.lineWidth = 3; g.beginPath(); g.moveTo(X(x + o), Z(z)); g.quadraticCurveTo(X((x + bx) / 2 + o + 0.2), Z((z + bz) / 2), X(bx + o), Z(bz)); g.stroke(); });
  drifts((x, y) => { const l = 4 + rnd() * 6; g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#7d9c6e' : '#f1f4e2', 0.6); g.lineWidth = 1.5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 3, y); g.lineTo(x + k * 5, y - l); g.stroke(); } });
});

const trees = { ...K };
Object.assign(K, {
  dark: () => trees.pine(C.pine), light: () => trees.pine(C.pineB),
  oak: () => trees.tree(C.oak, ['#f0e6b8', '#3f7355']), oakB: () => trees.tree(C.oakB, ['#f5edc6', '#4f7f56']), birch: () => trees.tree(C.birch, ['#f7f0cb', '#6c9a5b']),
  bush: () => trees.bush(C.bush), fern: () => trees.tuft(C.fern, between(1.8, 2.6)),
  fox: () => EX.critter.fox(between(2.1, 2.5)),
  reed: () => [P2.fromDrawing((g) => { for (const [x, h, a] of [[-0.5, 2, -0.1], [-0.15, 2.7, 0], [0.2, 2.2, 0.08], [0.5, 1.7, 0.16]]) { D.poly(g, [[x - 0.07, 0], [x + 0.07, 0], [x + a * h + 0.03, h], [x + a * h - 0.03, h]]); D.ell(g, x + a * h, h, 0.12, 0.32); } D.rect(g, -0.7, 0, 1.4, 0.2, 0.08); }, { w: 2.4, h: 3.2, name: 'reed' }), EX.paintBush({ leaf: '#7a9a5a' }, { bands: 1, motifs: false })],
});

// landmarks: the cabin, the bridge over the stream, a bench, the hills
{ const x = pathX(-9) + 6.4, z = -9.5; W.house(x, z, { w: 5.6, d: 4.4, wallH: 3.5, roofH: 3, yaw: -0.25, seed: 71 }); group(x - 0.6, z + 5, ['stump', 'log'], 0.6); mark(x, z + 5, 1.8); group(x + 5.4, z + 2, ['log', 'fern'], 0.65); mark(x + 5.4, z + 2, 1.8); }
{ const x = pathX(-19) + 6.5, z = -19; W.house(x, z, { w: 4.4, d: 3.6, wallH: 3, roofH: 2.5, roof: '#5b8a63', yaw: 0.15, seed: 79, windows: 1 }); }
{ const [bx, bz] = [-7.2, -5.1], node = bridge({ span: 8.4, width: 2.4, style: 'wood', colors: { wood: C.wood }, paper: H.paper, seed: 90, print: H.cardOpts(bx, bz) }); popup(null, null, { node, height: 2.6, x: bx, z: bz, yaw: 1.2, self: true }); mark(bx, bz, 5); }
popup(...K.sign(), { x: pathX(0) - 2.6, z: 0, yaw: 0.35 }); mark(pathX(0) - 2.6, 0, 1.4);
popup(...K.bench(), { x: pathX(6.5) + 3.2, z: 6.5, yaw: -0.3 }); mark(pathX(6.5) + 3.2, 6.5, 2.2);
for (const [x, z] of [[-15.6, 3], [-6.4, 11], [-16.6, 9.6], [-23.4, -24]]) { popup(...K.reed(), { x, z, sway: 0.5, scale: 0.9 }); mark(x, z, 1.2); }
for (const [x, z, k] of [[26, -20, 1.7], [-30, -40, 2.4], [4, -40, 2.7], [32, -40, 2.6], [-46, -28, 2.2]]) W.hillock(x, z, { w: 6.4 * k, h: 3.6 * k, n: 3, col: P2.shade(C.hill, z < -30 ? 0.12 : 0), yaw: -0.05, lean: 0.08 });
for (const [x, z] of [[27, 0], [22, 8]]) W.hillock(x, z, { w: 3.8, h: 3, n: 3, col: '#79a377', yaw: -0.2 });
// the woods: behind the cabin and down the right side
for (const [x, z, kind, scale] of [[7, -15, 'dark', 1.1], [18, -16, 'light', 1.05], [23, -12, 'dark', 1.15], [13.5, -19, 'dark', 1.2], [28, -15, 'oak', 1.2], [33, -9, 'dark', 1.2], [20.5, -6, 'oakB', 0.95], [27, -6.5, 'light', 0.95], [32, -2, 'oak', 1], [24, -1.5, 'dark', 0.85],
  [-13, -13, 'oak', 1.05], [-17, -8, 'dark', 1.1], [-22, -13, 'light', 1.1], [-3, -23, 'dark', 1.2], [-9, -28, 'light', 1.2], [-28, -20, 'dark', 1.3], [9, -29, 'oakB', 1.3], [20, -28, 'dark', 1.4], [32, -24, 'light', 1.4], [40, -16, 'dark', 1.4], [-19, 0, 'oakB', 0.95], [30, 5, 'dark', 0.9]]) {
  if (W.free(x, z, -0.5)) { popup(...K[kind](), { x, z, cross: true, sway: 0.6, scale }); mark(x, z, 2.1); }
}
W.doll();
group(pathX(1) + 5.6, 1, ['mushroom', 'fern', 'rock'], 0.8); mark(pathX(1) + 5.6, 1, 2.6);

await W.fill({
  trees: ['dark', 'oak', 'light', 'oakB', 'dark', 'birch'], treeAt: 0.36, dress: ['bush', 'fern', 'fern', 'rock', 'mushroom', 'stump', 'fox', 'bush'], small: ['fern', 'fern', 'rock', 'fern', 'bush'],
  most: { fox: 2, mushroom: 2, rock: 9, stump: 4 },
  front: [[-1.05, 5.2, 1.7, 'dark', true], [-0.4, 6.8, 1.7, 'fern'], [1.05, 7.2, 1.8, 'oak', true], [0.3, 8.2, 1.6, 'bush']],
});

export const setOpen = W.start((life) => {
  life.fallers({ count: 34, cut: 'leaf', colors: ['#8db06a', '#c9d68c', '#e9c46a', '#5d8f62'], size: [0.22, 0.36], fall: [0.25, 0.45], sway: 0.6, land: 4 });
  life.flyers({ count: 9, colors: ['#fff6dc', '#e9c46a', '#e58f5a'], size: 0.24 });
  life.flock({ size: 4, height: 3.4, colors: ['#f6f1e6', '#e9e2d4'] });
  life.puffs({ at: W.life.chimneys, colors: ['#f7f5e8', '#dfe7d6'] });
  life.cloudShadows({ count: 4 });
});
