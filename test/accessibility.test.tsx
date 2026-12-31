import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { createRef, useState, type ReactElement, type Ref } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  Accordion, Avatar, Badge, Breadcrumbs, Button, Calendar, Card, Checkbox, Combobox, DatePicker, Dialog, Divider, Drawer, EmptyState, IconButton, Link, List, Menu, Notice, NumberField, Pagination,
  Popover, ProgressBar, RadioGroup, SearchField, SegmentedControl, Select, Skeleton, Slider, Spinner, Steps, Switch, Table, Tabs, Tag, TagGroup, TextArea, TextField, Toast, Tooltip,
} from '../src';

const none = () => {};
const options = [{ value: 'a', label: 'Apple' }, { value: 'b', label: 'Banana', disabled: true }, { value: 'c', label: 'Cherry' }, { value: 'd', label: 'Currant' }];
const key = (name: string, more = {}) => fireEvent.keyDown(document.activeElement!, { key: name, ...more });
const focus = (element: HTMLElement) => { act(() => element.focus()); };
const states = (role: string, state: string) => screen.getAllByRole(role).map((element) => element.getAttribute(state));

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
  ['Button', <><Button label="Save" onPress={none} /><Button label="Wait" loading onPress={none} /><Button label="No" disabled onPress={none} /></>],
  ['IconButton', <IconButton label="Add" icon="plus" onPress={none} />],
  ['Link', <Link label="Guide" href="#guide" />],
  ['Menu', <Menu label="Order" items={[{ label: 'Print', onPress: none }, { label: 'Delete', danger: true, disabled: true, onPress: none }]} />, () => fireEvent.click(screen.getByRole('button'))],
  ['TextField', <><TextField label="Email" help="Work address" required /><TextField label="Code" error="Too short." /></>],
  ['TextArea', <TextArea label="Note" />],
  ['SearchField', <SearchField label="Search" value="" onChange={none} onSearch={none} />],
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
  ['Tabs', <Tabs label="Product" tabs={[{ value: 'a', label: 'About', content: <p>Text</p> }, { value: 'b', label: 'Care', content: null }]} />],
  ['Accordion', <Accordion headingLevel={2} defaultOpen={[0]} items={[{ title: 'When?', content: <p>Soon.</p> }, { title: 'Where?', content: null }]} />],
  ['Breadcrumbs', <Breadcrumbs items={[{ label: 'Shop', href: '#shop' }, { label: 'Paper', href: '#paper' }]} />],
  ['Pagination', <Pagination page={1} pages={9} onChange={none} />],
  ['Steps', <Steps label="Checkout" steps={['Basket', 'Address', 'Payment']} current={1} />],
  ['Dialog', <Dialog open alert title="Delete?" onClose={none} actions={<Button label="Delete" onPress={none} />}><p>You cannot undo this.</p></Dialog>],
  ['Drawer', <Drawer open title="Filters" onClose={none}><Checkbox label="Thick" /></Drawer>],
  ['Popover', <Popover label="What is gsm?" title="Weight"><p>Grams per square meter.</p></Popover>, () => fireEvent.click(screen.getByRole('button'))],
  ['Tooltip', <Tooltip text="Add to basket"><IconButton label="Add" icon="plus" onPress={none} /></Tooltip>, () => focus(screen.getByRole('button'))],
  ['Toast', <Toast message="Sent." onClose={none} />],
  ['Notice', <><Notice title="Closed" /><Notice tone="danger" title="Failed" onClose={none}>Try again.</Notice></>],
  ['Progress', <><ProgressBar label="Uploading" value={30} /><Spinner label="Loading" /><Skeleton /></>],
  ['Card and content', <Card title="Card"><Badge text="New" /><Tag label="Thick" onRemove={none} /><TagGroup label="Filters" tags={['A4']} onRemove={none} /><Avatar name="Ana Silva" /><Divider /><EmptyState title="Nothing yet" /></Card>],
  ['List', <List label="People" items={[{ title: 'Ana', detail: 'Packs' }, { title: 'Tom', onPress: none }]} />],
  ['Table', <Table title="Orders" sort={{ key: 'n', down: false }} onSort={none} columns={[{ key: 'id', label: 'Order' }, { key: 'n', label: 'Sheets', sortable: true }]} rows={[{ id: 'A1', n: 3 }]} />],
];

