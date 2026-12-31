// Makes the generated files of the paper style: paper.png and paper-plain.png (seamless sheets), cuts.css (scissor-cut outlines) and
// flower-cuts.css (the same for the flowers option).
//
// The sheet has no color of its own. Middle grey changes nothing, and darker or lighter spots shade whatever color lies
// under it, so one image works for every color of every theme. Its shadows lean brown, because paper glows a little. Run: node make.mjs   (needs nothing but Node)
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const N = 512, here = (name) => new URL(name, import.meta.url);
let state = 11;
const rnd = () => { state = (state + 0x6d2b79f5) | 0; let t = Math.imul(state ^ (state >>> 15), 1 | state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const between = (a, b) => a + (b - a) * rnd();
const wrap = (i) => ((i % N) + N) % N;

// ---- paper.png ------------------------------------------------------------------------------------------------------
const map = (fn) => Float64Array.from({ length: N * N }, (_, i) => fn(i, i % N, Math.floor(i / N)));
const even = (a) => { const m = a.reduce((s, v) => s + v, 0) / a.length, d = Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length); return a.map((v) => (v - m) / d); };
/** Gaussian blur that reaches around the edges, so the sheet repeats without a seam. */
function blur(a, sx, sy = sx) {
  for (const [s, dx, dy] of [[sx, 1, 0], [sy, 0, 1]]) {
    const r = Math.ceil(s * 3), w = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * s * s))), sum = w.reduce((p, q) => p + q), src = a;
    a = map((_, x, y) => { let v = 0; for (let i = -r; i <= r; i++) v += w[i + r] * src[wrap(y + dy * i) * N + wrap(x + dx * i)]; return v / sum; });
  }
  return a;
}
const noise = (sx, sy) => even(blur(map(() => rnd() - 0.5), sx, sy));

