import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { part, web } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon } from './Icon';

export type Column = { key: string; label: string; /** Numbers read best on the right. */ align?: 'left' | 'right'; sortable?: boolean };
export type Sort = { key: string; down: boolean };
export type TableProps = {
  /** Shown above the table, and its name for screen readers. */
  title: string;
  columns: Column[];
  rows: ({ id: string } & Record<string, ReactNode>)[];
  /** You sort the rows; the table shows which way and asks for a change. */
  sort?: Sort;
  onSort?: (sort: Sort) => void;
};

/** Too wide for the screen? The table scrolls sideways, not the page. */
export function Table({ title, columns, rows, sort, onSort }: TableProps) {
  const theme = useTheme();
  const [room, setRoom] = useState(0);
  const [needed, setNeeded] = useState(0);
  // A stop for the Tab key only when there is something to scroll.
  const scrolls = needed > room + 1;
  const right = (column: Column) => column.align === 'right';
  return (
    <View>
      <Text aria-hidden style={[styles.title, { color: theme.text }]}>{title}</Text>
      <ScrollView horizontal contentContainerStyle={styles.wide} onLayout={(event) => setRoom(event.nativeEvent.layout.width)} onContentSizeChange={setNeeded}
        {...web(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': `${title}, scrolls sideways` } : {})}>
        <View role="table" aria-label={title} style={styles.table} {...part('table')}>
          <View role="row" style={[styles.row, { backgroundColor: theme.surfaceSubtle }]} {...part('head')}>
            {columns.map((column) => {
              const on = sort?.key === column.key;
              const label = <Text style={[styles.label, { color: theme.text }]}>{column.label}</Text>;
              return (
                <View key={column.key} role="columnheader" style={[styles.cell, right(column) && styles.right]} {...web({ 'aria-sort': on ? (sort.down ? 'descending' : 'ascending') : undefined })}>
                  {column.sortable && onSort
                    ? <Press role="button" name="sort" onPress={() => onSort({ key: column.key, down: on ? !sort.down : false })} ringStyle={[styles.ring, right(column) && styles.end]} style={styles.sort}>{label}{on ? <Icon name={sort.down ? 'down' : 'up'} color={theme.text} /> : <View style={styles.space} />}</Press>
                    : label}
                </View>
              );
            })}
          </View>
          {rows.map((row) => (
            <View key={row.id} role="row" style={[styles.row, styles.line, { borderColor: theme.borderSubtle }]} {...part('tr')}>
              {columns.map((column) => {
                const value = row[column.key];
                return <View key={column.key} role="cell" style={[styles.cell, right(column) && styles.right]}>{typeof value === 'object' ? value : <Text style={[styles.value, { color: theme.text }]}>{value}</Text>}</View>;
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: size.fontSmall, fontWeight: '600', marginBottom: size.spaceSm, marginLeft: size.focusRing * 2 },
  wide: { minWidth: '100%' },
  table: { flex: 1 },
  row: { flexDirection: 'row' },
  line: { borderBottomWidth: size.border },
  cell: { flex: 1, minWidth: 116, minHeight: 48, paddingHorizontal: size.spaceMd, paddingVertical: size.spaceSm, justifyContent: 'center' },
  right: { alignItems: 'flex-end' },
  label: { fontSize: size.fontSmall, fontWeight: '700' },
  value: { fontSize: size.fontBody },
  ring: { padding: 0, marginHorizontal: -size.focusRing, alignSelf: 'flex-start' },
  end: { alignSelf: 'flex-end' },
  sort: { flexDirection: 'row', alignItems: 'center', gap: size.spaceXs, minHeight: 32 },
  space: { width: 18 },
});
