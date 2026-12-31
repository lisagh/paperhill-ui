import type { Ref } from 'react';

export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ') || undefined;

/** Gives one element to several refs. */
export const join = <T,>(...refs: (Ref<T> | undefined)[]) => (element: T | null) => {
  for (const ref of refs) { if (typeof ref === 'function') ref(element); else if (ref) (ref as { current: T | null }).current = element; }
};

/** Safari does not give the focus to a button that is clicked. Then a dialog or a list cannot give it back. */
export const takeFocus = ({ currentTarget }: { currentTarget: HTMLElement }) => { if (document.activeElement !== currentTarget) currentTarget.focus({ preventScroll: true }); };
