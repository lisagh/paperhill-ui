import { useEffect, useId, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { join, type Shared } from '../focus';
import { Popup } from '../Layer';
import { moveTo } from '../moveTo';
import { web, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { useTypeahead } from '../typeahead';
import { Icon } from './Icon';

export type MenuItem = { label: string; onPress: () => void; disabled?: boolean; danger?: boolean };
export type MenuProps = Shared & { /** The button that opens the menu. */ label: string; items: MenuItem[] };

/** A button that opens a short list of actions. To choose a value, use Select. */
export function Menu({ label, items, ref, testID }: MenuProps) {
  const theme = useTheme();
  const id = useId();
  const anchor = useRef<Box>(null);
  const [open, setOpen] = useState<false | 'first' | 'last'>(false);
  return (
    <View style={styles.wrap}>
      <Press role="button" id={id} ref={join(anchor, ref)} testID={testID} onPress={() => setOpen(open ? false : 'first')} aria={{ 'aria-expanded': Boolean(open), ...web({ 'aria-haspopup': 'menu', 'aria-controls': open ? `${id}-menu` : undefined }) }}
        onKey={(key) => { if (open || (key !== 'ArrowDown' && key !== 'ArrowUp')) return false; setOpen(key === 'ArrowUp' ? 'last' : 'first'); return true; }}
        style={[styles.button, { backgroundColor: theme.surfaceSubtle, borderColor: theme.borderField }]}>
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        <Icon name="down" color={theme.text} />
      </Press>
      {open && <Popup anchor={anchor} onClose={() => setOpen(false)}><Items start={open} id={id} items={items} close={(back) => { setOpen(false); if (back) anchor.current?.focus(); }} /></Popup>}
    </View>
  );
}

function Items({ start, id, items, close }: { start: 'first' | 'last'; id: string; items: MenuItem[]; close: (giveFocusBack: boolean) => void }) {
  const theme = useTheme();
  const boxes = useRef<(Box | null)[]>([]);
  useEffect(() => { boxes.current[moveTo(start === 'last' ? 'End' : 'Home', 0, items.map((item) => item.disabled)) ?? -1]?.focus(); }, []);
  const find = useTypeahead(items);
  return (
    <View role="menu" id={`${id}-menu`} aria-labelledby={id}>
      {items.map((item, i) => (
        <Press key={item.label} role="menuitem" name="menuitem" disabled={item.disabled} tabStop={false} ref={(element) => { boxes.current[i] = element; }} onPress={() => { close(true); item.onPress(); }}
          onKey={(key) => {
            if (key === 'Escape') { close(true); return true; }
            if (key === 'Tab') { close(false); return false; }
            const next = moveTo(key, i, items.map((n) => n.disabled), 'column') ?? find(key, i);
            if (next === undefined) return false;
            boxes.current[next]?.focus();
            return true;
          }}
          ringStyle={styles.ring} style={[styles.item, item.disabled && styles.disabled]}>
          <Text style={[styles.text, { color: item.danger ? theme.danger : theme.text }]}>{item.label}</Text>
        </Press>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-start' },
  button: { minHeight: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, paddingHorizontal: size.spaceMd, flexDirection: 'row', alignItems: 'center', gap: size.spaceSm },
  label: { fontSize: size.fontBody, fontWeight: '600' },
  ring: { padding: 0 },
  item: { minHeight: 44, minWidth: 180, justifyContent: 'center', paddingHorizontal: size.spaceMd, borderRadius: size.radius / 2 },
  text: { fontSize: size.fontBody },
  disabled: { opacity: 0.5 },
});
