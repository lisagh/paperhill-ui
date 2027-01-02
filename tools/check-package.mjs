// Packs the React library and uses the package in an empty project, as someone who installs it would.
//   npm run build:react && node tools/check-package.mjs [folder for the package]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const react = fileURLToPath(new URL('../react', import.meta.url)), project = mkdtempSync(join(tmpdir(), 'package-')), out = resolve(process.argv[2] ?? project);
const { version, exports } = JSON.parse(readFileSync(join(react, 'package.json'), 'utf8'));
mkdirSync(out, { recursive: true });
execFileSync('npm', ['pack', '--pack-destination', out], { cwd: react, stdio: 'inherit' });
writeFileSync(join(project, 'package.json'), '{ "private": true, "type": "module" }');
execFileSync('npm', ['install', '--no-audit', '--no-fund', join(out, `paperhill-ui-${version}.tgz`), 'react', 'react-dom'], { cwd: project, stdio: 'inherit' });
const home = join(project, 'node_modules/paperhill-ui');
for (const [name, where] of Object.entries(exports)) for (const file of typeof where === 'string' ? [where] : Object.values(where)) if (!existsSync(join(home, file))) throw new Error(`${name}: ${file} is not in the package`);
writeFileSync(join(project, 'use.js'), `
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Button } from 'paperhill-ui';
import { ThemeProvider, palettes } from 'paperhill-ui/theme';
import { Scene } from 'paperhill-ui/scene';
import 'paperhill-ui/paper';
const page = renderToString(h(ThemeProvider, { theme: palettes.blue }, h(Scene, { name: 'camp' }, h(Button, null, 'Save'))));
if (!/<button[^>]*>.*Save/s.test(page) || !page.includes('camp-wide-1440.webp')) throw new Error('The package does not draw a button on a scene: ' + page);
`);
execFileSync('node', ['use.js'], { cwd: project, stdio: 'inherit' });
rmSync(project, { recursive: true });
console.log(`paperhill-ui ${version} works in an empty project`);
