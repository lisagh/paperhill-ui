---
name: paperhill-ui
description: Build React interfaces with Paperhill UI (the package paperhill-ui), 55 accessible components with an optional cut-paper style. Use when a project imports this package, or when someone asks for Paperhill UI, or asks to install it, add its forms, dialogs, menus or tables, turn on the paper style, change its colors or theme, or show one of its animated paper scenes.
---

# Paperhill UI for React

55 components for React 18 and 19, on the web only. Two looks: plain, or cut and layered paper. No dependencies except React.

## 1. Install

Look at `package.json` first. If `paperhill-ui` is there, go to step 2.

```sh
npm install paperhill-ui
```

## 2. Load the styles, once, where the app starts

```tsx
import 'paperhill-ui/styles.css';      // always
import 'paperhill-ui/paper.css';       // only for the paper style, after styles.css
```

Paper style: also put `className="ph-paper"` on one element around the app, or on `ThemeProvider`. Without it, components are plain. Set the page's own background yourself.

In Next.js, import both in `app/layout.tsx`. Components run in the browser, so a file that passes them functions such as `onClick` needs `'use client'`. Import `ThemeProvider`, `palettes` and `createTheme` from `paperhill-ui/theme`, which also works in server components.

## 3. Choose the colors

Ask which one they want, or use the brand color that the project already has.

```tsx
import { ThemeProvider, createTheme, palettes } from 'paperhill-ui/theme';

<ThemeProvider theme={palettes.autumn} className="ph-paper">{children}</ThemeProvider>
<ThemeProvider theme={createTheme('#2c5f4a')} className="ph-paper">{children}</ThemeProvider>
```

- Ready-made: `autumn` (white paper with red, green and yellow sheets; use it if the user has no wish), `blue`, `green`, `graphite` (white paper, one color), `berry` (colored paper), `night` (dark).
- The website names them after their scenes: Snow is `blue`, Village `autumn`, Forest `green`, Coast `graphite`, Lavender `berry`, Camp `night`.
- `createTheme('#rrggbb')` makes a whole theme from one color and keeps the text readable. It darkens a color that is too light. Add `{ mode: 'dark' }` for a dark one, or your own values: `createTheme('#2c5f4a', { danger: '#8c1c1c' })`.
- Without `ThemeProvider`, the colors follow the device's light or dark setting.
- A style sheet can set the same values: `--ph-accent`, `--ph-surface`, `--ph-text`, `--ph-text-muted`, `--ph-border-field`, `--ph-danger` and so on.
- If you choose colors by hand, check them with `contrast(a, b)`: 4.5 or more for text, 3 for the edges of controls.
- To keep the site's font in the paper style, set `--paper-font: inherit`.

- `Button` and `IconButton` can have a color of their own: `color="teal"` (red, orange, yellow, green, teal, blue, purple, gray), strong with `variant="primary"` and soft with `secondary`. Keep one main color on a page, and never let color alone say something.

For all else, change the theme, not single components. Do not write CSS against `.ph-…` classes to recolor them.

## Only a paper scene

If the user wants just the animated paper world (village, mountain, forest, coast, lavender, camp), use `paperhill-ui/scene`. It needs no style sheet, no `ThemeProvider` and no `ph-paper`.

```tsx
import { Scene } from 'paperhill-ui/scene';
<Scene name="camp" style={{ height: 480 }}><h1>Title</h1></Scene>
<Scene name="forest" style={{ position: 'fixed', inset: 0, zIndex: -1 }} />
```

- The films are not in the package. Save the scene's seven files (6 to 11 MB) in `public/scenes`; tell the user the size first:

```sh
mkdir -p public/scenes && cd public/scenes
for part in wide-1440.webp wide-2560.webp wide-open.mp4 wide-loop.mp4 tall-1080.webp tall-open.mp4 tall-loop.mp4; do curl -fO "https://lisagh.github.io/paperhill-ui/scenes/camp-$part"; done
```

