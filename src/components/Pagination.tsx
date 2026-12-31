import { StyleSheet, Text, View } from 'react-native';
import { web } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { IconButton } from './IconButton';

export type PaginationProps = { page: number; pages: number; onChange: (page: number) => void; label?: string };

/** First, last, and the pages around this one. A gap of a single page is shown as that page. */
export function pagesToShow(page: number, pages: number): (number | 'gap')[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return wanted.flatMap((n, i) => {
    const skipped = n - (wanted[i - 1] ?? 0) - 1;
    return skipped === 0 ? [n] : skipped === 1 ? [n - 1, n] : ['gap' as const, n];
  });
}

export function Pagination({ page, pages, onChange, label = 'Pages' }: PaginationProps) {
  const theme = useTheme();
  return (
    <View role="navigation" aria-label={label} style={styles.row}>
      <IconButton label="Previous page" icon="left" disabled={page <= 1} onPress={() => onChange(page - 1)} />
      {pagesToShow(page, pages).map((n, i) => {
        if (n === 'gap') return <Text key={`gap-${i}`} aria-hidden style={[styles.text, { color: theme.textMuted }]}>…</Text>;
        const on = n === page;
        return (
          <Press key={n} role="button" name="page" label={`Page ${n}`} aria={web({ 'aria-current': on ? 'page' : undefined })} onPress={() => onChange(n)} ringStyle={styles.ring} style={[styles.page, on && { backgroundColor: theme.accent }]}>
            <Text style={[styles.text, { color: on ? theme.onAccent : theme.text }]}>{n}</Text>
          </Press>
        );
      })}
      <IconButton label="Next page" icon="right" disabled={page >= pages} onPress={() => onChange(page + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  ring: { padding: 0 },
  page: { minWidth: 40, height: 40, borderRadius: size.radius, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: size.fontBody, fontWeight: '600' },
});
