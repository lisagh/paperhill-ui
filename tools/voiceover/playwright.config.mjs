import { withGuidepup } from '@guidepup/playwright';

export default withGuidepup({
  testDir: '.', testMatch: '*.spec.mjs', timeout: 120_000, retries: 1, reporter: 'list', outputDir: 'results',
  use: { browserName: 'webkit', baseURL: 'http://127.0.0.1:5197/' },
  webServer: { command: 'npx vite preview react/site --config react/site/vite.config.ts --host 127.0.0.1 --port 5197 --strictPort', cwd: '../..', url: 'http://127.0.0.1:5197/', reuseExistingServer: false },
});
