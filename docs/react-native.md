# The React Native version (an experiment)

`src/` has the same 41 components for React Native, on the web, iOS and Android. It is not part of the `paperhill-ui` package. Its values come from `tokens/tokens.json`, which one command turns into TypeScript, CSS, Swift and Android resources (`platforms/`).

## Use it

```sh
npm install
npm run tokens   # after editing tokens/tokens.json
npm test
```

```tsx
import { Button, Card, Select, TextField } from './src';

<Card title="Account settings" layers={2} banner>
  <TextField label="Email" help="We send receipts to this address." error={error} onChangeText={setEmail} />
  <Select label="Country" options={countries} defaultValue="ie" onChange={setCountry} />
  <Button label="Save changes" onPress={save} />
</Card>
```

The example app is in `example/`: run `npm install`, then `npm run web`, `npm run ios` or `npm run android`.

## What is checked in the React Native version, and what is not

| | Web | iOS | Android |
|---|---|---|---|
| App code bundles | Yes | Yes | Yes |
| Component tests, with axe on every component | Yes, in a simulated browser | No | No |
| Opened and used | Yes, in Chromium only, light and dark, keyboard | **Not yet** | **Not yet** |
| Tried with a screen reader | **Not yet** | **Not yet** | **Not yet** |

The same screen is not yet compared across the three platforms automatically.

## Paper style (web only)

Inspired by [papercraft](https://github.com/xikhar/papercraft) by xikhar, an agent skill for building pop-up paper worlds. The idea of an interface made of cut, layered paper comes from there. The components, the paper CSS and the generated grain and outlines are written for this library.

`paper-demo/paper/` is a skin that makes the same components look like cut and layered paper on any web page. The components are not changed. Import `paper.css`, put `class="paper"` on a wrapper, and keep your own theme colors: the paper grain is one image with no color of its own, so it works over any of them. There is no script and no 3D. States come from what the components already tell assistive technology (`aria-disabled`, `aria-busy`, `aria-invalid`, `role="alert"`), and the components name their parts with `data-part` (a Card uses `data-card`).

Two decorations are optional. `<Hills />` puts cut hills along the top of a Card. `<Flowers />` adds paper flowers and is a separate option: import `flowers.css` as well, or leave it out and nothing about flowers is loaded. Both are in `Cut.tsx`, and the demo has a button that adds and removes the flowers.

`make.mjs` generates the grain (`paper.png`, and the smoother `paper-plain.png` for white sheets: set `--grain: var(--grain-plain)`) and the cut outlines (`cuts.css`, and `flower-cuts.css` for the flowers). The text is set in Barlow (SIL Open Font License, in `paper/font`). To keep your site's font, set `--paper-font: inherit`.

Run `npm run demo:paper` with Node 24, then open http://localhost:5187. The demo shows the style on a white page with one blue, a color page and a dark page. Its fourth background, a folded village, comes from [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT). An unchanged copy is in `paper-demo/vendor/papercraft`, with its license, and `world.js` is adapted from its countryside example. The paper style does not use its code.

