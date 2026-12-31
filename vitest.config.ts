import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Tests render the components as a browser would, through react-native-web.
  resolve: { alias: { 'react-native': 'react-native-web' } },
  test: { environment: 'jsdom' },
});
