import { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { moveTo } from '../../src/moveTo';
import { useTypeahead } from '../../src/typeahead';
import { Button, IconButton } from './Button';
import { Icon } from './Icon';
import { Popup } from './Layer';
import { cx, join } from './util';

export type DialogProps = {
  open: boolean;
  title: string;
  /** Called by the close button, the Escape key and a click beside the dialog. */
  onClose: () => void;
  children: ReactNode;
  /** Buttons at the end. */
  actions?: ReactNode;
  /** For a question that needs an answer: read out at once, and a click beside it does not close it. */
  alert?: boolean;
  className?: string;
};

/** Stops the page to ask or tell something. */
export const Dialog = ({ open, ...props }: DialogProps) => (open ? <Sheet {...props} kind="dialog" /> : null);

/** A Dialog that comes from the side, for longer content such as filters or a menu of pages. */
export const Drawer = ({ open, ...props }: DialogProps) => (open ? <Sheet {...props} kind="drawer" /> : null);

/** The browser's own <dialog>, which keeps the keyboard inside, closes on Escape and gives the focus back. */
function Sheet({ title, onClose, children, actions, kind, alert = false, className }: Omit<DialogProps, 'open'> & { kind: 'dialog' | 'drawer' }) {
  const id = useId();
  const box = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pressedBeside = useRef(false);
  useLayoutEffect(() => {
    const element = box.current!;
    if (!element.open) element.showModal();
    // Start at the title, so a screen reader reads from the top and no button is one key away by accident.
    heading.current?.focus();
    const page = document.documentElement.style, before = page.overflow;
    page.overflow = 'hidden';                 // the page behind stays where it is
    return () => { page.overflow = before; element.close(); };
  }, []);
  return (
    <dialog ref={box} role={alert ? 'alertdialog' : undefined} aria-labelledby={id} aria-describedby={alert ? `${id}-body` : undefined} className={cx(`ph-${kind}`, className)}
      onCancel={(event) => { if (event.target !== event.currentTarget) return; event.preventDefault(); onClose(); }}
      // Both ends of the click must be beside it: selecting text and letting go outside is not a wish to close.
      onPointerDown={(event) => { pressedBeside.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (!alert && pressedBeside.current && event.target === event.currentTarget) onClose(); }}>
      <div className="ph-sheet">
        <div className="ph-sheet-scroll">
          <div className="ph-sheet-head"><h2 ref={heading} id={id} tabIndex={-1}>{title}</h2><IconButton label="Close" icon="close" onClick={onClose} /></div>
          <div id={`${id}-body`} className="ph-sheet-body">{children}</div>
          {actions && <div className="ph-actions">{actions}</div>}
        </div>
      </div>
    </dialog>
  );
}

export type PopoverProps = { /** The button that opens it. */ label: string; title: string; children: ReactNode; className?: string };

/** A little more information, next to the button that asked for it. The rest of the page stays usable, and leaving it closes it. */
export function Popover({ label, title, children, className }: PopoverProps) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className={cx('ph-wrap', className)}>
      <Button ref={anchor} variant="secondary" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>{label}</Button>
      {open && <Popup anchor={anchor} role="dialog" takeFocus label={title} onClose={() => setOpen(false)}><div className="ph-popover"><strong>{title}</strong>{children}</div></Popup>}
    </div>
  );
}

export type MenuItem = { label: string; onClick: () => void; disabled?: boolean; danger?: boolean };
export type MenuProps = { /** The button that opens the menu. */ label: string; items: MenuItem[]; className?: string };

