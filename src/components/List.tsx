import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { part } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon } from './Icon';

export type ListItem = { title: string; detail?: string; /** A picture or sign before the text. */ start?: ReactNode; onPress?: () => void };
export type ListProps = { label: string; items: ListItem[] };

export function List({ label, items }: ListProps) {
  const theme = useTheme();
  return (
    <View role="list" aria-label={label} {...part('list')}>
      {items.map((item, i) => {
        const row = (
          <>
            {item.start}
            <View style={styles.text}>
              <Text style={[styles.title, { color: theme.text }]}>{item.title}</Text>
              {item.detail && <Text style={[styles.detail, { color: theme.textMuted }]}>{item.detail}</Text>}
            </View>
          </>
        );
        return (
          <View key={item.title} role="listitem" style={i > 0 && [styles.line, { borderColor: theme.borderSubtle }]} {...part('listitem')}>
            {item.onPress ? <Press role="button" name="row" onPress={item.onPress} ringStyle={styles.ring} style={styles.row}>{row}<Icon name="right" color={theme.textMuted} /></Press> : <View style={[styles.row, styles.still]}>{row}</View>}
          </View>
        );
      })}
    </View>
  );
}

export function Divider() {
  const theme = useTheme();
  return <View role="separator" style={[styles.divider, { backgroundColor: theme.borderSubtle }]} {...part('divider')} />;
}

export type EmptyStateProps = { title: string; text?: string; action?: ReactNode };

/** For a place that has nothing in it yet. Say what will be here and how to begin. */
export function EmptyState({ title, text, action }: EmptyStateProps) {
  const theme = useTheme();
  return (
    <View style={[styles.empty, { borderColor: theme.borderField }]} {...part('empty')}>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {text && <Text style={[styles.detail, styles.center, { color: theme.textMuted }]}>{text}</Text>}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { borderTopWidth: size.border },
  ring: { padding: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: size.spaceMd, minHeight: 56, paddingVertical: size.spaceSm, paddingHorizontal: size.spaceSm, borderRadius: size.radius },
  still: { margin: size.focusRing },
  text: { flex: 1 },
  title: { fontSize: size.fontBody, fontWeight: '600' },
  detail: { fontSize: size.fontSmall },
  center: { textAlign: 'center' },
  divider: { height: size.border, alignSelf: 'stretch' },
  empty: { alignItems: 'center', gap: size.spaceSm, padding: size.spaceLg, borderWidth: size.border * 2, borderStyle: 'dashed', borderRadius: size.radius },
});
