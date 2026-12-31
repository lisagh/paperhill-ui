import { useState, type FormEvent, type ReactNode } from 'react';
import { Accordion, Button, Card, Dialog, Drawer, EmptyState, Hero, IconButton, NavBar, Notice, NumberField, ProgressBar, RadioGroup, SegmentedControl, Select, TextField, ThemeProvider, Timeline, Toast, createTheme } from 'paperhill-ui';
import { Scene, type SceneName } from 'paperhill-ui/scene';
import 'paperhill-ui/styles.css';
import 'paperhill-ui/paper.css';

/* ---- Your shop: change what is here first ---- */
type Kind = 'paper' | 'tools' | 'kits';
type Product = { id: string; kind: Kind; name: string; price: number; text: string; more: string; back: string; art: ReactNode };

const shop = { name: 'Fold & Field', town: 'a village by the lake', postage: 4, freeFrom: 40 };

const theme = createTheme('#1f5a55', { paper: { sheet1: '#c9512f', sheet2: '#f3bd57', sheet3: '#8fb7ae' } });

/* Cut-paper drawings, each about 120 by 100. Put an <img> in their place to use photos. */
const art = {
  card: <><path fill="#1f5a55" d="m36 26 52-9 9 50-52 9z" /><path fill="#f3bd57" d="m31 31 54-2 2 51-54 2z" /><path fill="#c9512f" d="m33 34 53 6-6 50-53-6z" /></>,
  lantern: <><path fill="#4a2f20" d="M57 10h6v14h-6z" /><path fill="#dd6336" d="M42 24h36c20 14 20 44 0 58H42c-20-14-20-44 0-58z" /><path fill="#f08a4b" d="M48 24h24c14 14 14 44 0 58H48c-14-14-14-44 0-58z" /><path fill="#ffd27a" d="M55 24h10c7 14 7 44 0 58H55c-7-14-7-44 0-58z" /><path fill="#4a2f20" d="M40 20h40v7H40zM40 79h40v7H40z" /></>,
  tracing: <><path fill="#fff" d="m26 18 60 4-4 68-60-4z" /><path fill="none" stroke="#1f5a55" strokeWidth="3" d="M38 70c6-28 14-34 22-20s14 2 18-12" /><path fill="#a9c9dd" fillOpacity=".8" d="m46 12 54 11-13 64-54-11z" /></>,
  boat: <><path fill="#4a2f20" d="M58 6h4v60h-4z" /><path fill="#fffaf0" d="m65 10 31 50H65z" /><path fill="#f3bd57" d="M55 20v40H29z" /><path fill="#c9512f" d="M14 64h94L92 90H32z" /><path fill="#a63f22" d="M61 64h47L92 90H61z" /></>,
  house: <><path fill="#fffaf0" d="M32 42h36v50H32z" /><path fill="#e4d9c3" d="M68 42h24v50H68z" /><path fill="#c9512f" d="m24 46 26-32 22 32z" /><path fill="#a63f22" d="m50 14 32 4 18 28H72z" /><path fill="#1f5a55" d="M43 66h14v26H43z" /><path fill="#ffcf70" d="M75 56h11v14H75z" /></>,
  crane: <><path fill="#1f4f82" d="m8 18 46 42-20 16z" /><path fill="#4f86bd" d="M54 60 70 4l13 60z" /><path fill="#1f4f82" d="m34 76 20-16 30 4-27 24z" /><path fill="#83aed6" d="m76 63 28-40 5 10-22 40z" /><path fill="#c9512f" d="m104 23 13 12-8-1z" /></>,
  folder: <><path fill="#fffaf0" d="m14 40 86-16 9 44-86 16z" /><path fill="#c9512f" d="m19 63 86-16 4 21-86 16z" /><path fill="#a5703f" d="M18 84c-6-6-3-13 5-18l68-46c9-5 17 5 9 12L38 87c-8 6-15 4-20-3z" /></>,
  mat: <><path fill="#23695b" d="M10 18h100v68H10z" /><path fill="none" stroke="#8cc0ac" strokeWidth="1" d="M10 35h100M10 52h100M10 69h100M30 18v68M50 18v68M70 18v68M90 18v68" /><path fill="#f3bd57" d="m52 60 42-46 11 9-42 46z" /><path fill="#e6ebee" d="m44 77 8-17 11 9z" /></>,
};

