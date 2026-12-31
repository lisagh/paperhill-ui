import { useState, type FormEvent, type ReactNode } from 'react';
import { Accordion, Button, Card, Dialog, Drawer, EmptyState, IconButton, NavBar, Notice, NumberField, ProgressBar, RadioGroup, SegmentedControl, Select, TextField, ThemeProvider, Timeline, Toast, createTheme } from 'paperhill-ui';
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

/** The shop window. What stands in it moves the way paper would; the movements are at the end of the styles. */
const at = (x: number, y: number, size: number, what: ReactNode) => <g transform={`translate(${x} ${y}) scale(${size})`}>{what}</g>;
const scraps = [[92, 0, '#f3bd57'], [214, 5, '#fffaf0'], [352, 9, '#dd6336'], [470, 3, '#83aed6'], [560, 7, '#f3bd57']] as const;
const wave = (y: number) => `M-40 ${y}${'q10-9 20 0t20 0'.repeat(8)}v60H-40z`;

function Window() {
  const [still, setStill] = useState(false);
  return (
    <div className="shop-window" data-still={still || undefined}>
      <span className="shop-art" aria-hidden="true">
        <svg viewBox="0 0 640 560">
          <clipPath id="shop-pane"><path d="M24 20h586v500H24z" /></clipPath><clipPath id="shop-sea"><path d="M44 430h196v58H44z" /></clipPath>
          <path fill="#f3bd57" d="m26 34 588-20 14 516-604 18z" /><path fill="#c9512f" d="m16 22 596 8 8 512-590 4z" /><path fill="#1f5a55" d="m24 16 590 6-6 512-588 2z" />
          <g clipPath="url(#shop-pane)">
            <path fill="#2f726a" d="M44 262c90-40 170 10 270-20s170-40 270 0v272H40z" />
            {scraps.map(([x, wait, color]) => <g key={x} transform={`translate(${x} 0)`}><path className="shop-scrap" style={{ animationDelay: `${-wait}s` }} fill={color} d="M-7-6 7-8 8 6-6 8z" /></g>)}
            <g className="shop-flight"><g className="shop-bird"><path className="shop-far" fill="#cfc6b2" d="M-4 0 4-42l16 40z" /><path fill="#fffaf0" d="m-46-14 44 6L34 4 6 14-14 8z" /><path fill="#e4d9c3" d="m24 4 26-24 4 5-20 22z" /><path fill="#c9512f" d="m50-20 13 5-9 0z" /><path className="shop-near" fill="#fffaf0" d="M-10 2 0-48 18 4z" /></g></g>
          </g>
          <g className="shop-swing" style={{ transformOrigin: '150px 20px' }}><path fill="none" stroke="#d9e6df" strokeWidth="2" d="M150 20v150" />{at(56, 74, 1.55, <g className="shop-crane">{art.crane}</g>)}</g>
          <g className="shop-swing" style={{ transformOrigin: '330px 20px', animationDelay: '-2.1s' }}><path fill="none" stroke="#d9e6df" strokeWidth="2" d="M330 20v28" />{at(264, 34, 1.1, <g className="shop-lantern">{art.lantern}</g>)}</g>
          <g className="shop-swing" style={{ transformOrigin: '500px 20px', animationDelay: '-3.4s' }}><path fill="none" stroke="#d9e6df" strokeWidth="2" d="M500 20v90" />{at(404, 92, 1.6, <g className="shop-lantern">{art.lantern}</g>)}</g>
          {at(56, 212, 1.05, art.card)}{at(196, 158, 1.7, <g className="shop-popup">{art.house}</g>)}
          <path fill="#b9804b" d="m36 314 562-6 2 20-564 6z" /><path fill="#8a5a33" d="m36 334 564-6v8l-564 6z" />
          <g clipPath="url(#shop-sea)"><path className="shop-wave shop-back" fill="#83aed6" d={wave(456)} /></g>
          <g className="shop-boat">{at(58, 346, 1.4, art.boat)}</g>
          <g clipPath="url(#shop-sea)"><path className="shop-wave" fill="#4f86bd" d={wave(468)} /></g>
          <path fill="#e6dfd0" d="M268 372h26v116h-26zM330 380h24v108h-24z" /><path fill="#f3bd57" d="M296 350h30v138h-30z" /><path fill="#dd6336" d="M356 362h28v126h-28z" /><path fill="#fffaf0" d="M252 430h148l-12 60H264z" />
          {at(430, 376, 1.15, <g className="shop-mat">{art.mat}</g>)}
          <path fill="#b9804b" d="m36 488 562-6 2 20-564 6z" /><path fill="#8a5a33" d="m36 508 564-6v8l-564 6z" />
        </svg>
        <Grain />
      </span>
      <button type="button" className="shop-still" onClick={() => setStill(!still)}>{still ? 'Play' : 'Pause'}</button>
    </div>
  );
}

