import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Popup } from '../Layer';
import type { Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';

export type PopoverProps = { /** The button that opens it. */ label: string; title: string; children: ReactNode };

/** A little more information, next to the button that asked for it. The rest of the page stays usable, and leaving it closes it. */
export function Popover({ label, title, children }: PopoverProps) {
  const theme = useTheme();
  const anchor = useRef<Box>(null);
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Press role="button" ref={(element) => { anchor.current = element; }} onPress={() => setOpen(!open)} aria={{ 'aria-expanded': open }} style={[styles.button, { backgroundColor: theme.surfaceSubtle, borderColor: theme.borderField }]}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      </Press>
      {open && (
        <Popup anchor={anchor} role="dialog" takeFocus label={title} onClose={() => setOpen(false)}>
          <View style={styles.body}>
            <Text style={[styles.label, { color: theme.text }]}>{title}</Text>
            {children}
          </View>
        </Popup>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-start' },
  button: { minHeight: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, paddingHorizontal: size.spaceMd, justifyContent: 'center' },
  label: { fontSize: size.fontBody, fontWeight: '600' },
  body: { padding: size.spaceMd, gap: size.spaceSm, maxWidth: 300 },
});
