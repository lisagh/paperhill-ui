import { useRef, useState, type ComponentRef, type Ref } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { Popup } from '../Layer';
import { moveTo } from '../moveTo';
import { noOutline } from '../noOutline';
import { web, type Box } from '../part';
import { Spoken } from '../Spoken';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Field, useField } from './Field';
import { OptionList } from './OptionList';
import { useChoice, type Option } from './RadioGroup';
import type { SelectProps } from './Select';

export type ComboboxProps = Omit<SelectProps, 'ref'> & { ref?: Ref<ComponentRef<typeof TextInput>> };

/** A Select you can type into, for long lists. Text that matches no choice goes back to the last choice. */
export function Combobox(props: ComboboxProps) {
  const { label, help, error, required, disabled = false, options, ref, testID } = props;
  const [value, onChange] = useChoice(props);
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error, required });
  const anchor = useRef<Box>(null);
  const [focused, setFocused] = useState(false);
  const [typed, setTyped] = useState<string>();          // undefined: show the chosen option
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const found = typed ? options.filter((o) => o.label.toLowerCase().includes(typed.trim().toLowerCase())) : options;

  const close = () => { setOpen(false); setActive(-1); };
  const pick = (option: Option | undefined) => { if (!option || option.disabled) return; onChange(option.value); setTyped(undefined); close(); };
  const list = <OptionList id={`${id}-list`} label={label} options={found} value={value} active={active} onPick={pick} />;

  return (
    <Field id={id} label={label} help={help} error={error} required={required} disabled={disabled}>
      <View ref={anchor} style={[styles.ring, { borderColor: focused ? theme.focus : 'transparent' }]}>
        <TextInput
          ref={ref}
          testID={testID}
          value={typed ?? options.find((o) => o.value === value)?.label ?? ''}
          onChangeText={(text) => { setTyped(text); setOpen(true); setActive(-1); }}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); if (Platform.OS === 'web') { setTyped(undefined); close(); } }}
          editable={!disabled}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={label}
          {...aria}
          {...web({
            role: 'combobox', autoComplete: 'off', 'aria-autocomplete': 'list', 'aria-expanded': open && found.length > 0,
            'aria-controls': open && found.length ? `${id}-list` : undefined, 'aria-activedescendant': open && active >= 0 ? `${id}-list-${active}` : undefined,
            onClick: () => setOpen(true),
            // react-native-web calls this when a key goes down, with the browser's event.
            onKeyPress: (event: { key: string; preventDefault: () => void; stopPropagation: () => void }) => {
              const used = () => { event.preventDefault(); event.stopPropagation(); };
              if (event.key === 'Escape' && open) { used(); setTyped(undefined); close(); }
              else if (event.key === 'Enter' && open && active >= 0) { used(); pick(found[active]); }
              else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { used(); setOpen(true); setActive(moveTo(event.key, active < 0 && event.key === 'ArrowUp' ? 0 : active, found.map((o) => o.disabled), 'column') ?? -1); }
            },
          })}
          style={[styles.input, noOutline, { color: theme.text, backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.borderField }]}
        />
      </View>
      {/* Sighted people see the list get shorter. This says it. */}
      <Spoken live>{open && typed ? (found.length ? `${found.length} ${found.length === 1 ? 'choice' : 'choices'}` : 'Nothing found.') : ''}</Spoken>
      {open && (Platform.OS === 'web' ? <Popup anchor={anchor} matchWidth onClose={close}>{list}</Popup> : list)}
    </Field>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: size.focusRing, borderRadius: size.radius + size.focusRing * 2, padding: size.focusRing },
  input: { minHeight: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, paddingHorizontal: size.spaceMd, fontSize: size.fontBody },
});
