// Opens every page of the built website and checks it with axe, 1280 and 360 pixels wide.
//   npm run build:site && npm run check:site            (or one browser: npm run check:site -- webkit)
// Needs the browsers: npx playwright-core install chromium firefox webkit
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as browsers from 'playwright-core';
import { preview } from 'vite';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['chromium', 'firefox', 'webkit'];
const server = await preview({ configFile: fileURLToPath(new URL('../react/site/vite.config.ts', import.meta.url)), root: fileURLToPath(new URL('../react/site', import.meta.url)), preview: { host: '127.0.0.1', port: 5197, strictPort: true } });
const home = 'http://127.0.0.1:5197/', problems = [];
let checked = 0;
try {
  for (const name of names) {
    const browser = await browsers[name].launch();
    for (const width of [1280, 360]) {
      // Less motion: a film that plays would make the colors behind the text change during the check.
      const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: 'reduce' }), page = await context.newPage();
      page.on('pageerror', (error) => problems.push(`${name} ${width}: ${error.message}`));
      await page.goto(`${home}#/components`);
      await page.locator('h1').first().waitFor();
      const components = await page.locator('nav[aria-label="Components"] a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      if (components.length < 40) throw new Error(`Only ${components.length} components found`);
      for (const path of ['#/', '#/templates', '#/colors', '#/scenes', '#/start', ...components, 'templates/shop/index.html']) {
        await page.goto('about:blank'); await page.goto(home + path);
        await page.locator('h1').first().waitFor(); await page.waitForTimeout(200);
        await page.evaluate(axe);
        const { violations } = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }));
        const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (sideways > 1) problems.push(`${name} ${width} ${path}: ${sideways} pixels too wide`);
        for (const one of violations) problems.push(`${name} ${width} ${path}: ${one.id}: ${one.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`);
        checked += 1;
      }
      await context.close();
    }
    await browser.close();
    console.log(name, 'done');
  }
} finally { await server.close(); }
console.log(`${checked} pages checked, ${problems.length} problems`);
if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
