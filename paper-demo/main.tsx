import { useEffect, useState, type ReactNode } from 'react';
// @ts-expect-error The library does not install react-dom's types, and only this page needs them.
import { createRoot } from 'react-dom/client';
import { Button, Card, TextField, ThemeProvider } from '../src';
import { Gallery } from './gallery';
import { Flowers, Hills } from './paper/Cut';
import { autumn, berry, night, plain } from './theme';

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
          onChangeText={(value) => { setEmail(value); setSaved(false); if (error && looksLikeEmail(value)) setError(undefined); }}
          onSubmitEditing={save}
          autoCapitalize="none"
          autoComplete="email"
          inputMode="email"
        />
        <div className="actions">
          <Button label={busy ? 'Saving' : 'Save changes'} loading={busy} onPress={save} />
          <Button label="Cancel" variant="secondary" onPress={reset} />
        </div>
        <div className="status" role="status">{saved && 'Changes saved.'}</div>
    </Card>
  );
}

function State({ name, field = false, children, note }: { name: string; field?: boolean; children: ReactNode; note: string }) {
  return (
    <div className="state">
      <div className={field ? 'piece' : 'piece button'}>{children}</div>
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
          <Button label="Press and hold" onPress={() => setPresses((n) => n + 1)} />
        </State>
        <State name="Loading" note="Held halfway down while a paper disc turns.">
          <Button label={busy ? 'Sending' : 'Send'} loading={busy} onPress={() => setBusy(true)} />
        </State>
        <State name="Disabled" note="Perforated, but not cut out yet. The words stay readable.">
          <Button label="Not available" disabled onPress={() => {}} />
        </State>
        <State name="Destructive" note="The theme's danger color. The label says what will happen.">
          <Button label="Delete account" variant="danger" onPress={() => {}} />
        </State>
        <State name="Error" field note="A strip unfolds with the reason. Type six digits to fold it away.">
          <TextField
            label="Code"
            help="Six digits."
            value={code}
            error={wrong ? 'Enter all six digits.' : undefined}
            onChangeText={(value) => { setCode(value); setWrong(!/^\d{6}$/.test(value)); }}
            inputMode="numeric"
          />
        </State>
        <State name="Disabled field" field note="Perforated like the button, with nothing cut out.">
          <TextField label="Member number" value="A-2048" disabled help="Set by your team." />
        </State>
      </div>
    </Card>
  );
}

const pages = { white: { name: 'White page', theme: plain }, color: { name: 'Color page', theme: berry }, dark: { name: 'Dark page', theme: night }, village: { name: 'Village', theme: autumn } };
type Page = keyof typeof pages;

function App() {
  const [page, setPage] = useState<Page>('white');
  const [flowers, setFlowers] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.page = page;
    // The village is only one possible background. Nothing else on this page needs three.js.
    if (page === 'village') import('./world').then((world) => { world.setOpen(true); document.querySelector('body > canvas')?.setAttribute('aria-hidden', 'true'); }).catch((reason) => console.warn('The paper village could not be drawn.', reason));
  }, [page]);

  return (
    <ThemeProvider theme={pages[page].theme}>
      <main className="page paper">
        <div className="top">
          <nav aria-label="Page background">
          {(Object.keys(pages) as Page[]).map((key) => (
            <Button key={key} label={pages[key].name} variant={key === page ? 'primary' : 'secondary'} onPress={() => setPage(key)} />
          ))}
        </nav>
        <div className="options"><Button label={flowers ? 'Remove flowers' : 'Add flowers'} variant="secondary" onPress={() => setFlowers(!flowers)} /></div>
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
