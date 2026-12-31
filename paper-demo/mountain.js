// The paper mountains: one great peak with a cable car, a cabin at its foot and a ski run. The Blue colors' scene.
// See kit.js for where the pieces come from (xikhar/papercraft, MIT).
import { createScene, EX, P2, breathe } from './kit.js';

const C = {
  ground: '#dbe6f1', wash: '#bfd3e7', washLight: '#e9eff6', run: '#f6fafd', track: '#a9c2dc', snow: '#f3f7fb',
  pine: '#2f6675', pineB: '#3f7d86', peak: '#6489b2', peakB: '#8fabc9', drift: '#d3e0ee', hill: '#a9c0da', trunk: '#5a4336', wall: '#a8673f', roof: '#e9f0f7', window: '#ffc45a',
  stone: '#8496ad', wood: '#96603c', ink: '#1c2c44', door: '#2f5f8a', red: '#c8452d', blue: '#2f5f9a', steel: '#3b4f6b',
};
// the ski run: wide turns from the foot of the peak to the front
const pathX = (z) => 14.5 + Math.sin(z * 0.17 + 1.1) * 6 + z * 0.12, half = (z) => 2.7 + Math.sin(z * 0.4) * 0.25;
const HERO = [pathX(2.6) + 0.3, 2.6], CABIN = [22.5, -8.4];

const W = createScene({
  C, heroAt: HERO, subject: [17, -9], pathX, dry: (x, z, m = 0) => Math.abs(x - pathX(z)) > 3.6 + m, figure: { jacket: '#c8452d', hat: '#2f5f9a', trousers: '#33476a' },
  stock: '#eef3f8', view: { pitch: 35, dist: 68, target: [11, 5.2, -8], subjectY: 0.3 },
  light: { key: '#fff1de', keyIntensity: 2.75, fill: '#cfe0f5', fillIntensity: 0.95, sky: '#e6f0fc', ground: '#93a9c6', skyIntensity: 0.55, leak: '#4a6aa6' },
  lens: { haze: '#c9d9ea', tint: [0.985, 1.0, 1.03], saturation: 1.0, greenDesat: 0, exposure: 0.8, contrast: 1.14, focusBand: 0.62 },
});
const { H, K, D, popup, mark, between, rough, mound, rnd } = W;

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, drifts }) => {
  washes([C.wash, C.washLight, C.wash, C.washLight, C.snow]);
  drifts((x, y) => {
    if (rnd() < 0.7) { const l = 5 + rnd() * 9; g.strokeStyle = P2.rgba('#8fabcb', 0.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y - 3 - rnd() * 3, x + l, y); g.stroke(); }
    else { g.fillStyle = P2.rgba('#ffffff', 0.9); g.beginPath(); g.arc(x, y, 1.2 + rnd() * 1.2, 0, 7); g.fill(); }
  });
  torn(band(pathX, (z) => half(z) + 0.35), '#c3d5e8', C.snow); torn(band(pathX, half), C.run, '#ffffff');
  // pairs of ski tracks that swing from side to side
  g.lineCap = g.lineJoin = 'round';
  for (const [amp, turn, shift] of [[1.5, 0.75, 0], [1.2, 0.62, 2.4], [1.7, 0.52, 4]]) for (const d of [-0.13, 0.13]) {
    g.strokeStyle = P2.rgba(C.track, 0.95); g.lineWidth = 0.09 * ppu; g.beginPath();
    for (let z = -14; z < H.bounds.z1; z += 0.25) { const x = pathX(z) + Math.sin(z * turn + shift) * amp + d; if (z === -14) g.moveTo(X(x), Z(z)); else g.lineTo(X(x), Z(z)); }
    g.stroke();
  }
});

// Snow lies on top: the outline itself, moved down a little, cut from white paper with a wavy lower edge.
const snowTop = (P, depth, wave = 0.06) => { const { pts, box } = P;
  P.layer((g) => {
    const at = (x) => { let top = box.y0; pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length];
      if (x >= Math.min(ax, bx) && x <= Math.max(ax, bx)) top = Math.max(top, ax === bx ? Math.max(ay, by) : ay + (by - ay) * (x - ax) / (bx - ax)); }); return top; };
    g.beginPath(); g.moveTo(box.x0 - 1, box.y1 + 1); g.lineTo(box.x1 + 1, box.y1 + 1);
    for (let i = 32; i >= 0; i--) { const x = box.x0 + (box.x1 - box.x0) * i / 32; g.lineTo(x, at(x) - box.h * (depth + wave * Math.sin(i * 1.4))); }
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
// a mountain: one lit face, one in shade, and a jagged cap of snow that starts at height `low`
const alp = (w, h, lean = 0) => { const top = lean * w, p = [[w / 2, 0]], n = 11, j = () => (rnd() - 0.5) * h * 0.06;
  for (let i = 1; i < n; i++) p.push([w / 2 + (top - w / 2) * i / n + j(), h * Math.pow(i / n, 1.12) + j()]);
  p.push([top, h]); for (let i = n - 1; i > 0; i--) p.push([-w / 2 + (top + w / 2) * i / n + j(), h * Math.pow(i / n, 1.12) + j()]); p.push([-w / 2, 0]); return p; };
