import { createTheme, type Theme } from './theme';

/* Ready-made themes. Blue, green and graphite are white paper and one color; autumn is white paper and four. */

export const blue: Theme = {
  surface: '#ffffff', surfaceSubtle: '#dfe7f1', text: '#1e2733', textMuted: '#465262', borderField: '#64748a', borderSubtle: '#d3dae3',
  accent: '#27508a', accentPressed: '#1f4275', onAccent: '#ffffff', focus: '#27508a', danger: '#a32a2a', onDanger: '#ffffff',
};

export const green = createTheme('#2c5f4a');

/** Black on white, with one line of vermilion. */
export const graphite = createTheme('#33373d', { surfaceSubtle: '#e4e6e9', paper: { sheet2: '#cfd3d8', sheet3: '#d2492a' } });

export const berry: Theme = {
  surface: '#ffffff', surfaceSubtle: '#f2b3c0', text: '#2a1c44', textMuted: '#53446e', borderField: '#706288', borderSubtle: '#cfc4de',
  accent: '#4b35a8', accentPressed: '#3f2c91', onAccent: '#ffffff', focus: '#4b35a8', danger: '#a11d46', onDanger: '#ffffff',
  paper: { grain: 'warm', shadow: '#341c68', card: '#fbf4ff', sheet2: '#f2b3c0', sheet3: '#e8674f', note: '#ffd27a', noteInk: '#2a1c44' },
};

export const autumn: Theme = {
  surface: '#ffffff', surfaceSubtle: '#fbdfa6', text: '#3a2010', textMuted: '#5c3d26', borderField: '#80593a', borderSubtle: '#ddd3c8',
  accent: '#972b15', accentPressed: '#8c2814', onAccent: '#fffaf0', focus: '#1d5a56', danger: '#7d2018', onDanger: '#fff6e2',
  paper: { grain: 'plain', shadow: '#5c300e', card: '#fbf9f6', sheet1: '#2f7f78', sheet2: '#f3bd57', sheet3: '#c9512f', note: '#fbdc8c', noteInk: '#381c0a' },
};

export const night: Theme = {
  surface: '#1c2a33', surfaceSubtle: '#304a58', text: '#fbf4e4', textMuted: '#eadfc8', borderField: '#c2b8a2', borderSubtle: '#4a5f6b',
  accent: '#f0b44c', accentPressed: '#e4a840', onAccent: '#2c1a08', focus: '#8fe0d2', danger: '#ffd9cd', onDanger: '#2e120a',
  paper: { grain: 'warm', shadow: '#000000', card: '#243641', lifted: '#263945', sheet1: '#2f7f78', sheet2: '#d99a36', sheet3: '#b5492d', note: '#f0bd55', noteInk: '#381c0a' },
};
