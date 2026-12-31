import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Web only: the library's own components, drawn by react-native-web. Only the village background uses three.js.
export default defineConfig({
  resolve: {
    alias: {
      'react-native': 'react-native-web',
      papercraft: fileURLToPath(new URL('./vendor/papercraft', import.meta.url)),
    },
  },
  server: { port: 5187, strictPort: true },
});
