import { useEffect, useState, type ReactNode } from 'react';
// @ts-expect-error The library does not install react-dom's types, and only this page needs them.
import { createRoot } from 'react-dom/client';
import '../styles/styles.css';
import '../paper/paper.css';
import '../paper/flowers.css';
import './page.css';
import { Button, Card, TextField, ThemeProvider } from '../src';
import { Gallery } from './gallery';
import { Flowers, Hills } from '../paper';
import { autumn, berry, blue, graphite, green, night } from '../src/palettes';

const looksLikeEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value);

/** Turns itself off again, like a real request that finishes. */
function useBusy(ms: number, onDone: () => void) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => { setBusy(false); onDone(); }, ms);
    return () => clearTimeout(timer);
  }, [busy]);
  return [busy, setBusy] as const;
}

function Account({ flowers }: { flowers: boolean }) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useBusy(2400, () => { setSaved(true); });

  const save = () => {
    if (busy) return;
    const valid = looksLikeEmail(email);
    setError(valid ? undefined : 'Enter an email address, for example name@example.com.');
    setSaved(false);
    setBusy(valid);
  };
  const reset = () => { setEmail(''); setError(undefined); setSaved(false); setBusy(false); };

  return (
    <Card title="Account settings" headingLevel={1} layers={2}>
        <Hills />
        {flowers && <Flowers place="hills" />}
        <TextField
          label="Email"
          help="We send receipts to this address."
          error={error}
          value={email}
          onChange={(value) => { setEmail(value); setSaved(false); if (error && looksLikeEmail(value)) setError(undefined); }}
          onKeyDown={(event) => { if (event.key === 'Enter') save(); }}
          autoCapitalize="none"
          autoComplete="email"
          inputMode="email"
        />
        <div className="actions">
          <Button loading={busy} onClick={save}>{busy ? 'Saving' : 'Save changes'}</Button>
          <Button variant="secondary" onClick={reset}>Cancel</Button>
        </div>
        <div className="status" role="status">{saved && 'Changes saved.'}</div>
    </Card>
  );
}

function State({ name, children, note }: { name: string; children: ReactNode; note: string }) {
  return (
    <div className="state">
      <div>{children}</div>
      <p><b>{name}.</b> {note}</p>
    </div>
  );
}

function States({ flowers }: { flowers: boolean }) {
  const [presses, setPresses] = useState(0);
  const [busy, setBusy] = useBusy(4000, () => {});
  const [wrong, setWrong] = useState(true);
  const [code, setCode] = useState('12');
  return (
    <Card title="Component states">
      {flowers && <Flowers />}
      <div className="grid">
        <State name="Ready, then pressed" note={`A card lifted off the page. Hold it to press it flat. Pressed ${presses} ${presses === 1 ? 'time' : 'times'}.`}>
          <Button onClick={() => setPresses((n) => n + 1)}>Press and hold</Button>
        </State>
        <State name="Loading" note="Held halfway down while a paper disc turns.">
          <Button loading={busy} onClick={() => setBusy(true)}>{busy ? 'Sending' : 'Send'}</Button>
        </State>
        <State name="Disabled" note="Perforated, but not cut out yet. The words stay readable.">
          <Button disabled onClick={() => {}}>Not available</Button>
        </State>
        <State name="Destructive" note="The theme's danger color. The label says what will happen.">
          <Button variant="danger" onClick={() => {}}>Delete account</Button>
        </State>
        <State name="Error" note="A strip unfolds with the reason. Type six digits to fold it away.">
          <TextField
            label="Code"
            help="Six digits."
            value={code}
            error={wrong ? 'Enter all six digits.' : undefined}
            onChange={(value) => { setCode(value); setWrong(!/^\d{6}$/.test(value)); }}
            inputMode="numeric"
          />
        </State>
        <State name="Disabled field" note="Perforated like the button, with nothing cut out.">
          <TextField label="Member number" value="A-2048" disabled help="Set by your team." />
        </State>
      </div>
    </Card>
  );
}

const pages = {
  village: { name: 'Village', theme: autumn },
  white: { name: 'Blue', theme: blue }, green: { name: 'Green', theme: green }, graphite: { name: 'Graphite', theme: graphite },
  color: { name: 'Berry', theme: berry }, dark: { name: 'Night', theme: night },
};
type Page = keyof typeof pages;

function App() {
  const [page, setPage] = useState<Page>('village');
  const [flowers, setFlowers] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.page = page;
    // The village is only one possible background. Nothing else on this page needs three.js.
    if (page === 'village') import('../../paper-demo/world').then((world) => { world.setOpen(true); document.querySelector('body > canvas')?.setAttribute('aria-hidden', 'true'); }).catch((reason) => console.warn('The paper village could not be drawn.', reason));
  }, [page]);

  return (
    <ThemeProvider theme={pages[page].theme} className="ph-paper">
      <main className="page">
        <div className="top">
          <nav aria-label="Colors">
          {(Object.keys(pages) as Page[]).map((key) => (
            <Button key={key} variant={key === page ? 'primary' : 'secondary'} onClick={() => setPage(key)}>{pages[key].name}</Button>
          ))}
        </nav>
        <div className="options"><Button variant="secondary" onClick={() => setFlowers(!flowers)}>{flowers ? 'Remove flowers' : 'Add flowers'}</Button></div>
        </div>
        <div className="columns">
          <Account flowers={flowers} />
          <States flowers={flowers} />
        </div>
        <Gallery />
      </main>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
