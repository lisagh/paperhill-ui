import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
// @ts-expect-error The library does not install react-dom's types, and only the pages need them.
import { createRoot } from 'react-dom/client';
// @ts-expect-error The same.
import { createPortal } from 'react-dom';
import '../styles/styles.css';
import '../paper/paper.css';
import './site.css';
import { Badge, Button, Card, Drawer, Icon, Link, Notice, NumberField, Popover, RadioGroup, SegmentedControl, Select, Spinner, Switch, Tabs, TextField, ThemeProvider, contrast, createTheme, palettes, type ButtonColor, type Theme } from '../src';
import { Hills } from '../paper';
import { Gallery } from '../demo/gallery';
import { Scene, sceneNames, type SceneName } from '../src/Scene';
import { movesAtFirst, showScene } from './scene';
import { Story, type Part } from './story';
import shopCode from './templates/shop/Shop.tsx?raw';
import { Layers } from './Layers';
import { Sky, World } from './World';
import { importsFor, specs, startValues, type Control, type Spec, type Value } from './specs';

/* ---- The look: chosen once, used on every page ---- */
const looks = {
  blue: { name: 'Snow', back: '#dbe6f1' }, autumn: { name: 'Village', back: '#c9b27e' }, green: { name: 'Forest', back: '#abb879' }, graphite: { name: 'Coast', back: '#bebcb3' },
  berry: { name: 'Lavender', back: '#a79bb5' }, night: { name: 'Camp', back: '#102d3b' },
} as const;
type Ready = keyof typeof looks;
/** The palettes that have a paper world behind the page. */
const scenes: Partial<Record<Look['theme'], SceneName>> = { autumn: 'village', blue: 'mountain', green: 'forest', graphite: 'coast', berry: 'lavender', night: 'camp' };
type Look = { theme: Ready | 'own'; color: string; dark: boolean; paper: boolean; moving: boolean };

/* ---- Small parts ---- */
const Logo = () => (
  <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><clipPath id="logo"><path d="M2 3 30 1.500 31 30 1 31z" /></clipPath><g clipPath="url(#logo)"><path fill="#2f7f78" d="M0 0h32v32H0z" /><path fill="#c9512f" d="M0 18c7-8 12-5 17-2s10 2 15-2v18H0z" /><path fill="#f3bd57" d="M0 25c8-5 14-1 20-1s9-2 12-3v11H0z" /></g></svg>
);

function Code({ children, label, onCopy }: { children: string; label: string; onCopy?: () => void }) {
  const [copied, setCopied] = useState('');
  useEffect(() => { if (copied) { const timer = setTimeout(() => setCopied(''), 2500); return () => clearTimeout(timer); } }, [copied]);
  const copy = () => navigator.clipboard.writeText(children).then(() => { setCopied('Copied.'); onCopy?.(); }, () => setCopied('Your browser did not allow it. Select the code instead.'));
  return (
    <div className="code">
      <pre tabIndex={0} role="region" aria-label={label}><code>{children}</code></pre>
      <div className="row"><Button variant="secondary" onClick={copy} aria-label={`Copy: ${label}`}>Copy</Button><span role="status">{copied}</span></div>
    </div>
  );
}

function Knob({ control, value, onChange }: { control: Control; value: Value; onChange: (value: Value) => void }) {
  const { label, type, options = [] } = control;
  if (type === 'switch') return <Switch label={label} on={!!value} onChange={onChange} />;
  if (type === 'number') return <NumberField label={label} value={Number(value)} min={control.min} max={control.max} onChange={onChange} />;
  if (type === 'text') return <TextField label={label} value={String(value)} onChange={onChange} />;
  const choices = options.map((option) => ({ value: option, label: option }));
  return options.length <= 3 ? <SegmentedControl label={label} options={choices} value={String(value)} onChange={onChange} /> : <Select label={label} options={choices} value={String(value)} onChange={onChange} />;
}