- In the user's color: `color="#2c5f4a"` (version 0.2.0 or later). It moves the main color and keeps light, shadows and accents. The files stay the same and must come from the same site. A browser page can show about 16 of these at once.
- Give it a height. If the box is not shaped like the screen, set `shape="wide"` or `shape="tall"`.
- Text on top needs a solid card or a checked contrast. Add a switch that sets `moving={false}`: the film never ends by itself.

## 4. Choose the component

`Rating`, `FileUpload`, `NavBar`, `Hero`, `Carousel` and `Timeline` need version 0.3.0 or later. `Ticket`, `Leaflet`, `Stamp`, `Envelope`, `BarChart`, `SignatureField`, `DayLeaf` and `PunchCard` need 0.4.0; if the installed version does not have them, say so and do not imitate them.

| Need | Use |
|---|---|
| Something happens on this page | `Button` (`variant`: primary, secondary, danger; `color`; `loading`), `IconButton` (`label`, `icon`, `color`) |
| Go to another page | `Link` (`href`, `current`). Never a Button |
| A few actions behind one button | `Menu` (`label`, `items: { label, onClick, danger?, disabled? }[]`) |
| Text | `TextField` (`type`), `TextArea`, `SearchField` (`onSearch`), `NumberField` (`min`, `max`, `step`) |
| Yes or no, sent with a form | `Checkbox` (`checked`, `mixed`) |
| On or off, at once | `Switch` (`on`, `defaultOn`) |
| One of 2 to 5 | `RadioGroup`; `SegmentedControl` for short words, such as views |
| One of 6 or more | `Select`; `Combobox` when the list is long enough to filter |
| About how much | `Slider` (`min`, `max`, `step`, `format`) |
| A number of stars | `Rating` (`max`; `readOnly` shows one, also 4.5) |
| Files | `FileUpload` (`accept`, `multiple`, `maxSize` in MB, `onChange` gives `File[]`). Check the files on the server too |
| The top of a site | `NavBar` (`name`, `logo`, `href`, `links: { label, href, current?, onClick? }[]`, children at the end). It makes its own `<header>` and phone menu |
| The first screen of a site | `Hero` (`title`, `text`, `actions`, `place`, `background`: a `Scene` or a picture). With a moving Scene, give people a switch to stop it |
| A date | `DatePicker`; `Calendar` when it is always open. Dates are text: `2027-01-20` |
| Parts of one page | `Tabs` (`tabs: { value, label, content }[]`), `Accordion` (`items: { title, content }[]`) |
| Where am I | `Breadcrumbs`, `Steps` (`current` counts from 0), `Pagination` (`page` counts from 1) |
| Must be answered now | `Dialog` (`open`, `onClose`, `title`, `actions`; `alert` for a dangerous question) |
| More room at the side | `Drawer`, same props as Dialog |
| A short explanation | `Popover` (opens on click); `Tooltip` (only a hint for one control, never needed information) |
| It worked, or it failed | `Toast` after an action; `Notice` (`tone`) stays in the page |
| Waiting | `ProgressBar` if the share is known, `Spinner` if not, `Skeleton` for a page that is loading |
| Nothing there | `EmptyState` (`title`, `text`, `action`) |
| A block of content | `Card` (`title`, `headingLevel`, `layers`, `banner`), `Divider` |
| Rows | `List` (`items: { title, detail?, start?, href? or onClick? }[]`), `Table` (`columns`, `rows` with an `id`, `sort`, `onSort`) |
| Cards to look through | `Carousel` (`label`, `slides: { title, content }[]`). Do not hide something important in it |
| A career, the plan of a day | `Timeline` (`label`, `items: { time, title, content? }[]`, `headingLevel`) |
| A seat, coupon or collection, used once | `Ticket` (`title`, `stub`, `action`, `done`, `torn`, `onTear`) |
| A short guide in 3 or 4 parts | `Leaflet` (`panels: { title, content }[]`, `words`). For questions and answers, use `Accordion` |
| Done, and it will not change | `Stamp` (`detail`, `ink`: accent, danger, text). For a state that still changes, use `Badge` |
| One message that deserves a moment | `Envelope` (`title` on the outside). Never for something a person must not miss |
| Compare a few amounts | `BarChart` (`title`, `bars: { label, value }[]`, `mark` for the one that matters, `format`) |
| A signature | `SignatureField` (`name`, `onChange` gives `{ drawn }` or `{ typed }`) |
| One date, large | `DayLeaf` (`date`, children). To choose a date, use `DatePicker` |
| Visits or lessons, counted | `PunchCard` (`title`, `value`, `max`, `reward`) |
| Small things | `Badge` (`tone`), `Tag`, `TagGroup`, `Avatar` (`name`, `src`), `Icon` (`name`) |

