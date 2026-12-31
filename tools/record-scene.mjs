// Turns a paper scene into the still pictures and short films that the website shows.
//   npm run site            (in another terminal)
//   node tools/record-scene.mjs world village
//   node tools/record-scene.mjs my-harbor camp --out ../my-app/public/my-scene --still   (only the pictures: fast, to look at)
// Needs Chromium (npx playwright-core install chromium), ffmpeg and cwebp. PLAYWRIGHT_FROM: a folder with another playwright-core.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const { values: { out: folder, still: stillOnly }, positionals: [scene, name] } = parseArgs({ allowPositionals: true, options: { out: { type: 'string' }, still: { type: 'boolean' } } });
if (!scene || !name) throw new Error('Say which scene (a file in paper-demo) and what to call it: record-scene.mjs world village');
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM ?? import.meta.url)('playwright-core');
const root = fileURLToPath(new URL('..', import.meta.url)), out = folder ? resolve(folder) : join(root, 'react/site/public/scenes');
mkdirSync(out, { recursive: true });
const fps = 30, opening = 8, loop = 12, blend = 1;   // seconds; the loop's end fades into its start
const shapes = [
  { as: 'wide', size: [1920, 1200], stills: { 2560: 78, 1440: 76 }, film: '1600:1000' },
  { as: 'tall', size: [1080, 1920], stills: { 1080: 74 }, film: '720:1280' },
];
const browser = await chromium.launch({ args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader']), '--enable-gpu', '--ignore-gpu-blocklist'] });
for (const { as, size: [w, h], stills, film } of shapes) {
  const frames = mkdtempSync(join(tmpdir(), 'scene-'));
  const open = async (width, height) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    await page.goto(`http://localhost:5189/licenses.txt?size=${width}x${height}`);
    await page.evaluate(async (file) => { const m = await import(file); window.__papercraft.restart(); m.setOpen(true); }, `/@fs${root}paper-demo/${scene}.js`);
    return page;
  };
  const shot = (page, seconds) => page.evaluate(async (s) => {
    window.__papercraft.step(s, 60);
    const blob = await new Promise((done) => document.querySelector('canvas').toBlob(done, 'image/png'));
    return new Promise((done) => { const r = new FileReader(); r.onload = () => done(r.result.split(',')[1]); r.readAsDataURL(blob); });
  }, seconds);
  const ratio = as === 'wide' ? 2560 / w : 1, still = await open(w * ratio, h * ratio), png = join(frames, 'still.png');
  writeFileSync(png, Buffer.from(await shot(still, opening), 'base64')); await still.close();
  for (const [width, quality] of Object.entries(stills)) execFileSync('cwebp', ['-quiet', '-q', String(quality), '-m', '6', '-resize', width, '0', png, '-o', join(out, `${name}-${as}-${width}.webp`)]);
  if (stillOnly) { rmSync(frames, { recursive: true }); console.log(as, 'picture done'); continue; }
  const page = await open(w, h); mkdirSync(join(frames, 'f'));
  for (let i = 0; i < (opening + loop) * fps; i++) writeFileSync(join(frames, 'f', `${String(i).padStart(4, '0')}.png`), Buffer.from(await shot(page, 1 / fps), 'base64'));
  await page.close();
  const input = ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(fps), '-i', join(frames, 'f/%04d.png')];
  const color = `scale=${film}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
  const save = ['-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '25', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'];
  execFileSync('ffmpeg', [...input, '-vf', `trim=0:${opening},setpts=PTS-STARTPTS,${color}`, ...save, join(out, `${name}-${as}-open.mp4`)]);
  // It starts where the opening ends, and its last second fades into the second before that point.
  execFileSync('ffmpeg', [...input, '-filter_complex', `[0]split[a][b];[a]trim=${opening}:${opening + loop},setpts=PTS-STARTPTS[a];[b]trim=${opening - blend}:${opening},setpts=PTS-STARTPTS[b];[a][b]xfade=duration=${blend}:offset=${loop - blend},${color}`, ...save, join(out, `${name}-${as}-loop.mp4`)]);
  rmSync(frames, { recursive: true });
  console.log(as, 'done');
}
await browser.close();
