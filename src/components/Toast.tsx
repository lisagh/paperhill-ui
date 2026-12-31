import { useLayoutEffect, useRef } from 'react';
import { Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { part, type Box } from '../part';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { IconButton } from './IconButton';

export type ToastProps = { /** Undefined: nothing is shown. */ message: string | undefined; onClose: () => void };

/** A short message at the foot of the screen. It stays until it is closed, because people read at different speeds. */
export function Toast({ message, onClose }: ToastProps) {
  // The live region is always there, so screen readers notice when words appear in it.
  return <View role="status" accessibilityLiveRegion="polite" style={Platform.OS === 'web' ? null : styles.foot}>{message ? <Slip message={message} onClose={onClose} /> : null}</View>;
}

function Slip({ message, onClose }: { message: string; onClose: () => void }) {
  const theme = useTheme();
  const box = useRef<Box>(null);
  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = box.current as unknown as HTMLElement;
    element.setAttribute('popover', 'manual');
    element.showPopover?.();
    // Closing it from the keyboard gives the focus back to where it was.
    let before: HTMLElement | null = null;
    const enter = (event: FocusEvent) => { if (!element.contains(event.relatedTarget as Node)) before = event.relatedTarget as HTMLElement; };
    element.addEventListener('focusin', enter);
    return () => { if (element.contains(document.activeElement)) before?.focus(); };
  }, []);
  return (
    <View ref={box} style={[styles.slip, Platform.OS === 'web' && fixed, { backgroundColor: theme.text }]} {...part('toast')}>
      <Text style={[styles.text, { color: theme.surface }]}>{message}</Text>
      <IconButton label="Close message" icon="close" onPress={onClose} />
    </View>
  );
}

const fixed = { position: 'fixed', left: 0, right: 0, top: 'auto', bottom: 24, marginHorizontal: 'auto', width: 'fit-content', maxWidth: 'calc(100vw - 32px)' } as unknown as ViewStyle;
const styles = StyleSheet.create({
  foot: { position: 'absolute', left: size.spaceMd, right: size.spaceMd, bottom: size.spaceLg },
  slip: { flexDirection: 'row', alignItems: 'center', gap: size.spaceMd, paddingLeft: size.spaceLg, paddingRight: size.spaceSm, paddingVertical: size.spaceXs, borderRadius: size.radius },
  text: { fontSize: size.fontBody, fontWeight: '600', flexShrink: 1 },
});
