import { useEffect, useRef, useState, type Ref } from 'react';
import { Platform } from 'react-native';
import type { Box } from './part';

/** Every control takes these: a ref, for moving focus to it, and a name for tests. */
export type Shared = { ref?: Ref<Box>; testID?: string };

/** Gives one element to several refs. */
export const join = (...refs: (Ref<Box> | undefined)[]) => (element: Box | null) => {
  for (const ref of refs) { if (typeof ref === 'function') ref(element); else if (ref) ref.current = element; }
};

/** Browsers show focus after the keyboard, not after a click. Without that rule (phones, old browsers) it always shows. */
function shows(event: unknown) {
  if (Platform.OS !== 'web') return true;
  try { return (event as { target: Element }).target.matches(':focus-visible'); } catch { return true; }
}

/**
 * The focus state of a pressable control.
 * A browser drops the focus of a button that becomes disabled, and a keyboard user then starts again at the top of the
 * page. So while it has focus the control only says it is disabled; `off` turns true once focus has moved on.
 */
export function useFocus(disabled: boolean) {
  const element = useRef<Box | null>(null);
  const [focus, setFocus] = useState<'none' | 'hidden' | 'shown'>('none');
  const held = Platform.OS === 'web' && disabled && focus !== 'none';
  useEffect(() => {
    const target = element.current as unknown as HTMLElement | null;
    if (!held || !target) return;
    target.setAttribute('aria-disabled', 'true');
    return () => target.removeAttribute('aria-disabled');
  }, [held]);
  return {
    element,
    off: disabled && !held,
    ring: focus === 'shown',
    onFocus: (event: unknown) => setFocus(shows(event) ? 'shown' : 'hidden'),
    onBlur: () => setFocus('none'),
  };
}