const products: Product[] = [
  { id: 'house', kind: 'kits', name: 'Pop-up house kit', price: 18, text: 'A card with a house that stands up.', more: 'Everything for four cards, with envelopes. From 10 years.', back: '#f1d9c5', art: <><path fill="#7f9f6d" d="M-400 86c200-16 340-22 460-22s260 6 460 22v60h-920z" />{art.house}</> },
  { id: 'card', kind: 'paper', name: 'Thick card', price: 12, text: '20 sheets in three colors.', more: '300 g per square meter, 21 by 30 cm. Stiff enough for houses and boxes.', back: '#dbe6e1', art: art.card },
  { id: 'folder', kind: 'tools', name: 'Folding bone', price: 8, text: 'Makes a fold sharp and flat.', more: 'Beech wood, 15 cm. It does not leave a shine on dark paper.', back: '#e6dfd0', art: art.folder },
  { id: 'lantern', kind: 'paper', name: 'Lantern paper', price: 9, text: 'Thin sheets that let light through.', more: '10 sheets, 50 by 70 cm. For use with LED lights only, never with a flame.', back: '#1f4a50', art: art.lantern },
  { id: 'boat', kind: 'kits', name: 'Boat kit', price: 14, text: 'Six boats with sails, ready to fold.', more: 'Cut sheets, string and drawings for each step. From 8 years.', back: '#d5e6ea', art: <>{art.boat}<path fill="#3f8590" d="M-420 82c15-9 25 6 40-1s25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1 25 6 40-1v60h-720z" /></> },
  { id: 'mat', kind: 'tools', name: 'Cutting mat', price: 22, text: 'Saves your table and your knife.', more: '45 by 30 cm, with a grid of 1 cm. Both sides can be used.', back: '#e3e4d3', art: art.mat },
  { id: 'crane', kind: 'kits', name: 'Crane kit', price: 11, text: '30 sheets and one long thread.', more: 'Sheets of 15 by 15 cm in three patterns. From 9 years.', back: '#f3d9a0', art: art.crane },
  { id: 'tracing', kind: 'paper', name: 'Tracing paper', price: 6, text: 'Copy a pattern in a minute.', more: 'A pad of 40 sheets, 21 by 30 cm. Takes pencil and ink.', back: '#c9d9e4', art: art.tracing },
];

/** The grain of the paper, from the library's own style sheet. */
const Grain = () => <span className="ph-cut shop-grain" />;

const questions = [
  { title: 'When will it arrive?', content: 'We pack on weekdays. Post takes two to four days.' },
  { title: 'Can I send something back?', content: 'Yes, within 30 days, if the paper is not cut or folded.' },
  { title: 'Do you teach folding?', content: 'Every Saturday at ten, at the long table in the shop. You need no experience.' },
];

/* ---- The page ---- */
export type Order = { name: string; email: string; address: string; delivery: string; basket: Record<string, number>; total: number };
export type ShopProps = {
  /** The folder with the moving picture at the top: shop-wide-1440.webp and its six companions. */
  scenes?: string;
  /** Send the order to your server here, and take the payment there. */
  onOrder?: (order: Order) => void | Promise<void>;
};

const money = (amount: number) => new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
const Picture = ({ of }: { of: Product }) => <span className="shop-art" style={{ background: of.back }} aria-hidden="true"><svg viewBox="-8 -8 136 116">{of.art}</svg><Grain /></span>;