const paintAlp = (col, low = 0.56) => (P) => { const { box, r, pts } = P, tx = pts.reduce((a, b) => (b[1] > a[1] ? b : a))[0], Y1 = (t) => box.y0 + box.h * t;
  P.gradient(P2.shade(col, 0.1), P2.shade(col, -0.1), 0.5); P.felt(1);
  const ridge = Array.from({ length: 9 }, (_, i) => [tx + (i ? (r() - 0.35) * box.w * 0.1 * (i / 8) : 0) + box.w * 0.05 * i / 8, Y1(1 - i / 8)]);
  const shade = [...ridge, [box.x1 + 1, box.y0 - 1], [box.x1 + 1, box.y1 + 1]];
  P.layer(shade, P2.shade(col, -0.26), { lip: 0.4, shadow: 0.5 });
  const n = Math.max(8, Math.round(box.w / 2.2) * 2), teeth = Array.from({ length: n + 1 }, (_, i) => [box.x0 - 1 + (box.w + 2) * i / n, Y1(i % 2 ? low + 0.09 + r() * 0.06 : low - r() * 0.12)]);
  const cap = [[box.x0 - 1, box.y1 + 1], ...teeth, [box.x1 + 1, box.y1 + 1]], trace = (g, line) => { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  P.layer(cap, C.snow, { rim: 1, lip: 1 });
  P.layer((g) => { g.save(); trace(g, cap); g.clip(); trace(g, shade); g.fill(); g.restore(); }, '#bcd1e8', { lip: 0, shadow: 0 });
  P.innerShade(P2.shade(col, -0.6), { alpha: 0.28, blurPx: 14 });
};
const paintDrift = (P) => { P.gradient(C.snow, P2.shade(C.drift, -0.08), 0.35); P.felt(0.7); P.marks('hatch', { color: '#8fabcb', alpha: 0.3, size: 0.05, angle: 0.12 }); P.innerShade('#5f82b0', { alpha: 0.4, blurPx: 12 }); };
const flat = (color) => (P) => { P.fill(color); P.felt(0.7); P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 }); };
const stock = { ...K };
Object.assign(K, {
  pine: () => { const h = between(6.5, 10); return [rough(EX.shape.pine(rnd, { w: h * 0.62, h })), paintSpruce(rnd() < 0.6 ? C.pine : C.pineB)]; },
  drift: () => { const w = between(4, 6.5); return [rough(mound(w, w * 0.3, 3, 0.1)), paintDrift]; },
  shrub: () => { const w = between(3, 4); return [rough(mound(w, w * 0.55, 7, 0.16)), (P) => { EX.paintBush({ leaf: C.pineB }, { bands: 0, grass: false })(P); snowTop(P, 0.3); }]; },
  rock: () => { const [pts, print] = stock.rock(); return [pts, (P) => { print(P); snowTop(P, 0.26); }]; },
  log: () => { const [pts, print] = stock.log(); return [pts, (P) => { print(P); snowTop(P, 0.1, 0.02); }]; },
  gate: (color) => [P2.fromDrawing((g) => { D.rect(g, -0.07, 0, 0.14, 2.6); D.poly(g, [[0, 2.6], [1.5, 2.35], [1.5, 1.35], [0, 1.5]]); }, { w: 1.7, h: 2.7, name: 'gate' }), (P) => { const { g, box } = P; P.fill(color); P.felt(0.7); P.draw(() => { g.fillStyle = C.steel; g.fillRect(box.x0 - 1, box.y0 - 1, 1.17, 4); }); }],
  skis: () => [P2.fromDrawing((g) => { D.poly(g, [[-0.95, 0], [-0.6, 0], [0.95, 3], [0.6, 3]]); D.poly(g, [[0.95, 0], [0.6, 0], [-0.95, 3], [-0.6, 3]]); }, { w: 2, h: 3.1, name: 'skis' }), (P) => { const { g } = P; P.fill(C.blue); P.draw(() => { g.fillStyle = C.snow; g.fillRect(-1, 2.2, 2, 0.22); }); }],
  snowman: () => [P2.fromDrawing((g) => { D.ell(g, 0, 0.87, 0.95, 0.85); D.ell(g, 0, 2.05, 0.66, 0.62); D.ell(g, 0, 3.0, 0.48, 0.46); D.rect(g, -0.62, 3.3, 1.24, 0.14); D.rect(g, -0.38, 3.35, 0.76, 0.62); D.rect(g, -1.5, 2.2, 3.0, 0.1); }, { w: 3.4, h: 4.3, name: 'snowman' }),
    (P) => { P.gradient(C.snow, '#cfdeed', 0.4); P.felt(0.6);
      P.layer((g) => { g.fillRect(-1.6, 2.15, 1.05, 0.2); g.fillRect(0.55, 2.15, 1.05, 0.2); }, C.trunk, { lip: 0.5 });
      P.layer((g) => { g.fillRect(-0.7, 3.27, 1.4, 1); }, '#2c4468', { lip: 0.8 }); P.layer((g) => { g.fillRect(-0.7, 3.42, 1.4, 0.13); }, C.red, { lip: 0.5 });
      P.layer((g) => { g.fillRect(-0.62, 2.48, 1.24, 0.24); g.fillRect(0.12, 1.75, 0.26, 0.8); }, C.red, { lip: 0.9 });
      P.draw((g) => { g.fillStyle = C.ink; for (const [x, y, q] of [[-0.17, 3.1, 0.055], [0.17, 3.1, 0.055], [0, 1.95, 0.07], [0, 1.6, 0.07], [0, 0.95, 0.08]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.fillStyle = '#ef8a3c'; g.beginPath(); g.moveTo(0, 3.02); g.lineTo(0.4, 2.9); g.lineTo(0, 2.9); g.fill(); });
      P.innerShade('#5f82b0', { alpha: 0.35, blurPx: 8 }); }],
});

// the great peak and its shoulders, the back ones paler; more ranges far behind
const range = async (cards) => { for (const [x, z, w, h, lean, color, low] of cards) { await breathe(); popup(rough(alp(w, h, lean)), paintAlp(color, low), { x, z, yaw: -0.04 }); } };
await range([[-20, -40, 32, 14, 0.1, P2.shade(C.peakB, 0.2)], [50, -42, 36, 17, -0.1, P2.shade(C.peakB, 0.2)], [4, -36, 26, 14, -0.05, P2.shade(C.peakB, 0.12)],
  [38, -26, 22, 13, 0.08, C.peakB], [-12, -27, 22, 11, -0.1, C.peakB], [19, -18.5, 27, 13.6, 0.02, C.peak, 0.5], [30, -16.6, 15, 8.6, 0.1, P2.shade(C.peak, -0.06), 0.6], [9, -16.4, 13, 7, -0.12, P2.shade(C.peak, -0.04), 0.6]]);
mark(21, -19, 11); mark(33, -18, 7); mark(8, -18, 6);

await breathe();
// the cabin: one steep roof down to the snow, and a front that is mostly window
{
  const [x, z] = CABIN, w = 7, h = 7.4, d = 6, yaw = -0.3, slope = Math.hypot(w / 2, h), lean = Math.atan2(w / 2, h), side = [[-d / 2, 0], [d / 2, 0], [d / 2, slope + 0.2], [-d / 2, slope + 0.2]];
  const roof = (P) => { const { box } = P; P.gradient('#ffffff', C.drift, 0.4); P.felt(0.9); P.layer((q) => { for (let i = 0; i < 5; i++) { q.beginPath(); q.ellipse(box.x0 + box.w * (i + 0.5) / 5, box.y0 + 0.1, box.w * 0.11, 0.65 + (i % 2) * 0.35, 0, 0, 7); q.fill(); } q.fillRect(box.x0 - 1, box.y0 - 1, box.w + 2, 1.2); }, C.wall, { lip: 0.8 }); P.innerShade('#5f82b0', { alpha: 0.35, blurPx: 9 }); };
  const front = (P) => { const { g } = P, tri = (q, a, b, top) => { q.beginPath(); q.moveTo(-a, b); q.lineTo(a, b); q.lineTo(0, top); q.fill(); };
    EX.paintWood({ wood: C.wall }, { planks: 9, vertical: true })(P);
    const pane = (q) => { tri(q, 1.32, 3.75, 6.3); q.fillRect(-2.25, 0.95, 1.15, 1.6); q.fillRect(1.1, 0.95, 1.15, 1.6); };
    P.layer((q) => { tri(q, 1.62, 3.55, 6.75); q.fillRect(-2.42, 0.78, 1.5, 1.94); q.fillRect(0.93, 0.78, 1.5, 1.94); }, C.roof, { lip: 0.8 });
    P.draw(() => { g.fillStyle = C.window; pane(g); }); P.glow(pane);
    P.draw(() => { g.fillStyle = C.roof; g.fillRect(-0.07, 3.6, 0.14, 2.6); g.fillRect(-1.75, 0.95, 0.1, 1.6); g.fillRect(1.6, 0.95, 0.1, 1.6); });
    P.layer((q) => q.fillRect(-0.62, 0, 1.24, 2.4), C.door, { lip: 0.9 }); P.layer((q) => q.fillRect(-2.7, 2.95, 5.4, 0.3), P2.shade(C.wood, -0.15), { lip: 1 });
    P.layer((q) => { q.beginPath(); q.moveTo(-w / 2, 0); q.lineTo(0, h); q.lineTo(w / 2, 0); q.lineTo(w / 2 - 0.42, 0); q.lineTo(0, h - 0.95); q.lineTo(-w / 2 + 0.42, 0); q.fill(); }, C.snow, { lip: 1 }); };
  W.model([[[[-w / 2, 0], [w / 2, 0], [0, h]], front, { z: d / 2 }], ...[-1, 1].map((s) => [side, roof, { x: s * w / 2, turn: s * Math.PI / 2, tilt: -lean }])], h, { x, z, yaw, seed: 620, solid: 4 });
  mark(x, z, 5.2); H.lamp(x - 1.2, 2.4, z + 4.4, 1.2, 12);
  popup(...K.skis(), { x: x - 5, z: z + 2.2, yaw: -0.1 }); popup(...K.log(), { x: x + 4.6, z: z + 2.4, yaw: -0.2, scale: 0.85 }); mark(x + 4.6, z + 2.4, 1.8); mark(x - 5, z + 2.2, 1.4);
  popup(...K.snowman(), { x: x + 2.6, z: z + 7.4, yaw: -0.15, scale: 1.05 }); mark(x + 2.6, z + 7.4, 2.2);
}

await breathe();
// the cable car: masts, a rope, and cabins that go up. It lies in one plane, so it folds like any other card.
// In 12 seconds, the length of the film, every cabin takes the place of the next one in its color. So the film has no seam.
const lift = (() => {
  const z = -13.6, from = [-24, 7.2], to = [19.4, 10.4], at = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - Math.abs(Math.sin(t * Math.PI * 3)) * 0.7];
  const rope = [...Array.from({ length: 61 }, (_, i) => at(i / 60)).map(([x, y]) => [x, y + 0.06]), ...Array.from({ length: 61 }, (_, i) => at(1 - i / 60)).map(([x, y]) => [x, y - 0.06])];
  const mast = (t) => { const [x, y] = at(t); return [[[-0.5, 0], [0.5, 0], [0.18, y + 0.5], [-0.18, y + 0.5]], flat(C.steel), { x, z: -0.35 }]; };
  const arm = (t) => { const [x, y] = at(t); return [[[-1, 0], [1, 0], [0.8, 0.35], [-0.8, 0.35]], flat(C.steel), { x, y, z: -0.2 }]; };
  const car = (color) => [P2.fromDrawing((g) => { D.rect(g, -1.15, 0, 2.3, 1.9, 0.4); D.rect(g, -0.07, 1.8, 0.14, 1.1); D.rect(g, -0.4, 2.75, 0.8, 0.2, 0.08); }, { w: 2.5, h: 3, name: 'cable car' }),
    (P) => { const { g } = P, pane = (q) => { q.fillRect(-0.9, 0.85, 0.8, 0.75); q.fillRect(0.1, 0.85, 0.8, 0.75); }; P.fill(color); P.felt(0.7); P.draw(() => { g.fillStyle = C.steel; g.fillRect(-0.5, 1.9, 1, 1.2); g.fillStyle = '#ffe3a6'; pane(g); }); P.layer((q) => q.fillRect(-1.3, 0.38, 2.6, 0.2), C.snow, { lip: 0.6 }); P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 }); }];
  // the upper station, where the rope ends
  const station = [[[-1.9, 0], [1.9, 0], [1.9, 2.3], [2.3, 2.3], [0, 3.7], [-2.3, 2.3], [-1.9, 2.3]], (P) => { const { g, box } = P; EX.paintWood({ wood: C.wall }, { planks: 6 })(P);
    P.draw(() => { g.fillStyle = C.ink; g.fillRect(-1.2, 0.2, 2.4, 1.8); }); P.layer((q) => { q.beginPath(); q.moveTo(-2.6, 2.2); q.lineTo(0, 3.9); q.lineTo(2.6, 2.2); q.lineTo(2.2, 1.95); q.lineTo(0, 3.2); q.lineTo(-2.2, 1.95); q.fill(); }, C.snow, { lip: 1 }); }, { x: to[0], y: to[1] - 2.6, z: 0.12 }];
  const n = 6, cars = Array.from({ length: n }, (_, i) => [...car(i % 2 ? C.blue : C.red), { z: 0.3, name: `car${i}` }]);
  const h = W.model([mast(1 / 3), mast(2 / 3), arm(1 / 3), arm(2 / 3), [rope, flat(C.steel), {}], station, ...cars], 20, { x: 0, z, yaw: 0, seed: 700 });
  const move = (t) => { for (let i = 0; i < n; i++) { const s = (i + t / 6) % n / n, [x, y] = at(s), end = Math.min(1, s * 14, (1 - s) * 14); const one = h.wheelOn.userData[`car${i}`]; one.position.set(x, y - 2.85, 0.3); one.scale.setScalar(Math.max(0.001, end)); } };
  move(0); H.onStep((t) => move(t)); return h;
})();

