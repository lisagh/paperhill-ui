import { cleanup, render } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import * as library from '../src';
import { importsFor, specs, startValues } from '../site/specs';

beforeAll(() => { window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never; HTMLCanvasElement.prototype.getContext = () => null; });
afterEach(cleanup);

it('shows every component once', () => {
  const all = Object.keys(library).filter((name) => /^[A-Z]/.test(name) && name !== 'ThemeProvider');
  expect(specs.map((spec) => spec.name).sort()).toEqual(all.sort());
});

describe('examples', () => {
  it.each(specs.map((spec) => [spec.name, spec] as const))('%s has a working example and code', async (name, spec) => {
    const values = startValues(spec);
    render(<main><h1>Page</h1>{spec.show(values)}</main>);
    expect(importsFor(spec.code(values))).toContain(name);
    const { violations } = await axe.run(document.body, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
  });

  it('writes a changed prop and leaves out the usual ones', () => {
    const button = specs.find((spec) => spec.name === 'Button')!;
    expect(button.code({ ...startValues(button), color: 'teal', loading: true })).toBe('<Button color="teal" loading>Save changes</Button>');
    expect(button.code({ ...startValues(button), children: 'a < b {c}' })).toBe('<Button>{"a < b {c}"}</Button>');
  });
});
