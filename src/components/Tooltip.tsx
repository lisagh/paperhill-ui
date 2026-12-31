import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Popup } from '../Layer';
import { part, web, type Box } from '../part';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';

export type TooltipProps = { text: string; /** One control, such as an IconButton. */ children: ReactNode };

/**
 * A few extra words when the pointer or the keyboard is on a control. Phones have neither, so nothing appears there:
 * never put something here that a person needs.
 */
export function Tooltip({ text, children }: TooltipProps) {
  const theme = useTheme();
  const id = useId();
  const anchor = useRef<Box>(null);
  const [open, setOpen] = useState(false);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const soon = (next: boolean, ms: number) => { clearTimeout(wait.current); if (ms) wait.current = setTimeout(() => setOpen(next), ms); else setOpen(next); };

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const control = (anchor.current as unknown as HTMLElement | null)?.querySelector('button, a, input, [tabindex]');
    // The control may already point at a help text of its own.
    control?.setAttribute('aria-describedby', [control.getAttribute('aria-describedby'), id].filter(Boolean).join(' '));
    return () => clearTimeout(wait.current);
  }, [id]);

  // Escape hides it wherever the focus is: someone who only uses the pointer may need to see what is under it.
  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.stopPropagation(); setOpen(false); } };
    document.addEventListener('keydown', escape, true);
    return () => document.removeEventListener('keydown', escape, true);
  }, [open]);

  return (
    // The pointer may cross the gap to the words and rest on them, so leaving takes a moment to count.
    <View ref={anchor} style={styles.wrap} {...web({
      onMouseEnter: () => soon(true, open ? 0 : 500), onMouseLeave: () => soon(false, 200), onMouseDown: () => soon(false, 0),
      onFocus: (event: { target: Element }) => { if (event.target.matches(':focus-visible')) soon(true, 0); }, onBlur: () => soon(false, 0),
    })}>
      {children}
      {Platform.OS === 'web' && <Text id={id} role={'tooltip' as 'note'} style={hidden}>{text}</Text>}
      {open && <Popup anchor={anchor} onClose={() => setOpen(false)}><Text aria-hidden style={[styles.text, { color: theme.text }]} {...part('tip')}>{text}</Text></Popup>}
    </View>
  );
}

const hidden = { display: 'none' } as const;
const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-start' },
  text: { fontSize: size.fontSmall, paddingHorizontal: size.spaceSm, paddingVertical: size.spaceXs, maxWidth: 260 },
});
