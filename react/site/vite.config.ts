import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The public website. `npm run build:site` makes plain files in react/site/dist that work on any host, in any folder. */
export default defineConfig({
  base: './',
  resolve: { alias: { papercraft: at('../../paper-demo/vendor/papercraft') } },   // only for tools/record-scene.mjs
  server: { port: 5189, strictPort: true, fs: { allow: [at('../..')] } },
  build: { outDir: at('./dist'), emptyOutDir: true, chunkSizeWarningLimit: 1200 },
});
