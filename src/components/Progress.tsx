import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { part } from '../part';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';

export type ProgressBarProps = { label: string; /** From 0 to 100. If you do not know how far it is, use a Spinner. */ value: number };

export function ProgressBar({ label, value }: ProgressBarProps) {
  const theme = useTheme();
  const now = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <View style={styles.wrap}>
      <View style={styles.row} aria-hidden><Text style={[styles.label, { color: theme.text }]}>{label}</Text><Text style={[styles.label, { color: theme.text }]}>{now}%</Text></View>
      <View role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={now} style={[styles.slot, { backgroundColor: theme.surfaceSubtle, borderColor: theme.borderField }]} {...part('slot')}>
        <View style={[styles.fill, { width: `${now}%`, backgroundColor: theme.accent }]} {...part('fill')} />
      </View>
    </View>
  );
}

export type SpinnerProps = { /** What is happening, for example "Loading messages". */ label: string };

export function Spinner({ label }: SpinnerProps) {
  const theme = useTheme();
  return (
    <View role="status" style={styles.spinner} {...part('spinner')}>
      <ActivityIndicator color={theme.accent} aria-hidden />
      <Text style={[styles.words, { color: theme.text }]}>{label}</Text>
    </View>
  );
}

export type SkeletonProps = { lines?: number };

/** Grey lines where text will come. Hidden from screen readers: add a Spinner or a status text for them. */
export function Skeleton({ lines = 3 }: SkeletonProps) {
  const theme = useTheme();
  return (
    <View aria-hidden style={styles.lines}>
      {Array.from({ length: lines }, (_, i) => <View key={i} style={[styles.line, { backgroundColor: theme.borderSubtle, width: i === lines - 1 && lines > 1 ? '60%' : '100%' }]} {...part('skeleton')} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: size.spaceXs, marginHorizontal: size.focusRing * 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: size.fontSmall, fontWeight: '600' },
  slot: { height: 14, borderRadius: 7, borderWidth: size.border, justifyContent: 'center' },
  fill: { height: '100%', borderRadius: 7 },
  spinner: { flexDirection: 'row', alignItems: 'center', gap: size.spaceSm + size.spaceXs },
  words: { fontSize: size.fontBody },
  lines: { gap: size.spaceSm + size.spaceXs },
  line: { height: 14, borderRadius: size.radius / 2 },
});
