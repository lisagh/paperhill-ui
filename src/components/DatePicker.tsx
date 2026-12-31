import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { join, type Shared } from '../focus';
import { Popup } from '../Layer';
import { web, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';
import { Calendar, sayDate, type CalendarProps } from './Calendar';
import { Field, useField, type FieldText } from './Field';
import { Icon } from './Icon';

export type DatePickerProps = FieldText & Shared & Omit<CalendarProps, 'autoFocus' | 'value' | 'onChange'> & {
  /** Leave it out to let the field remember for itself, starting from `defaultValue`. */
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
};

export function DatePicker(props: DatePickerProps) {
  const { label, help, error, required, disabled = false, locale, min, max, firstDay, ref, testID } = props;
  const [value, onChange] = useValue<string | undefined>('value' in props, props.value, props.defaultValue, props.onChange as (date: string | undefined) => void);
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error });         // a button cannot say that it is required, so its name does
  const anchor = useRef<Box>(null);
  const [open, setOpen] = useState(false);
  const close = () => { setOpen(false); anchor.current?.focus(); };
  const said = value ? sayDate(value, locale) : 'Choose a date';
  return (
    <Field id={id} label={label} help={help} error={error} required={required} disabled={disabled}>
      <Press role="button" name="select" disabled={disabled} label={`${label}${required ? ', required' : ''}: ${said}`} ref={join(anchor, ref)} testID={testID} onPress={() => setOpen(!open)}
        aria={{ ...aria, 'aria-expanded': open, ...web({ 'aria-haspopup': 'dialog' }) }}
        style={[styles.control, { backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.borderField }]}>
        <Text style={[styles.value, { color: value ? theme.text : theme.textMuted }]}>{said}</Text>
        <Icon name="calendar" color={theme.text} />
      </Press>
      {open && (
        <Popup anchor={anchor} role="dialog" label={label} onClose={() => setOpen(false)}>
          <Calendar label={label} value={value} locale={locale} min={min} max={max} firstDay={firstDay} autoFocus onChange={(date) => { onChange(date); close(); }} />
        </Popup>
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  control: { minHeight: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, paddingHorizontal: size.spaceMd, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: size.spaceSm },
  value: { fontSize: size.fontBody },
});
