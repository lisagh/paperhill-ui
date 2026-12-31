#!/usr/bin/env node
// Saves the seven files of a scene in your project:  npx paperhill-ui add-scene mountain [--to public/scenes]
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const scenes = ['village', 'mountain', 'forest', 'coast', 'lavender', 'camp'];
const parts = ['wide-1440.webp', 'wide-2560.webp', 'wide-open.mp4', 'wide-loop.mp4', 'tall-1080.webp', 'tall-open.mp4', 'tall-loop.mp4'];
const from = process.env.PAPERHILL_SCENES ?? 'https://lisagh.github.io/paperhill-ui/scenes';
const help = `Usage: npx paperhill-ui add-scene <${scenes.join('|')}> [--to public/scenes]`;
const stop = (message) => { console.error(message); process.exit(1); };

let input;
try { input = parseArgs({ allowPositionals: true, options: { to: { type: 'string', default: 'public/scenes' }, help: { type: 'boolean', short: 'h' } } }); } catch (error) { stop(`${error.message}\n${help}`); }
const { values: { to, help: asked }, positionals: [command, name, ...more] } = input;
if (asked) { console.log(help); process.exit(0); }
if (command !== 'add-scene' || !scenes.includes(name) || more.length) stop(help);

try {
  // All are loaded before one is written, so that a lost connection does not leave half a scene.
  const files = await Promise.all(parts.map(async (part) => {
    const file = `${name}-${part}`, answer = await fetch(`${from}/${file}`);
    if (!answer.ok) throw new Error(`${file}: ${answer.status}`);
    return [file, Buffer.from(await answer.arrayBuffer())];
  }));
  await mkdir(to, { recursive: true });
  for (const [file, data] of files) await writeFile(join(to, file), data);
  const size = files.reduce((sum, [, data]) => sum + data.length, 0);
  console.log(`Saved ${files.length} files (${(size / 1e6).toFixed(1)} MB) in ${to}.\n\n  import { Scene } from 'paperhill-ui/scene';\n  <Scene name="${name}" style={{ height: 480 }} />`);
  if (to.replace(/^\.\//, '').replace(/\/$/, '') !== 'public/scenes') console.log('\nThe folder is not public/scenes, so also set `files` to its address on your site.');
} catch (error) { stop(`Could not save the scene. ${error.message}`); }
