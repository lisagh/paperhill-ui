import { useRef, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { join, type Shared } from '../focus';
import { Popup } from '../Layer';
import { moveTo } from '../moveTo';
import { web, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { useTypeahead } from '../typeahead';
import { Field, useField, type FieldText } from './Field';
import { Icon } from './Icon';
import { OptionList } from './OptionList';
import { useChoice, type RadioGroupProps } from './RadioGroup';

export type SelectProps = FieldText & Shared & Pick<RadioGroupProps, 'options' | 'value' | 'defaultValue' | 'onChange'>;

/** Opens a list of choices. Typing goes to the choice that starts with those letters. */
export function Select(props: SelectProps) {
  const { label, help, error, required, disabled = false, options, ref, testID } = props;
  const [value, onChange] = useChoice(props);
  const find = useTypeahead(options);
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error, required });
  const anchor = useRef<Box>(null);
  const [open, setOpen] = useState(false);
  const chosen = options.findIndex((o) => o.value === value);
  const [active, setActive] = useState(0);

  const show = () => { setActive(chosen >= 0 ? chosen : options.findIndex((o) => !o.disabled)); setOpen(true); };
  const pick = (option: RadioGroupProps['options'][number] | undefined) => { if (option && !option.disabled) { onChange(option.value); setOpen(false); } };
  const onKey = (key: string) => {
    if (!open) { const at = find(key, chosen); if (at === undefined && key !== 'ArrowDown' && key !== 'ArrowUp') return false; show(); if (at !== undefined) setActive(at); return true; }
    if (key === 'Escape') { setOpen(false); return true; }
    if (key === 'Tab') { setOpen(false); return false; }
    const next = moveTo(key, active, options.map((o) => o.disabled), 'column') ?? find(key, active);
    if (next === undefined && (key === 'Enter' || key === ' ')) { pick(options[active]); return true; }
    if (next === undefined) return false;
    setActive(next);
    return true;
  };

  return (
    <Field id={id} label={label} help={help} error={error} required={required} disabled={disabled}>
      <Press
        role="combobox"
        name="select"
        disabled={disabled}
        ref={join(anchor, ref)}
        testID={testID}
        onPress={() => (open ? setOpen(false) : show())}
        onKey={onKey}
        label={label}
        aria={{ ...aria, 'aria-valuetext': Platform.OS === 'web' ? undefined : options[chosen]?.label, 'aria-expanded': open, ...web({ 'aria-haspopup': 'listbox', 'aria-controls': open ? `${id}-list` : undefined, 'aria-activedescendant': open ? `${id}-list-${active}` : undefined }) }}
        style={[styles.control, { backgroundColor: theme.surface, borderColor: error ? theme.danger : theme.borderField }]}
      >
        <Text style={[styles.value, { color: chosen >= 0 ? theme.text : theme.textMuted }]}>{options[chosen]?.label ?? 'Choose one'}</Text>
        <Icon name="down" color={theme.text} />
      </Press>
      {open && (
        <Popup anchor={anchor} matchWidth onClose={() => setOpen(false)}>
          <OptionList id={`${id}-list`} label={label} options={options} value={value} active={active} onPick={pick} />
        </Popup>
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  control: { minHeight: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, paddingHorizontal: size.spaceMd, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: size.spaceSm },
  value: { fontSize: size.fontBody, flexShrink: 1 },
});