describe('axe finds no problems', () => {
  it.each(all)('%s', async (_, element, open) => {
    render(<main><h1>Page</h1>{element}</main>);
    if (open) act(() => { open(); });
    const { violations } = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'], rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  });
});

describe('choices', () => {
  it('changes a checkbox with Space and, like the browser, not with Enter', () => {
    const onChange = vi.fn();
    render(<Checkbox label="News" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'News' });
    focus(box);
    key('Enter');
    expect(onChange).not.toHaveBeenCalled();
    key(' ');
    expect(onChange).toHaveBeenCalledWith(true);
    expect(box.getAttribute('aria-checked')).toBe('true');
  });

  it('says that a checkbox is partly checked', () => {
    render(<Checkbox label="All" mixed />);
    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('mixed');
  });

  it('is one Tab stop per radio group; arrows move, choose, wrap and skip', () => {
    render(<RadioGroup label="Fruit" options={options} defaultValue="a" />);
    expect(states('radio', 'tabindex')).toEqual(['0', '-1', '-1', '-1']);
    focus(screen.getByRole('radio', { name: 'Apple' }));
    key('ArrowDown');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Cherry' }));
    expect(states('radio', 'aria-checked')).toEqual(['false', 'false', 'true', 'false']);
    key('ArrowRight'); key('ArrowRight');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Apple' }));
  });

  it('works with the parent keeping the value, also when that is empty', () => {
    const { rerender } = render(<RadioGroup label="Fruit" options={options} value="a" onChange={none} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Cherry' }));
    expect(states('radio', 'aria-checked')).toEqual(['true', 'false', 'false', 'false']);
    rerender(<RadioGroup label="Fruit" options={options} value={undefined} onChange={none} />);
    expect(states('radio', 'aria-checked')).toEqual(['false', 'false', 'false', 'false']);
  });

  it('moves a slider with arrows, Shift, Page, Home and End', () => {
    render(<Slider label="Weight" min={0} max={200} step={5} defaultValue={50} format={(v) => `${v} grams`} />);
    const slider = screen.getByRole('slider', { name: 'Weight' });
    focus(slider);
    const after = (name: string, more = {}) => { key(name, more); return slider.getAttribute('aria-valuenow'); };
    expect(after('ArrowRight')).toBe('55');
    expect(after('ArrowDown')).toBe('50');
    expect(after('ArrowUp', { shiftKey: true })).toBe('70');
    expect(after('PageDown')).toBe('50');
    expect(after('End')).toBe('200');
    expect(after('ArrowRight')).toBe('200');
    expect(after('Home')).toBe('0');
    expect(slider.getAttribute('aria-valuetext')).toBe('0 grams');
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
});

describe('Select', () => {
  const active = () => document.getElementById(document.activeElement!.getAttribute('aria-activedescendant')!)?.textContent;

  it('is worked from the keyboard, with the focus staying on it', () => {
    const onChange = vi.fn();
    render(<Select label="Fruit" options={options} onChange={onChange} />);
    const select = screen.getByRole('combobox', { name: 'Fruit' });
    focus(select);
    key('ArrowDown');
    expect(select.getAttribute('aria-expanded')).toBe('true');
    expect(select.getAttribute('aria-controls')).toBe(screen.getByRole('listbox').id);
    expect(active()).toBe('Apple');
    key('ArrowDown');
    expect(active()).toBe('Cherry');            // Banana is disabled
    key('End');
    expect(active()).toBe('Currant');
    key('Enter');
    expect(onChange).toHaveBeenCalledWith('d');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(select);
    expect(select.textContent).toBe('Currant');
  });

  it('goes to a choice by typing, and Escape changes nothing', () => {
    const onChange = vi.fn();
    render(<Select label="Fruit" options={options} onChange={onChange} />);
    focus(screen.getByRole('combobox'));
    key('c');
    expect(active()).toBe('Cherry');
    key('u');
    expect(active()).toBe('Currant');           // "cu"
    key('Escape');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('Combobox', () => {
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
    expect(input.value).toBe('Cherry');
    fireEvent.change(input, { target: { value: 'xyz' } });
    expect(screen.getByRole('status').textContent).toBe('Nothing found.');
    expect(input.getAttribute('aria-expanded')).toBe('false');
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
    expect(states('tab', 'tabindex')).toEqual(['-1', '0']);
  });

  it('opens a menu at either end, finds by letter, and gives the focus back', () => {
    const print = vi.fn();
    render(<Menu label="Order" items={[{ label: 'Print', onPress: print }, { label: 'Copy', onPress: none }, { label: 'Merge', disabled: true, onPress: none }]} />);
    const opener = screen.getByRole('button', { name: 'Order' });
    focus(opener);
    key('ArrowUp');
    expect(document.activeElement!.textContent).toBe('Copy');
    key('p');
    expect(document.activeElement!.textContent).toBe('Print');
    key('Enter');
    expect(print).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(opener);
    expect(opener.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps the focus on a page button that has just become disabled', () => {
    function Pages() { const [page, setPage] = useState(2); return <Pagination page={page} pages={3} onChange={setPage} />; }
    render(<Pages />);
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Next page' });
    focus(next);
    fireEvent.click(next);
    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(next.disabled).toBe(false);
    expect(document.activeElement).toBe(next);
    act(() => next.blur());
    expect(next.disabled).toBe(true);
  });

  it('keeps the focus on a button while it loads, and ignores presses', () => {
    const onPress = vi.fn();
    const { rerender } = render(<Button label="Send" onPress={onPress} />);
    const button = screen.getByRole<HTMLButtonElement>('button');
    focus(button);
    rerender(<Button label="Send" loading onPress={onPress} />);
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(button);
    rerender(<Button label="Send" onPress={onPress} />);
    expect(button.getAttribute('aria-disabled')).toBeNull();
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
    render(<Tooltip text="Add to basket"><IconButton label="Add" icon="plus" onPress={none} /></Tooltip>);
    const button = screen.getByRole('button', { name: 'Add' });
    expect(document.getElementById(button.getAttribute('aria-describedby')!)?.textContent).toBe('Add to basket');
    const seen = () => document.querySelector('[data-part="tip"]');
    fireEvent.mouseEnter(button.parentElement!.parentElement!);
    expect(seen()).toBeNull();
    act(() => { vi.advanceTimersByTime(600); });
    expect(seen()).not.toBeNull();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(seen()).toBeNull();
  });

  it('announces a toast in a region that was there before, and gives the focus back', () => {
    function Page() { const [message, setMessage] = useState<string>(); return <><Button label="Send" onPress={() => setMessage('Sent.')} /><Toast message={message} onClose={() => setMessage(undefined)} /></>; }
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
});

describe('every control', () => {
  const controls: [string, (props: { ref: Ref<never>; testID: string }) => ReactElement][] = [
    ['Button', (p) => <Button label="A" onPress={none} {...p} />], ['IconButton', (p) => <IconButton label="A" icon="plus" onPress={none} {...p} />], ['Link', (p) => <Link label="A" href="#a" {...p} />],
    ['Menu', (p) => <Menu label="A" items={[]} {...p} />], ['TextField', (p) => <TextField label="A" {...p} />], ['TextArea', (p) => <TextArea label="A" {...p} />], ['NumberField', (p) => <NumberField label="A" {...p} />],
    ['Checkbox', (p) => <Checkbox label="A" {...p} />], ['Switch', (p) => <Switch label="A" {...p} />], ['Slider', (p) => <Slider label="A" {...p} />], ['Select', (p) => <Select label="A" options={options} {...p} />],
    ['Combobox', (p) => <Combobox label="A" options={options} {...p} />], ['DatePicker', (p) => <DatePicker label="A" {...p} />],
  ];
  it.each(controls)('%s gives its element to a ref, for moving the focus to it', (_, make) => {
    const ref = createRef<HTMLElement>();
    render(make({ ref: ref as unknown as Ref<never>, testID: 'it' }));
    focus(ref.current!);
    expect(document.activeElement).toBe(screen.getByTestId('it'));
  });

  it('goes to the control when its label is pressed', () => {
    render(<Select label="Fruit" options={options} required />);
    fireEvent.click(screen.getByText('Fruit (required)'));
    expect(document.activeElement).toBe(screen.getByRole('combobox', { name: 'Fruit' }));
    expect(document.activeElement!.getAttribute('aria-required')).toBe('true');
  });
});