/** A button that opens a short list of actions. To choose a value, use Select. */
export const Menu = forwardRef<HTMLButtonElement, MenuProps>(function Menu({ label, items, className }, ref) {
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState<false | 'first' | 'last'>(false);
  return (
    <div className={cx('ph-wrap', className)}>
      <Button ref={join(anchor, ref)} id={id} variant="secondary" aria-haspopup="menu" aria-expanded={Boolean(open)} aria-controls={open ? `${id}-menu` : undefined} onClick={() => setOpen(open ? false : 'first')}
        onKeyDown={(event) => { if (open || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return; event.preventDefault(); setOpen(event.key === 'ArrowUp' ? 'last' : 'first'); }}>
        {label}<Icon name="down" />
      </Button>
      {open && <Popup anchor={anchor} onClose={() => setOpen(false)}><MenuItems start={open} id={id} items={items} close={(back) => { setOpen(false); if (back) anchor.current?.focus(); }} /></Popup>}
    </div>
  );
});

function MenuItems({ start, id, items, close }: { start: 'first' | 'last'; id: string; items: MenuItem[]; close: (giveFocusBack: boolean) => void }) {
  const boxes = useRef<(HTMLButtonElement | null)[]>([]);
  const off = items.map((item) => item.disabled);
  useEffect(() => { boxes.current[moveTo(start === 'last' ? 'End' : 'Home', 0, off) ?? -1]?.focus(); }, []);
  const find = useTypeahead(items);
  return (
    <div role="menu" id={`${id}-menu`} aria-labelledby={id}>
      {items.map((item, i) => (
        <button key={i} type="button" role="menuitem" className="ph-menuitem" tabIndex={-1} disabled={item.disabled} data-danger={item.danger || undefined} ref={(element) => { boxes.current[i] = element; }}
          onClick={() => { close(true); item.onClick(); }}
          onKeyDown={(event) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.key === 'Tab') { close(false); return; }
            const next = moveTo(event.key, i, off, 'column') ?? find(event.key, i);
            if (event.key === 'Escape') close(true); else if (next !== undefined) boxes.current[next]?.focus(); else return;
            event.preventDefault();
            event.stopPropagation();
          }}>
          {item.label}
        </button>
      ))}
    </div>
  );
}

export type TooltipProps = { text: string; /** One control, such as an IconButton. */ children: ReactNode; className?: string };

/**
 * A few extra words when the pointer or the keyboard is on a control. Phones have neither, so nothing appears there:
 * never put something here that a person needs.
 */
export function Tooltip({ text, children, className }: TooltipProps) {
  const id = useId();
  const anchor = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const soon = (next: boolean, ms: number) => { clearTimeout(wait.current); if (ms) wait.current = setTimeout(() => setOpen(next), ms); else setOpen(next); };

  useEffect(() => {
    const control = anchor.current?.querySelector('button, a, input, [tabindex]');
    // The control may already point at a help text of its own.
    const own = control?.getAttribute('aria-describedby');
    control?.setAttribute('aria-describedby', own ? `${own} ${id}` : id);
    return () => { clearTimeout(wait.current); if (own) control?.setAttribute('aria-describedby', own); else control?.removeAttribute('aria-describedby'); };
  }, [id]);

  // Escape hides it wherever the focus is: someone who only uses the pointer may need to see what is under it.
  useEffect(() => {
    if (!open) return;
    const escape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setOpen(false); } };
    document.addEventListener('keydown', escape, true);
    return () => document.removeEventListener('keydown', escape, true);
  }, [open]);

  return (
    // The pointer may cross the gap to the words and rest on them, so leaving takes a moment to count.
    <span ref={anchor} className={cx('ph-wrap', className)} onMouseEnter={() => soon(true, open ? 0 : 500)} onMouseLeave={() => soon(false, 200)} onMouseDown={() => soon(false, 0)}
      onFocus={(event) => { if (event.target.matches(':focus-visible')) soon(true, 0); }} onBlur={() => soon(false, 0)}>
      {children}
      <span id={id} role="tooltip" hidden>{text}</span>
      {open && <Popup anchor={anchor} onClose={() => setOpen(false)}><div className="ph-tip" aria-hidden="true">{text}</div></Popup>}
    </span>
  );
}

export type ToastProps = { /** Undefined: nothing is shown. */ message: string | undefined; onClose: () => void };

/** A short message at the foot of the screen. It stays until it is closed, because people read at different speeds. */
export const Toast = ({ message, onClose }: ToastProps) => (
  // The live region is always there, so screen readers notice when words appear in it.
  <div role="status">{message ? <Slip message={message} onClose={onClose} /> : null}</div>
);

function Slip({ message, onClose }: { message: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = box.current!;
    element.showPopover?.();
    // Closing it from the keyboard gives the focus back to where it was.
    let before: HTMLElement | null = null;
    const enter = (event: FocusEvent) => { if (!element.contains(event.relatedTarget as Node)) before = event.relatedTarget as HTMLElement; };
    element.addEventListener('focusin', enter);
    return () => { element.removeEventListener('focusin', enter); if (element.contains(document.activeElement)) before?.focus(); };
  }, []);
  return <div ref={box} popover="manual" className="ph-toast"><span>{message}</span><IconButton label="Close message" icon="close" onClick={onClose} /></div>;
}
