import { StyleSheet, Text, View } from 'react-native';
import type { Shared } from '../focus';
import { part } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';

export type SwitchProps = Shared & {
  label: string;
  /** Leave it out to let the switch remember for itself, starting from `defaultOn`. */
  on?: boolean;
  defaultOn?: boolean;
  onChange?: (on: boolean) => void;
  disabled?: boolean;
};

/** For a setting that takes effect at once. In a form that is sent later, use a Checkbox. */
export function Switch(props: SwitchProps) {
  const { label, disabled = false, ref, testID } = props;
  const [on, change] = useValue('on' in props, props.on ?? false, props.defaultOn ?? false, props.onChange);
  const theme = useTheme();
  return (
    <Press ref={ref} testID={testID} role="switch" name="choice" disabled={disabled} aria={{ 'aria-checked': on }} onPress={() => change(!on)} style={[styles.row, disabled && styles.disabled]}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: on ? theme.accent : theme.surface, borderColor: on ? theme.accent : theme.borderField }]} {...part('track', { on: on ? '' : undefined })}>
        <View style={[styles.thumb, { backgroundColor: on ? theme.onAccent : theme.borderField }, on && styles.right]} {...part('thumb')} />
      </View>
    </Press>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: size.spaceMd, minHeight: 44, borderRadius: size.radius },
  label: { fontSize: size.fontBody, flexShrink: 1 },
  track: { width: 52, height: 28, borderRadius: 14, borderWidth: size.border * 2, justifyContent: 'center' },
  thumb: { width: 18, height: 18, borderRadius: 9, marginLeft: 3 },
  right: { transform: [{ translateX: 24 }] },
  disabled: { opacity: 0.5 },
});
