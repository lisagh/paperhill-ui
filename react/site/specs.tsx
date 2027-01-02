import { useState, type ReactNode } from 'react';
import * as UI from '../src';
import { Scene, sceneNames, type SceneName } from '../src/Scene';
import { wantsMotion } from '../src/film';

/*
  What the Components page can show. One entry: a live example, the props a visitor can change, and the code for it.
  The code is made from the same values as the example, so the two agree. test/site.test.tsx
  renders every entry and checks that no component is missing.
*/
export type Value = string | number | boolean;
export type Control = { type: 'text' | 'switch' | 'number' | 'choice'; label: string; start: Value; /** The prop's own default. Not written in the code. */ usual?: Value; options?: string[]; min?: number; max?: number };
export type Values = Record<string, Value>;
export type Spec = { name: string; group: string; text: string; controls?: Record<string, Control>; show: (v: Values) => ReactNode; code: (v: Values) => string };

const text = (label: string, start: string): Control => ({ type: 'text', label, start });
const flag = (label: string, start = false): Control => ({ type: 'switch', label, start, usual: false });
const pick = (label: string, options: string[], usual = options[0]!, start = usual): Control => ({ type: 'choice', label, options, usual, start });
const count = (label: string, start: number, min: number, max: number, usual?: number): Control => ({ type: 'number', label, start, min, max, usual });
const none = 'none';
const colors = ['theme', 'red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'gray'];
const tones = ['info', 'success', 'warning', 'danger'];
const icons = ['check', 'minus', 'plus', 'close', 'up', 'down', 'left', 'right', 'search', 'calendar', 'info', 'alert', 'more', 'menu', 'upload'];

export const cities = ['Amsterdam', 'Berlin', 'Dublin', 'Lisbon', 'Madrid', 'Oslo', 'Paris', 'Vienna'].map((label) => ({ value: label.toLowerCase(), label }));
const sizes = [{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large' }];
const sizesCode = "const sizes = [\n  { value: 's', label: 'Small' },\n  { value: 'm', label: 'Medium' },\n  { value: 'l', label: 'Large' },\n];\n\n";
const citiesCode = "const cities = [\n  { value: 'dublin', label: 'Dublin' },\n  { value: 'lisbon', label: 'Lisbon' },\n  { value: 'oslo', label: 'Oslo' },\n];\n\n";

/** Values that say nothing are left out: empty text, "none", "theme", and what the component does anyway. */
const said = (controls: Record<string, Control>, v: Values) => Object.entries(controls).filter(([name, c]) => v[name] !== c.usual && v[name] !== '' && v[name] !== none && v[name] !== 'theme');
const attribute = (name: string, value: Value) => (value === true ? name : typeof value === 'string' && !/["\\{}&<]/.test(value) ? `${name}="${value}"` : `${name}={${JSON.stringify(value)}}`);
const child = (value: string) => (/[{}<>&]/.test(value) ? `{${JSON.stringify(value)}}` : value);
export const tag = (name: string, attributes: string[], children?: string) => {
  const line = [name, ...attributes].join(' '), long = line.length > 72;
  const open = long ? `<${name}\n${attributes.map((a) => `  ${a}`).join('\n')}\n` : `<${line}`;
  return children === undefined ? `${open}${long ? '/>' : ' />'}` : children.includes('\n') || (long && children.length > 40) ? `${open}>\n  ${children.replace(/\n/g, '\n  ')}\n</${name}>` : `${open}>${children}</${name}>`;
};

type Easy = Omit<Spec, 'show' | 'code' | 'controls'> & {
  controls?: Record<string, Control>;
  /** Props that do not change, with their code. */
  props?: Record<string, unknown>; fixed?: string[]; before?: string;
  /** The control whose value goes between the tags, or fixed children with their code. */
  inside?: string | [ReactNode, string];
};
/** For a component that remembers its own value: the example and the code follow from the props. */
const easy = ({ controls = {}, props = {}, fixed = [], before = '', inside, ...rest }: Easy): Spec => {
  const Component = (UI as unknown as Record<string, React.ComponentType<Record<string, unknown>>>)[rest.name]!;
  const slot = typeof inside === 'string' ? inside : undefined;
  return {
    ...rest, controls,
    show: (v) => <Component {...props} {...Object.fromEntries(said(controls, v).filter(([name]) => name !== slot).map(([name]) => [name, v[name]]))}>{slot ? String(v[slot]) : inside?.[0]}</Component>,
    code: (v) => before + tag(rest.name, [...said(controls, v).filter(([name]) => name !== slot).map(([name]) => attribute(name, v[name]!)), ...fixed], slot ? child(String(v[slot])) : inside?.[1] as string | undefined),
  };
};
const field = (label: string, help = '') => ({ label: text('Label', label), help: text('Help', help), error: text('Error', ''), required: flag('Required'), disabled: flag('Disabled') });

/* ---- Examples that need a state of their own ---- */
function DialogExample({ v }: { v: Values }) {
  const [open, setOpen] = useState(false), close = () => setOpen(false);
  return <><UI.Button variant="danger" onClick={() => setOpen(true)}>Delete order</UI.Button><UI.Dialog open={open} title={String(v.title)} alert={!!v.alert} onClose={close} actions={<><UI.Button variant="danger" onClick={close}>Delete</UI.Button><UI.Button variant="secondary" onClick={close}>Keep it</UI.Button></>}><p>You cannot undo this.</p></UI.Dialog></>;
}
function DrawerExample({ v }: { v: Values }) {
  const [open, setOpen] = useState(false), close = () => setOpen(false);
  return <><UI.Button onClick={() => setOpen(true)}>Filters</UI.Button><UI.Drawer open={open} title={String(v.title)} onClose={close} actions={<UI.Button onClick={close}>Show results</UI.Button>}><UI.Checkbox label="Thick card only" /><UI.Select label="Made in" options={cities} /></UI.Drawer></>;
}
function ToastExample({ v }: { v: Values }) {
  const [message, setMessage] = useState<string>();
  return <><UI.Button onClick={() => setMessage(String(v.message))}>Send</UI.Button><UI.Toast message={message} onClose={() => setMessage(undefined)} /></>;
}
function CalendarExample({ v }: { v: Values }) {
  const [day, setDay] = useState<string | undefined>('2027-01-20');
  return <UI.Calendar label={String(v.label)} value={day} onChange={setDay} firstDay={v.firstDay === 'Monday' ? 1 : 0} />;
}
function PagesExample({ v }: { v: Values }) {
  const [page, setPage] = useState(4);
  return <UI.Pagination page={Math.min(page, Number(v.pages))} pages={Number(v.pages)} onChange={setPage} />;
}
function TagsExample({ v }: { v: Values }) {
  const [tags, setTags] = useState(['Thick', 'White', 'A4']);
  return tags.length ? <UI.TagGroup label={String(v.label)} tags={tags} onRemove={(gone) => setTags(tags.filter((one) => one !== gone))} /> : <UI.Button variant="secondary" onClick={() => setTags(['Thick', 'White', 'A4'])}>Bring the tags back</UI.Button>;
}
const orders = [{ id: 'A-104', item: 'Card stock', count: 12 }, { id: 'A-105', item: 'Bone folder', count: 3 }, { id: 'A-106', item: 'Cutting mat', count: 7 }];
function TableExample({ v }: { v: Values }) {
  const [sort, setSort] = useState<UI.Sort>({ key: 'count', down: true });
  const rows = [...orders].sort((a, b) => { const [x, y] = [a, b].map((row) => row[sort.key as keyof typeof row]) as [string | number, string | number]; return (x < y ? -1 : 1) * (sort.down ? -1 : 1); });
  return <UI.Table title={String(v.title)} sort={sort} onSort={setSort} rows={rows} columns={[{ key: 'id', label: 'Order', sortable: true }, { key: 'item', label: 'Item', sortable: true }, { key: 'count', label: 'Sheets', align: 'right', sortable: true }]} />;
}
function DayExample({ v }: { v: Values }) {
  const [weeks, setWeeks] = useState(0), date = new Date(Date.UTC(2027, 1, 6 + weeks * 7)).toISOString().slice(0, 10);
  return <div className="stack"><UI.DayLeaf date={date}><strong>{v.title}</strong><p>{v.text}</p></UI.DayLeaf><div><UI.Button variant="secondary" onClick={() => setWeeks(weeks + 1)}>Next class</UI.Button></div></div>;
}
function PunchExample({ v }: { v: Values }) {
  const [more, setMore] = useState(0), max = Number(v.max), value = Math.min(max, Number(v.value) + more);
  return <div className="stack"><UI.PunchCard title={String(v.title)} value={value} max={max} reward={String(v.reward)} /><div><UI.Button variant="secondary" disabled={value >= max} onClick={() => setMore(more + 1)}>Punch one</UI.Button></div></div>;
}
const own = (name: string, group: string, about: string, controls: Record<string, Control>, show: Spec['show'], code: Spec['code']): Spec => ({ name, group, text: about, controls, show, code });
const q = (value: Value) => attribute('x', String(value)).slice(2);

const actions = 'Actions', forms = 'Forms', navigation = 'Navigation', over = 'Over the page', feedback = 'Feedback', content = 'Content', made = 'Only in paper';

export const specs: Spec[] = [
  easy({ name: 'Button', group: actions, text: 'Does something on this page. The words say what will happen.', inside: 'children', controls: {
    children: text('Words', 'Save changes'), variant: pick('Variant', ['primary', 'secondary', 'danger']), color: pick('Color', colors), loading: flag('Loading'), disabled: flag('Disabled') } }),
  easy({ name: 'IconButton', group: actions, text: 'A button with only a picture. The label is read by screen readers.', controls: {
    label: text('Label', 'Add to basket'), icon: { type: 'choice', label: 'Icon', options: icons, start: 'plus' }, variant: pick('Variant', ['primary', 'secondary'], 'secondary', 'primary'), color: pick('Color', colors), disabled: flag('Disabled') } }),
  easy({ name: 'Link', group: actions, text: 'Goes to another page. For something that happens here, use a Button.', props: { href: '#/components/Link' }, fixed: ['href="/guide"'], inside: 'children', controls: { children: text('Words', 'Read the paper guide'), current: flag('This is the open page') } }),
  easy({ name: 'Menu', group: actions, text: 'A few actions behind one button.', controls: { label: text('Label', 'Order') },
    props: { items: [{ label: 'Print', onClick: () => {} }, { label: 'Copy', onClick: () => {} }, { label: 'Delete', danger: true, onClick: () => {} }] },
    fixed: ["items={[\n    { label: 'Print', onClick: print },\n    { label: 'Copy', onClick: copy },\n    { label: 'Delete', danger: true, onClick: remove },\n  ]}"] }),

  easy({ name: 'TextField', group: forms, text: 'One line of text. The label stays visible while you type.', props: { name: 'email' }, fixed: ['name="email"'], controls: { ...field('Email', 'We send receipts to this address.'), type: pick('Type', ['text', 'email', 'password', 'tel', 'url']) } }),
  easy({ name: 'TextArea', group: forms, text: 'Several lines of text.', props: { name: 'note' }, fixed: ['name="note"'], controls: { ...field('Note', 'For the person who packs it.'), rows: count('Rows', 4, 2, 10) } }),
  easy({ name: 'SearchField', group: forms, text: 'Searches with Enter or with its button.', props: { onSearch: () => {} }, fixed: ['onSearch={search}'], controls: { label: text('Label', 'Search the shop'), help: text('Help', ''), disabled: flag('Disabled') } }),
  easy({ name: 'NumberField', group: forms, text: 'A number with buttons for one step up or down.', props: { name: 'sheets', defaultValue: 4 }, fixed: ['name="sheets"', 'defaultValue={4}'], controls: { ...field('Sheets'), min: count('Smallest', 1, 0, 10), max: count('Largest', 20, 11, 100), step: count('Step', 1, 1, 5, 1) } }),
  easy({ name: 'Checkbox', group: forms, text: 'Yes or no, sent with a form.', props: { name: 'terms' }, fixed: ['name="terms"'], controls: { label: text('Label', 'I accept the terms'), help: text('Help', ''), error: text('Error', ''), mixed: flag('Partly checked'), required: flag('Required'), disabled: flag('Disabled') } }),
  easy({ name: 'RadioGroup', group: forms, text: 'One of a few choices, all visible.', before: sizesCode, props: { name: 'size', options: sizes, defaultValue: 'm' }, fixed: ['name="size"', 'options={sizes}', 'defaultValue="m"'], controls: field('Paper size') }),
  easy({ name: 'SegmentedControl', group: forms, text: 'One of a few short choices in a row, such as views.', before: sizesCode, props: { options: sizes, defaultValue: 'm' }, fixed: ['options={sizes}', 'defaultValue="m"'], controls: { label: text('Label', 'Paper size'), disabled: flag('Disabled') } }),
  easy({ name: 'Switch', group: forms, text: 'Turns something on or off at once.', props: { defaultOn: true }, fixed: ['defaultOn'], controls: { label: text('Label', 'Sounds'), disabled: flag('Disabled') } }),
  easy({ name: 'Slider', group: forms, text: 'A number that does not have to be exact.', props: { defaultValue: 40 }, fixed: ['defaultValue={40}'], controls: { label: text('Label', 'Volume'), help: text('Help', ''), step: count('Step', 5, 1, 20, 1), disabled: flag('Disabled') } }),
  easy({ name: 'Select', group: forms, text: 'One of many choices. Type a letter to jump.', before: citiesCode, props: { name: 'from', options: cities }, fixed: ['name="from"', 'options={cities}'], controls: field('Ship from') }),
  easy({ name: 'Combobox', group: forms, text: 'One of very many choices. Typing makes the list shorter.', before: citiesCode, props: { name: 'to', options: cities }, fixed: ['name="to"', 'options={cities}'], controls: field('Ship to', 'Type to make the list shorter.') }),
  own('Calendar', forms, 'A month that is always open.', { label: text('Label', 'Delivery day'), firstDay: pick('First day', ['Sunday', 'Monday']) }, (v) => <CalendarExample v={v} />,
    (v) => `const [day, setDay] = useState<string | undefined>('2027-01-20');\n\n${tag('Calendar', [attribute('label', v.label!), 'value={day}', 'onChange={setDay}', ...(v.firstDay === 'Monday' ? ['firstDay={1}'] : [])])}`),
  easy({ name: 'DatePicker', group: forms, text: 'A date from a calendar that opens. It gives text, like 2027-01-20.', props: { name: 'day' }, fixed: ['name="day"'], controls: field('Delivery day') }),
  easy({ name: 'Rating', group: forms, text: 'A number of stars. Radio buttons underneath, so the arrow keys work.', props: { name: 'stars', defaultValue: 4 }, fixed: ['name="stars"', 'defaultValue={4}'], controls: { ...field('How was the paper?'), max: count('Stars', 5, 3, 10, 5), readOnly: flag('Only shows a rating') } }),
  easy({ name: 'FileUpload', group: forms, text: 'Choose files or drop them into the envelope.', props: { name: 'files' }, fixed: ['name="files"'], controls: { ...field('Your drawings', 'Pictures or PDF, up to 5 MB each.'), accept: text('Types', 'image/*,.pdf'), multiple: flag('More than one', true), maxSize: count('Largest, in MB', 5, 1, 50) } }),

  own('NavBar', navigation, 'The strip across the top of a site. Too narrow for the links? They go behind a Menu button.', { name: text('Name', 'Paper Studio'), button: text('Button', 'Book a class') },
    (v) => <div style={{ width: '100%' }}><UI.NavBar name={String(v.name)} href="#/components/NavBar" label="Example" links={['Classes', 'Gallery', 'About'].map((label, i) => ({ label, href: '#/components/NavBar', current: i === 0 }))}>{v.button && <UI.Button>{String(v.button)}</UI.Button>}</UI.NavBar></div>,
    (v) => tag('NavBar', [attribute('name', v.name!), "links={[\n    { label: 'Classes', href: '/classes', current: true },\n    { label: 'Gallery', href: '/gallery' },\n    { label: 'About', href: '/about' },\n  ]}"], v.button ? `<Button>${child(String(v.button))}</Button>` : undefined)),

  easy({ name: 'Tabs', group: navigation, text: 'Parts of one page, one at a time.', controls: { label: text('Label', 'Product') },
    props: { tabs: [{ value: 'about', label: 'About', content: <p>Thick card with a soft surface.</p> }, { value: 'care', label: 'Care', content: <p>Keep it flat and dry.</p> }, { value: 'reviews', label: 'Reviews', content: <p>No reviews yet.</p> }] },
    fixed: ["tabs={[\n    { value: 'about', label: 'About', content: <p>Thick card with a soft surface.</p> },\n    { value: 'care', label: 'Care', content: <p>Keep it flat and dry.</p> },\n  ]}"] }),
  easy({ name: 'Accordion', group: navigation, text: 'Questions that fold open.', controls: { headingLevel: count('Heading level', 3, 2, 6, 3) },
    props: { items: [{ title: 'When will it arrive?', content: <p>In three to five days.</p> }, { title: 'Can I send it back?', content: <p>Yes, within 30 days.</p> }] },
    fixed: ["items={[\n    { title: 'When will it arrive?', content: <p>In three to five days.</p> },\n    { title: 'Can I send it back?', content: <p>Yes, within 30 days.</p> },\n  ]}"] }),
  easy({ name: 'Breadcrumbs', group: navigation, text: 'The way from the top page to this one.', props: { items: ['Shop', 'Paper', 'Card stock'].map((label) => ({ label, href: '#/components/Breadcrumbs' })) }, fixed: ["items={[\n    { label: 'Shop', href: '/shop' },\n    { label: 'Paper', href: '/shop/paper' },\n    { label: 'Card stock', href: '/shop/paper/card' },\n  ]}"] }),
  own('Pagination', navigation, 'Moves through pages of results.', { pages: count('Pages', 12, 2, 40) }, (v) => <PagesExample v={v} />, (v) => `const [page, setPage] = useState(4);\n\n<Pagination page={page} pages={${v.pages}} onChange={setPage} />`),
  easy({ name: 'Steps', group: navigation, text: 'How far along a task is.', props: { steps: ['Basket', 'Address', 'Payment', 'Done'] }, fixed: ["steps={['Basket', 'Address', 'Payment', 'Done']}"], controls: { label: text('Label', 'Checkout'), current: count('Step now, from 0', 2, 0, 3) } }),

  own('Dialog', over, 'Asks something that must be answered first.', { title: text('Title', 'Delete this order?'), alert: flag('Needs an answer', true) }, (v) => <DialogExample v={v} />,
    (v) => `const [open, setOpen] = useState(false);\nconst close = () => setOpen(false);\n\n<Button variant="danger" onClick={() => setOpen(true)}>Delete order</Button>\n<Dialog\n  ${v.alert ? 'alert\n  ' : ''}open={open}\n  title=${q(v.title!)}\n  onClose={close}\n  actions={<><Button variant="danger" onClick={close}>Delete</Button><Button variant="secondary" onClick={close}>Keep it</Button></>}\n>\n  <p>You cannot undo this.</p>\n</Dialog>`),
  own('Drawer', over, 'More room at the side, for example for filters.', { title: text('Title', 'Filters') }, (v) => <DrawerExample v={v} />,
    (v) => `const [open, setOpen] = useState(false);\nconst close = () => setOpen(false);\n\n<Button onClick={() => setOpen(true)}>Filters</Button>\n<Drawer open={open} title=${q(v.title!)} onClose={close} actions={<Button onClick={close}>Show results</Button>}>\n  <Checkbox label="Thick card only" />\n</Drawer>`),
  easy({ name: 'Popover', group: over, text: 'A short explanation that opens on a click.', inside: [<p key="p">Grams per square meter. Higher numbers are thicker.</p>, '<p>Grams per square meter. Higher numbers are thicker.</p>'], controls: { label: text('Button', 'What is gsm?'), title: text('Title', 'Paper weight') } }),
  easy({ name: 'Tooltip', group: over, text: 'A hint for one control. Never the only place for something important.', inside: [<UI.IconButton key="b" label="Add" icon="plus" variant="primary" />, '<IconButton label="Add" icon="plus" variant="primary" />'], controls: { text: text('Text', 'Add to basket') } }),
  own('Toast', over, 'Says that something worked. It stays until it is closed.', { message: text('Message', 'Order A-104 was sent.') }, (v) => <ToastExample v={v} />,
    (v) => `const [message, setMessage] = useState<string>();\n\n<Button onClick={() => setMessage(${JSON.stringify(v.message)})}>Send</Button>\n<Toast message={message} onClose={() => setMessage(undefined)} />`),

  easy({ name: 'Notice', group: feedback, text: 'A message that stays in the page.', inside: 'children', controls: { title: text('Title', 'The payment failed.'), children: text('Text', 'Try another card.'), tone: pick('Tone', tones, 'info', 'danger') } }),
  easy({ name: 'ProgressBar', group: feedback, text: 'How much is done.', controls: { label: text('Label', 'Uploading'), value: count('Percent', 35, 0, 100) } }),
  easy({ name: 'Spinner', group: feedback, text: 'Something is happening, and nobody knows how long it takes.', controls: { label: text('Label', 'Loading messages') } }),
  easy({ name: 'Skeleton', group: feedback, text: 'Holds the place of text that is loading.', controls: { lines: count('Lines', 4, 1, 8, 3) } }),
  easy({ name: 'EmptyState', group: feedback, text: 'Says that there is nothing here yet, and what to do.', props: { action: <UI.Button>Write one</UI.Button> }, fixed: ['action={<Button>Write one</Button>}'], controls: { title: text('Title', 'No messages yet'), text: text('Text', 'New messages will be here.') } }),

  easy({ name: 'Card', group: content, text: 'A sheet of paper with a heading. Other sheets can lie behind it.', inside: 'children', controls: { title: text('Title', 'Account settings'), children: text('Text', 'Your name and address.'), layers: count('Sheets behind', 2, 0, 2, 1), banner: flag('Strip along the top') } }),
  own('Hero', content, 'The first thing on a page. Its words lie on a sheet, so they can be read on any scene.', { title: text('Title', 'Learn to fold paper'), text: text('Text', 'Small classes for children and adults, every Saturday.'), scene: { type: 'choice', label: 'Scene', options: [none, ...sceneNames], start: 'forest' }, moving: flag('Moving', typeof matchMedia === 'function' && wantsMotion()), place: pick('Place', ['start', 'center']) },
    (v) => <UI.Hero title={String(v.title)} text={String(v.text)} headingLevel={2} place={v.place as 'start'} actions={<><UI.Button>Book a class</UI.Button><UI.Button variant="secondary">See the gallery</UI.Button></>} background={v.scene === none ? undefined : <Scene key={String(v.scene)} name={v.scene as SceneName} files="./scenes" shape="wide" moving={!!v.moving} />} />,
    (v) => `${v.scene === none ? '' : "import { Scene } from 'paperhill-ui/scene';\n\n"}${tag('Hero', [attribute('title', v.title!), ...(v.text ? [attribute('text', v.text)] : []), ...(v.place === 'center' ? ['place="center"'] : []), ...(v.scene === none ? [] : [`background={<Scene name="${v.scene}"${v.moving ? '' : ' moving={false}'} />}`]), 'actions={<><Button>Book a class</Button><Button variant="secondary">See the gallery</Button></>}'])}`),
  easy({ name: 'Carousel', group: content, text: 'A pile of cards, one on top. Use the buttons, or swipe on a phone.', controls: { label: text('Label', 'Our classes') },
    props: { slides: [['Folding for beginners', 'A boat, a crane and a box. You need no experience.', 'village'], ['Pop-up cards', 'Cards with a house that stands up when they open.', 'coast'], ['Paper lanterns', 'Cut the shapes, then put a light inside.', 'camp'], ['Winter scenes', 'Snow, trees and mountains from white card.', 'mountain']].map(([title, about, scene]) => ({ title, content: <div className="stack"><img src={`./scenes/${scene}-wide-1440.webp`} alt="" style={{ aspectRatio: '16 / 9', width: '100%', objectFit: 'cover', borderRadius: 4 }} /><div><strong>{title}</strong><p>{about}</p></div></div> })) },
    fixed: ["slides={[\n    { title: 'Folding for beginners', content: <><strong>Folding for beginners</strong><p>A boat, a crane and a box.</p></> },\n    { title: 'Pop-up cards', content: <><strong>Pop-up cards</strong><p>A house that stands up.</p></> },\n    { title: 'Paper lanterns', content: <><strong>Paper lanterns</strong><p>Put a light inside.</p></> },\n  ]}"] }),
  easy({ name: 'Timeline', group: content, text: 'Things in the order they happen: a career, or the plan of a day.', controls: { label: text('Label', 'Plan of the day'), headingLevel: count('Heading level', 3, 2, 6, 3) },
    props: { items: [{ time: '9:30', title: 'Doors open', content: <p>Tea and a table full of paper.</p> }, { time: '10:00', title: 'First folds', content: <p>We make a boat together.</p> }, { time: '12:00', title: 'Show and tell' }] },
    fixed: ["items={[\n    { time: '9:30', title: 'Doors open', content: <p>Tea and a table full of paper.</p> },\n    { time: '10:00', title: 'First folds', content: <p>We make a boat together.</p> },\n    { time: '12:00', title: 'Show and tell' },\n  ]}"] }),
  easy({ name: 'Badge', group: content, text: 'One word about a thing.', inside: 'children', controls: { children: text('Word', 'Sent'), tone: pick('Tone', tones, 'info', 'success') } }),
  easy({ name: 'Tag', group: content, text: 'A label that can be taken off.', props: { onRemove: () => {} }, fixed: ['onRemove={remove}'], controls: { label: text('Label', 'Thick') } }),
  own('TagGroup', content, 'Several tags. Taking one off moves the focus to the next.', { label: text('Label', 'Filters') }, (v) => <TagsExample v={v} />,
    (v) => `const [tags, setTags] = useState(['Thick', 'White', 'A4']);\n\n${tag('TagGroup', [attribute('label', v.label!), 'tags={tags}', 'onRemove={(gone) => setTags(tags.filter((one) => one !== gone))}'])}`),
  easy({ name: 'Avatar', group: content, text: 'A person: a picture, or the first letters of the name.', controls: { name: text('Name', 'Ana Silva') } }),
  easy({ name: 'List', group: content, text: 'Rows that can open something.', controls: { label: text('Label', 'People') }, props: { items: [{ title: 'Ana Silva', detail: 'Packs the orders', start: <UI.Avatar name="Ana Silva" />, onClick: () => {} }, { title: 'Tom Berg', detail: 'Cuts the paper', start: <UI.Avatar name="Tom Berg" />, onClick: () => {} }] },
    fixed: ["items={[\n    { title: 'Ana Silva', detail: 'Packs the orders', start: <Avatar name=\"Ana Silva\" />, href: '/ana' },\n    { title: 'Tom Berg', detail: 'Cuts the paper', start: <Avatar name=\"Tom Berg\" />, href: '/tom' },\n  ]}"] }),
  own('Table', content, 'Rows and columns that can be sorted. You sort the rows; the table asks for it.', { title: text('Title', 'Orders') }, (v) => <TableExample v={v} />,
    (v) => `const [sort, setSort] = useState<Sort>({ key: 'count', down: true });\n\n<Table\n  title=${q(v.title!)}\n  sort={sort}\n  onSort={setSort}\n  columns={[\n    { key: 'id', label: 'Order', sortable: true },\n    { key: 'count', label: 'Sheets', align: 'right', sortable: true },\n  ]}\n  rows={[\n    { id: 'A-104', count: 12 },\n    { id: 'A-106', count: 7 },\n  ]}\n/>`),
  easy({ name: 'Divider', group: content, text: 'A dashed line between two parts.' }),
  easy({ name: 'Icon', group: content, text: 'A small sign in the color of the text around it. Put it beside words.', controls: { name: { type: 'choice', label: 'Name', options: icons, start: 'calendar' } } }),

  own('Ticket', made, 'For something that is used once. The stub comes off along the holes.', { title: text('Title', 'Bookbinding with one thread'), stub: text('On the stub', 'Table 4, seat 2'), action: text('Button', 'Tear off'), done: text('Afterwards', 'Checked in') },
    (v) => <div style={{ width: '100%' }}><UI.Ticket title={String(v.title)} stub={String(v.stub)} action={String(v.action)} done={String(v.done)}><p>Saturday 6 February, 10:00 to 12:30<br />Back room, 14 Mill Lane</p><p>Bring an apron. We have the needles.</p></UI.Ticket></div>,
    (v) => tag('Ticket', [attribute('title', v.title!), attribute('stub', v.stub!), attribute('action', v.action!), attribute('done', v.done!), 'onTear={checkIn}'], '<p>Saturday 6 February, 10:00 to 12:30</p>\n<p>Bring an apron. We have the needles.</p>')),
  easy({ name: 'Leaflet', group: made, text: 'One sheet, folded like a map. On a phone it opens downwards.', controls: { headingLevel: count('Heading level', 3, 2, 6, 3) },
    props: { panels: [{ title: 'How to care for a cutting mat', content: <p>It heals itself, if you let it.</p> }, { title: 'After each use', content: <p>Brush the fibers out of the cuts. Then wipe it with cold water.</p> }, { title: 'Never', content: <p>Leave it in the sun or under a hot cup. It bends, and it stays bent.</p> }, { title: 'After two years', content: <p>Turn it over. The back is as good as new.</p> }] },
    fixed: ["panels={[\n    { title: 'How to care for a cutting mat', content: <p>It heals itself, if you let it.</p> },\n    { title: 'After each use', content: <p>Brush the fibers out of the cuts.</p> },\n    { title: 'Never', content: <p>Leave it in the sun.</p> },\n  ]}"] }),
  own('Stamp', made, 'Something was done and will not change. For a state that still changes, use a Badge.', { children: text('Words', 'Paid'), detail: text('Second line', '6 Feb 2027'), ink: pick('Ink', ['accent', 'danger', 'text'], 'accent', 'danger'), tilt: count('Tilt', -8, -15, 15, -6) },
    (v) => <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, width: '100%' }}><p>Invoice 231<br />40 sheets of kozo, 45 g<br /><strong>€62.00</strong></p><UI.Stamp key={String(v.ink)} detail={String(v.detail)} ink={v.ink as 'text'} tilt={Number(v.tilt)}>{String(v.children)}</UI.Stamp></div>,
    (v) => tag('Stamp', [...(v.detail ? [attribute('detail', v.detail)] : []), ...(v.ink === 'accent' ? [] : [attribute('ink', v.ink!)]), ...(v.tilt === -6 ? [] : [`tilt={${v.tilt}}`])], child(String(v.children)))),
  own('Envelope', made, 'One message that deserves a moment. The outside says what it is.', { title: text('On the outside', 'For Ines, about the exhibition') },
    (v) => <div style={{ width: '100%' }}><UI.Envelope title={String(v.title)}><p>Dear Ines,</p><p>We would like to hang your three paper boats in the front window, from 1 March until Easter.</p><p>Can you bring them on a Thursday?</p><p>Tom, Mill Lane Paper Room</p></UI.Envelope></div>,
    (v) => tag('Envelope', [attribute('title', v.title!)], '<p>Dear Ines,</p>\n<p>We would like to hang your three paper boats in the front window.</p>')),
  easy({ name: 'BarChart', group: made, text: 'Strips cut to length, each with its value. Only the one you talk about is strong.', controls: { title: text('Title', 'Sheets used in January'), mark: text('Strong one', 'Kozo, 45 g') },
    props: { bars: [{ label: 'Kraft, 120 g', value: 412 }, { label: 'Kozo, 45 g', value: 268 }, { label: 'Cotton rag, 300 g', value: 97 }, { label: 'Tracing, 90 g', value: 31 }] },
    fixed: ["bars={[\n    { label: 'Kraft, 120 g', value: 412 },\n    { label: 'Kozo, 45 g', value: 268 },\n    { label: 'Cotton rag, 300 g', value: 97 },\n  ]}"] }),
  easy({ name: 'SignatureField', group: made, text: 'Sign with a finger or a mouse, or type the name.', props: { name: 'signature' }, fixed: ['name="signature"'], controls: field('Signature', 'You agree to return the tools on Sunday.') }),
  own('DayLeaf', made, 'One day on a block of leaves. When a later day comes, the old leaf is torn off.', { title: text('Title', 'Folding for beginners'), text: text('Text', 'Ten o\u2019clock, back room. Two places left.') }, (v) => <DayExample v={v} />,
    (v) => `<DayLeaf date="2027-02-06">\n  <strong>${child(String(v.title))}</strong>\n  <p>${child(String(v.text))}</p>\n</DayLeaf>`),
  own('PunchCard', made, 'Counts visits, one hole for each.', { title: text('Title', 'Open studio'), value: count('Punched', 6, 0, 20), max: count('Places', 10, 5, 20, 10), reward: text('When it is full', 'The tenth evening is on us.') }, (v) => <PunchExample v={v} />,
    (v) => tag('PunchCard', [attribute('title', v.title!), `value={${v.value}}`, ...(v.max === 10 ? [] : [`max={${v.max}}`]), ...(v.reward ? [attribute('reward', v.reward)] : [])])),
];

export const startValues = (spec: Spec): Values => Object.fromEntries(Object.entries(spec.controls ?? {}).map(([name, control]) => [name, control.start]));
/** The names to import for a piece of code. */
export const importsFor = (code: string) => [...new Set([...code.matchAll(/<([A-Z]\w+)[\s/>]/g)].map((match) => match[1]!))].filter((name) => name in UI).sort();
