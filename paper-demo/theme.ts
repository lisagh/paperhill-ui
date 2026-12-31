import type { Theme } from '../src';

/** Four ordinary color themes. The paper style takes its colors from them, so a site keeps its own brand. */
/** White paper and one blue. */
export const plain: Theme = {
  surface: '#ffffff', surfaceSubtle: '#dfe7f1', text: '#1e2733', textMuted: '#465262', borderField: '#64748a', borderSubtle: '#d3dae3',
  accent: '#27508a', accentPressed: '#1f4275', onAccent: '#ffffff', focus: '#27508a', danger: '#a32a2a', onDanger: '#ffffff',
};

export const autumn: Theme = {
  surface: '#fffaf0', surfaceSubtle: '#ecbb58', text: '#3a2010', textMuted: '#5c3d26', borderField: '#80593a', borderSubtle: '#c9ae80',
  accent: '#972b15', accentPressed: '#8c2814', onAccent: '#fffaf0', focus: '#1d5a56', danger: '#7d2018', onDanger: '#fff6e2',
};

export const berry: Theme = {
  surface: '#ffffff', surfaceSubtle: '#f2b3c0', text: '#2a1c44', textMuted: '#53446e', borderField: '#706288', borderSubtle: '#cfc4de',
  accent: '#4b35a8', accentPressed: '#3f2c91', onAccent: '#ffffff', focus: '#4b35a8', danger: '#a11d46', onDanger: '#ffffff',
};

export const night: Theme = {
  surface: '#1c2a33', surfaceSubtle: '#304a58', text: '#fbf4e4', textMuted: '#eadfc8', borderField: '#c2b8a2', borderSubtle: '#4a5f6b',
  accent: '#f0b44c', accentPressed: '#e4a840', onAccent: '#2c1a08', focus: '#8fe0d2', danger: '#ffd9cd', onDanger: '#2e120a',
};
