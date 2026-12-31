import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, Card, TextField, ThemeProvider, dark } from '../src';

afterEach(cleanup);

describe('Button', () => {
  it('has a name and responds to a press', () => {
    const onPress = vi.fn();
    render(<Button label="Save" onPress={onPress} />);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledOnce();
  });

  it.each(['disabled', 'loading'] as const)('ignores presses while %s and says so', (state) => {
    const onPress = vi.fn();
    render(<Button label="Save" onPress={onPress} {...{ [state]: true }} />);
    const button = screen.getByRole('button', { name: 'Save' });
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    expect(button.getAttribute('aria-disabled')).toBe('true');
    if (state === 'loading') expect(button.getAttribute('aria-busy')).toBe('true');
  });
});

describe('TextField', () => {
  it('connects the label and the help text to the input', () => {
    render(<TextField label="Email" help="We never share it." />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    const described = document.getElementById(input.getAttribute('aria-describedby')!);
    expect(described?.textContent).toBe('We never share it.');
    expect(input.getAttribute('aria-invalid')).toBe('false');
  });

  it('marks an error and announces it', () => {
    render(<TextField label="Email" help="We never share it." error="Enter an email address." />);
    const input = screen.getByRole('textbox', { name: 'Email' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const alert = screen.getByRole('alert');
    expect(alert.textContent).toBe('Error: Enter an email address.');
    expect(alert.id).toBe(input.getAttribute('aria-describedby'));
  });

  it('reports what was typed', () => {
    const onChangeText = vi.fn();
    render(<TextField label="Email" onChangeText={onChangeText} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'a@example.com' } });
    expect(onChangeText).toHaveBeenCalledWith('a@example.com');
  });
});

describe('Card', () => {
  it('is a region named by its heading', () => {
    render(<Card title="Account" headingLevel={3}><TextField label="Email" /></Card>);
    const card = screen.getByRole('region', { name: 'Account' });
    expect(card.contains(screen.getByRole('heading', { name: 'Account', level: 3 }))).toBe(true);
    expect(card.contains(screen.getByRole('textbox', { name: 'Email' }))).toBe(true);
  });

  it.each([0, 1, 2] as const)('hides its %i sheets and its banner from screen readers', (layers) => {
    const { container } = render(<Card title="Account" layers={layers} banner>Text</Card>);
    expect(container.querySelectorAll('[data-card^="sheet"][aria-hidden="true"]')).toHaveLength(layers);
    expect(container.querySelectorAll('[data-card="banner"][aria-hidden="true"]')).toHaveLength(1);
  });
});

it('takes its colors from the theme', () => {
  render(<ThemeProvider theme={dark}><Button label="Save" onPress={() => {}} /></ThemeProvider>);
  const hex = dark.accent.slice(1).match(/../g)!.map((p) => parseInt(p, 16)).join(', ');
  expect(getComputedStyle(screen.getByRole('button')).backgroundColor).toBe(`rgb(${hex})`);
});

it.each([
  ['button', <Button label="Save" onPress={() => {}} />],
  ['textbox', <TextField label="Email" />],
])('shows one focus ring on a focused %s, not two', (role, element) => {
  render(element);
  const control = screen.getByRole(role);
  const ring = control.parentElement!;
  const before = getComputedStyle(ring).borderTopColor;
  // jsdom does not know when a browser would show the focus.
  vi.spyOn(Element.prototype, 'matches').mockReturnValue(true);
  act(() => control.focus());
  vi.restoreAllMocks();
  expect(getComputedStyle(ring).borderTopColor).not.toBe(before);
  expect(getComputedStyle(control).outlineStyle).toBe('none');
});
