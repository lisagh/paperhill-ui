// Cuts a paper scene into flat layers, so that a phone can play with it without drawing in 3D:
// a background without the pieces that move (their shadows stay), and every such piece as a picture of its own,
// for four hours of the day. react/site/Layers.tsx puts them together again.
//   npm run site            (in another terminal)
//   node tools/record-layers.mjs mountain
// Needs Chromium and cwebp, like record-scene.mjs.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const name = process.argv[2];
if (!name) throw new Error('Say which scene: record-layers.mjs mountain');
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright-core');
const root = fileURLToPath(new URL('..', import.meta.url)), out = join(root, 'react/site/public/layers'), site = process.env.SITE ?? 'http://localhost:5189';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader']), '--enable-gpu', '--ignore-gpu-blocklist'] });
const pictures = mkdtempSync(join(tmpdir(), 'layers-'));
for (const [shape, w, h] of [['tall', 1080, 1920], ['wide', 1600, 1000]]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  page.on('pageerror', (error) => console.error(error));
  await page.goto(`${site}/licenses.txt?size=${w}x${h}`);
  const result = await page.evaluate(async ([file, harness, w, h]) => {
    const { setOpen } = await import(file), { MOODS } = await import(harness);
    const H = window.__paperWorld, clock = window.__papercraft, { THREE, scene, camera, renderer } = H, post = clock.post, time = 12;
    for (const hinge of H.hinges) hinge.swayAmp ? (hinge.moves = true, hinge.swayAmp = 0) : 0;
    clock.restart(); setOpen(true); clock.step(time, 60);
    scene.traverse((one) => { if (one.isInstancedMesh) one.visible = false; });   // the snow and the birds are drawn by the page

    const flat = document.createElement('canvas'); flat.width = w; flat.height = h;
    const g = flat.getContext('2d', { willReadFrequently: true });
    const read = () => { g.clearRect(0, 0, w, h); g.drawImage(renderer.domElement, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
    const meshes = (root) => { const all = []; root.traverse((one) => { if (one.isMesh && !one.isInstancedMesh) all.push(one); }); return all; };
    const project = (x, y, z) => { const p = new THREE.Vector3(x, y, z).project(camera); return [(p.x + 1) / 2 * w, (1 - p.y) / 2 * h]; };
    const box = (root) => { const b = new THREE.Box3().setFromObject(root), xs = [], ys = [];
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const [px, py] = project(x, y, z); xs.push(px); ys.push(py); }
      return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

    // What moves: every hinge the wind can reach that is big enough to see, and the cars of a cable car.
    const lift = H.hinges.find((one) => one.wheelOn?.userData.car0), pieces = [];
    for (const hinge of H.hinges) {
      const [x0, y0, x1, y1] = box(hinge.group);
      if (!hinge.moves && (hinge.wheelOn || y1 - y0 < h * 0.1 || y1 - y0 < (x1 - x0) * 1.1)) continue;   // the big trees in front stand still in 3D, but a finger finds them first
      if (x1 < 4 || x0 > w - 4 || y1 < 0 || y0 > h - 4 || y1 - y0 < h * 0.035) continue;
      pieces.push({ root: hinge.group, foot: project(hinge.x, 0, hinge.z), z: hinge.z });
    }
    if (lift) for (const i of [0, 1]) pieces.push({ root: lift.wheelOn.userData[`car${i}`], car: i, z: -13.3 });
    pieces.sort((a, b) => a.z - b.z);
    const cars = lift ? Array.from({ length: 6 }, (_, i) => lift.wheelOn.userData[`car${i}`]) : [];

    // The way of a car: where the rope holds it, and how big it is there, in 97 steps.
    let way, hold = () => {}; const top = (car) => { const p = car.localToWorld(new THREE.Vector3(0, 2.85, 0)), q = car.localToWorld(new THREE.Vector3(0, 0, 0)); const a = project(p.x, p.y, p.z), b = project(q.x, q.y, q.z); return [a[0], a[1], Math.hypot(a[0] - b[0], a[1] - b[1])]; };
    if (lift) {
      way = []; for (let i = 0; i < 96; i++) { clock.step(12 * 3 / 96, 60); scene.updateMatrixWorld(true); way.push({ at: top(cars[0]), here: cars[0].position.clone() }); }
      const from = way.findIndex(({ here }, i) => i && here.x < way[i - 1].here.x - 5); way = [...way.slice(from), ...way.slice(0, from)];
      // For their pictures the two cars hang side by side, near the middle of the frame.
      const spot = (x) => way.reduce((a, b) => (Math.abs(b.at[0] - x) < Math.abs(a.at[0] - x) ? b : a)).here, spots = [spot(w * 0.3), spot(w * 0.52)];
      hold = () => { spots.forEach((here, i) => { cars[i].position.copy(here); cars[i].scale.setScalar(1); }); scene.updateMatrixWorld(true); };
      hold(); way = way.map(({ at }) => at.map((value) => Math.round(value * 10) / 10));
    }
    const moving = new Set([...pieces.map((one) => one.root), ...cars].flatMap(meshes));
    const ghost = (on, but = []) => { for (const mesh of moving) for (const m of [mesh.material].flat()) { const off = on && !but.includes(mesh); m.colorWrite = !off; m.depthWrite = !off; } };
    // Pieces may share a material, so each mesh that moves gets one of its own.
    for (const mesh of moving) mesh.material = Array.isArray(mesh.material) ? mesh.material.map((m) => Object.assign(m.clone(), { onBeforeCompile: m.onBeforeCompile, customProgramCacheKey: m.customProgramCacheKey })) : Object.assign(mesh.material.clone(), { onBeforeCompile: mesh.material.onBeforeCompile, customProgramCacheKey: mesh.material.customProgramCacheKey });
    const white = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide }), black = new THREE.MeshBasicMaterial({ color: '#000', side: THREE.DoubleSide }), every = meshes(scene);
    /** How much of each pixel is this piece, with the blur of the lens. */
    const cover = (piece) => {
      const own = new Set(meshes(piece.root)), kept = every.map((one) => [one, one.material, one.visible]), sky = scene.background; scene.background = new THREE.Color('#000');
      for (const one of every) { if (own.has(one)) one.material = white; else if (moving.has(one) || piece.car !== undefined) one.visible = false; else one.material = black; }
      post.render(time);
      const last = post.quad.material; post.quad.material = post.dof; renderer.setRenderTarget(null); renderer.render(post.quad, post.quadCam); post.quad.material = last;
      const data = read(); for (const [one, material, visible] of kept) { one.material = material; one.visible = visible; } scene.background = sky; return data;
    };
    const url = (canvas) => canvas.toDataURL('image/png').split(',')[1];
    const hours = { morning: MOODS.golden, day: 'day', sunset: MOODS.dusk, night: MOODS.night }, order = Object.values(hours), sheets = {};
    // Where each piece lies in the frame, and its place in the common sheet.
    for (const piece of pieces) {
      const data = cover(piece); let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (data[(y * w + x) * 4] > 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      piece.at = x1 > x0 ? [x0, y0, x1 - x0 + 1, y1 - y0 + 1] : null; piece.cover = data;
      if (piece.car !== undefined) piece.hang = top(piece.root);
    }
    const seen = pieces.filter((one) => one.at); let x = 0, y = 0, row = 0; const side = 2048;
    for (const one of [...seen].sort((a, b) => b.at[3] - a.at[3])) { const [, , pw, ph] = one.at; if (x + pw + 2 > side) { x = 0; y += row + 2; row = 0; } one.sheet = [x, y]; x += pw + 2; row = Math.max(row, ph); }
    const high = y + row;
    for (const [i, hour] of Object.keys(hours).entries()) {
      const from = Math.min(2, i); H.mixMood(order[from], order[from + 1], i - from); clock.step(0.0001, 60); clock.step(0.0001, 60); hold();
      renderer.shadowMap.needsUpdate = true;
      ghost(true); post.render(time); const behind = read().slice(), back = document.createElement('canvas'); back.width = w; back.height = h; back.getContext('2d').drawImage(flat, 0, 0);
      const sheet = document.createElement('canvas'); sheet.width = side; sheet.height = high; const s = sheet.getContext('2d');
      for (const one of seen) {
        ghost(true, meshes(one.root)); post.render(time);
        const data = read(), [px, py, pw, ph] = one.at, cut = s.createImageData(pw, ph);
        // The picture is piece * a + background * (1 - a): solve it for the piece, so that the layers add up to the scene again.
        for (let yy = 0; yy < ph; yy++) for (let xx = 0; xx < pw; xx++) { const k = ((py + yy) * w + px + xx) * 4, to = (yy * pw + xx) * 4, a = one.cover[k] / 255;
          if (a < 0.02) continue; for (const c of [0, 1, 2]) cut.data[to + c] = (data[k + c] - (1 - a) * behind[k + c]) / a; cut.data[to + 3] = a * 255; }
        s.putImageData(cut, ...one.sheet);
      }
      ghost(false);
      sheets[hour] = { back: url(back), pieces: url(sheet) };
    }
    const n = (values) => values.map((value) => Math.round(value));
    return { sheets, plan: { size: [w, h], pieces: seen.map((one) => ({ at: n(one.at), sheet: one.sheet, z: Math.round(one.z * 10) / 10, ...(one.car === undefined ? { foot: n(one.foot) } : { car: one.car, hang: one.hang.map((v) => Math.round(v * 10) / 10) }) })), way } };
  }, [`/@fs${root}paper-demo/${name}.js`, `/@fs${root}paper-demo/vendor/papercraft/templates/popup-3d/harness.js`, w, h]);
  for (const [hour, sheet] of Object.entries(result.sheets)) for (const [part, data] of Object.entries(sheet)) {
    const png = join(pictures, 'x.png'); writeFileSync(png, Buffer.from(data, 'base64'));
    execFileSync('cwebp', ['-quiet', '-q', part === 'back' ? '76' : '78', '-m', '6', png, '-o', join(out, `${name}-${shape}-${hour}-${part}.webp`)]);
  }
  writeFileSync(join(out, `${name}-${shape}.json`), JSON.stringify(result.plan));
  console.log(shape, result.plan.pieces.length, 'pieces'); await page.close();
}
rmSync(pictures, { recursive: true });
await browser.close();
