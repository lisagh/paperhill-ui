import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';

type PopupProps = {
  onClose: () => void;
  /** What it opens from. */
  anchor: RefObject<HTMLElement | null>;
  role?: 'dialog';
  label?: string;
  /** At least as wide as the anchor. */
  matchWidth?: boolean;
  /** Moves the keyboard into the panel. */
  takeFocus?: boolean;
  /** The keyboard stays on the anchor, also when the panel is clicked. */
  leaveFocus?: boolean;
  children: ReactNode;
};

const gap = 8;

/**
 * A small panel next to its anchor. Render it only while it is open.
 * It is in the browser's own top layer (the popover attribute), so no card or scroll area can cover or clip it, and it
 * keeps its place in the page for style sheets and screen readers.
 */
export function Popup({ onClose, anchor, role, label, matchWidth = false, takeFocus = false, leaveFocus = false, children }: PopupProps) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useLayoutEffect(() => {
    const panel = box.current, from = anchor.current;
    if (!panel || !from) return;
    panel.showPopover?.();
    const place = () => {
      const a = from.getBoundingClientRect(), below = window.innerHeight - a.bottom - gap * 2, above = a.top - gap * 2;
      if (matchWidth) panel.style.minWidth = `${a.width}px`;
      panel.style.maxWidth = `${window.innerWidth - gap * 2}px`;
      const inner = panel.firstElementChild as HTMLElement;
      const up = below < Math.min(inner.scrollHeight, 420) && above > below;
      inner.style.maxHeight = `${Math.max(120, Math.min(420, up ? above : below))}px`;
      const start = getComputedStyle(from).direction === 'rtl' ? a.right - panel.offsetWidth : a.left;
      panel.style.left = `${Math.max(gap, Math.min(start, window.innerWidth - panel.offsetWidth - gap))}px`;
      panel.style.top = `${up ? a.top - panel.offsetHeight - gap / 2 : a.bottom + gap / 2}px`;
    };
    const outside = (target: EventTarget | null) => { if (target instanceof Node && !panel.contains(target) && !from.contains(target)) close.current(); };
    const pressed = (event: Event) => outside(event.target);
    // Going on with Tab leaves the panel behind.
    const left = (event: FocusEvent) => outside(event.relatedTarget);
    // A panel that holds the keyboard closes on Escape and gives it back, unless a list inside is open: that closes first.
    const escape = (event: KeyboardEvent) => {
      const at = event.target as Element;
      if (event.key !== 'Escape' || role !== 'dialog' || (at !== from && at.getAttribute?.('aria-expanded') === 'true')) return;
      event.preventDefault();
      event.stopPropagation();
      close.current();
      from.focus();
    };
    place();
    if (takeFocus) panel.focus();
    panel.addEventListener('focusout', left);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('pointerdown', pressed, true);
    document.addEventListener('keydown', escape, true);
    return () => {
      panel.removeEventListener('focusout', left);
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('pointerdown', pressed, true);
      document.removeEventListener('keydown', escape, true);
    };
  }, [anchor, matchWidth, takeFocus, role]);

  return (
    <div ref={box} popover="manual" className="ph-popup" role={role} aria-label={label} tabIndex={takeFocus ? -1 : undefined} onMouseDown={leaveFocus ? (event) => event.preventDefault() : undefined}>
      <div className="ph-popup-scroll">{children}</div>
    </div>
  );
}
