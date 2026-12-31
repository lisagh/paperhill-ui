import { useState } from 'react';

/**
 * The value of a control, kept by the parent (`value`) or by the control itself (`defaultValue`), as with the browser's own inputs.
 * `kept` says which: an empty `value` is still the parent's.
 */
export function useValue<T>(kept: boolean, value: T, first: T, onChange?: (value: T) => void): [T, (next: T) => void] {
  const [own, setOwn] = useState(first);
  return [kept ? value : own, (next) => { setOwn(next); onChange?.(next); }];
}