function Playground({ spec }: { spec: Spec }) {
  const [values, setValues] = useState(() => startValues(spec));
  const code = spec.code(values), controls = Object.entries(spec.controls ?? {});
  return (
    <div className="play">
      <Card title="Try it" className="stage"><div className="example">{spec.show(values)}</div></Card>
      {controls.length > 0 && (
        <Card title="Change it" className="knobs">
          {controls.map(([name, control]) => <Knob key={name} control={control} value={values[name]!} onChange={(value) => setValues((now) => ({ ...now, [name]: value }))} />)}
          <div><Button variant="secondary" onClick={() => setValues(startValues(spec))}>Start again</Button></div>
        </Card>
      )}
      <Card title="Use it" className="use"><Code label={`Code for ${spec.name}`}>{`import { ${importsFor(code).join(', ')} } from 'paperhill-ui';\n\n${code}`}</Code></Card>
    </div>
  );
}

function ColorField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const id = useId();
  return (
    <>
      <div className="own"><label htmlFor={id}>Color</label><input id={id} type="color" value={value} onChange={(event) => onChange(event.target.value)} /></div>
      <TextField label="Or type it" help="Six digits, such as #2c5f4a." key={value} defaultValue={value} onChange={(next) => { if (/^#[0-9a-f]{6}$/i.test(next) && next !== value) onChange(next); }} />
    </>
  );
}

/* ---- Pages ---- */
const buttonColors: ButtonColor[] = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'gray'];

/** Small screens get a short first page: what it leaves out is on the page of every component. */
const small = matchMedia('(max-width: 760px)');
const useSmall = () => useSyncExternalStore((change) => { small.addEventListener('change', change); return () => small.removeEventListener('change', change); }, () => small.matches);

function Everything() {
  return (
    <Card title={`All ${specs.length} components`} className="everything">
      {groups.map((group) => <div key={group}><h3>{group}</h3><p>{specs.filter((one) => one.group === group).map((one) => <Link key={one.name} href={`#/components/${one.name}`}>{one.name}</Link>)}</p></div>)}
    </Card>
  );
}

/** For any assistant that can run commands. The skill file is part of the npm package. */
const ask = "Install paperhill-ui from npm, read its skills/paperhill-ui/SKILL.md, and use it for this project's UI.";

function Home({ look, theme, onPart, sky }: { look: Look; theme: Theme; onPart: (part: Part) => void; sky?: ReactNode }) {
  const scenic = look.paper && look.theme !== 'own';
  // The card leaves the scene as much room as it can: how to install is one press away, and it folds up to its title.
  const brief = useSmall(), [small, setSmall] = useState(false), [install, setInstall] = useState(false), more = useId();
  const first = (
    <Card title="React components made of cut paper" headingLevel={1} layers={small ? 1 : 2} className={small ? 'first small-card' : 'first'}>
      {scenic && <button type="button" className="fold" aria-expanded={!small} aria-controls={more} aria-label="Details" onClick={() => setSmall(!small)}><Icon name={small ? 'plus' : 'minus'} /></button>}
      <div id={more} hidden={small && scenic}>
      {!scenic && look.paper && <Hills />}
      <p className="lead">{specs.length} accessible components and six moving scenes, for your own site. Free and open source.</p>
      <div className="row"><Button onClick={() => go('/components/Button')}>Try the components</Button><Button variant="secondary" aria-expanded={install} onClick={() => setInstall(!install)}>Install<Icon name={install ? 'up' : 'down'} /></Button></div>
      {install && <Tabs label="How to install" tabs={[
        { value: 'assistant', label: 'AI assistant', content: <div className="ask"><p>Paste this into Claude Code, Codex or another assistant.</p><Code label="Request for an assistant">{ask}</Code></div> },
        { value: 'npm', label: 'npm', content: <Code label="Command to install">npm install paperhill-ui</Code> },
      ]} />}
      <button type="button" className="onward" onClick={() => toPart('autumn')}>See them at work<Icon name="down" /></button>
      </div>
    </Card>
  );
  return (
    <Story scenic={scenic} theme={theme} paper={look.paper} sky={sky} onPart={onPart} onStart={() => go('/start')} first={first}>
      {brief ? <Card title={`All ${specs.length} components`}>
        <p>Buttons, fields, tables, dialogs and more. Try each one, change it and copy its code.</p>
        <div className="row colors">{buttonColors.map((color) => <Button key={color} color={color} onClick={() => go('/components/Button')}>{color}</Button>)}</div>
        <div><Button onClick={() => go('/components/Button')}>See all components</Button></div>
      </Card> : <><Everything />
      <Card title="Eight button colors">
        <p>Strong or soft, the same in every theme.</p>
        <div className="row colors">{buttonColors.map((color) => <Button key={color} color={color}>{color}</Button>)}</div>
        <div className="row colors">{buttonColors.map((color) => <Button key={color} color={color} variant="secondary">{color}</Button>)}</div>
      </Card>
      <Gallery /></>}
    </Story>
  );
}

const about: Record<SceneName, string> = { village: 'Village', mountain: 'Snow mountains', forest: 'Forest stream', coast: 'Lighthouse coast', lavender: 'Lavender fields', camp: 'Moonlit camp' };
const parts = ['wide-1440.webp', 'wide-2560.webp', 'wide-open.mp4', 'wide-loop.mp4', 'tall-1080.webp', 'tall-open.mp4', 'tall-loop.mp4'];

/** One number on a small server of our own (counter/). Without an answer, nothing is shown. */
const counter = import.meta.env.VITE_COUNTER;
function useCopies() {
  const [count, setCount] = useState(0);
  const ask = (method: 'GET' | 'POST') => { if (counter) fetch(counter, { method }).then((answer) => (answer.ok ? answer.json() : Promise.reject())).then((body) => setCount(Number(body.count) || 0)).catch(() => {}); };
  useEffect(() => ask('GET'), []);
  return [count, () => ask('POST')] as const;
}

function OwnScene() {
  const [wish, setWish] = useState('a harbor at dusk, with fishing boats and strings of lights'), [count, add] = useCopies();
  return (
    <Card title="Make your own scene" className="use">
      <p>Say what you want to see and give the text to Claude Code, Codex or another assistant that can run commands. It builds the paper world on your computer and makes a film and a GIF of it.</p>
      <TextField label="Your scene" value={wish} onChange={setWish} />
      <div className="ask"><Code label="Request for a scene of your own" onCopy={add}>{`Make an animated paper scene for me: ${wish.trim() || 'a surprise'}. Follow this guide: https://raw.githubusercontent.com/lisagh/paperhill-ui/main/docs/your-own-scene.md. Show me a picture first. When I like it, record it as a film and a GIF.`}</Code></div>
      {count > 0 && <p className="count"><strong>{count.toLocaleString('en')}</strong> {count === 1 ? 'copy' : 'copies'} so far</p>}
    </Card>
  );
}

/** Phones and tablets put flat pictures on top of each other (Layers.tsx). Drawing in 3D takes more memory than they give a page. */
const touch = matchMedia('(pointer: coarse)').matches;

/** A scene that answers, with its picture until it is ready. */
function Live({ name, moving }: { name: SceneName; moving: boolean }) {
  const [state, setState] = useState<'loading' | 'ready' | 'failed' | 'slow'>('loading'), [hour, setHour] = useState(1), [gusts, setGusts] = useState(0);
  const [asked, setAsked] = useState(false), [why, setWhy] = useState(reloaded ? 'The scene was too heavy for this device.' : '');
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="preview live" ref={box}>
      <img src={`./scenes/${name}-wide-1440.webp`} alt="" />
      {state !== 'failed' && <World name={name} title={`Live scene: ${about[name]}`} over={box} hour={hour} moving={moving} gusts={gusts} onState={setState} />}
      {state === 'ready' && <Sky hour={hour} onHour={setHour} onGust={() => setGusts((now) => now + 1)} />}
      <div className="status">{state === 'loading' ? <div className="making"><Spinner label="Cutting the paper" /></div> : state === 'failed' && <Notice tone="danger" title="This browser cannot draw the scene">You see its picture. The film works too.</Notice>}</div>
    </div>
  );
}

