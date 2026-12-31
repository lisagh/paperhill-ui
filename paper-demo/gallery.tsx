import { useEffect, useState, type ReactNode } from 'react';
import {
  Accordion, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Combobox, DatePicker, Dialog, Divider, Drawer, EmptyState, IconButton, Link, List, Menu, Notice, NumberField,
  Pagination, Popover, ProgressBar, RadioGroup, SearchField, SegmentedControl, Select, Skeleton, Slider, Spinner, Steps, Switch, Table, Tabs, TagGroup, TextArea, Toast, Tooltip, type Sort,
} from '../src';

const Group = ({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) => (
  <div className={wide ? 'wide' : undefined}><Card title={title}><div className="stack">{children}</div></Card></div>
);
const Row = ({ children }: { children: ReactNode }) => <div className="row">{children}</div>;
const cities = ['Amsterdam', 'Berlin', 'Dublin', 'Lisbon', 'Madrid', 'Oslo', 'Paris', 'Prague', 'Rome', 'Vienna'].map((label) => ({ value: label.toLowerCase(), label }));
const orders = [{ id: 'A-104', item: 'Card stock', count: 12, state: 'Sent' }, { id: 'A-105', item: 'Bone folder', count: 3, state: 'Packed' }, { id: 'A-106', item: 'Cutting mat', count: 7, state: 'Late' }];

function Choices() {
  const [news, setNews] = useState([true, false]);
  const [terms, setTerms] = useState(false);
  const [size, setSize] = useState('m');
  const [sound, setSound] = useState(true);
  const all = news.every(Boolean);
  return (
    <Group title="Choices">
      <div>
        <Checkbox label="All messages" checked={all} mixed={!all && news.some(Boolean)} onChange={(on) => setNews([on, on])} />
        <Checkbox label="Orders" checked={news[0]!} onChange={(on) => setNews([on, news[1]!])} />
        <Checkbox label="News" checked={news[1]!} onChange={(on) => setNews([news[0]!, on])} />
        <Checkbox label="Text messages" checked disabled onChange={() => {}} />
        <Checkbox label="I accept the terms" required checked={terms} error={terms ? undefined : 'Accept the terms to go on.'} onChange={setTerms} />
      </div>
      <RadioGroup label="Paper size" value={size} onChange={setSize} options={[{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large', disabled: true }]} />
      <SegmentedControl label="View" defaultValue="week" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
      <div>
        <Switch label="Sounds" on={sound} onChange={setSound} />
        <Switch label="Sync (not available)" on={false} disabled onChange={() => {}} />
      </div>
    </Group>
  );
}

function Fields() {
  const [city, setCity] = useState<string>();
  const [find, setFind] = useState<string | undefined>('dublin');
  const [day, setDay] = useState<string>();
  const [sheets, setSheets] = useState(4);
  const [weight, setWeight] = useState(180);
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  return (
    <Group title="Fields">
      <SearchField label="Search the shop" value={query} onChange={setQuery} onSearch={() => setSearched(query)} help={searched && `You searched for “${searched}”.`} />
      <Select label="Ship from" help="Opens a list. Type a letter to jump." options={cities} value={city} onChange={setCity} />
      <Combobox label="Ship to" help="Type to make the list shorter." options={cities} value={find} onChange={setFind} />
      <DatePicker label="Delivery day" value={day} onChange={setDay} />
      <NumberField label="Sheets" value={sheets} min={1} max={20} onChange={setSheets} />
      <Slider label="Weight" value={weight} min={80} max={300} step={10} format={(v) => `${v} g`} onChange={setWeight} />
      <TextArea label="Note" help="For the person who packs it." rows={3} />
    </Group>
  );
}

function Navigation() {
  const [page, setPage] = useState(4);
  return (
    <Group title="Navigation">
      <Breadcrumbs items={[{ label: 'Shop', href: '#shop' }, { label: 'Paper', href: '#paper' }, { label: 'Card stock', href: '#card-stock' }]} />
      <Tabs label="Product" tabs={[
        { value: 'about', label: 'About', content: <p>Thick card with a soft surface. It folds without cracking.</p> },
        { value: 'care', label: 'Care', content: <p>Keep it flat and dry.</p> },
        { value: 'reviews', label: 'Reviews', content: <p>No reviews yet.</p> },
      ]} />
      <Accordion items={[{ title: 'When will it arrive?', content: <p>In three to five days.</p> }, { title: 'Can I send it back?', content: <p>Yes, within 30 days.</p> }]} />
      <Steps label="Checkout" steps={['Basket', 'Address', 'Payment', 'Done']} current={2} />
      <Pagination page={page} pages={12} onChange={setPage} />
      <Link label="Read the paper guide" href="#guide" />
    </Group>
  );
}

function Overlays() {
  const [dialog, setDialog] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState<string>();
  return (
    <Group title="Over the page">
      <Row>
        <Button label="Open dialog" onPress={() => setDialog(true)} />
        <Button label="Open drawer" variant="secondary" onPress={() => setDrawer(true)} />
        <Button label="Show message" variant="secondary" onPress={() => setToast('Order A-104 was sent.')} />
      </Row>
      <Row>
        <Menu label="Order" items={[{ label: 'Print', onPress: () => setToast('Printing.') }, { label: 'Copy', onPress: () => setToast('Copied.') }, { label: 'Merge', disabled: true, onPress: () => {} }, { label: 'Delete', danger: true, onPress: () => setDialog(true) }]} />
        <Popover label="What is gsm?" title="Paper weight"><p>Grams per square meter. Higher numbers are thicker.</p></Popover>
        <Tooltip text="Add to basket"><IconButton label="Add" icon="plus" variant="primary" onPress={() => setToast('Added to the basket.')} /></Tooltip>
      </Row>
      <Dialog alert open={dialog} title="Delete this order?" onClose={() => setDialog(false)} actions={<><Button label="Delete" variant="danger" onPress={() => setDialog(false)} /><Button label="Keep it" variant="secondary" onPress={() => setDialog(false)} /></>}>
        <p>Order A-104 will be removed. You cannot undo this.</p>
      </Dialog>
      <Drawer open={drawer} title="Filters" onClose={() => setDrawer(false)} actions={<Button label="Show results" onPress={() => setDrawer(false)} />}><Filters /></Drawer>
      <Toast message={toast} onClose={() => setToast(undefined)} />
    </Group>
  );
}

function Filters() {
  const [thick, setThick] = useState(true);
  const [from, setFrom] = useState<string | undefined>('oslo');
  return <><Checkbox label="Thick card only" checked={thick} onChange={setThick} /><Select label="Made in" options={cities} value={from} onChange={setFrom} /></>;
}

function Feedback() {
  const [done, setDone] = useState(35);
  const [shown, setShown] = useState(true);
  useEffect(() => { if (done < 35) setDone(35); }, [done]);
  return (
    <Group title="Feedback">
      <Notice title="The shop closes at six.">Orders after that go out tomorrow.</Notice>
      <Notice tone="success" title="Your order was sent." />
      <Notice tone="warning" title="Only two sheets left." />
      {shown && <Notice tone="danger" title="The payment failed." onClose={() => setShown(false)}>Try another card.</Notice>}
      <ProgressBar label="Uploading" value={done} />
      <Row><Button label={done >= 100 ? 'Start again' : 'Upload more'} variant="secondary" onPress={() => setDone(done >= 100 ? 0 : done + 25)} /><Spinner label="Loading messages" /></Row>
      <Skeleton lines={3} />
      <EmptyState title="No messages yet" text="New messages will be here." action={<Button label="Write one" onPress={() => {}} />} />
    </Group>
  );
}

function Content() {
  const [tags, setTags] = useState(['Thick', 'White', 'A4']);
  const [sort, setSort] = useState<Sort>({ key: 'count', down: true });
  const rows = [...orders].sort((a, b) => { const [x, y] = [a, b].map((r) => r[sort.key as keyof typeof r]) as [string | number, string | number]; return (x < y ? -1 : 1) * (sort.down ? -1 : 1); });
  return (
    <Group title="Content" wide>
      <Row><Badge text="New" /><Badge text="Sent" tone="success" /><Badge text="Late" tone="warning" /><Badge text="Failed" tone="danger" /><TagGroup label="Filters" tags={tags} onRemove={(tag) => setTags(tags.filter((t) => t !== tag))} /></Row>
      <Divider />
      <List label="People" items={[
        { title: 'Ana Silva', detail: 'Packs the orders', start: <Avatar name="Ana Silva" />, onPress: () => {} },
        { title: 'Tom Berg', detail: 'Cuts the paper', start: <Avatar name="Tom Berg" />, onPress: () => {} },
      ]} />
      <Table title="Orders" sort={sort} onSort={setSort} rows={rows.map((r) => ({ ...r, state: <Badge text={r.state} tone={r.state === 'Late' ? 'warning' : r.state === 'Sent' ? 'success' : 'info'} /> }))}
        columns={[{ key: 'id', label: 'Order', sortable: true }, { key: 'item', label: 'Item', sortable: true }, { key: 'count', label: 'Sheets', align: 'right', sortable: true }, { key: 'state', label: 'State' }]} />
    </Group>
  );
}

export const Gallery = () => <div className="gallery"><div><Choices /><Navigation /><Overlays /></div><div><Fields /><Feedback /></div><Content /></div>;
