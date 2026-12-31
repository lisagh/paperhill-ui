import { useRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { moveTo } from '../moveTo';
import { part, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';
import { Field, useField, type FieldText } from './Field';

export type Option = { value: string; label: string; disabled?: boolean };
export type RadioGroupProps = Omit<FieldText, 'disabled'> & {
  options: Option[];
  /** Leave it out to let the group remember for itself, starting from `defaultValue`. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  testID?: string;
};

/** One stop for Tab; the arrow keys move and choose, as in the browser's own radio buttons. */
export function useRadioKeys({ options, value, onChange }: { options: Option[]; value: string | undefined; onChange: (value: string) => void }) {
  const items = useRef<(Box | null)[]>([]);
  const chosen = options.findIndex((o) => o.value === value && !o.disabled);
  const stop = chosen >= 0 ? chosen : options.findIndex((o) => !o.disabled);
  return (i: number) => ({
    tabStop: i === stop,
    ref: (element: Box | null) => { items.current[i] = element; },
    onKey: (key: string) => {
      const next = moveTo(key, i, options.map((o) => o.disabled));
      if (next === undefined || key === 'Home' || key === 'End') return false;
      items.current[next]?.focus();
      onChange(options[next]!.value);
      return true;
    },
  });
}

/** The chosen value of anything with options. */
export const useChoice = (props: Pick<RadioGroupProps, 'value' | 'defaultValue' | 'onChange'>) =>
  useValue<string | undefined>('value' in props, props.value, props.defaultValue, props.onChange as (value: string | undefined) => void);

export function RadioGroup(props: RadioGroupProps) {
  const { label, help, error, required, options, testID } = props;
  const [value, onChange] = useChoice(props);
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error, required });
  const keys = useRadioKeys({ options, value, onChange });
  return (
    <Field id={id} label={label} help={help} error={error} required={required}>
      <View role="radiogroup" aria-label={label} testID={testID} {...aria}>
        {options.map((option, i) => {
          const on = option.value === value;
          return (
            <Press key={option.value} role="radio" name="choice" disabled={option.disabled} aria={{ 'aria-checked': on }} onPress={() => onChange(option.value)} style={[styles.row, option.disabled && styles.disabled]} {...keys(i)}>
              <View style={[styles.dot, { backgroundColor: theme.surface, borderColor: error ? theme.danger : on ? theme.accent : theme.borderField }]} {...part('dot', { on: on ? '' : undefined })}>
                {on && <View style={[styles.mark, { backgroundColor: theme.accent }]} {...part('mark')} />}
              </View>
              <Text style={[styles.label, { color: theme.text }]}>{option.label}</Text>
            </Press>
          );
        })}
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: size.spaceSm + size.spaceXs, minHeight: 44, borderRadius: size.radius },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: size.border * 2, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 12, height: 12, borderRadius: 6 },
  label: { fontSize: size.fontBody, flexShrink: 1 },
  disabled: { opacity: 0.5 },
});