function Scenes({ first }: { first: SceneName }) {
  const [name, setName] = useState(first), [moving, setMoving] = useState(movesAtFirst), [run, setRun] = useState(0), [own, setOwn] = useState('original'), [picked, setPicked] = useState('#2c5f4a');
  const [live, setLive] = useState('film');
  const color = own === 'own' ? picked : undefined;
  return (
    <div className="stack">
      <div className="play">
        <Card title="Scenes" headingLevel={1} className="stage">{live === 'live' ? <Live key={`${name} ${run}`} name={name} moving={moving} /> : <Scene key={`${name} ${run}`} name={name} color={color} files="./scenes" shape="wide" moving={moving} label={about[name]} className="preview" />}</Card>
        <Card title="Change it" className="knobs">
          <Select label="Scene" options={sceneNames.map((value) => ({ value: value as string, label: about[value] }))} value={name} onChange={(value) => setName(value as SceneName)} />
          {!touch && <SegmentedControl label="Show it as" help={live === 'live' ? 'Pull the sun across the sky. Move the pointer to make wind, and click for a gust.' : 'Live 3D is drawn by your own computer.'} options={[{ value: 'film', label: 'Film' }, { value: 'live', label: 'Live 3D' }]} value={live} onChange={setLive} />}
          {live === 'film' && <SegmentedControl label="Colors" options={[{ value: 'original', label: 'Original' }, { value: 'own', label: 'Your own' }]} value={own} onChange={setOwn} />}
          {live === 'film' && color && <ColorField value={picked} onChange={setPicked} />}
          <Switch label="Moving" on={moving} onChange={setMoving} />
          <div><Button variant="secondary" onClick={() => { setMoving(true); setRun((now) => now + 1); }}>Replay</Button></div>
        </Card>
        <OwnScene />
        <Card title="Use it" className="use">
          <p>1. Save these seven files in <code>public/scenes</code> of your project. They are kept out of the package, so that nobody loads films they do not use. A scene works alone: it needs no theme, no style sheet and no other component.</p>
          <ul className="files">{parts.map((part) => <li key={part}><a href={`./scenes/${name}-${part}`} download>{`${name}-${part}`}</a></li>)}</ul>
          <p>2. Put the scene where you want it.</p>
          <Code label={`Code for the scene ${about[name]}`}>{`import { Scene } from 'paperhill-ui/scene';\n\n<Scene name="${name}"${color ? ` color="${color}"` : ''}${moving ? '' : ' moving={false}'} style={{ height: 480 }}>\n  <h1>Your words on top</h1>\n</Scene>`}</Code>
          <p>Behind a whole page:</p>
          <Code label="Code for a scene behind the page">{`<Scene name="${name}"${color ? ` color="${color}"` : ''} style={{ position: 'fixed', inset: 0, zIndex: -1 }} />`}</Code>
          {color && <p>A color of your own needs version 0.2.0 or later. The page recolors the scene while it plays, so the seven files are the same for every color.</p>}
          <p>It shows a picture first and rests when it is out of sight. For people who asked for less motion, it stays a picture. Give everyone else a switch too: set <code>moving</code> to false to stop it. To fold it open again, change its <code>key</code>.</p>
        </Card>
      </div>
    </div>
  );
}

