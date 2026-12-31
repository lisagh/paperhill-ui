import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Card, Carousel, Checkbox, DatePicker, Link, Notice, NumberField, Rating, SegmentedControl, Select, Switch, Table, Tabs, ThemeProvider, Timeline, Toast, palettes, type Sort, type Theme } from '../src';

/*
  The first page as a walk through the six scenes. Each one is a small app made of real components, so that it says
  what this is: a library to build with, and not only pictures.
*/
export type Part = 'blue' | 'autumn' | 'green' | 'graphite' | 'berry' | 'night';

/** Names the components in use. Each name opens its page. */
const MadeWith = ({ names }: { names: string[] }) => <p className="made">Made with {names.map((name, i) => <span key={name}>{i > 0 && (i === names.length - 1 ? ' and ' : ', ')}<Link href={`#/components/${name}`}>{name}</Link></span>)}.</p>;

const papers = [{ value: 'card', label: 'Thick card', price: 2 }, { value: 'lantern', label: 'Lantern paper', price: 3 }, { value: 'tracing', label: 'Tracing paper', price: 1 }];
function Shop() {
  const [paper, setPaper] = useState('card'), [sheets, setSheets] = useState(4), [message, setMessage] = useState<string>();
  const chosen = papers.find((one) => one.value === paper)!;
  return (
    <>
      <Select label="Paper" options={papers} value={paper} onChange={setPaper} />
      <NumberField label="Sheets" min={1} max={50} value={sheets} onChange={setSheets} />
      <p className="total"><span>Total</span><strong>€{chosen.price * sheets}</strong></p>
      <div><Button onClick={() => setMessage(`In your basket: ${sheets} × ${chosen.label}.`)}>Add to basket</Button></div>
      <Toast message={message} onClose={() => setMessage(undefined)} />
      <MadeWith names={['Select', 'NumberField', 'Button', 'Toast']} />
    </>
  );
}
function Walk() {
  const [day, setDay] = useState<string>(), [error, setError] = useState<string>(), [booked, setBooked] = useState<string>();
  const book = () => { setError(day ? undefined : 'Choose a day for the walk.'); setBooked(day); };
  return (
    <>
      <DatePicker label="Day" value={day} error={error} onChange={(next) => { setDay(next); setError(undefined); setBooked(undefined); }} />
      <SegmentedControl label="How far" defaultValue="lake" options={[{ value: 'bridge', label: 'Bridge' }, { value: 'lake', label: 'Lake' }, { value: 'hill', label: 'Hill' }]} />
      <Checkbox label="I bring a dog" />
      <div><Button onClick={book}>Book the walk</Button></div>
      {booked && <Notice tone="success" title="Your walk is booked.">{new Date(`${booked}T12:00`).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</Notice>}
      <MadeWith names={['DatePicker', 'SegmentedControl', 'Checkbox', 'Notice']} />
    </>
  );
}
const boats = { today: [{ id: 'Heron', time: '9:15', seats: 12 }, { id: 'Gull', time: '11:40', seats: 3 }, { id: 'Tern', time: '16:05', seats: 28 }], tomorrow: [{ id: 'Gull', time: '8:30', seats: 30 }, { id: 'Heron', time: '13:10', seats: 17 }, { id: 'Tern', time: '17:45', seats: 24 }] };
function Boats({ day }: { day: keyof typeof boats }) {
  const [sort, setSort] = useState<Sort>({ key: 'time', down: false });
  const by = (row: (typeof boats)['today'][number]) => (sort.key === 'seats' ? row.seats : sort.key === 'time' ? Number(row.time.replace(':', '')) : row.id);
  return <Table title={day === 'today' ? 'Boats today' : 'Boats tomorrow'} sort={sort} onSort={setSort} rows={[...boats[day]].sort((a, b) => (by(a) < by(b) ? -1 : 1) * (sort.down ? -1 : 1))} columns={[{ key: 'id', label: 'Boat', sortable: true }, { key: 'time', label: 'Leaves', align: 'right', sortable: true }, { key: 'seats', label: 'Seats', align: 'right', sortable: true }]} />;
}
const Harbor = () => <><Tabs label="Day" tabs={[{ value: 'today', label: 'Today', content: <Boats day="today" /> }, { value: 'tomorrow', label: 'Tomorrow', content: <Boats day="tomorrow" /> }]} /><MadeWith names={['Tabs', 'Table']} /></>;
const field = [['Pick a bunch', 'Cut the stems long, early in the day.'], ['Dry it', 'Hang it upside down in a dark room for two weeks.'], ['Fill a paper bag', 'It keeps its smell until the next summer.']] as const;
const Fields = () => <><Carousel label="Three things to do with lavender" slides={field.map(([title, text]) => ({ title, content: <><h3>{title}</h3><p>{text}</p></> }))} /><Rating label="How was your visit?" /><MadeWith names={['Carousel', 'Rating']} /></>;
function Camp({ start }: { start: () => void }) {
  return (
    <>
      <Timeline label="This evening" items={[{ time: '18:00', title: 'Light the fire' }, { time: '20:00', title: 'Stories' }, { time: '22:00', title: 'Count the stars' }]} />
      <Switch label="Wake me for the sunrise" defaultOn />
      <MadeWith names={['Timeline', 'Switch']} />
      <div className="row"><Button onClick={start}>Build with them</Button></div>
    </>
  );
}

const parts: { key: Part; title: string; text: string; show: (start: () => void) => ReactNode }[] = [
  { key: 'autumn', title: 'A shop in the village', text: 'Forms with labels that stay and totals that add up.', show: () => <Shop /> },
  { key: 'green', title: 'A walk in the forest', text: 'Forget the day, and the field tells you what to do.', show: () => <Walk /> },
  { key: 'graphite', title: 'Boats from the coast', text: 'Tables you can sort, also with the keyboard.', show: () => <Harbor /> },
  { key: 'berry', title: 'A day in the lavender', text: 'Cards to turn, stars to give.', show: () => <Fields /> },
  { key: 'night', title: 'A night at the camp', text: 'The same components in a dark theme.', show: (start) => <Camp start={start} /> },
];

type StoryProps = { moving: boolean;
  /** The scenes are on. Without them, everything is in the one theme that was chosen. */
  scenic: boolean; theme: Theme; paper: boolean;
  onPart: (part: Part) => void; onStart: () => void; first: ReactNode; children: ReactNode;
};

export function Story({ scenic, theme, paper, moving, onPart, onStart, first, children }: StoryProps) {
  const box = useRef<HTMLDivElement>(null);
  // The part that crosses the middle of the screen is the one that counts. A short wait leaves out those that only fly past.
  useEffect(() => {
    if (!scenic) return;
    let timer = 0;
    const watch = new IntersectionObserver((entries) => {
      const here = entries.filter((entry) => entry.isIntersecting).at(-1)?.target as HTMLElement | undefined;
      if (here) { clearTimeout(timer); timer = window.setTimeout(() => onPart(here.dataset.part as Part), 140); }
    }, { rootMargin: '-50% 0px -50% 0px' });
    box.current!.querySelectorAll('[data-part]').forEach((part) => watch.observe(part));
    return () => { clearTimeout(timer); watch.disconnect(); };
  }, [scenic, onPart]);
  // The sheets under a card slide a little with the pointer, on a spring, as if one looked at the pile from the side. The text stays still.
  useEffect(() => {
    if (!paper || !moving || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    const place = box.current!, to = [0, 0], at = [0, 0], speed = [0, 0];
    let frame = 0, last = 0;
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000); last = now;
      for (const i of [0, 1]) { speed[i]! += (90 * (to[i]! - at[i]!) - 9 * speed[i]!) * dt; at[i]! += speed[i]! * dt; }
      place.style.setProperty('--pile-x', `${(at[0]! * 9).toFixed(2)}px`); place.style.setProperty('--pile-y', `${(at[1]! * 7).toFixed(2)}px`);
      frame = [0, 1].some((i) => Math.abs(to[i]! - at[i]!) > 0.002 || Math.abs(speed[i]!) > 0.01) ? requestAnimationFrame(step) : 0;
    };
    const look = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      to[0] = 1 - event.clientX / innerWidth * 2; to[1] = 1 - event.clientY / innerHeight * 2;
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(step); }
    };
    addEventListener('pointermove', look, { passive: true });
    return () => { removeEventListener('pointermove', look); cancelAnimationFrame(frame); place.style.removeProperty('--pile-x'); place.style.removeProperty('--pile-y'); };
  }, [paper, moving]);
  const dress = (part: Part, content: ReactNode) => <ThemeProvider theme={scenic ? palettes[part] : theme} className={paper ? 'ph-paper' : undefined}>{content}</ThemeProvider>;
  return (
    <div ref={box} className={scenic ? 'story' : 'story flat'}>
      <div data-part="blue" className="part">{dress('blue', first)}</div>
      {parts.map(({ key, title, text, show }) => <div key={key} data-part={key} className="part">{dress(key, <Card title={title} layers={2}><p className="lead">{text}</p>{show(onStart)}</Card>)}</div>)}
      <div data-part="blue" className="rest">{dress('blue', children)}</div>
    </div>
  );
}
