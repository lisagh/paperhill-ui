import { useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useTheme } from '../theme';
import { noOutline } from '../noOutline';
import { size } from '../tokens.generated';
import { Field, useField, type FieldText } from './Field';

/** There is no placeholder: it disappears as soon as someone types. */
export type TextFieldProps = Omit<TextInputProps, 'style' | 'placeholder' | 'accessibilityLabel' | 'editable'> & FieldText & { ref?: Ref<ComponentRef<typeof TextInput>> };

export function TextField({ label, help, error, required, disabled = false, onFocus, onBlur, ...input }: TextFieldProps) {
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error, required });
  const [focused, setFocused] = useState(false);

  return (
    <Field id={id} label={label} help={help} error={error} required={required} disabled={disabled}>
      <View style={[styles.ring, { borderColor: focused ? theme.focus : 'transparent' }]}>
        <TextInput
          {...input}
          {...aria}
          accessibilityLabel={label}
          accessibilityState={{ disabled }}
          editable={!disabled}
          onFocus={(event) => { setFocused(true); onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); onBlur?.(event); }}
          style={[
            styles.input,
            input.multiline && styles.area,
            noOutline,
            { color: theme.text, backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.borderField },
            error ? styles.invalid : null,
          ]}
        />
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: size.focusRing, borderRadius: size.radius + size.focusRing * 2, padding: size.focusRing },
  input: {
    minHeight: size.controlHeight,
    borderRadius: size.radius,
    borderWidth: size.border,
    paddingHorizontal: size.spaceMd,
    paddingVertical: size.spaceSm,
    fontSize: size.fontBody,
  },
  area: { textAlignVertical: 'top' },
  invalid: { borderWidth: size.border * 2 },
});
