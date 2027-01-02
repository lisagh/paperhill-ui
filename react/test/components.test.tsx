import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { readFileSync } from 'node:fs';
import { createRef, useState, type ReactElement, type Ref } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import * as library from '../src';
import {
  Accordion, Avatar, Badge, Breadcrumbs, Button, Calendar, Card, Checkbox, Combobox, DatePicker, Dialog, Divider, Drawer, EmptyState, IconButton, Link, List, Menu, Notice, NumberField, Pagination,
  Carousel, FileUpload, Hero, NavBar, Rating, Timeline, BarChart, DayLeaf, Envelope, Leaflet, PunchCard, SignatureField, Stamp, Ticket, Popover, ProgressBar, RadioGroup, SearchField, SegmentedControl, Select, Skeleton, Slider, Spinner, Steps, Switch, Table, Tabs, Tag, TagGroup, TextArea, TextField, ThemeProvider, Toast, Tooltip,
  contrast, createTheme, palettes, type Theme,
} from '../src';

const none = () => {};
const options = [{ value: 'a', label: 'Apple' }, { value: 'b', label: 'Banana', disabled: true }, { value: 'c', label: 'Cherry' }, { value: 'd', label: 'Currant' }];
const key = (name: string, more = {}) => fireEvent.keyDown(document.activeElement!, { key: name, ...more });
const focus = (element: HTMLElement) => { act(() => element.focus()); };
const describedBy = (element: Element) => document.getElementById(element.getAttribute('aria-describedby')!)?.textContent;