const groups = [...new Set(specs.map((spec) => spec.group))];

function ComponentList({ here, onPick }: { here: Spec; onPick?: () => void }) {
  const [query, setQuery] = useState('');
  const found = specs.filter((one) => one.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <TextField label="Find" value={query} onChange={setQuery} />
      {groups.map((group) => {
        const some = found.filter((one) => one.group === group);
        return some.length > 0 && <div key={group}><h3>{group}</h3><ul>{some.map((one) => <li key={one.name}><a href={`#/components/${one.name}`} aria-current={one === here ? 'page' : undefined} onClick={onPick}>{one.name}</a></li>)}</ul></div>;
      })}
      {found.length === 0 && <p>No component has this name.</p>}
    </>
  );
}

function Components({ name }: { name: string }) {
  const at = Math.max(0, specs.findIndex((one) => one.name.toLowerCase() === name.toLowerCase())), spec = specs[at]!;
  const [open, setOpen] = useState(false), close = () => setOpen(false);
  const beside = (step: number) => specs[(at + step + specs.length) % specs.length]!;
  return (
    <div className="columns">
      {/* On a narrow screen the list lies behind a button, in a strip that looks like the one above it, not like a form. */}
      <button type="button" className="small ways" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <i className="ph-cut strip" aria-hidden="true" /><Icon name="menu" /><span>All components</span><span className="here">{spec.name}</span>
      </button>
      <Drawer open={open} title="Components" onClose={close} className="side"><nav aria-label="All components"><ComponentList here={spec} onPick={close} /></nav></Drawer>
      <Card title="Components" className="side large"><nav aria-label="Components"><ComponentList here={spec} /></nav></Card>
      <div className="stack">
        <Card title={spec.name} headingLevel={1} layers={2}><p className="lead">{spec.text}</p></Card>
        <Playground key={spec.name} spec={spec} />
        <nav aria-label="Beside this one" className="small beside">
          <a href={`#/components/${beside(-1).name}`} aria-label={`Back to ${beside(-1).name}`}><Icon name="left" />{beside(-1).name}</a>
          <a href={`#/components/${beside(1).name}`} aria-label={`On to ${beside(1).name}`}>{beside(1).name}<Icon name="right" /></a>
        </nav>
      </div>
    </div>
  );
}

