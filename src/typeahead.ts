import { useRef } from 'react';

/**
 * Typing the start of a name goes to that item. Letters typed within a second belong together ("sa" finds "Samoa");
 * the same letter again goes to the next item that starts with it.
 */
export function useTypeahead(items: { label: string; disabled?: boolean }[]) {
  const typed = useRef({ text: '', at: 0 });
  return (key: string, from: number, now = Date.now()): number | undefined => {
    const fresh = now - typed.current.at > 1000;
    if (key.length !== 1 || (key === ' ' && (fresh || !typed.current.text))) return undefined;
    const text = (fresh ? '' : typed.current.text) + key.toLowerCase();
    typed.current = { text, at: now };
    const same = [...text].every((letter) => letter === text[0]);
    const find = same ? text[0]! : text;
    const order = items.map((_, i) => (from + i + (same ? 1 : 0) + items.length) % items.length);
    return order.find((i) => !items[i]!.disabled && items[i]!.label.toLowerCase().startsWith(find));
  };
}