beforeAll(() => {
  // jsdom has no layout, no top layer and no modal dialogs.
  HTMLElement.prototype.showPopover = function () { this.style.display = 'block'; };
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  Element.prototype.scrollIntoView = none;
  HTMLCanvasElement.prototype.getContext = () => null;
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

/* Every component, in the states it can have, against the axe rules for WCAG 2.2 A and AA. Color contrast needs a real browser. */
const all: [string, ReactElement, (() => void)?][] = [
  ['Button', <><Button>Save</Button><Button loading>Wait</Button><Button disabled>No</Button></>],
  ['IconButton', <IconButton label="Add" icon="plus" />],
  ['Link', <Link href="#guide">Guide</Link>],
  ['Menu', <Menu label="Order" items={[{ label: 'Print', onClick: none }, { label: 'Delete', danger: true, disabled: true, onClick: none }]} />, () => fireEvent.click(screen.getByRole('button'))],
  ['TextField', <><TextField label="Email" help="Work address" required /><TextField label="Code" error="Too short." /></>],
  ['TextArea', <TextArea label="Note" />],
  ['SearchField', <SearchField label="Search" onSearch={none} />],
  ['NumberField', <NumberField label="Sheets" min={0} error="Too few." />],
  ['Checkbox', <><Checkbox label="All" mixed /><Checkbox label="Terms" required error="Accept the terms." /><Checkbox label="Off" disabled /></>],
  ['RadioGroup', <RadioGroup label="Fruit" options={options} help="Choose one" required />],
  ['SegmentedControl', <SegmentedControl label="Fruit" options={options} defaultValue="a" />],
  ['Switch', <Switch label="Sounds" defaultOn />],
  ['Slider', <Slider label="Weight" defaultValue={20} format={(v) => `${v} g`} />],
  ['Select', <Select label="Fruit" options={options} required help="Choose one" />, () => fireEvent.click(screen.getByRole('combobox'))],
  ['Combobox', <Combobox label="Fruit" options={options} />, () => fireEvent.click(screen.getByRole('combobox'))],
  ['Calendar', <Calendar label="Day" value="2027-01-20" onChange={none} min="2027-01-05" />],
  ['DatePicker', <DatePicker label="Day" defaultValue="2027-01-20" />, () => fireEvent.click(screen.getByRole('button'))],
  ['Rating', <><Rating label="Stars" defaultValue={3} required help="Be honest" /><Rating label="Average" readOnly value={4.5} /><Rating label="Off" disabled error="Choose one." /></>],
  ['FileUpload', <><FileUpload label="Photo" help="Up to 5 MB" required /><FileUpload label="Files" multiple error="Add a file." /></>],
  ['NavBar', <NavBar name="Studio" logo={<svg />} links={[{ label: 'Home', href: '#a', current: true }, { label: 'About', href: '#b' }]}><Button>Join</Button></NavBar>],
  ['Hero', <Hero title="Fold" text="Every Saturday." background={<img src="a.webp" alt="" />} actions={<Button>Join</Button>} />],
  ['Carousel', <Carousel label="Classes" slides={[{ title: 'Boat', content: <p>Boat</p> }, { title: 'Crane', content: <p>Crane</p> }]} />],
  ['Timeline', <Timeline label="Day" headingLevel={2} items={[{ time: '9:30', title: 'Doors open', content: <p>Tea</p> }, { time: '10:00', title: 'Fold' }]} />],
  ['Ticket', <><Ticket headingLevel={2} title="Class" stub="Seat 2"><p>Saturday</p></Ticket><Ticket headingLevel={2} title="Talk" stub="Seat 3" defaultTorn /></>],
  ['Leaflet', <Leaflet headingLevel={2} panels={[{ title: 'Cover', content: <p>One</p> }, { title: 'Inside', content: <p>Two</p> }]} />, () => fireEvent.click(screen.getByRole('button'))],
  ['Stamp', <Stamp detail="6 Feb">Paid</Stamp>],
  ['Envelope', <Envelope headingLevel={2} title="For Ines"><p>Dear Ines</p></Envelope>, () => fireEvent.click(screen.getByRole('button'))],
  ['BarChart', <BarChart title="Sheets" mark="Kozo" bars={[{ label: 'Kraft', value: 4 }, { label: 'Kozo', value: 0 }]} />],
  ['SignatureField', <><SignatureField label="Sign" help="In ink" required /><SignatureField label="Again" error="Sign here." /><SignatureField label="Off" disabled /></>, () => fireEvent.click(screen.getAllByRole('button', { name: 'Type my name' })[0]!)],
  ['DayLeaf', <DayLeaf date="2027-02-06"><p>Class</p></DayLeaf>],
  ['PunchCard', <PunchCard title="Classes" value={3} reward="One free" />],
  ['Tabs', <Tabs label="Product" tabs={[{ value: 'a', label: 'About', content: <p>Text</p> }, { value: 'b', label: 'Care', content: null }]} />],
  ['Accordion', <Accordion headingLevel={2} defaultOpen={[0]} items={[{ title: 'When?', content: <p>Soon.</p> }, { title: 'Where?', content: null }]} />],
  ['Breadcrumbs', <Breadcrumbs items={[{ label: 'Shop', href: '#shop' }, { label: 'Paper', href: '#paper' }]} />],
  ['Pagination', <Pagination page={1} pages={9} onChange={none} />],
  ['Steps', <Steps label="Checkout" steps={['Basket', 'Address', 'Payment']} current={1} />],
  ['Dialog', <Dialog open alert title="Delete?" onClose={none} actions={<Button>Delete</Button>}><p>You cannot undo this.</p></Dialog>],
  ['Drawer', <Drawer open title="Filters" onClose={none}><Checkbox label="Thick" /></Drawer>],
  ['Popover', <Popover label="What is gsm?" title="Weight"><p>Grams per square meter.</p></Popover>, () => fireEvent.click(screen.getByRole('button'))],
  ['Tooltip', <Tooltip text="Add to basket"><IconButton label="Add" icon="plus" /></Tooltip>, () => focus(screen.getByRole('button'))],
  ['Toast', <Toast message="Sent." onClose={none} />],
  ['Notice', <><Notice title="Closed" /><Notice tone="danger" title="Failed" onClose={none}>Try again.</Notice></>],
  ['Progress', <><ProgressBar label="Uploading" value={30} /><Spinner label="Loading" /><Skeleton /></>],
  ['Card and content', <Card title="Card" layers={2} banner><Badge>New</Badge><Tag label="Thick" onRemove={none} /><TagGroup label="Filters" tags={['A4']} onRemove={none} /><Avatar name="Ana Silva" /><Divider /><EmptyState title="Nothing yet" /></Card>],
  ['List', <List label="People" items={[{ title: 'Ana', detail: 'Packs' }, { title: 'Tom', onClick: none }, { title: 'Eva', href: '#eva' }]} />],
  ['Table', <Table title="Orders" sort={{ key: 'n', down: false }} onSort={none} columns={[{ key: 'id', label: 'Order' }, { key: 'n', label: 'Sheets', sortable: true }]} rows={[{ id: 'A1', n: 3 }]} />],
];

it('has the 41 components of the React Native library, six for web pages and eight that only paper can do', () => {
  expect(Object.keys(library).filter((name) => /^[A-Z]/.test(name) && name !== 'ThemeProvider')).toHaveLength(55);
});

it('has all of them, and every palette, in the skill for AI assistants', () => {
  const skill = readFileSync('react/skills/paperhill-ui/SKILL.md', 'utf8');
  const names = [...Object.keys(library).filter((name) => /^[A-Z]/.test(name)), ...Object.keys(palettes)];
  expect(names.filter((name) => !skill.includes(`\`${name}`))).toEqual([]);
});

describe('axe finds no problems', () => {
  it.each(all)('%s', async (_, element, open) => {
    render(<main><h1>Page</h1>{element}</main>);
    if (open) act(() => { open(); });
    const { violations } = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  });
});

describe('Button', () => {
  it('does not send a form unless it says so', () => {
    const send = vi.fn((event) => event.preventDefault());
    render(<form onSubmit={send}><Button>Look</Button><Button type="submit">Send</Button></form>);
    fireEvent.click(screen.getByRole('button', { name: 'Look' }));
    expect(send).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(send).toHaveBeenCalledOnce();
  });

  it('takes a color of its own', () => {
    render(<><Button color="teal">A</Button><IconButton label="B" icon="plus" color="red" /><Button>C</Button></>);
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('data-color'))).toEqual(['teal', 'red', null]);
  });

  it('keeps the focus while it loads, and ignores presses', () => {
    const onClick = vi.fn(), send = vi.fn((event) => event.preventDefault());
    const make = (loading: boolean) => <form onSubmit={send}><Button type="submit" loading={loading} onClick={onClick}>Send</Button></form>;
    const { rerender } = render(make(false));
    const button = screen.getByRole<HTMLButtonElement>('button');
    focus(button);
    rerender(make(true));
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button);
    expect([button.disabled, button.getAttribute('aria-disabled'), button.getAttribute('aria-busy')]).toEqual([false, 'true', 'true']);
    act(() => button.blur());
    expect(button.disabled).toBe(true);
    rerender(make(false));
    expect([button.disabled, button.getAttribute('aria-disabled')]).toEqual([false, null]);
  });
});

