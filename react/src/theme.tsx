import type { CSSProperties, ReactNode } from 'react';
import { dark, light } from '../../src/tokens.generated';
import { cx } from './util';

/** The paper style works these out from the other colors. Set one only to choose it yourself. */
export type PaperColors = {
  /** The paper of cards, and of what lies on them. */
  card?: string; lifted?: string; ink?: string;
  /** The other sheets: under cards, in the hills. */
  sheet1?: string; sheet2?: string; sheet3?: string;
  /** Errors and warnings. */
  note?: string; noteInk?: string;
  /** Never black on a light page. */
  shadow?: string;
  /** `warm` has soft brown spots, for colored paper. `plain` suits white. */
  grain?: 'plain' | 'warm';
};
export type Theme = typeof light & { paper?: PaperColors };
export { dark, light };

/* ---- A theme from one color ---- */
const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, share: number) => `#${parts(a).map((v, i) => Math.round(v * share + parts(b)[i]! * (1 - share)).toString(16).padStart(2, '0')).join('')}`;
const luminance = (hex: string) => {
  const [r, g, b] = parts(hex).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** How far apart two colors are, by the WCAG formula: from 1 to 21. Text needs 4.5, the edge of a control 3. */
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
/** Moves a color toward another one, no further than needed to stand out from `on`. */
const until = (color: string, toward: string, on: string, wanted: number) => {
  for (let share = 1; share > 0; share -= 0.02) { const next = mix(color, toward, share); if (contrast(next, on) >= wanted) return next; }
  return toward;
};

/**
 * A whole theme from one color, such as a brand color. Text and control edges keep enough contrast, with some to spare
 * for the grain of the paper style. So a color that is too light (or, for `dark`, too dark) is changed a little.
 */
export function createTheme(accent: string, { mode = 'light', ...own }: { mode?: 'light' | 'dark' } & Partial<Theme> = {}): Theme {
  if (!/^#[0-9a-f]{6}$/i.test(accent)) throw new Error(`createTheme needs a color like #27508a, not "${accent}"`);
  const day = mode === 'light', surface = day ? '#ffffff' : mix(accent, '#171c22', 0.06), far = day ? '#000000' : '#ffffff';
  const strong = until(accent, far, surface, 7), text = day ? mix(accent, '#17191d', 0.12) : mix(accent, '#f6f7f9', 0.05), subtle = mix(accent, surface, day ? 0.14 : 0.2);
  return {
    surface, surfaceSubtle: subtle, text, textMuted: until(mix(text, surface, 0.72), text, subtle, 6.5),
    borderField: until(mix(text, surface, 0.55), text, subtle, 4.5), borderSubtle: mix(text, surface, 0.18),
    accent: strong, accentPressed: mix(strong, far, 0.84), onAccent: day ? '#ffffff' : mix(accent, '#101318', 0.06), focus: strong,
    danger: day ? '#a32a2a' : '#ffc9c2', onDanger: day ? '#ffffff' : '#2e120a',
    ...own,
  };
}

/* ---- Using one ---- */
const kebab = (name: string) => name.replace(/[A-Z]|\d/g, (part) => `-${part.toLowerCase()}`);
const variables = (prefix: string, colors: object) => Object.entries(colors).map(([name, color]) => [`${prefix}${kebab(name)}`, color] as const);

export type ThemeProviderProps = { theme: Partial<Theme>; /** "ph-paper" turns on the paper style. */ className?: string; children: ReactNode };

/**
 * Optional. Changes some or all colors for what is inside it; one can lie inside another. The colors are CSS variables
 * (`--ph-accent`), so a style sheet can set them too. Without either, they follow the device's light or dark setting.
 */
export function ThemeProvider({ theme: { paper: { grain, ...paper } = {}, ...colors }, className, children }: ThemeProviderProps) {
  const style = { display: 'contents', ...Object.fromEntries([...variables('--ph-', colors), ...variables('--paper-', paper)]), ...(grain && { '--paper-grain': `var(--paper-grain-${grain})` }) };
  return <div className={cx(className)} style={style as CSSProperties}>{children}</div>;
}