const hairs = new Float64Array(N * N);                 // short curved fibers pressed into the pulp
for (let k = 0; k < 620; k++) {
  let x = between(0, N), y = between(0, N), a = between(0, 6.3); const bend = between(-0.08, 0.08), up = rnd() < 0.5 ? -1 : 1.3;
  for (let n = between(12, 46); n > 0; n--) { hairs[wrap(Math.round(y)) * N + wrap(Math.round(x))] += up; x += Math.cos(a); y += Math.sin(a); a += bend; }
}
const parts = [[noise(0.8), 0.6], [noise(1.7), 0.75], [even(blur(hairs, 0.75)), 0.6]];
const height = map((i) => parts.reduce((s, [p, w]) => s + p[i] * w, 0));
const relief = even(map((i, x, y) => (height[i] - height[wrap(y - 1) * N + x]) * 0.8 + (height[i] - height[y * N + wrap(x - 1)]) * 0.55)); // lit from the upper left
const cloudsBig = noise(22), cloudsSmall = noise(8);   // the pulp never dries evenly
const STEPS = 48, RANGE = 0.11;                 // 48 shades are enough, and keep the file small
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]), out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length); body.copy(out, 4); out.writeUInt32BE(crc32(body), body.length + 4); return out; };
const head = Buffer.alloc(13); head.writeUInt32BE(N, 0); head.writeUInt32BE(N, 4); head[8] = 8; head[9] = 3;   // 8 bits, from a palette
/** `clouds`: how much the stains show. `strength`: how rough it is. `tint`: how deep the shadows go in red, green and blue. */
function pulp(file, clouds, strength, tint) {
  const raw = Buffer.alloc((N + 1) * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, v = -0.012 + 0.024 * Math.max(-3, Math.min(3, relief[i])) + clouds * (0.008 * cloudsBig[i] + 0.006 * cloudsSmall[i]) + 0.008 * height[i];
    raw[y * (N + 1) + 1 + x] = Math.max(0, Math.min(STEPS - 1, Math.round((v / RANGE + 1) / 2 * (STEPS - 1))));
  }
  const palette = Buffer.from(Array.from({ length: STEPS }, (_, i) => { const d = (i / (STEPS - 1) * 2 - 1) * RANGE; return tint.map((k) => Math.round((0.5 + strength * (d < 0 ? d * k : d)) * 255)); }).flat());
  writeFileSync(here(file), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('PLTE', palette), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}
pulp('paper.png', 1, 1, [0.6, 1, 1.5]);
pulp('paper-plain.png', 0, 0.6, [1.1, 1, 0.9]);        // for white: the warm stains of the first one look like dirt there

// ---- cuts.css -------------------------------------------------------------------------------------------------------
const at = (p, px) => `calc(${+p.toFixed(1)}% ${px >= 0 ? '+' : '-'} ${Math.abs(px).toFixed(1)}px)`;

/** A rectangle cut with scissors: round corners in pixels, and edges that wander by up to `amp` pixels at any size. */
function sheet(r, amp, steps) {
  const out = [], j = () => between(0, amp);
  for (const [cx, cy, start] of [[0, 0, 180], [100, 0, 270], [100, 100, 0], [0, 100, 90]]) {
    const rr = r * between(0.75, 1.25), ox = j(), oy = j();
    for (let i = 0; i < 4; i++) {
      const a = (start + i * 30) * Math.PI / 180, x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      out.push([at(cx, cx ? x - rr - ox : x + rr + ox), at(cy, cy ? y - rr - oy : y + rr + oy)]);
    }
    for (let i = 1; i < steps; i++) {
      const t = 100 * (i + between(-0.25, 0.25)) / steps, e = j();
      if (t < 12 || t > 88) continue;
      out.push({ 180: [at(t, 0), at(0, e)], 270: [at(100, -e), at(t, 0)], 0: [at(100 - t, 0), at(100, -e)], 90: [at(0, e), at(100 - t, 0)] }[start]);
    }
  }
  return out;
}
/** A strip along the top of a sheet whose lower edge rolls like a hill. */
function hill(low, phase) {
  const out = [['0%', '0%'], ['100%', '0%']];
  for (let i = 60; i >= 0; i--) { const t = i / 60; out.push([`${(t * 100).toFixed(1)}%`, `${(low + 11 * Math.sin(t * 5.2 + phase) + 4 * Math.sin(t * 12 + phase * 2) + between(-0.7, 0.7)).toFixed(1)}%`]); }
  return out;
}
/** A flower with n lobes. */
const leaf = (n, depth) => Array.from({ length: n * 8 }, (_, i) => {
  const a = 2 * Math.PI * i / (n * 8), r = 49 * (1 - depth * (1 - Math.abs(Math.sin(a * n / 2)) ** 0.55)) * between(0.985, 1);
  return [`${(50 + r * Math.cos(a)).toFixed(1)}%`, `${(50 + r * Math.sin(a)).toFixed(1)}%`];
});
const cuts = { 'cut-button': sheet(7, 1.5, 7), 'cut-card': sheet(12, 2.6, 15), 'cut-under-1': sheet(14, 4, 11), 'cut-under-2': sheet(14, 4, 13), 'cut-strip': sheet(2, 2.2, 14),
  'hill-1': hill(82, 0.4), 'hill-2': hill(66, 2.2), 'hill-3': hill(48, 4), 'leaf-1': leaf(12, 0.2), 'leaf-2': leaf(10, 0.24), 'leaf-3': leaf(8, 0.3),
  'cut-small': sheet(5, 1, 5), 'cut-tab': sheet(9, 1.4, 6), 'cut-row': sheet(6, 1.8, 12) };
const save = (file, shapes) => writeFileSync(here(file), `/* Made by make.mjs. Do not edit. */\n:root {\n${shapes.map(([k, v]) => `  --${k}: polygon(${v.map((p) => p.join(' ')).join(', ')});\n`).join('')}}\n`);
const isFlower = ([name]) => name.startsWith('leaf');
save('cuts.css', Object.entries(cuts).filter((cut) => !isFlower(cut)));
save('flower-cuts.css', Object.entries(cuts).filter(isFlower));             // only for the flowers option