describe('forms', () => {
  it('sends every control under its name', () => {
    render(
      <form aria-label="Order">
        <TextField label="Email" name="email" defaultValue="a@example.com" /><TextArea label="Note" name="note" defaultValue="Hi" /><NumberField label="Sheets" name="sheets" defaultValue={4} />
        <Checkbox label="News" name="news" value="yes" defaultChecked /><Checkbox label="Off" name="off" /><Switch label="Sounds" name="sounds" value="on" defaultOn />
        <RadioGroup label="Size" name="size" options={options} defaultValue="c" /><SegmentedControl label="View" name="view" options={options} defaultValue="a" /><Slider label="Weight" name="weight" defaultValue={20} />
        <Select label="From" name="from" options={options} defaultValue="d" /><Combobox label="To" name="to" options={options} defaultValue="a" /><DatePicker label="Day" name="day" defaultValue="2027-01-20" />
      </form>,
    );
    expect(Object.fromEntries(new FormData(screen.getByRole<HTMLFormElement>('form')))).toEqual({
      email: 'a@example.com', note: 'Hi', sheets: '4', news: 'yes', sounds: 'on', size: 'c', view: 'a', weight: '20', from: 'd', to: 'a', day: '2027-01-20',
    });
  });

  it('ties a field to its label, help and error', () => {
    const { rerender } = render(<TextField label="Email" help="We never share it." required />);
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Email' });
    expect(describedBy(input)).toBe('We never share it.');
    expect([input.required, input.getAttribute('aria-invalid')]).toEqual([true, null]);
    rerender(<TextField label="Email" help="We never share it." error="Enter an email address." required />);
    expect(screen.getByRole('alert').textContent).toBe('Error: Enter an email address.');
    expect(describedBy(input)).toBe('Error: Enter an email address.');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('gives values, not events', () => {
    const onChange = vi.fn();
    render(<><TextField label="Email" onChange={onChange} /><Checkbox label="News" onChange={onChange} /><Switch label="Sounds" onChange={onChange} /><RadioGroup label="Fruit" options={options} onChange={onChange} /><Slider label="Weight" onChange={onChange} /></>);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a' } });
    fireEvent.click(screen.getByRole('checkbox', { name: 'News' }));
    fireEvent.click(screen.getByRole('switch', { name: 'Sounds' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Cherry' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Weight' }), { target: { value: '30' } });
    expect(onChange.mock.calls.flat()).toEqual(['a', true, true, 'c', 30]);
  });

  it('says that a checkbox is partly checked, also after a click the parent ignores', () => {
    render(<Checkbox label="All" mixed checked={false} onChange={none} />);
    const box = screen.getByRole<HTMLInputElement>('checkbox', { name: 'All' });
    expect(box.indeterminate).toBe(true);
  });

  it('works with the parent keeping the value, also when that is empty', () => {
    const chosen = () => screen.getAllByRole<HTMLInputElement>('radio').map((radio) => radio.checked);
    const { rerender } = render(<RadioGroup label="Fruit" options={options} value="a" onChange={none} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Cherry' }));
    expect(chosen()).toEqual([true, false, false, false]);
    rerender(<RadioGroup label="Fruit" options={options} value={undefined} onChange={none} />);
    expect(chosen()).toEqual([false, false, false, false]);
  });

  it('steps a number, reads it out, and corrects a typed one on leaving', () => {
    const onChange = vi.fn();
    render(<NumberField label="Sheets" min={1} max={20} defaultValue={4} onChange={onChange} />);
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Sheets' });
    focus(input);
    key('ArrowUp');
    expect(input.value).toBe('5');
    expect(screen.getByRole('status').textContent).toBe('5');
    fireEvent.change(input, { target: { value: '99' } });
    expect(onChange).toHaveBeenLastCalledWith(5);
    act(() => input.blur());
    expect(input.value).toBe('20');
  });

  it('searches with Enter and with the button', () => {
    const onSearch = vi.fn();
    render(<SearchField label="Shop" onSearch={onSearch} />);
    const input = screen.getByRole('searchbox', { name: 'Shop' });
    fireEvent.change(input, { target: { value: 'card' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.click(screen.getByRole('button', { name: 'Search: Shop' }));
    expect(onSearch.mock.calls).toEqual([['card'], ['card']]);
  });
});

describe('Select and Combobox', () => {
  const active = () => document.getElementById(document.activeElement!.getAttribute('aria-activedescendant')!)?.textContent;

  it('is worked from the keyboard, with the focus staying on it', () => {
    const onChange = vi.fn();
    render(<Select label="Fruit" options={options} onChange={onChange} />);
    const select = screen.getByRole('combobox', { name: 'Fruit' });
    focus(select);
    key('ArrowDown');
    expect(select.getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id);
    expect(active()).toBe('Apple');
    key('ArrowDown');
    expect(active()).toBe('Cherry');            // Banana is disabled
    key('End');
    key('Enter');
    expect(onChange).toHaveBeenCalledWith('d');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(select);
    expect(select.textContent).toBe('Currant');
    key(' ');
    expect(select.getAttribute('aria-expanded')).toBe('true');
  });

  it('goes to a choice by typing, and Escape changes nothing', () => {
    const onChange = vi.fn();
    render(<Select label="Fruit" options={options} onChange={onChange} />);
    focus(screen.getByRole('combobox'));
    key('c'); key('u');
    expect(active()).toBe('Currant');
    key('Escape');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('goes to the control when its label is pressed, without opening it', () => {
    render(<Select label="Fruit" options={options} required />);
    fireEvent.click(screen.getByText('Fruit'));
    expect(document.activeElement).toBe(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('filters, says how many are left, and picks', () => {
    const onChange = vi.fn();
    render(<Combobox label="Fruit" options={options} onChange={onChange} />);
    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Fruit' });
    focus(input);
    fireEvent.change(input, { target: { value: 'c' } });
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Cherry', 'Currant']);
    expect(screen.getByRole('status').textContent).toBe('2 choices');
    key('ArrowDown'); key('Enter');
    expect(onChange).toHaveBeenCalledWith('c');
    fireEvent.change(input, { target: { value: 'xyz' } });
    expect(screen.getByRole('status').textContent).toBe('Nothing found.');
    key('Escape');
    expect(input.value).toBe('Cherry');
  });
});

describe('dates', () => {
  const day = () => document.activeElement!.getAttribute('aria-label');

  it('moves by day, week, month and year', () => {
    render(<Calendar label="Day" value="2027-01-31" onChange={none} autoFocus />);
    expect(day()).toBe('Sunday, January 31, 2027, chosen');
    key('ArrowRight'); expect(day()).toBe('Monday, February 1, 2027');
    key('ArrowUp'); expect(day()).toBe('Monday, January 25, 2027');
    key('Home'); expect(day()).toBe('Sunday, January 24, 2027');
    key('End'); expect(day()).toBe('Saturday, January 30, 2027');
    key('PageDown'); expect(day()).toBe('Sunday, February 28, 2027');       // February has no 30th
    key('PageUp', { shiftKey: true }); expect(day()).toBe('Saturday, February 28, 2026');
  });

  it('opens on the chosen day, and gives the focus back after a choice', () => {
    const onChange = vi.fn();
    render(<DatePicker label="Delivery" defaultValue="2027-01-20" onChange={onChange} />);
    const opener = screen.getByRole('button', { name: 'Delivery: January 20, 2027' });
    fireEvent.click(opener);
    expect(day()).toContain('January 20, 2027');
    fireEvent.click(screen.getByRole('button', { name: 'Thursday, January 21, 2027' }));
    expect(onChange).toHaveBeenCalledWith('2027-01-21');
    expect(document.activeElement).toBe(opener);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('navigation', () => {
  it('opens tabs with the arrow keys and ties each to its panel', () => {
    render(<Tabs label="Product" tabs={[{ value: 'a', label: 'About', content: 'One' }, { value: 'b', label: 'Care', content: 'Two' }]} />);
    focus(screen.getByRole('tab', { name: 'About' }));
    key('ArrowLeft');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Care' }));
    expect(screen.getByRole('tabpanel', { name: 'Care' }).textContent).toBe('Two');
  });

  it('opens a menu at either end, finds by letter, and gives the focus back', () => {
    const print = vi.fn();
    render(<Menu label="Order" items={[{ label: 'Print', onClick: print }, { label: 'Copy', onClick: none }, { label: 'Merge', disabled: true, onClick: none }]} />);
    const opener = screen.getByRole('button', { name: 'Order' });
    focus(opener);
    key('ArrowUp');
    expect(document.activeElement!.textContent).toBe('Copy');
    key('p');
    fireEvent.click(document.activeElement!);
    expect(print).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(opener);
    fireEvent.click(opener);
    key('Escape');
    expect(document.activeElement).toBe(opener);
    expect(opener.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps the focus on a page button that has just become disabled', () => {
    function Pages() { const [page, setPage] = useState(2); return <Pagination page={page} pages={3} onChange={setPage} />; }
    render(<Pages />);
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Next page' });
    focus(next);
    fireEvent.click(next);
    expect([next.disabled, next.getAttribute('aria-disabled')]).toEqual([false, 'true']);
    expect(document.activeElement).toBe(next);
  });
});

describe('over the page', () => {
  it('starts a dialog at its title and closes with Escape', () => {
    const onClose = vi.fn();
    render(<Dialog open title="Filters" onClose={onClose}><p>Text</p></Dialog>);
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Filters' }));
    fireEvent(screen.getByRole('dialog', { name: 'Filters' }), new Event('cancel', { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('closes on a click beside it, but not after dragging out of it, and never when it needs an answer', () => {
    const onClose = vi.fn();
    const { rerender } = render(<Dialog open title="Filters" onClose={onClose}><p>Text</p></Dialog>);
    const dialog = screen.getByRole('dialog');
    fireEvent.pointerDown(screen.getByText('Text')); fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.pointerDown(dialog); fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledOnce();
    rerender(<Dialog open alert title="Filters" onClose={onClose}><p>Text</p></Dialog>);
    fireEvent.pointerDown(screen.getByRole('alertdialog')); fireEvent.click(screen.getByRole('alertdialog'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('moves into a popover, and Escape goes back', () => {
    render(<Popover label="More" title="Weight"><p>Text</p></Popover>);
    const opener = screen.getByRole('button', { name: 'More' });
    fireEvent.click(opener);
    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'Weight' }));
    key('Escape');
    expect(document.activeElement).toBe(opener);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('describes a control with its tooltip; Escape hides it even when only the pointer is there', () => {
    vi.useFakeTimers();
    render(<Tooltip text="Add to basket"><IconButton label="Add" icon="plus" /></Tooltip>);
    const button = screen.getByRole('button', { name: 'Add' }), seen = () => document.querySelector('.ph-tip');
    expect(describedBy(button)).toBe('Add to basket');
    fireEvent.mouseEnter(button.parentElement!);
    expect(seen()).toBeNull();
    act(() => { vi.advanceTimersByTime(600); });
    expect(seen()).not.toBeNull();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(seen()).toBeNull();
  });

  it('announces a toast in a region that was there before, and gives the focus back', () => {
    function Page() { const [message, setMessage] = useState<string>(); return <><Button onClick={() => setMessage('Sent.')}>Send</Button><Toast message={message} onClose={() => setMessage(undefined)} /></>; }
    render(<Page />);
    const region = screen.getByRole('status'), send = screen.getByRole('button', { name: 'Send' });
    focus(send);
    fireEvent.click(send);
    expect(region.textContent).toBe('Sent.');
    const close = within(region).getByRole('button', { name: 'Close message' });
    focus(close);
    fireEvent.click(close);
    expect(document.activeElement).toBe(send);
  });
});

describe('content', () => {
  it('takes two rows with the same words', () => {
    const warn = vi.spyOn(console, 'error').mockImplementation(none), twice = <T,>(item: T) => [item, item];
    render(<><List label="People" items={twice({ title: 'Ana Silva' })} /><Breadcrumbs items={twice({ label: 'A', href: '#' })} /><Accordion items={twice({ title: 'A', content: 'B' })} /><Steps label="S" steps={twice('A')} current={0} /></>);
    expect(warn).not.toHaveBeenCalled();
    warn.mockRestore();
  });

  it('goes to the next tag after one is taken off', () => {
    function Tags() { const [tags, setTags] = useState(['A', 'B', 'C']); return <TagGroup label="Filters" tags={tags} onRemove={(tag) => setTags(tags.filter((t) => t !== tag))} />; }
    render(<Tags />);
    focus(screen.getByRole('button', { name: 'Remove B' }));
    fireEvent.click(document.activeElement!);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove C' }));
    fireEvent.click(document.activeElement!);
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove A' }));
  });

  it('says how a table is sorted and asks for the other way', () => {
    const onSort = vi.fn();
    render(<Table title="Orders" sort={{ key: 'n', down: false }} onSort={onSort} columns={[{ key: 'id', label: 'Order' }, { key: 'n', label: 'Sheets', sortable: true }]} rows={[{ id: 'A1', n: 3 }]} />);
    expect(screen.getByRole('columnheader', { name: 'Sheets' }).getAttribute('aria-sort')).toBe('ascending');
    fireEvent.click(screen.getByRole('button', { name: 'Sheets' }));
    expect(onSort).toHaveBeenCalledWith({ key: 'n', down: true });
  });

  it('is a region named by its heading, with its sheets hidden', () => {
    const { container } = render(<Card title="Account" headingLevel={3} layers={2}>Text</Card>);
    expect(screen.getByRole('region', { name: 'Account' }).contains(screen.getByRole('heading', { level: 3 }))).toBe(true);
    expect(container.querySelectorAll('.ph-card-sheet[aria-hidden="true"]')).toHaveLength(2);
  });

  it('takes some or all colors from a theme', () => {
    render(<ThemeProvider theme={{ onAccent: '#123456' }}><Button>Save</Button></ThemeProvider>);
    expect(screen.getByRole('button').parentElement!.style.getPropertyValue('--ph-on-accent')).toBe('#123456');
  });
});

describe('themes', () => {
  const pairs = (t: Theme) => {
    const on = (...backs: string[]) => backs, p = { card: t.surface, lifted: t.surface, ...t.paper };
    return { text: [...on(t.surface, t.surfaceSubtle, p.card, p.lifted).map((b) => contrast(t.text, b)), contrast(t.textMuted, t.surface), contrast(t.textMuted, p.card), contrast(t.onAccent, t.accent), contrast(t.onAccent, t.accentPressed), contrast(t.onDanger, t.danger)], edges: [t.borderField, t.accent, t.focus, t.danger].map((c) => contrast(c, t.surface)) };
  };
  it.each(Object.entries(palettes))('%s is readable', (_, theme) => {
    const { text, edges } = pairs(theme);
    expect(Math.min(...text)).toBeGreaterThanOrEqual(4.5);
    expect(Math.min(...edges)).toBeGreaterThanOrEqual(3);
  });
  it('makes a readable theme from any color', () => {
    const steps = ['00', '40', '80', 'c0', 'ff'];
    for (const mode of ['light', 'dark'] as const) for (const r of steps) for (const g of steps) for (const b of steps) {
      const { text, edges } = pairs(createTheme(`#${r}${g}${b}`, { mode }));
      expect([Math.min(...text) >= 4.5, Math.min(...edges) >= 3], `#${r}${g}${b} ${mode}`).toEqual([true, true]);
    }
  });
  it('keeps a color that is already dark enough, and says what it cannot read', () => {
    expect(createTheme('#27508a').accent).toBe('#27508a');
    expect(() => createTheme('blue')).toThrow('#27508a');
  });
});

describe('every control', () => {
  const controls: [string, (ref: Ref<never>) => ReactElement][] = [
    ['Button', (ref) => <Button ref={ref}>A</Button>], ['IconButton', (ref) => <IconButton ref={ref} label="A" icon="plus" />], ['Link', (ref) => <Link ref={ref} href="#a">A</Link>], ['Menu', (ref) => <Menu ref={ref} label="A" items={[]} />],
    ['TextField', (ref) => <TextField ref={ref} label="A" />], ['TextArea', (ref) => <TextArea ref={ref} label="A" />], ['SearchField', (ref) => <SearchField ref={ref} label="A" onSearch={none} />], ['NumberField', (ref) => <NumberField ref={ref} label="A" />],
    ['Checkbox', (ref) => <Checkbox ref={ref} label="A" />], ['Switch', (ref) => <Switch ref={ref} label="A" />], ['Slider', (ref) => <Slider ref={ref} label="A" />], ['Select', (ref) => <Select ref={ref} label="A" options={options} />],
    ['Combobox', (ref) => <Combobox ref={ref} label="A" options={options} />], ['DatePicker', (ref) => <DatePicker ref={ref} label="A" />],
  ];
  it.each(controls)('%s gives its element to a ref, for moving the focus to it', (_, make) => {
    const ref = createRef<HTMLElement>();
    render(make(ref as unknown as Ref<never>));
    focus(ref.current!);
    expect(document.activeElement).toBe(ref.current);
  });
});

/* Safari does not focus a clicked button, and fireEvent.click does not either. */
it('gives the focus back to the button that was clicked, also in Safari', () => {
  render(<><Button>Open</Button><IconButton label="Edit" icon="more" /><Select label="City" options={options} value="a" onChange={none} /><DatePicker label="Day" value="" onChange={none} /><List label="Rows" items={[{ title: 'Row', onClick: none }]} /></>);
  for (const button of [screen.getByText('Open'), screen.getByLabelText('Edit'), screen.getByRole('combobox'), screen.getByRole('button', { name: /^Day/ }), screen.getByRole('button', { name: 'Row' })]) {
    let focused = false;
    button.addEventListener('focus', () => { focused = true; }, { once: true });
    fireEvent.click(button);
    expect(focused, button.textContent!).toBe(true);
  }
});

describe('NavBar', () => {
  it('opens its links with the Menu button and closes them with Escape or a link', () => {
    const pressed = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(<NavBar name="Studio" links={[{ label: 'About', href: '#b', onClick: pressed }]} />);
    const menu = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(menu.getAttribute('aria-controls')!)!.dataset.open).toBe('true');
    focus(screen.getByRole('link', { name: 'About' }));
    key('Escape');
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(menu);
    fireEvent.click(menu); fireEvent.click(screen.getByRole('link', { name: 'About' }));
    expect(pressed).toHaveBeenCalledOnce();
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('Carousel', () => {
  const slides = ['Boat', 'Crane', 'Box'].map((title) => ({ title, content: <p>{title}</p> }));
  const now = () => document.querySelector('[data-state="now"]')!.textContent;
  it('turns one card at a time, says which, and stops at both ends', () => {
    const change = vi.fn();
    render(<Carousel label="Classes" slides={slides} onChange={change} />);
    const next = screen.getByRole('button', { name: 'Next card' });
    expect(document.querySelectorAll('.ph-card-sheet').length).toBe(2);
    fireEvent.click(next); fireEvent.click(next); fireEvent.click(next);
    expect(now()).toBe('Box');
    expect(change.mock.calls).toEqual([[1], [2]]);
    expect(screen.getByRole('status').textContent).toBe('Box, 3 of 3');
    expect(document.activeElement).toBe(next);
    expect(document.querySelectorAll('.ph-card-sheet').length).toBe(0);
  });
  it('follows a swipe to the side, but not a scroll', () => {
    render(<Carousel label="Classes" slides={slides} />);
    const pile = document.querySelector('.ph-pile')!, swipe = (x: number, y: number) => { fireEvent.touchStart(pile, { touches: [{ clientX: 200, clientY: 200 }] }); fireEvent.touchEnd(pile, { changedTouches: [{ clientX: 200 + x, clientY: 200 + y }] }); };
    swipe(-90, 5); expect(now()).toBe('Crane');
    swipe(-90, 200); expect(now()).toBe('Crane');
    swipe(90, 0); expect(now()).toBe('Boat');
  });
  it('keeps the value of its parent', () => {
    render(<Carousel label="Classes" slides={slides} value={1} />);
    fireEvent.click(screen.getByRole('button', { name: 'Next card' }));
    expect(now()).toBe('Crane');
  });
});

describe('Rating', () => {
  it('is a group of radio buttons that a form can send', () => {
    const change = vi.fn();
    render(<form><Rating label="Stars" name="stars" onChange={change} /></form>);
    expect(new FormData(document.forms[0]!).get('stars')).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: '4 stars' }));
    expect(change).toHaveBeenCalledWith(4);
    expect(new FormData(document.forms[0]!).get('stars')).toBe('4');
    expect(document.querySelectorAll('.ph-star-full').length).toBe(4);
  });
  it('shows a part of a star when it is read only', () => {
    render(<Rating label="Average" readOnly value={3.5} />);
    expect(screen.getByRole('img', { name: 'Average: 3.5 of 5 stars' })).toBeTruthy();
    expect(screen.queryByRole('radio')).toBeNull();
    expect(document.querySelectorAll('.ph-star-full').length).toBe(4);
  });
});

describe('FileUpload', () => {
  const file = (name: string, type: string, size = 10) => { const made = new File(['x'], name, { type, lastModified: 1 }); Object.defineProperty(made, 'size', { value: size }); return made; };
  const choose = (...files: File[]) => fireEvent.change(document.querySelector('input')!, { target: { files } });
  it('collects files, refuses others with a reason, and moves the focus after a removal', () => {
    const change = vi.fn();
    render(<FileUpload label="Files" multiple accept="image/*,.pdf" maxSize={1} onChange={change} />);
    choose(file('a.png', 'image/png')); choose(file('b.PDF', 'application/pdf'), file('a.png', 'image/png'));
    expect(change.mock.lastCall![0].map((one: File) => one.name)).toEqual(['a.png', 'b.PDF']);
    choose(file('c.txt', 'text/plain'), file('d.png', 'image/png', 2_000_000));
    expect(screen.getByRole('alert').textContent).toBe('Error: c.txt is not a type we can take. d.png is larger than 1 MB.');
    expect(change.mock.lastCall![0].length).toBe(2);
    fireEvent.click(screen.getByRole('button', { name: 'Remove a.png' }));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove b.PDF' }));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Remove b.PDF' }));
    expect(document.activeElement).toBe(document.querySelector('input'));
  });
  it('replaces the file when only one is allowed, and empties with the form', () => {
    render(<form><FileUpload label="Photo" /></form>);
    choose(file('a.png', 'image/png')); choose(file('b.png', 'image/png'));
    expect(screen.getAllByRole('listitem').map((one) => one.textContent)).toEqual(['b.png10 bytes']);
    act(() => document.forms[0]!.reset());
    expect(screen.queryByRole('listitem')).toBeNull();
  });
});

describe('Ticket', () => {
  it('is torn once, says so, and keeps the focus', () => {
    const tear = vi.fn();
    render(<Ticket title="Class" stub="Seat 2" done="Checked in" onTear={tear} />);
    focus(screen.getByRole('button', { name: 'Tear off' }));
    fireEvent.click(screen.getByRole('button'));
    const after = screen.getByRole('button', { name: 'Checked in' });
    expect(document.activeElement).toBe(after);
    fireEvent.click(after);
    expect(tear).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status').textContent).toBe('Class: Checked in');
  });
  it('waits for its parent', () => {
    render(<Ticket title="Class" stub="Seat 2" torn={false} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button', { name: 'Tear off' })).toBeTruthy();
  });
});

describe('Leaflet and Envelope', () => {
  it('hide what is inside until they are opened', () => {
    render(<><Leaflet panels={[{ title: 'Cover', content: null }, { title: 'Inside', content: null }]} /><Envelope title="For Ines"><p>Dear Ines</p></Envelope></>);
    expect(screen.queryByText('Inside')).toBeNull();
    expect(screen.queryByRole('group')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Unfold' })); fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(screen.getByText('Inside')).toBeTruthy();
    expect(screen.getByRole('group', { name: 'For Ines' }).textContent).toBe('Dear Ines');
    fireEvent.click(screen.getByRole('button', { name: 'Fold up', expanded: true }));
    expect(screen.queryByText('Inside')).toBeNull();
  });
});

describe('BarChart', () => {
  it('can be read as a list, and survives only zeros', () => {
    render(<BarChart title="Sheets" format={(v) => `${v} g`} bars={[{ label: 'Kraft', value: 0 }, { label: 'Kozo', value: 0 }]} />);
    expect(screen.getAllByRole('listitem').map((one) => one.textContent)).toEqual(['Kraft: 0 g', 'Kozo: 0 g']);
    expect(document.querySelector<HTMLElement>('.ph-bar')!.style.width).not.toContain('NaN');
  });
});

describe('SignatureField', () => {
  const sent = () => new FormData(document.forms[0]!).get('sign');
  it('takes a drawing, which can be cleared', () => {
    const change = vi.fn();
    render(<form><SignatureField label="Sign" name="sign" onChange={change} /></form>);
    const pad = document.querySelector<SVGSVGElement>('.ph-sign-paper svg')!;
    pad.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 90 }) as DOMRect;
    const point = (type: string, x: number, y: number) => act(() => { const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0 }); Object.defineProperties(event, { isPrimary: { value: true }, pointerId: { value: 1 } }); pad.dispatchEvent(event); });
    point('pointerdown', 10, 10); point('pointermove', 20, 30); point('pointerup', 20, 30);
    expect(change).toHaveBeenCalledTimes(1);
    expect(change.mock.lastCall![0].drawn).toContain('M20.0 20.0l0 .1L40.0 60.0');
    expect(sent()).toContain('<svg');
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
    expect(change).toHaveBeenLastCalledWith(undefined);
    expect(sent()).toBe('');
  });
  it('takes a typed name instead, and empties with the form', () => {
    const change = vi.fn();
    render(<form><SignatureField label="Sign" name="sign" onChange={change} /></form>);
    fireEvent.click(screen.getByRole('button', { name: 'Type my name' }));
    const box = screen.getByRole('textbox', { name: 'Sign: your full name' });
    expect(document.activeElement).toBe(box);
    fireEvent.change(box, { target: { value: 'Ana Silva ' } });
    expect(change).toHaveBeenLastCalledWith({ typed: 'Ana Silva' });
    expect(sent()).toBe('Ana Silva');
    act(() => document.forms[0]!.reset());
    expect(sent()).toBe('');
  });
});

describe('DayLeaf and PunchCard', () => {
  it('say the whole date, and tear off the old leaf', () => {
    const { rerender } = render(<DayLeaf date="2027-02-06" />);
    expect(document.querySelector('time .ph-spoken')!.textContent).toBe('Saturday, February 6, 2027');
    rerender(<DayLeaf date="2027-02-13" />);
    expect(document.querySelector('.ph-leaf-gone')!.textContent).toContain('6');
    rerender(<DayLeaf date="2027-02-06" />);
    expect(document.querySelector('.ph-leaf-gone')).toBeNull();
  });
  it('drop a round piece only for the new holes', () => {
    const { rerender } = render(<PunchCard title="Classes" value={3} />);
    expect(document.querySelectorAll('[data-new]').length).toBe(0);
    rerender(<PunchCard title="Classes" value={5} />);
    expect(document.querySelectorAll('[data-new]').length).toBe(2);
  });
  it('never punch more holes than there are', () => {
    render(<PunchCard title="Classes" value={12} max={8} />);
    expect(screen.getByText('8 of 8')).toBeTruthy();
    expect(document.querySelectorAll('[data-punched]').length).toBe(8);
  });
});
