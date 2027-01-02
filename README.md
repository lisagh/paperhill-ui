# Paperhill UI

Accessible React components made of cut paper. **[See them and try them](https://lisagh.github.io/paperhill-ui/)**

![The Paperhill UI website: a paper mountain with a cable car and a cabin, behind a paper card that says how to install it](docs/mountains.webp)

- **55 components** for forms, navigation, dialogs, feedback and content. Eight of them only make sense in paper: a ticket that tears, a leaflet that folds, a stamp, an envelope, a punch card. They use the browser's own buttons, checkboxes, dialogs and tables, and need nothing but React.
- **Your colors.** One color is enough: the rest is worked out, and text stays readable in light and dark. Six ready palettes and eight button colors are included.
- **Paper is optional.** Cut edges, layers and grain come from one style sheet. Leave it out and the same components are plain.
- **Accessibility is part of each component**: labels, errors, keyboard, focus and touch size.

**Status:** an early version (0.x). Names may still change before 1.0.

## Use it

```sh
npm install paperhill-ui
```

```tsx
import { Button, Card, TextField, ThemeProvider, createTheme } from 'paperhill-ui';
import 'paperhill-ui/styles.css';
import 'paperhill-ui/paper.css';   // only for the paper style

<ThemeProvider theme={createTheme('#2c5f4a')} className="ph-paper">
  <Card title="Account settings">
    <TextField label="Email" name="email" error={error} onChange={setEmail} />
    <Button onClick={save}>Save changes</Button>
  </Card>
</ThemeProvider>
```

It works with React 18 and 19.

## Colors

`createTheme('#2c5f4a')` makes a whole theme, and `createTheme('#2c5f4a', { mode: 'dark' })` a dark one. A color that is too light for text is darkened until it passes WCAG AA. `palettes` has blue, green, graphite, berry, autumn and night. A theme is a plain object that becomes CSS variables (`--ph-accent`), so any value can be replaced.

`<Button color="teal">` uses one of eight colors, strong or soft, the same in every theme.

![The same page further down: a paper village in autumn colors, with a small shop made of the components](docs/village.webp)

## Try it

`npm run site`, then open http://localhost:5189. Every component has controls to change it and the code to copy. `npm run build:site` makes plain files in `react/site/dist` for any host.

## Scenes

Six paper worlds that fold open by themselves: `village`, `mountain`, `forest`, `coast`, `lavender` and `camp`. You can use one alone, with no theme, no style sheet and no other component:

```tsx
import { Scene } from 'paperhill-ui/scene';

<Scene name="camp" style={{ height: 480 }}><h1>Your words on top</h1></Scene>
<Scene name="coast" color="#7b3fb5" style={{ height: 480 }} />   // in your color
<Scene name="forest" style={{ position: 'fixed', inset: 0, zIndex: -1 }} />   // behind a page
```

![Forest stream, lighthouse coast, lavender fields and a moonlit camp, all made of paper](docs/scenes.webp)

A scene is a picture and two short films, so it costs the browser very little. Its seven files are not in the package. Save those of the scene you want from [the Scenes page](https://lisagh.github.io/paperhill-ui/#/scenes) in `public/scenes` in your project, or name another folder with `files`. A phone loads 2 to 3 MB and a computer 4 to 8 MB. From version 0.4.0, `npx paperhill-ui add-scene mountain` saves them for you.

For a world of your own, give [this guide](docs/your-own-scene.md) to an AI assistant: it makes a film, a GIF or the files for `<Scene>`.

| Prop | Use |
|---|---|
| `name` | The scene |
| `color` | From version 0.2.0. Another main color, such as `#2c5f4a`. Light, shadows and accents stay. Needs WebGL, and files from your own site; otherwise the scene keeps its own colors |
| `files` | The folder on your site, `/scenes` if left out |
| `moving` | `false` stops it. Left out, it moves unless the visitor asked for less motion or less data |
| `shape` | `wide` or `tall`. Left out, it goes by the screen; say it when the box has another shape |
| `label` | What the picture shows. Leave it out for decoration |

The films go round without an end, so give people a switch that sets `moving` to `false` (WCAG 2.2.2). To fold a scene open again, change its `key`.

The scenes are drawn in `paper-demo/` and filmed with `tools/record-scene.mjs`. `tools/record-layers.mjs` cuts the first one into flat layers, which phones play with instead of the 3D scene.

## For AI assistants

`react/skills/paperhill-ui/SKILL.md` tells an assistant how to install the library, choose a component and a color, and what to avoid. In Claude Code, add it as a plugin:

```sh
claude plugin marketplace add lisagh/paperhill-ui
claude plugin install paperhill-ui@paperhill
```

Other assistants can read the same file. It is also inside the package.

## Components

| Group | Components |
|---|---|
| Actions | Button, IconButton, Link, Menu |
| Forms | TextField, TextArea, SearchField, NumberField, Checkbox, RadioGroup, SegmentedControl, Switch, Slider, Select, Combobox, Calendar, DatePicker, FileUpload, Rating |
| Navigation | NavBar, Tabs, Accordion, Breadcrumbs, Pagination, Steps |
| Over the page | Dialog, Drawer, Popover, Tooltip, Toast |
| Feedback | Notice, ProgressBar, Spinner, Skeleton, EmptyState |
| Content | Hero, Carousel, Timeline, Card, Badge, Tag, TagGroup, Avatar, List, Table, Divider, Icon |

Every control follows the same rules: a visible `label`, `help` or `error` text tied to it, and a `ref` for moving the focus to it. You can keep its value (`value` and `onChange`) or let the control keep it (`defaultValue`). [ACCESSIBILITY.md](ACCESSIBILITY.md) lists the keys of each component, where each rule comes from, and what has not been tried.

## What is checked, and what is not

| | |
|---|---|
| Automatic tests, with axe on every component | Yes, on every change |
| Every page of the website with axe, at 1280 and 360 pixels wide | Chromium, Firefox and WebKit (Safari's engine) |
| Keyboard and mouse on the controls that open, move or choose | Chromium, Firefox and WebKit |
| Safari on iPhone | A short look in the iOS simulator: menu, dialog and list |
| Android | **Not yet** |
| VoiceOver on a Mac, by an automatic test: what it says about 9 components | WebKit. [What was heard](ACCESSIBILITY.md#what-is-checked) |
| Screen readers, used by a person; NVDA, JAWS, TalkBack | **Not yet** |

## Work on it

Needs Node 24.

```sh
npm install
npm test             # types, generated files and all tests
npm run site         # the website, while you work
npm run build:react  # the package, in react/dist
```

| Folder | |
|---|---|
| `react/` | The package: components, styles, paper, skill, tests and website |
| `src/` | An experiment: the same components for [React Native](docs/react-native.md) |
| `counter/` | The small server that counts how often the scene prompt was copied |
| `tokens/`, `platforms/` | Its design values, and the files made from them |
| `paper-demo/` | The six paper scenes (`kit.js` has what five of them share), and an unchanged copy of papercraft that draws them |

## Thanks

Inspired by [papercraft](https://github.com/xikhar/papercraft) by xikhar, an agent skill for building pop-up paper worlds. The idea of an interface made of cut, layered paper comes from there. The components, the paper CSS and the generated grain and outlines were written for this library. The scenes are adapted from papercraft's countryside example and drawn with [three.js](https://threejs.org).

## License

MIT, see [LICENSE](LICENSE). papercraft and three.js are MIT too, and the font, [Barlow](https://github.com/jpt/barlow), has the SIL Open Font License.
