import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const at = (path: string) => fileURLToPath(new URL(`react/${path}`, import.meta.url));

export default defineConfig({
  // Tests render the components as a browser would, through react-native-web.
  resolve: { alias: [
    { find: 'react-native', replacement: 'react-native-web' },
    { find: 'paperhill-ui/styles.css', replacement: at('styles/styles.css') }, { find: 'paperhill-ui/paper.css', replacement: at('paper/paper.css') },
    { find: 'paperhill-ui/scene', replacement: at('src/Scene.tsx') }, { find: /^paperhill-ui$/, replacement: at('src/index.ts') },
  ] },
  test: { environment: 'jsdom', exclude: ['**/node_modules/**', 'tools/**'] },
});
