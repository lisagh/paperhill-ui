// Makes dist/: four JavaScript files, their types, and the style sheets with their pictures and fonts. Run: npm run build
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
// Only index.js and scene.js are marked for the browser: a server component may import a theme and put it around the page.
rmSync(at('dist'), { recursive: true, force: true });
await build({
  root: at('.'), configFile: false, logLevel: 'warn',
  build: {
    outDir: at('dist'), minify: false, target: 'es2022',
    lib: { entry: { index: at('src/index.ts'), theme: at('src/themes.ts'), scene: at('src/Scene.tsx'), paper: at('paper/index.tsx') }, formats: ['es'] },
    rollupOptions: { external: /^react/, output: { banner: (chunk) => (chunk.name === 'index' || chunk.name === 'scene' ? "'use client';" : ''), chunkFileNames: '[name].js' } },
  },
});
execFileSync(process.execPath, [at('../node_modules/typescript/bin/tsc'), '-p', at('tsconfig.build.json')], { stdio: 'inherit' });

const read = (path) => readFileSync(at(path), 'utf8');
mkdirSync(at('dist/paper'));
writeFileSync(at('dist/styles.css'), read('styles/styles.css').replace("@import './tokens.css';", () => read('styles/tokens.css')));
const shared = '../../paper-demo/paper/';
for (const file of ['paper.css', 'flowers.css']) writeFileSync(at(`dist/paper/${file}`), read(`paper/${file}`).replaceAll(shared, './'));
for (const file of ['cuts.css', 'flower-cuts.css', 'paper.png', 'paper-plain.png', 'font']) cpSync(at(`paper/${shared}${file}`), at(`dist/paper/${file}`), { recursive: true });
