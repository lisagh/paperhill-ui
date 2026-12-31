import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View, type Role, type ViewStyle } from 'react-native';
import { part, web, type Box } from './part';
import { useTheme } from './theme';
import { size } from './tokens.generated';

const isWeb = Platform.OS === 'web';
const dom = (ref: RefObject<Box | null>) => ref.current as unknown as HTMLElement | null;

type PopupProps = {
  onClose: () => void;
  /** What it opens from. */
  anchor: RefObject<Box | null>;
  id?: string;
  role?: Role;
  labelledBy?: string;
  label?: string;
  /** At least as wide as the anchor. */
  matchWidth?: boolean;
  /** Moves the keyboard into the panel. */
  takeFocus?: boolean;
  children: ReactNode;
};

/**
 * A small panel next to its anchor. Render it only while it is open.
 * Web: the browser's own top layer (the popover attribute), so no card or scroll area can cover or clip it, and it
 * keeps its place in the page for style sheets and screen readers. iOS and Android: a panel at the foot of the screen.
 */
export function Popup({ onClose, anchor, id, role, labelledBy, label, matchWidth = false, takeFocus = false, children }: PopupProps) {
  const theme = useTheme();
  const box = useRef<Box>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });

  useLayoutEffect(() => {
    const panel = dom(box), from = dom(anchor);
    if (!isWeb || !panel || !from) return;
    panel.setAttribute('popover', 'manual');
    panel.showPopover?.();
    const place = () => {
      const a = from.getBoundingClientRect(), below = window.innerHeight - a.bottom - gap * 2, above = a.top - gap * 2;
      if (matchWidth) panel.style.minWidth = `${a.width}px`;
      panel.style.maxWidth = `${window.innerWidth - gap * 2}px`;
      const inner = panel.firstElementChild as HTMLElement;
      const up = below < Math.min(inner.scrollHeight, 420) && above > below;
      inner.style.maxHeight = `${Math.max(120, Math.min(420, up ? above : below))}px`;
      panel.style.left = `${Math.max(gap, Math.min(a.left, window.innerWidth - panel.offsetWidth - gap))}px`;
      panel.style.top = `${up ? a.top - panel.offsetHeight - gap / 2 : a.bottom + gap / 2}px`;
    };
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!panel.contains(target) && !from.contains(target)) close.current();
    };
    // Going on with Tab leaves the panel behind.
    const left = (event: FocusEvent) => { if (event.relatedTarget) outside({ target: event.relatedTarget } as unknown as Event); };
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
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', escape, true);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', escape, true);
    };
  }, [anchor, matchWidth, takeFocus, role]);

  const colors = { backgroundColor: theme.surface, borderColor: theme.borderField };
  if (!isWeb) {
    return (
      <Modal transparent animationType="fade" onRequestClose={onClose}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" />
        <View style={[styles.panel, styles.foot, colors]}>{children}</View>
      </Modal>
    );
  }
  return (
    <View ref={box} {...web(takeFocus ? { tabIndex: -1 } : {})} id={id} role={role} aria-label={label} aria-labelledby={labelledBy} style={[styles.panel, onTop, colors]} {...part('popup')}>
      <View style={scrolls}>{children}</View>
    </View>
  );
}

type SheetProps = { onClose: () => void; labelledBy: string; describedBy?: string; alert?: boolean; kind: 'dialog' | 'drawer'; children: ReactNode };

/**
 * Covers the page until it is closed. Render it only while it is open.
 * Web: the browser's own <dialog>, which keeps the keyboard inside, closes on Escape and gives focus back.
 */
export function Sheet({ onClose, labelledBy, describedBy, alert = false, kind, children }: SheetProps) {
  const theme = useTheme();
  const box = useRef<HTMLDialogElement>(null);
  const pressedBeside = useRef(false);
  useLayoutEffect(() => {
    const element = box.current;
    if (!isWeb || !element) return;
    if (element.showModal) element.showModal(); else element.setAttribute('open', '');
    // Start at the title, so a screen reader reads from the top and no button is one key away by accident.
    document.getElementById(labelledBy)?.focus();
    const page = document.documentElement.style, before = page.overflow;
    page.overflow = 'hidden';                 // the page behind stays where it is
    return () => { page.overflow = before; element.close?.(); };
  }, [labelledBy]);

  const face = [styles.sheet, kind === 'drawer' && styles.drawer, { backgroundColor: theme.surface, borderColor: theme.borderSubtle }];
  if (!isWeb) {
    return (
      <Modal transparent animationType={kind === 'drawer' ? 'slide' : 'fade'} onRequestClose={onClose}>
        <View style={styles.center}><View accessibilityViewIsModal style={face}>{children}</View></View>
      </Modal>
    );
  }
  return (
    <dialog
      ref={box}
      role={alert ? 'alertdialog' : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      data-part={kind}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      // Both ends of the click must be beside it: selecting text and letting go outside is not a wish to close.
      onPointerDown={(event) => { pressedBeside.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (!alert && pressedBeside.current && event.target === event.currentTarget) onClose(); }}
      style={{
        padding: 0, border: 0, background: 'transparent', color: 'inherit', overflow: 'visible', maxWidth: 'none', maxHeight: 'none',
        ...(kind === 'drawer' ? { width: 'min(400px, 88vw)', height: '100dvh', margin: '0 0 0 auto' } : { width: 'min(480px, calc(100vw - 32px))', margin: 'auto' }),
      }}
    >
      <View style={face} {...part(`${kind}-face`)}><View style={kind === 'drawer' ? tall : scrollsSheet}>{children}</View></View>
    </dialog>
  );
}

const gap = size.spaceSm;
const onTop = { position: 'fixed', right: 'auto', bottom: 'auto' } as unknown as ViewStyle;
const scrolls = { overflowY: 'auto' } as unknown as ViewStyle;
const scrollsSheet = { overflowY: 'auto', maxHeight: '80dvh' } as unknown as ViewStyle;
const tall = { overflowY: 'auto', flex: 1 } as unknown as ViewStyle;

const styles = StyleSheet.create({
  panel: { borderWidth: size.border, borderRadius: size.radius, padding: size.spaceXs },
  foot: { margin: size.spaceMd, maxHeight: '70%' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)' },
  center: { flex: 1, justifyContent: 'center', padding: size.spaceMd, backgroundColor: 'rgba(0, 0, 0, 0.45)' },
  sheet: { borderWidth: size.border, borderRadius: size.radius, padding: size.spaceLg },
  drawer: { height: '100%', borderRadius: 0 },
});
