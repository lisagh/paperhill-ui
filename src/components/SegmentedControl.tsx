import { StyleSheet, Text, View } from 'react-native';
import { part } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Field, useField } from './Field';
import { useChoice, useRadioKeys, type RadioGroupProps } from './RadioGroup';

export type SegmentedControlProps = RadioGroupProps;

/** A RadioGroup in one row, for two to four short choices. */
export function SegmentedControl(props: SegmentedControlProps) {
  const { label, help, error, required, options, testID } = props;
  const [value, onChange] = useChoice(props);
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error, required });
  const keys = useRadioKeys({ options, value, onChange });
  return (
    <Field id={id} label={label} help={help} error={error} required={required}>
      <View role="radiogroup" aria-label={label} testID={testID} {...aria} style={[styles.row, { backgroundColor: theme.surfaceSubtle, borderColor: theme.borderField }]} {...part('segments')}>
        {options.map((option, i) => {
          const on = option.value === value;
          return (
            <Press key={option.value} role="radio" name="segment" disabled={option.disabled} aria={{ 'aria-checked': on }} onPress={() => onChange(option.value)}
              ringStyle={styles.ring} style={[styles.segment, on && { backgroundColor: theme.accent }, option.disabled && styles.disabled]} {...keys(i)}>
              <Text style={[styles.label, { color: on ? theme.onAccent : theme.text }]}>{option.label}</Text>
            </Press>
          );
        })}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: size.border, borderRadius: size.radius, margin: size.focusRing * 2 },
  ring: { flex: 1, padding: 0 },
  segment: { minHeight: 40, borderRadius: size.radius, alignItems: 'center', justifyContent: 'center', paddingHorizontal: size.spaceSm },
  label: { fontSize: size.fontSmall, fontWeight: '600', textAlign: 'center' },
  disabled: { opacity: 0.5 },
});
