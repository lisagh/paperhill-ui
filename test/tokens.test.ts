import { describe, expect, it } from 'vitest';
import { dark, light, type Theme } from './support';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

type Name = keyof Theme;
// WCAG 2.2 AA: 4.5:1 for text (1.4.3), 3:1 for the edges of controls (1.4.11).
const text: [Name, Name][] = [
  ['text', 'surface'], ['text', 'surfaceSubtle'], ['textMuted', 'surface'],
  ['onAccent', 'accent'], ['onAccent', 'accentPressed'], ['onDanger', 'danger'], ['danger', 'surface'],
];
const edges: [Name, Name][] = [
  ['borderField', 'surface'], ['accent', 'surface'], ['danger', 'surface'], ['focus', 'surface'],
];

it('measures contrast correctly', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
});

describe.each([['light', light], ['dark', dark]] as const)('%s theme', (_, theme) => {
  it.each(text)('%s on %s is readable', (a, b) => expect(contrast(theme[a], theme[b])).toBeGreaterThanOrEqual(4.5));
  it.each(edges)('%s stands out from %s', (a, b) => expect(contrast(theme[a], theme[b])).toBeGreaterThanOrEqual(3));
});