function Colors({ look, change, theme }: { look: Look; change: (part: Partial<Look>) => void; theme: Theme }) {
  const own = look.theme === 'own';
  const name = own ? `createTheme('${look.color}'${look.dark ? ", { mode: 'dark' }" : ''})` : `palettes.${look.theme}`;
  const moved = own && theme.accent.toLowerCase() !== look.color.toLowerCase();
  return (
    <div className="stack">
      <Card title="Colors" headingLevel={1} layers={2}>
        <p className="lead">Pick a ready theme, or give one color and let the library work out the rest. The whole site changes with it.</p>
        <div className="themes" role="group" aria-label="Themes">
          {(Object.keys(looks) as Ready[]).map((key) => {
            const t = palettes[key];
            return (
              <button key={key} type="button" className="theme" aria-pressed={look.theme === key} onClick={() => change({ theme: key })}>
                <span className="swatches" aria-hidden="true">{[t.accent, t.paper?.sheet1 ?? t.focus, t.paper?.sheet2 ?? t.surfaceSubtle, t.paper?.sheet3 ?? t.borderField, t.surface].map((color, i) => <i key={i} style={{ background: color }} />)}</span>
                <b>{looks[key].name}</b>{look.theme === key && <Icon name="check" />}
              </button>
            );
          })}
        </div>
      </Card>
      <div className="play">
        <Card title="Your own color">
          <ColorField value={look.color} onChange={(color) => change({ theme: 'own', color })} />
          <Switch label="Dark" on={own && look.dark} onChange={(dark) => change({ theme: 'own', dark })} />
          {moved && <Notice title="Changed a little">{`${look.color} is too ${look.dark ? 'dark' : 'light'} to read here, so the theme uses ${theme.accent}.`}</Notice>}
        </Card>
        <Card title="Can people read it?">
          <ul className="checks">
            {([['Text on paper', theme.text, theme.surface], ['Quiet text on paper', theme.textMuted, theme.surface], ['Words on a main button', theme.onAccent, theme.accent], ['Words on a second button', theme.text, theme.surfaceSubtle]] as const).map(([what, a, b]) => (
              <li key={what}><span className="sample" style={{ color: a, background: b }}>Aa</span><span>{what}</span><Badge tone={contrast(a, b) >= 4.5 ? 'success' : 'danger'}>{`${contrast(a, b).toFixed(1)} to 1`}</Badge></li>
            ))}
          </ul>
          <p>Text needs at least 4.5 to 1.</p>
        </Card>
        <Card title="Use it" className="use"><Code label="Code for this theme">{`import { ThemeProvider, ${own ? 'createTheme' : 'palettes'} } from 'paperhill-ui/theme';\n\n<ThemeProvider theme={${name}}${look.paper ? ' className="ph-paper"' : ''}>\n  {children}\n</ThemeProvider>`}</Code></Card>
      </div>
    </div>
  );
}

