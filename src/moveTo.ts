/**
 * Which item an arrow key, Home or End leads to, skipping disabled ones. Undefined for any other key.
 * The rule that menus, tabs, radio buttons and lists share.
 */
export function moveTo(key: string, from: number, disabled: (boolean | undefined)[], axis: 'row' | 'column' | 'both' = 'both'): number | undefined {
  const n = disabled.length;
  const back = (axis !== 'column' && key === 'ArrowLeft') || (axis !== 'row' && key === 'ArrowUp');
  const forward = (axis !== 'column' && key === 'ArrowRight') || (axis !== 'row' && key === 'ArrowDown');
  let step = back || key === 'End' ? -1 : 1;
  let i = key === 'Home' ? 0 : key === 'End' ? n - 1 : back ? from - 1 : from + 1;
  if (!back && !forward && key !== 'Home' && key !== 'End') return undefined;
  for (let tries = 0; tries < n; tries++, i += step) {
    const at = ((i % n) + n) % n;
    if (!disabled[at]) return at;
  }
  return undefined;
}
