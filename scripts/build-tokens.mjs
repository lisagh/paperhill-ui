// Turns tokens/tokens.json into the format each platform reads.
// `--check` writes nothing and fails if a generated file is out of date.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8'));

const lookup = (path) => path.split('.').reduce((node, key) => {
  if (node?.[key] === undefined) throw new Error(`Unknown token: {${path}}`);
  return node[key];
}, source);

const resolve = (value, seen = []) => {
  const ref = typeof value === 'string' && value.match(/^\{(.+)\}$/);
  if (!ref) return value;
  if (seen.includes(ref[1])) throw new Error(`Circular token: ${[...seen, ref[1]].join(' -> ')}`);
  return resolve(lookup(ref[1]).$value, [...seen, ref[1]]);
};

const hexOf = (name, value) => {
  const { hex, components } = value;
  if (!/^#[0-9a-f]{6}$/.test(hex ?? '')) throw new Error(`${name}: needs a lowercase 6-digit hex`);
  components.forEach((c, i) => {
    const fromHex = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    if (Math.abs(Math.round(c * 255) - fromHex) > 1) throw new Error(`${name}: components and hex disagree`);
  });
  return hex;
};

const entries = (group) => Object.entries(group).filter(([key]) => !key.startsWith('$'));
const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const pascal = (name) => camel(`-${name}`);

entries(source.base.color).forEach(([name, t]) => hexOf(name, t.$value));
const theme = (mode) => entries(source[mode].color).map(([name, t]) => [name, hexOf(`${mode}.${name}`, resolve(t.$value))]);
const light = theme('light');
const dark = theme('dark');
const names = (list) => list.map(([n]) => n).sort().join();
if (names(light) !== names(dark)) throw new Error('Light and dark must define the same color names');
const sizes = entries(source.size).map(([name, t]) => [name, t.$value.value]);

const note = 'Generated from tokens/tokens.json. Do not edit; run: npm run tokens';
const object = (list, indent, format = JSON.stringify) =>
  list.map(([n, v]) => `${indent}${camel(n)}: ${format(v)},`).join('\n');
const cssColors = (list, indent) => list.map(([n, v]) => `${indent}--color-${n}: ${v};`).join('\n');
const prefixed = (list, indent) => list.map(([n, v]) => `${indent}--ph-${n}: ${v};`).join('\n');
const darkByName = Object.fromEntries(dark);
const swiftColor = (hex) => `0x${hex.slice(1).toUpperCase()}`;
const xml = (list) => `<?xml version="1.0" encoding="utf-8"?>\n<!-- ${note} -->\n<resources>\n${
  list.map(([n, v]) => `    <color name="${n.replaceAll('-', '_')}">${v.toUpperCase()}</color>`).join('\n')}\n</resources>\n`;

const outputs = {
  'src/tokens.generated.ts': `// ${note}
export const light = {
${object(light, '  ')}
};

export const dark: typeof light = {
${object(dark, '  ')}
};

export const size = {
${object(sizes, '  ')}
};
`,
  'platforms/web/tokens.css': `/* ${note} */
:root {
${cssColors(light, '  ')}
${sizes.map(([n, v]) => `  --size-${n}: ${v}px;`).join('\n')}
}

@media (prefers-color-scheme: dark) {
  :root {
${cssColors(dark, '    ')}
  }
}
`,
  // The React library keeps to its own prefix, so it never meets a site's --color-accent.
  'react/styles/tokens.css': `/* ${note} */
:root {
${prefixed(light, '  ')}
${sizes.map(([n, v]) => `  --ph-${n}: ${v}px;`).join('\n')}
}

@media (prefers-color-scheme: dark) {
  :root {
${prefixed(dark, '    ')}
  }
}
`,
  'platforms/ios/Tokens.swift': `// ${note}
import UIKit

public enum Tokens {
${light.map(([n, v]) => `    public static let ${camel(n)} = dynamic(light: ${swiftColor(v)}, dark: ${swiftColor(darkByName[n])})`).join('\n')}

${sizes.map(([n, v]) => `    public static let size${pascal(n)}: CGFloat = ${v}`).join('\n')}

    private static func dynamic(light: UInt32, dark: UInt32) -> UIColor {
        UIColor { $0.userInterfaceStyle == .dark ? color(dark) : color(light) }
    }

    private static func color(_ hex: UInt32) -> UIColor {
        UIColor(
            red: CGFloat((hex >> 16) & 0xFF) / 255,
            green: CGFloat((hex >> 8) & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255,
            alpha: 1
        )
    }
}
`,
  'platforms/android/values/colors.xml': xml(light),
  'platforms/android/values-night/colors.xml': xml(dark),
  'platforms/android/values/dimens.xml': `<?xml version="1.0" encoding="utf-8"?>\n<!-- ${note} -->\n<resources>\n${
    sizes.map(([n, v]) => `    <dimen name="${n.replaceAll('-', '_')}">${v}${n.startsWith('font') ? 'sp' : 'dp'}</dimen>`).join('\n')}\n</resources>\n`,
};

const check = process.argv.includes('--check');
const stale = [];
for (const [file, text] of Object.entries(outputs)) {
  const path = join(root, file);
  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8') !== text) stale.push(file);
  } else {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
}
if (stale.length) {
  console.error(`Out of date: ${stale.join(', ')}\nRun: npm run tokens`);
  process.exit(1);
}
console.log(check ? 'Token files are up to date.' : `Wrote ${Object.keys(outputs).length} files.`);