function Start() {
  return (
    <div className="stack narrow">
      <Card title="Get started" headingLevel={1} layers={2}>
        <h2>1. Let your AI assistant set it up</h2>
        <p>A skill, a file that tells an assistant how to use the library, does the steps below for you. For Claude Code, add it as a plugin:</p>
        <Code label="Commands to add the skill">{'claude plugin marketplace add lisagh/paperhill-ui\nclaude plugin install paperhill-ui@paperhill'}</Code>
        <p>Then ask, for example: “Make a sign-up form with Paperhill UI. Our color is #2c5f4a.”</p>
      </Card>
      <Card title="2. Or install it yourself"><p>For React 18 and 19, on the web. It needs nothing else.</p><Code label="Command to install">npm install paperhill-ui</Code></Card>
      <Card title="3. Put it around your app"><Code label="Code to set it up">{`import 'paperhill-ui/styles.css';\nimport 'paperhill-ui/paper.css';   // leave this out for the plain look\nimport { ThemeProvider, palettes } from 'paperhill-ui/theme';\n\n<ThemeProvider theme={palettes.blue} className="ph-paper">\n  <App />\n</ThemeProvider>`}</Code></Card>
      <Card title="What is tested">
        <p>Every component is tested automatically against the WCAG 2.2 A and AA rules that a program can check, and used with a keyboard and a mouse in Chromium, Firefox and WebKit, the engine of Safari.</p>
        <p>VoiceOver on a Mac reads nine of them in an automatic test. Not tried yet: other screen readers, Android, and people who use a screen reader every day.</p>
      </Card>
    </div>
  );
}

const shopParts = parts.map((part) => `shop-${part}`);
const askShop = `Add the paper shop template to this project and fit it to our products. The page is one file: https://raw.githubusercontent.com/lisagh/paperhill-ui/main/react/site/templates/shop/Shop.tsx. It needs paperhill-ui from npm, and these files from https://lisagh.github.io/paperhill-ui/scenes/ in public/scenes: ${shopParts.join(', ')}.`;

function Templates() {
  return (
    <div className="stack">
      <Card title="Templates" headingLevel={1} layers={2}>
        <div className="template">
          <a className="shot" href="./templates/shop/index.html"><img src="./templates/shop.webp" width="1280" height="800" alt="Open the shop: a paper shop on a cutting mat, with lanterns, folded cranes and boats" /></a>
          <div>
            <h2>A small shop</h2>
            <p>A whole page that works: put in your own words and prices. Products to filter and sort, a basket, and a checkout that says what is missing.</p>
            <p>The moving table at the top is made for this shop. You connect your own payment.</p>
            <Button onClick={() => { location.href = './templates/shop/index.html'; }}>Try the shop</Button>
          </div>
        </div>
        <Tabs label="How to use it" tabs={[
          { value: 'assistant', label: 'AI assistant', content: <div className="ask"><p>Paste this into Claude Code, Codex or another assistant.</p><Code label="Request for an assistant">{askShop}</Code></div> },
          { value: 'code', label: 'Code', content: <div className="ask long"><p>Install paperhill-ui and save this as Shop.tsx. Save these seven files, the moving picture at the top, in <code>public/scenes</code>.</p><ul className="files">{shopParts.map((part) => <li key={part}><a href={`./scenes/${part}`} download>{part}</a></li>)}</ul><Code label="Code of the shop">{shopCode}</Code></div> },
        ]} />
      </Card>
    </div>
  );
}