export function Shop({ scenes = '/scenes', onOrder }: ShopProps) {
  const [kind, setKind] = useState('all'), [sort, setSort] = useState('ours');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<'basket' | 'checkout' | 'done'>(), [detail, setDetail] = useState<Product>(), [message, setMessage] = useState<string>();
  const [still, setStill] = useState(false);

  const shown = products.filter((one) => kind === 'all' || one.kind === kind).sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : 0));
  const lines = products.filter((one) => basket[one.id]), count = lines.reduce((sum, one) => sum + basket[one.id]!, 0);
  const goods = lines.reduce((sum, one) => sum + one.price * basket[one.id]!, 0);

  const put = (id: string, amount: number) => setBasket(({ [id]: _, ...rest }) => (amount > 0 ? { ...rest, [id]: amount } : rest));
  const add = (one: Product) => { put(one.id, Math.min(20, (basket[one.id] ?? 0) + 1)); setDetail(undefined); setMessage(`${one.name} is in your basket.`); };
  const show = (what: typeof open) => { setMessage(undefined); setOpen(what); };

  return (
    <ThemeProvider theme={theme} className="ph-paper">
      <style>{css}</style>
      <div className="shop">
        <NavBar name={shop.name} href="#top" links={[{ label: 'Shop', href: '#shop' }, { label: 'Questions', href: '#questions' }, { label: 'Visit', href: '#visit' }]}>
          <Button variant="secondary" onClick={() => show('basket')}>{`Basket (${count})`}</Button>
        </NavBar>
        <main id="top">
          <div className="shop-top">
            <Hero title="Good paper, and tools to fold it" text={`Sheets, kits and a few tools, from our small shop in ${shop.town}.`} background={<Scene name={'shop' as SceneName} files={scenes} moving={still ? false : undefined} />}
              actions={<Button onClick={() => document.getElementById('shop')?.scrollIntoView()}>See what we have</Button>} />
            <button type="button" className="shop-still" onClick={() => setStill(!still)}>{still ? 'Play' : 'Pause'}</button>
          </div>

          <section id="shop" className="shop-part" aria-labelledby="shop-title">
            <div className="shop-choose">
              <div><h2 id="shop-title">In the shop</h2><p role="status">{shown.length} products</p></div>
              <SegmentedControl label="Show" value={kind} onChange={setKind} options={[{ value: 'all', label: 'All' }, { value: 'paper', label: 'Paper' }, { value: 'tools', label: 'Tools' }, { value: 'kits', label: 'Kits' }]} />
              <Select label="Sort by" value={sort} onChange={setSort} options={[{ value: 'ours', label: 'Our choice' }, { value: 'low', label: 'Lowest price' }, { value: 'high', label: 'Highest price' }]} />
            </div>
            <ul role="list" className="shop-grid" data-all={kind === 'all' || undefined}>
              {shown.map((one) => (
                <li key={one.id}>
                  <Card title={one.name} headingLevel={3} layers={0}>
                    <button type="button" className="shop-look" aria-label={`More about ${one.name}`} onClick={() => setDetail(one)}><Picture of={one} /></button>
                    <p className="shop-price">{money(one.price)}</p>
                    <p>{one.text}</p>
                    <Button variant="secondary" onClick={() => add(one)} aria-label={`Add to basket: ${one.name}`}>Add to basket</Button>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          <div className="shop-part shop-two">
            <section id="questions" aria-labelledby="questions-title"><h2 id="questions-title">Questions</h2><Accordion items={questions} defaultOpen={[0]} /></section>
            <section id="visit" aria-labelledby="visit-title"><h2 id="visit-title">Visit us</h2>
              <Card title="The house with the red roof"><p>2 Mill Path, beside the bridge.</p><p>Tuesday to Friday, 10:00 to 18:00<br />Saturday, 9:00 to 16:00</p></Card>
            </section>
          </div>
        </main>
        <footer className="shop-part">{`${shop.name}, ${shop.town}`}</footer>

        {/* On a phone the bar hides its basket button in the menu, so this one stays in reach. */}
        {count > 0 && !message && <div className="shop-bar"><Button onClick={() => show('basket')}>{`Basket (${count}), ${money(goods)}`}</Button></div>}
      </div>

      <Dialog open={!!detail} title={detail?.name ?? ''} onClose={() => setDetail(undefined)} actions={<Button onClick={() => add(detail!)}>Add to basket</Button>}>
        {detail && <><div className="shop-detail"><Picture of={detail} /></div><p>{detail.text} {detail.more}</p><p className="shop-price">{money(detail.price)}</p></>}
      </Dialog>

      <Drawer open={open === 'basket'} title="Your basket" onClose={() => setOpen(undefined)} actions={count > 0 && <Button onClick={() => setOpen('checkout')}>Go to checkout</Button>}>
        {count === 0 ? <EmptyState title="Nothing here yet" action={<Button onClick={() => setOpen(undefined)}>Look around</Button>} text="What you add shows up here." /> : (
          <>
            <ul role="list" className="shop-lines">
              {lines.map((one) => (
                <li key={one.id}>
                  <Picture of={one} />
                  <b>{one.name}</b><b>{money(one.price * basket[one.id]!)}</b>
                  <div className="shop-line"><NumberField label={`How many: ${one.name}`} min={1} max={20} value={basket[one.id]!} onChange={(amount) => put(one.id, amount)} /><IconButton label={`Remove ${one.name}`} icon="close" onClick={() => put(one.id, 0)} /></div>
                </li>
              ))}
            </ul>
            <ProgressBar label={goods >= shop.freeFrom ? 'Post is free' : `${money(shop.freeFrom - goods)} more for free post`} value={goods / shop.freeFrom * 100} />
            <p className="shop-line"><span>Together</span><b className="shop-price">{money(goods)}</b></p>
          </>
        )}
      </Drawer>

      {open === 'checkout' && <Checkout goods={goods} onClose={() => setOpen(undefined)} onSend={async (person, total) => { await onOrder?.({ ...person, basket, total }); setBasket({}); setOpen('done'); }} />}

      <Dialog open={open === 'done'} title="Thank you" onClose={() => setOpen(undefined)} actions={<Button onClick={() => setOpen(undefined)}>Back to the shop</Button>}>
        <Notice tone="success" title="We have your order." />
        <Timeline label="What happens now" items={[{ title: 'We pack it', time: 'Today or tomorrow' }, { title: 'It leaves the shop', time: 'The next weekday' }, { title: 'It is with you', time: 'Two to four days later' }]} />
      </Dialog>
      <Toast message={message} onClose={() => setMessage(undefined)} />
    </ThemeProvider>
  );
}

type Person = Omit<Order, 'basket' | 'total'>;
function Checkout({ goods, onClose, onSend }: { goods: number; onClose: () => void; onSend: (person: Person, total: number) => Promise<void> }) {
  const [person, setPerson] = useState<Person>({ name: '', email: '', address: '', delivery: 'post' });
  const [tried, setTried] = useState(false), [busy, setBusy] = useState(false), [failed, setFailed] = useState(false);
  const set = (part: Partial<Person>) => setPerson((now) => ({ ...now, ...part }));
  const byPost = person.delivery === 'post', post = byPost && goods < shop.freeFrom ? shop.postage : 0;
  const wrong = {
    name: person.name.trim() ? undefined : 'Write your name.',
    email: /^\S+@\S+\.\S+$/.test(person.email.trim()) ? undefined : 'Write an address like anna@example.com.',
    address: !byPost || person.address.trim() ? undefined : 'Write where we should send it.',
  };
  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTried(true); setFailed(false);
    const first = (Object.keys(wrong) as (keyof typeof wrong)[]).find((key) => wrong[key]);
    if (first) { (event.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus(); return; }
    setBusy(true);
    try { await onSend(person, goods + post); } catch { setFailed(true); setBusy(false); }
  };
  return (
    <Dialog open title="Checkout" onClose={onClose}>
      <form noValidate onSubmit={send}>
        <RadioGroup label="How do you want it?" value={person.delivery} onChange={(delivery) => set({ delivery })} options={[{ value: 'post', label: 'By post' }, { value: 'shop', label: 'I pick it up in the shop' }]} />
        <TextField label="Name" name="name" autoComplete="name" required value={person.name} onChange={(name) => set({ name })} error={tried ? wrong.name : undefined} />
        <TextField label="Email" name="email" type="email" autoComplete="email" required value={person.email} onChange={(email) => set({ email })} error={tried ? wrong.email : undefined} />
        {byPost && <TextField label="Address" name="address" autoComplete="street-address" required value={person.address} onChange={(address) => set({ address })} error={tried ? wrong.address : undefined} />}
        <div>
          <p className="shop-line"><span>Products</span><span>{money(goods)}</span></p>
          <p className="shop-line"><span>{byPost ? 'Post' : 'Pick up'}</span><span>{post ? money(post) : 'Free'}</span></p>
          <p className="shop-line"><b>Total</b><b className="shop-price">{money(goods + post)}</b></p>
        </div>
        {failed && <Notice tone="danger" title="We could not send your order.">Your basket is still here. Try again in a minute.</Notice>}
        <Button type="submit" loading={busy}>Place the order</Button>
      </form>
    </Dialog>
  );
}

/* ---- Only the layout. The components bring their own look. ---- */
const css = `
body { margin: 0; background: #f4f2ec; }
.shop { color: var(--ph-text); font: 400 17px/1.5 Barlow, system-ui, sans-serif; }
.shop p { margin: 0; }
.shop h2 { margin: 0; font-size: clamp(28px, 3vw, 38px); line-height: 1.1; }
.shop [id] { scroll-margin-top: 24px; }
.shop .ph-navbar-row { max-width: 1180px; margin: 0 auto; padding-inline: 32px; }
.shop-part { max-width: 1180px; margin: 0 auto; padding: 96px 32px 0; }
footer.shop-part { padding-block: 72px 56px; }

.shop-top { position: relative; background: #1f7a62; }
.shop-top .ph-hero { min-height: max(560px, calc(100svh - 150px)); }
.shop .shop-top .ph-card-title { font-size: clamp(32px, 4.4vw, 54px); line-height: 1.04; }
.shop-still { position: absolute; right: 16px; bottom: 16px; z-index: 1; min-height: 36px; padding: 6px 14px; border: 0; border-radius: 4px; background: rgb(18 50 46 / .82); color: #fff; font: 600 15px/1.4 Barlow, system-ui, sans-serif; cursor: pointer; }
.shop-still:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }

/* The grain lies over every drawing. Middle grey leaves the color as it is. */
.shop-art { position: relative; isolation: isolate; display: block; overflow: hidden; }
.shop .shop-grain, .shop-detail .shop-grain, .shop-lines .shop-grain { --c: transparent; clip-path: none; box-shadow: none; mix-blend-mode: hard-light; pointer-events: none; }
.shop-art svg { display: block; width: 100%; height: 100%; }
.shop-art path { filter: drop-shadow(0 1.5px 1px rgb(30 25 15 / .38)); }

.shop-choose { display: grid; grid-template-columns: 1fr 340px 200px; gap: 24px; align-items: end; margin-bottom: 36px; }
.shop-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px; margin: 0; padding: 0; list-style: none; }
.shop-grid[data-all] > :first-child { grid-column: span 2; }
.shop-grid > li, .shop-grid .ph-card, .shop-grid .ph-card-face { height: 100%; }
.shop-grid .ph-card-content { display: grid; grid-template-columns: 1fr auto; grid-template-rows: 250px auto 1fr auto; gap: 6px 12px; height: 100%; padding: 0 24px 28px; }
.shop-grid .ph-card-title { grid-area: 2 / 1; margin-top: 16px; font-size: 22px; }
.shop-grid .shop-price { grid-area: 2 / 2; margin-top: 14px; }
.shop-grid p:not(.shop-price) { grid-column: 1 / -1; }
.shop-grid .ph-button { grid-column: 1 / -1; justify-self: start; margin-top: 12px; }
.shop-look { grid-area: 1 / 1 / 2 / 3; margin: 0 -24px; padding: 0; border: 0; background: none; cursor: pointer; }
.shop-look .shop-art { height: 100%; } .shop-look svg { box-sizing: border-box; padding: 10px 0; overflow: visible; transition: scale .25s; }
.shop-look:hover svg { scale: 1.05; }
.shop-look:focus-visible { outline: 3px solid var(--ph-focus); outline-offset: -5px; }
.shop-price { font-size: 22px; font-weight: 700; }

.shop-two { display: grid; grid-template-columns: 6fr 5fr; gap: 56px; } .shop-two h2 { margin-bottom: 24px; }
.shop-detail, .shop-detail .shop-art { height: 240px; }
.shop-lines { display: grid; gap: 24px; margin: 0; padding: 0; list-style: none; }
.shop-lines > li { display: grid; grid-template-columns: 72px 1fr auto; gap: 10px 14px; align-items: center; } .shop-lines .shop-line { grid-column: 1 / -1; flex-wrap: wrap; margin: 0; } .shop-lines .ph-field { flex: none; }
.shop-line { display: flex; align-items: end; justify-content: space-between; gap: 12px; margin: 0 0 6px; }
.shop-bar { display: none; }

@media (max-width: 1000px) {
  .shop-choose { grid-template-columns: 1fr 200px; } .shop-choose > :first-child { grid-column: 1 / -1; }
  .shop-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; } .shop-grid[data-all] > :first-child { grid-column: auto; }
}
@media (max-width: 760px) {
  .shop-still { top: 16px; bottom: auto; }
  .shop-part { padding: 64px 20px 0; } .shop .ph-navbar-row { padding-inline: 20px; }
  .shop-two { grid-template-columns: minmax(0, 1fr); gap: 40px; }
  .shop-bar { display: grid; position: sticky; bottom: 0; z-index: 3; padding: 12px 20px 16px; }
}
@media (max-width: 560px) { .shop-grid, .shop-choose { grid-template-columns: minmax(0, 1fr); } .shop-grid .ph-card-content { grid-template-rows: 220px auto 1fr auto; } }
@media (prefers-reduced-motion: reduce) { .shop-look svg { transition: none; } .shop-still { display: none; } }
`;