// slalom gates, one on each side in turn
[-9, -4.5, 0.2, 5.6, 11].forEach((z, i) => { const s = i % 2 ? 1 : -1, x = pathX(z) + s * (half(z) + 0.1); popup(...K.gate(i % 2 ? C.blue : C.red), { x, z, yaw: -0.1, sway: 0.3 }); mark(x, z, 1.6); });
// spruces: a wood on the left slope, and some at the foot of the peak
for (const [x, z, k] of [[2, -13.5, 0.95], [-2, -11, 1.05], [-6.5, -14, 1.1], [-3.5, -17.5, 1.1], [-11, -11.5, 1.1], [-8, -7, 1.05], [-13.5, -17, 1.2], [-15.5, -6.5, 1.1], [-19.5, -12, 1.2], [-3, -4.8, 0.9], [29.5, -12, 0.95], [33, -9, 1.05], [31, -4.5, 0.85], [37, -13, 1.2], [36.5, -4, 1]]) { await breathe(); popup(...K.pine(), { x, z, cross: true, sway: 0.4, scale: k }); mark(x, z, 2.2); }
for (const [x, z, o] of [[27.5, 4.5, { w: 5, h: 3.2, n: 3, yaw: -0.15 }], [1, 1.5, { w: 5.6, h: 3, n: 3, yaw: 0.15 }]]) { await breathe(); W.hillock(x, z, { col: C.hill, accent: '#ffffff', ...o }); }
// an upright screen sees further to the front
if (H.frame.aspect < 1) for (const [x, z, kind, k] of [[4.5, 17, 'pine', 1], [21, 19, 'pine', 1.1], [2, 23, 'pine', 1.1], [24, 26, 'pine', 1.15], [6, 28, 'shrub', 1.1], [19.5, 24, 'drift', 1.1], [5.5, 20.5, 'drift', 1], [21, 31, 'shrub', 1.2], [3, 33, 'pine', 1.2]]) if (W.free(x, z, -0.4)) { popup(...K[kind](), { x, z, cross: kind === 'pine', scale: k }); mark(x, z, 2); }
W.doll();

await W.fill({
  trees: ['pine'], treeAt: 0.5, dress: ['drift', 'drift', 'shrub', 'rock', 'drift'], small: ['drift', 'drift', 'shrub', 'rock'], most: { rock: 9 },
  front: [[-1.05, 5.2, 1.9, 'pine', true], [-0.38, 6.7, 1.8, 'drift'], [1.05, 7.2, 1.9, 'pine', true]],
});

export const setOpen = W.start((life) => {
  life.fallers({ count: 150, cut: 'disc', colors: ['#ffffff', '#f0f6fc'], size: [0.1, 0.2], fall: [0.35, 0.65], sway: 0.35, land: 3 });
  life.flock({ size: 4, height: 3.4, colors: ['#2c4468', '#3d5a80'] });
  life.cloudShadows({ count: 4 });
});
