# Paperhill UI

55 accessible React components made of cut paper, for React 18 and 19. **[See them and try them](https://lisagh.github.io/paperhill-ui/)**

```sh
npm install paperhill-ui
```

```tsx
import { Button, Card, TextField, ThemeProvider, createTheme } from 'paperhill-ui';
import 'paperhill-ui/styles.css';
import 'paperhill-ui/paper.css';   // only for the paper style

<ThemeProvider theme={createTheme('#2c5f4a')} className="ph-paper">
  <Card title="Account settings">
    <TextField label="Email" name="email" />
    <Button type="submit">Save changes</Button>
  </Card>
</ThemeProvider>
```

- **Your colors.** One color is enough: the rest is worked out, and text stays readable. Six ready palettes are included.
- **Paper is optional.** Leave out `paper.css` and the same components are plain.
- **Accessibility is part of each component**: labels, errors, keyboard, focus and touch size. Screen readers and Android have not been tried yet.

## Only a paper scene

```tsx
import { Scene } from 'paperhill-ui/scene';

<Scene name="camp" style={{ height: 480 }}><h1>Your words on top</h1></Scene>
```

It needs no theme and no style sheet. From version 0.2.0, add `color="#7b3fb5"` for a scene in your own color. The films are not in the package: save those of the scene you want from [the Scenes page](https://lisagh.github.io/paperhill-ui/#/scenes) in `public/scenes`.

## More

Every component with its code is on [the website](https://lisagh.github.io/paperhill-ui/). For AI assistants there is a guide in `skills/paperhill-ui/SKILL.md`. The code, the accessibility notes and the issues are on [GitHub](https://github.com/lisagh/paperhill-ui).

MIT license, by Lisha Chen. The idea of an interface made of cut paper comes from [papercraft](https://github.com/xikhar/papercraft) by xikhar. The paper style is set in [Barlow](https://github.com/jpt/barlow) (SIL Open Font License).
