import { StyleSheet, Text, View } from 'react-native';
import { part, web } from '../part';
import { Spoken } from '../Spoken';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon } from './Icon';

export type StepsProps = { label: string; steps: string[]; /** Counted from 0. */ current: number };

/** Shows how far along a task is. Each step says its state in words for screen readers. */
export function Steps({ label, steps, current }: StepsProps) {
  const theme = useTheme();
  return (
    <View role="list" aria-label={label} style={styles.row}>
      {steps.map((step, i) => {
        const state = i < current ? 'done' : i === current ? 'now' : 'next';
        return (
          <View key={step} role="listitem" style={styles.step} {...web({ 'aria-current': state === 'now' ? 'step' : undefined })}>
            {i > 0 && <View style={[styles.line, { backgroundColor: i <= current ? theme.accent : theme.borderField }]} {...part('step-line', { state })} />}
            <View style={[styles.mark, { borderColor: state === 'next' ? theme.borderField : theme.accent, backgroundColor: state === 'next' ? theme.surface : theme.accent }]} {...part('step', { state })}>
              {state === 'done' ? <Icon name="check" color={theme.onAccent} /> : <Text aria-hidden style={[styles.number, { color: state === 'now' ? theme.onAccent : theme.text }]}>{i + 1}</Text>}
            </View>
            <Spoken>{`Step ${i + 1} of ${steps.length}: ${step}${state === 'done' ? ', done' : ''}`}</Spoken>
            <Text aria-hidden style={[styles.label, { color: theme.text }, state === 'now' && styles.now]}>{step}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: size.spaceXs },
  line: { position: 'absolute', top: 17, height: 2, right: '50%', width: '100%' },
  mark: { width: 36, height: 36, borderRadius: 18, borderWidth: size.border * 2, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  number: { fontSize: size.fontBody, fontWeight: '700' },
  label: { fontSize: size.fontSmall, textAlign: 'center' },
  now: { fontWeight: '700' },
});
