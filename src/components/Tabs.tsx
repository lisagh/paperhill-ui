import { useId, useRef, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { moveTo } from '../moveTo';
import { part, web, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';

export type Tab = { value: string; label: string; content: ReactNode; disabled?: boolean };
export type TabsProps = { label: string; tabs: Tab[]; /** Leave it out to let Tabs remember the open tab, starting from `defaultValue`. */ value?: string; defaultValue?: string; onChange?: (value: string) => void };

export function Tabs(props: TabsProps) {
  const { label, tabs } = props;
  const theme = useTheme();
  const id = useId();
  const first = props.defaultValue ?? tabs.find((t) => !t.disabled)?.value ?? '';
  const [value, open] = useValue('value' in props, props.value ?? '', first, props.onChange);
  const items = useRef<(Box | null)[]>([]);
  const at = Math.max(0, tabs.findIndex((t) => t.value === value));
  return (
    <View {...part('tabs')}>
      <View role="tablist" aria-label={label} style={[styles.list, { borderColor: theme.borderField }]} {...part('tablist')}>
        {tabs.map((tab, i) => (
          <Press key={tab.value} role="tab" name="tab" id={`${id}-tab-${i}`} disabled={tab.disabled} tabStop={i === at} ref={(element) => { items.current[i] = element; }} onPress={() => open(tab.value)}
            onKey={(key) => { const next = moveTo(key, i, tabs.map((t) => t.disabled), 'row'); if (next === undefined) return false; items.current[next]?.focus(); open(tabs[next]!.value); return true; }}
            aria={{ 'aria-selected': i === at, ...web({ 'aria-controls': i === at ? `${id}-panel` : undefined }) }} ringStyle={styles.ring}
            style={[styles.tab, { borderColor: i === at ? theme.accent : 'transparent' }, tab.disabled && styles.disabled]}>
            <Text style={[styles.label, { color: i === at ? theme.text : theme.textMuted }]}>{tab.label}</Text>
          </Press>
        ))}
      </View>
      <View role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${at}`} style={styles.panel} {...web({ tabIndex: 0 })} {...part('tabpanel')}>{tabs[at]?.content}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { flexDirection: 'row', flexWrap: 'wrap', borderBottomWidth: size.border },
  ring: { padding: 0 },
  tab: { minHeight: 44, paddingHorizontal: size.spaceMd, justifyContent: 'center', borderBottomWidth: 3 },
  label: { fontSize: size.fontBody, fontWeight: '600' },
  panel: { padding: size.spaceMd },
  disabled: { opacity: 0.5 },
});
