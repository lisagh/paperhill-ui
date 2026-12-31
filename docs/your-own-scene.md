# Make a paper scene of your own

A guide for an AI assistant that can run commands, and for people. The result is a film, a GIF, or the files for a `<Scene>` on a website.

Tried on a Mac with Apple silicon: a picture takes about ten seconds, the films about five minutes. Windows and Linux have not been tried.

## 1. Get the tools

Needed: Node 24, git, `ffmpeg` and `cwebp` (on a Mac: `brew install ffmpeg webp`). Ask before you install something for the whole computer.

```sh
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/lisagh/paperhill-ui paper-scene
cd paper-scene
git sparse-checkout set --no-cone '/*' '!/react/site/public/scenes/'
git checkout main
npm ci
npx playwright-core install chromium
```

## 2. Make the scene

Copy the scene in `paper-demo/` that is closest to the wish, for example `cp paper-demo/camp.js paper-demo/my-scene.js`, and change the copy:

| File | What it has |
|---|---|
| `camp.js` | Night, tents, a fire, a lake with a jetty |
| `coast.js` | Sea, a lighthouse, boats |
| `forest.js` | A stream, a bridge, many trees |
| `lavender.js` | Rows of flowers, a farmhouse |
| `mountain.js` | Snow, a peak, a cable car |

`C` at the top has the colors, `mood` and `light` the time of day, and the rest places the pieces. `kit.js` has what they share: trees, rocks, houses, boats, lamps. New pieces are drawn as flat outlines, like the ones in these files. Do not only change the colors: move the path and the water, and give the scene a landmark of its own.

## 3. Look at it first

Leave `npm run site` running in another terminal. Then:

```sh
node tools/record-scene.mjs my-scene camp --out my-scene --still
```

Open `my-scene/camp-wide-1440.webp` and look at it. Nothing should float, overlap badly or be cut off, and the landmark should be easy to see. Change the scene and repeat until it is right. **Show the picture to the person and ask before recording.**

## 4. Record it

```sh
node tools/record-scene.mjs my-scene camp --out my-scene
```

It makes a wide and a tall version. Each has a film that folds open (8 seconds) and one that goes round without a visible end (12 seconds).

One film of 20 seconds, to share:

```sh
ffmpeg -i my-scene/camp-wide-open.mp4 -i my-scene/camp-wide-loop.mp4 -filter_complex "[0][1]concat=n=2" my-scene/film.mp4
```

A GIF that goes round:

```sh
ffmpeg -i my-scene/camp-wide-loop.mp4 -vf "fps=10,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=none" my-scene/scene.gif
```

A GIF is easy to paste anywhere, but it is small and coarse next to the film, and cannot be paused. On a website, use the film.

## 5. On a website with React

Copy the seven `camp-…` files to `public/my-scene`, and say where they are:

```tsx
import { Scene } from 'paperhill-ui/scene';

<Scene name="camp" files="/my-scene" label="A harbor at dusk" moving={moving} style={{ height: 480 }} />
```

`name` only says how the file names begin, so it stays the name that you gave the recorder. Leave out `color`: it is made for the six scenes of the library. Give people a button that sets `moving` to `false` (WCAG 2.2.2).

## License

The scenes and papercraft, which draws them, are MIT. Keep the notes at the top of the files when you share the code.
