import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** The public website. `npm run build:site` makes plain files in react/site/dist that work on any host, in any folder. */
export default defineConfig({
  base: './',
  resolve: { alias: [
    { find: 'papercraft', replacement: at('../../paper-demo/vendor/papercraft') },   // for the live scenes and tools/record-scene.mjs
    // The templates import the library by its name, as they will in someone's project.
    { find: 'paperhill-ui/styles.css', replacement: at('../styles/styles.css') }, { find: 'paperhill-ui/paper.css', replacement: at('../paper/paper.css') },
    { find: 'paperhill-ui/scene', replacement: at('../src/Scene.tsx') }, { find: /^paperhill-ui$/, replacement: at('../src/index.ts') },
  ] },
  server: { port: 5189, strictPort: true, fs: { allow: [at('../..')] } },
  build: { outDir: at('./dist'), emptyOutDir: true, chunkSizeWarningLimit: 1200, rollupOptions: { input: [at('./index.html'), at('./templates/shop/index.html'), at('./live/index.html')] } },
});
