import { useEffect, useState, type ComponentRef, type Ref } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { noOutline } from '../noOutline';
import { web } from '../part';
import { Spoken } from '../Spoken';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';
import { Field, useField, type FieldText } from './Field';
import { IconButton } from './IconButton';

export type NumberFieldProps = FieldText & {
  /** Leave it out to let the field remember for itself, starting from `defaultValue`. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ref?: Ref<ComponentRef<typeof TextInput>>;
  testID?: string;
};

/** Type a number, press the buttons, or use the up and down arrow keys. */
export function NumberField(props: NumberFieldProps) {
  const { label, help, error, required, disabled = false, min = -Infinity, max = Infinity, step = 1, ref, testID } = props;
  const [value, onChange] = useValue('value' in props, props.value ?? 0, props.defaultValue ?? 0, props.onChange);
  const [said, setSaid] = useState<string>();
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error, required });
  const [focused, setFocused] = useState(false);
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const set = (next: number) => {
    const clean = Number(Math.min(max, Math.max(min, next)).toFixed(6));
    setText(String(clean));
    if (clean !== value) onChange(clean);
  };
  // What was typed counts when the person leaves the field, so "1" on the way to "12" is not corrected.
  const typed = () => (text.trim() === '' || Number.isNaN(Number(text)) ? value : Number(text));
  /** A change that was not typed has to be read out. */
  const by = (steps: number) => {
    const next = Math.min(max, Math.max(min, typed() + steps * step));
    set(next);
    setSaid(String(Number(next.toFixed(6))));
  };

  return (
    <Field id={id} label={label} help={help} error={error} required={required} disabled={disabled}>
      <View style={styles.row}>
        <IconButton label={`Decrease ${label}`} icon="minus" disabled={disabled || value <= min} onPress={() => by(-1)} />
        <View style={[styles.ring, { borderColor: focused ? theme.focus : 'transparent' }]}>
          <TextInput
            ref={ref}
            testID={testID}
            value={text}
            onChangeText={setText}
            onFocus={() => setFocused(true)}
            onBlur={() => { setFocused(false); set(typed()); }}
            onSubmitEditing={() => set(typed())}
            inputMode="decimal"
            editable={!disabled}
            accessibilityLabel={label}
            {...aria}
            {...web({
              // Not role="spinbutton": VoiceOver cannot move to one that is also a text box (React Aria leaves it out too).
              'aria-roledescription': 'number field',
              autoComplete: 'off',
              // react-native-web calls this when a key goes down, with the browser's event.
              onKeyPress: (event: { key: string; preventDefault: () => void }) => {
                const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
                if (!steps) return;
                event.preventDefault();
                by(steps);
              },
            })}
            style={[styles.input, noOutline, { color: theme.text, backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.borderField }]}
          />
        </View>
        <IconButton label={`Increase ${label}`} icon="plus" disabled={disabled || value >= max} onPress={() => by(1)} />
        <Spoken live>{said}</Spoken>
      </View>
    </Field>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  ring: { borderWidth: size.focusRing, borderRadius: size.radius + size.focusRing * 2, padding: size.focusRing },
  input: { width: 84, minHeight: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, fontSize: size.fontBody, textAlign: 'center' },
});
