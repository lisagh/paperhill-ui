import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Shared } from '../focus';
import { part, web } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';
import { Message } from './Field';
import { Icon } from './Icon';

export type CheckboxProps = Shared & {
  label: string;
  /** Leave it out to let the checkbox remember for itself, starting from `defaultChecked`. */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** Some, but not all, of the things below it are checked. */
  mixed?: boolean;
  help?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
};

export function Checkbox(props: CheckboxProps) {
  const { label, mixed = false, help, error, disabled = false, required, ref, testID } = props;
  const [checked, change] = useValue('checked' in props, props.checked ?? false, props.defaultChecked ?? false, props.onChange);
  const theme = useTheme();
  const id = useId();
  const on = checked || mixed;
  return (
    <View>
      <Press ref={ref} testID={testID} role="checkbox" name="choice" disabled={disabled} onPress={() => change(!checked)} style={[styles.row, disabled && styles.disabled]}
        aria={{ 'aria-checked': mixed ? 'mixed' : checked, ...web({ 'aria-required': required || undefined, 'aria-invalid': Boolean(error), 'aria-describedby': error || help ? `${id}-message` : undefined }) }}>
        <View style={[styles.box, { backgroundColor: on ? theme.accent : theme.surface, borderColor: error ? theme.danger : on ? theme.accent : theme.borderField }]} {...part('box', { on: on ? '' : undefined })}>
          {on && <Icon name={mixed ? 'minus' : 'check'} color={theme.onAccent} />}
        </View>
        <Text style={[styles.label, { color: theme.text }]}>{label}{required && ' (required)'}</Text>
      </Press>
      <Message id={id} help={help} error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: size.spaceSm + size.spaceXs, minHeight: 44, borderRadius: size.radius },
  box: { width: 24, height: 24, borderRadius: size.radius / 2, borderWidth: size.border * 2, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: size.fontBody, flexShrink: 1 },
  disabled: { opacity: 0.5 },
});