/* ---- The frame ---- */
/** On the first page, a theme is a place to go to. */
const toPart = (part: Part) => { const place = document.querySelector<HTMLElement>(`[data-part='${part}']`); place?.scrollIntoView(); };
const go = (path: string) => { location.hash = path; };
const read = () => location.hash.replace(/^#/, '').split('/').filter(Boolean);
const pages = [['', 'Home'], ['components', 'Components'], ['templates', 'Templates'], ['colors', 'Colors'], ['scenes', 'Scenes'], ['start', 'Start']] as const;

/**
 * The first scene answers, on phones too. People who asked for less motion or data keep the film, and so do slow machines.
 * A phone that runs out of memory loads the page again: the note it left behind says to try no more.
 */
const note = 'paperhill-building-2', keep = (value?: string) => { try { if (value) sessionStorage.setItem(note, value); else sessionStorage.removeItem(note); } catch { /* no storage: nothing to note */ } };
const failedBefore = () => { try { return sessionStorage.getItem(note) !== null; } catch { return false; } };
const reloaded = failedBefore();
/** It starts by itself. Otherwise there is a button for it. */
const canPlay = movesAtFirst && (touch || !reloaded) && ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 4;
const still = document.getElementById('still')!, Stage = touch ? Layers : World;

function App() {
  const [[page = '', name = 'Button'], setPath] = useState(read);
  const [look, setLook] = useState<Look>({ theme: 'blue', color: '#2c5f4a', dark: false, paper: true, moving: movesAtFirst });
  const change = (part: Partial<Look>) => setLook((now) => ({ ...now, ...part }));
  const main = useRef<HTMLElement>(null), first = useRef(true);
  const [part, setPart] = useState<Part>('blue');
  const theme = useMemo(() => (look.theme === 'own' ? createTheme(look.color, { mode: look.dark ? 'dark' : 'light' }) : palettes[look.theme]), [look]);
  const walking = page === '' && look.paper && look.theme !== 'own', now: Look['theme'] = walking ? part : look.theme;
  const shown = walking ? palettes[part] : theme;
  const scene = (look.paper && scenes[now]) || null;

  useEffect(() => { const listen = () => setPath(read()); addEventListener('hashchange', listen); return () => removeEventListener('hashchange', listen); }, []);
  useEffect(() => {
    const title = page === 'components' ? name : pages.find(([key]) => key === page)?.[1];
    document.title = title && title !== 'Home' ? `${title} – Paperhill UI` : 'Paperhill UI';
    // A new page starts at its top, also for the keyboard and screen readers.
    if (first.current) { first.current = false; return; }
    scrollTo(0, 0); main.current?.focus({ preventScroll: true });
  }, [page, name]);
  useEffect(() => {
    const root = document.documentElement;
    root.style.background = now === 'own' || !look.paper ? theme.surface : looks[now].back;
    root.style.colorScheme = now === 'night' || (look.theme === 'own' && look.dark) ? 'dark' : 'light';
  }, [look, theme, now]);
  // It moves on the first page only: the other pages are for reading.
  // Where it can, the first scene answers: the film shows it until it is built, and takes over again further down.
  const [world, setWorld] = useState<'wait' | 'loading' | 'ready' | 'off'>(canPlay ? 'wait' : 'off'), [hour, setHour] = useState(1), [gusts, setGusts] = useState(0);
  const [asked, setAsked] = useState(false), [why, setWhy] = useState(reloaded ? 'The scene was too heavy for this device.' : '');
  const [rises, setRises] = useState(() => movesAtFirst && page === ''), home = page === '' && walking;
  useEffect(() => { const timer = setTimeout(() => setRises(false), 3200); return () => clearTimeout(timer); }, []);   // only once
  // A gust as soon as it answers, so that one sees that it does.
  const onWorld = useCallback((state: string, speed?: number) => { setWorld(state === 'ready' ? 'ready' : 'off'); setWhy(state === 'slow' ? `This device draws ${speed} pictures a second, so this is a film.` : state === 'failed' ? 'This browser could not draw the scene.' : ''); if (state === 'ready') setTimeout(() => setGusts((now) => now + 1), 700); }, []);
  useEffect(() => { if (world === 'wait' && home && look.moving) { const timer = setTimeout(() => setWorld('loading'), 300); return () => clearTimeout(timer); } }, [world, home, look.moving]);
  useEffect(() => { if (!home) { setWorld((now) => (now === 'off' ? now : 'wait')); } }, [home]);
  // The note lies there as long as the scene runs. Leaving takes it away; a page that the phone throws out cannot.
  const running = home && (world === 'loading' || world === 'ready');
  useEffect(() => {
    if (!running) return;
    const mark = () => keep(document.hidden ? undefined : 'yes'), left = () => keep();
    mark(); document.addEventListener('visibilitychange', mark); addEventListener('pagehide', left);
    return () => { left(); document.removeEventListener('visibilitychange', mark); removeEventListener('pagehide', left); };
  }, [running]);
  // The line that says how to play stays until someone does, or for half a minute.
  const [played, setPlayed] = useState(false), onPlay = useCallback(() => setPlayed(true), []);
  useEffect(() => { if (world === 'ready') { const timer = setTimeout(onPlay, 30000); return () => clearTimeout(timer); } }, [world, onPlay]);
  const playing = home && world === 'ready' && part === 'blue';
  useEffect(() => showScene(scene, look.moving && page === '' && !playing), [scene, look.moving, page, playing]);

  const body: ReactNode = page === 'components' ? <Components name={name} /> : page === 'colors' ? <Colors look={look} change={change} theme={theme} /> : page === 'scenes' ? <Scenes first={scene ?? 'mountain'} /> : page === 'templates' ? <Templates /> : page === 'start' ? <Start /> : <Home look={look} theme={theme} onPart={setPart} sky={<>
    {playing && <Sky hour={hour} onHour={(next) => { setHour(next); onPlay(); }} onGust={() => { setGusts((now) => now + 1); onPlay(); }} />}
    {part === 'blue' && world === 'off' && home && look.moving && <div className="start-play"><Button onClick={() => { setAsked(true); setWhy(''); setWorld('loading'); }}><Icon name="right" />Play with the scene</Button>{why && <p>{why}</p>}</div>}
    {part === 'blue' && (world === 'loading' || (playing && !played)) && <p key={world} className="hint">{!playing ? 'Getting the scene ready to play' : touch ? 'Tap or swipe the trees. Pull the sun.' : 'Move over the trees. Click for a gust. Pull the sun.'}</p>}
  </>} />;
  return (
    <div className={rises ? 'rises' : undefined}>
    {home && (world === 'loading' || world === 'ready') && createPortal(<div className={playing ? undefined : 'waits'}><Stage name="mountain" title="Paper mountains" standing asked={asked} hour={hour} moving={look.moving && part === 'blue'} gusts={gusts} onState={onWorld} onPlay={onPlay} /></div>, still)}
    <ThemeProvider theme={shown} className={look.paper ? 'ph-paper' : undefined}>
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); main.current?.focus(); }}>Skip to the content</a>
      <header className={walking ? 'site-top stays' : 'site-top'}>
        <i className="ph-cut strip" aria-hidden="true" />
        <a className="brand" href="#/"><Logo />Paperhill UI</a>
        <nav aria-label="Site">{pages.map(([key, label]) => <a key={key} href={`#/${key}`} aria-current={key === page ? 'page' : undefined}>{label}</a>)}</nav>
        <Popover label="Theme" title="Theme">
          <RadioGroup label="Colors" options={[...(Object.keys(looks) as Ready[]).map((key) => ({ value: key as string, label: looks[key].name })), { value: 'own', label: 'Your own' }]} value={now} onChange={(value) => { change({ theme: value as Look['theme'] }); if (walking && value !== 'own') { setPart(value as Part); toPart(value as Part); } }} />
          <Switch label="Paper style" on={look.paper} onChange={(paper) => change({ paper })} />
        </Popover>
        {/* The scene moves on the first page only, so its button is there too, always in sight (WCAG 2.2.2). */}
        {scene && page === '' && <Button variant="secondary" className="motion" onClick={() => change({ moving: !look.moving })}><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d={look.moving ? 'M3 2h4v12H3zM9 2h4v12H9z' : 'M4 2l10 6-10 6z'} /></svg><span>{look.moving ? 'Pause animation' : 'Play animation'}</span></Button>}
      </header>
    </ThemeProvider>
      {/* On the first page every part brings its own theme. Not inside another one, or it would take over its paper colors. */}
      <div className="page">
        <main id="main" ref={main} tabIndex={-1}>{page in { components: 1, templates: 1, colors: 1, scenes: 1, start: 1 } ? <ThemeProvider theme={theme} className={look.paper ? 'ph-paper' : undefined}>{body}</ThemeProvider> : body}</main>
        <ThemeProvider theme={shown} className={look.paper ? 'ph-paper' : undefined}><footer><Card title="About" layers={0}>
          <p>MIT license. Made by Lisha Chen. <Link href="https://github.com/lisagh/paperhill-ui">Code on GitHub</Link>. Inspired by <Link href="https://github.com/xikhar/papercraft">papercraft</Link> by xikhar, which also draws the paper scenes (MIT). Drawn with <Link href="https://threejs.org">three.js</Link> (MIT). Set in <Link href="https://github.com/jpt/barlow">Barlow</Link> (SIL Open Font License). <Link href="./licenses.txt">All licenses</Link></p>
        </Card></footer></ThemeProvider>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