Every prop is in the package's types, `dist/types/react/src/*.d.ts`. Read them instead of guessing; props of MUI or shadcn/ui do not work here.

## 5. Rules

- **`onChange` gives the value, not an event**: `onChange={setEmail}`.
- **Keep the value or do not**: `value` with `onChange`, or `defaultValue` alone. `Checkbox` uses `checked`, `Switch` uses `on`.
- **`label` is required and always visible.** There is no `placeholder`. Put examples and rules in `help`.
- **`error="Enter an email address."`** marks the field, shows the text and reads it out. Say how to fix it. Do not add your own error element.
- **Forms**: give fields a `name` and read `new FormData(form)`. All controls work, also `Select`, `Combobox` and `DatePicker`. A `Button` sends a form only with `type="submit"`.
- **While sending**, use `loading`, not `disabled`, and keep the words the same.
- **Keep `Toast` in the page all the time** and change its `message`; do not add and remove the component. A screen reader may miss it otherwise.
- **Keep `Dialog` and `Drawer` in the page too**, and change `open`. They handle the focus and the Escape key.
- **`headingLevel`** of Card and Accordion must fit the page outline. It does not change the look.
- **Do not decorate.** Use a paper component only where its action is true: a `Ticket` for something used once, a `Stamp` for something final. One or two on a page. No rows of three equal cards with icons, no gradients, no invented numbers or quotes.
- Buttons say what happens ("Save changes"), not "OK" or "Submit".

## Example

```tsx
import { useState, type FormEvent } from 'react';
import { Button, Card, Select, TextField, Toast } from 'paperhill-ui';

const countries = [{ value: 'ie', label: 'Ireland' }, { value: 'pt', label: 'Portugal' }];

export function AccountForm({ save }: { save: (data: FormData) => Promise<void> }) {
  const [error, setError] = useState<string>(), [message, setMessage] = useState<string>(), [saving, setSaving] = useState(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!String(data.get('email')).includes('@')) return setError('Enter an email address, such as ana@example.com.');
    setError(undefined); setSaving(true);
    try { await save(data); setMessage('Your changes are saved.'); } catch { setMessage('We could not save. Try again.'); } finally { setSaving(false); }
  };
  return (
    <Card title="Account settings" headingLevel={2} layers={1}>
      <form onSubmit={submit} noValidate>
        <TextField label="Email" name="email" type="email" autoComplete="email" help="We send receipts to this address." error={error} required />
        <Select label="Country" name="country" options={countries} defaultValue="ie" />
        <Button type="submit" loading={saving}>Save changes</Button>
      </form>
      <Toast message={message} onClose={() => setMessage(undefined)} />
    </Card>
  );
}
```

## Paper decorations

Only when asked for. Put them inside a `Card`.

```tsx
import { Flowers, Hills } from 'paperhill-ui/paper';
import 'paperhill-ui/flowers.css';      // only for Flowers

<Card title="Welcome" banner><Hills />Text</Card>
<Card title="Welcome"><Flowers />Text</Card>
```

## Before you finish

1. The project's type check passes.
2. Open the page: no errors in the console, the paper style shows if it was asked for, and nothing is cut off at a width of 320 pixels.
3. Go through the page with Tab, Enter, Space, the arrow keys and Escape.

Tell the user what you did not check. The library itself has not been tried with a screen reader or on Android.