const questions = [
  { title: 'When will it arrive?', content: 'We pack on weekdays. Post takes two to four days.' },
  { title: 'Can I send something back?', content: 'Yes, within 30 days, if the paper is not cut or folded.' },
  { title: 'Do you teach folding?', content: 'Every Saturday at ten, at the long table in the shop. You need no experience.' },
];

/* ---- The page ---- */
export type Order = { name: string; email: string; address: string; delivery: string; basket: Record<string, number>; total: number };
export type ShopProps = {
  /** Send the order to your server here, and take the payment there. */
  onOrder?: (order: Order) => void | Promise<void>;
};

const money = (amount: number) => new Intl.NumberFormat('en', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
const Picture = ({ of }: { of: Product }) => <span className="shop-art" style={{ background: of.back }} aria-hidden="true"><svg viewBox="-8 -8 136 116">{of.art}</svg><Grain /></span>;

export function Shop({ onOrder }: ShopProps) {
  const [kind, setKind] = useState('all'), [sort, setSort] = useState('ours');
  const [basket, setBasket] = useState<Record<string, number>>({});
  const [open, setOpen] = useState<'basket' | 'checkout' | 'done'>(), [detail, setDetail] = useState<Product>(), [message, setMessage] = useState<string>();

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
          <div className="shop-part shop-top">
            <div>
              <h1>Good paper, and tools to fold it</h1>
              <p>Sheets, kits and a few tools, from our small shop in {shop.town}.</p>
              <Button onClick={() => document.getElementById('shop')?.scrollIntoView()}>See what we have</Button>
            </div>
            <Window />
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
.shop h1 { margin: 0; font-size: clamp(38px, 5.4vw, 68px); line-height: 1.02; letter-spacing: -.02em; text-wrap: balance; }
.shop h2 { margin: 0; font-size: clamp(28px, 3vw, 38px); line-height: 1.1; }
.shop [id] { scroll-margin-top: 24px; }
.shop .ph-navbar-row { max-width: 1180px; margin: 0 auto; padding-inline: 32px; }
.shop-part { max-width: 1180px; margin: 0 auto; padding: 96px 32px 0; }
footer.shop-part { padding-block: 72px 56px; }

.shop-top { display: grid; grid-template-columns: 5fr 6fr; gap: 56px; align-items: center; padding-top: 56px; }
.shop-window { gap: 8px !important; justify-items: stretch !important; }
.shop-top > div { display: grid; gap: 24px; justify-items: start; }
.shop-top p { font-size: 20px; max-width: 32ch; }

/* The grain lies over every drawing. Middle grey leaves the color as it is. */
.shop-art { position: relative; isolation: isolate; display: block; overflow: hidden; }
.shop .shop-grain, .shop-detail .shop-grain, .shop-lines .shop-grain { --c: transparent; clip-path: none; box-shadow: none; mix-blend-mode: hard-light; pointer-events: none; }
.shop-art svg { display: block; width: 100%; height: 100%; }
.shop-art path { filter: drop-shadow(0 1.5px 1px rgb(30 25 15 / .38)); }
.shop-window .shop-art { overflow: visible; } .shop .shop-window .shop-grain { inset: 4%; }
.shop-still { justify-self: end; min-height: 32px; padding: 4px 10px; border: 0; border-radius: 4px; background: none; color: inherit; font: 600 15px/1.4 Barlow, system-ui, sans-serif; text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
.shop-still:focus-visible { outline: 3px solid var(--ph-focus); }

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
  .shop-part { padding: 64px 20px 0; } .shop .ph-navbar-row { padding-inline: 20px; }
  .shop-top, .shop-two { grid-template-columns: minmax(0, 1fr); gap: 40px; } .shop-top { padding-top: 36px; }
  .shop-bar { display: grid; position: sticky; bottom: 0; z-index: 3; padding: 12px 20px 16px; }
}
@media (max-width: 560px) { .shop-grid, .shop-choose { grid-template-columns: minmax(0, 1fr); } .shop-grid .ph-card-content { grid-template-rows: 220px auto 1fr auto; } }

/* The window moves only for those who did not ask for less motion. */
.shop-flight { transform: translate(-90px, 0); } .shop-scrap { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .shop-look svg { transition: none; } .shop-still { display: none; } }
@media (prefers-reduced-motion: no-preference) {
  .shop-swing { animation: shop-swing 5.2s ease-in-out infinite alternate; }
  .shop-lantern path:nth-child(4) { animation: shop-glow 3.6s ease-in-out infinite alternate; }
  .shop-crane path:nth-child(2) { transform-origin: 66px 62px; animation: shop-flap 1.5s ease-in-out infinite alternate; }
  .shop-crane path:nth-child(1) { transform-origin: 48px 66px; animation: shop-flap 1.5s -.4s ease-in-out infinite alternate; }
  .shop-popup { transform-origin: 60px 92px; animation: shop-popup 11s ease-in-out infinite; }
  .shop-boat { transform-origin: 142px 470px; animation: shop-boat 3.4s ease-in-out infinite alternate; }
  .shop-wave { animation: shop-wave 4s linear infinite; } .shop-back { animation-duration: 6s; animation-direction: reverse; }
  .shop-mat path:nth-child(n + 3) { animation: shop-draw 5s ease-in-out infinite; }
  .shop-flight { animation: shop-flight 15s linear infinite; }
  .shop-bird { animation: shop-bob 1.6s ease-in-out infinite alternate; }
  .shop-near, .shop-far { transform-origin: 0 2px; animation: shop-flap .4s ease-in-out infinite alternate; }
  .shop-scrap { animation: shop-scrap 12s linear infinite; }
  [data-still] * { animation-play-state: paused !important; }
}
@keyframes shop-swing { from { transform: rotate(-3.5deg); } to { transform: rotate(3.5deg); } }
@keyframes shop-glow { from { fill: #ffc861; } to { fill: #fff0b8; } }
@keyframes shop-flap { from { transform: scaleY(1); } to { transform: scaleY(.55); } }
@keyframes shop-popup { 0%, 62%, 100% { transform: none; } 70%, 78% { transform: skewX(-28deg) scaleY(.05); } 87% { transform: skewX(4deg) scaleY(1.08); } 92% { transform: skewX(-1deg) scaleY(.97); } }
@keyframes shop-boat { from { transform: translateY(5px) rotate(-4deg); } to { transform: translateY(-4px) rotate(4deg); } }
@keyframes shop-wave { to { transform: translateX(40px); } }
@keyframes shop-draw { 0%, 100% { transform: none; } 25% { transform: translate(6px, -7px); } 50% { transform: translate(12px, 1px); } 75% { transform: translate(5px, 5px); } }
@keyframes shop-flight { 0% { transform: translate(-70px, 236px); } 26% { transform: translate(170px, 226px); } 52% { transform: translate(385px, 165px); } 72% { transform: translate(540px, 62px); } 88%, 100% { transform: translate(720px, 30px); } }
@keyframes shop-bob { from { transform: translateY(-5px) rotate(-5deg); } to { transform: translateY(6px) rotate(3deg); } }
@keyframes shop-scrap { 0% { transform: translate(0, 0) rotate(0); opacity: 1; } 50% { transform: translate(34px, 260px) rotate(200deg); } 100% { transform: translate(-10px, 540px) rotate(430deg); opacity: 1; } }
`;
