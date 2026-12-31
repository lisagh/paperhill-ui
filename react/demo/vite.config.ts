import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: { alias: { papercraft: fileURLToPath(new URL('../../paper-demo/vendor/papercraft', import.meta.url)) } },   // only the village background
  server: { port: 5188, strictPort: true, fs: { allow: [fileURLToPath(new URL('../..', import.meta.url))] } },
});
