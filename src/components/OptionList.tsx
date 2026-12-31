import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { part, web, type Box } from '../part';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon } from './Icon';
import type { Option } from './RadioGroup';

type Props = { id: string; label: string; options: Option[]; value?: string; active: number; onPick: (option: Option) => void; empty?: string };

/** The list that Select and Combobox open. The keyboard stays on the control, which points at the active option. */
export function OptionList({ id, label, options, value, active, onPick, empty = 'Nothing found.' }: Props) {
  const theme = useTheme();
  const current = useRef<Box>(null);
  useEffect(() => { (current.current as unknown as HTMLElement | null)?.scrollIntoView?.({ block: 'nearest' }); }, [active]);
  if (!options.length) return <Text style={[styles.empty, { color: theme.textMuted }]}>{empty}</Text>;
  return (
    <View id={id} role={'listbox' as 'list'} aria-label={label}>
      {options.map((option, i) => (
        <Pressable
          key={option.value}
          ref={i === active ? current : undefined}
          id={`${id}-${i}`}
          role="option"
          aria-selected={option.value === value}
          disabled={option.disabled}
          onPress={() => onPick(option)}
          {...web({ tabIndex: -1, onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault() })}
          style={[styles.option, i === active && { backgroundColor: theme.surfaceSubtle, borderColor: theme.focus }, option.disabled && styles.disabled]}
          {...part('option', { active: i === active ? '' : undefined })}
        >
          <Text style={[styles.text, { color: theme.text }, option.value === value && styles.chosen]}>{option.label}</Text>
          {option.value === value && <Icon name="check" color={theme.text} />}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  option: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: size.spaceMd, paddingHorizontal: size.spaceMd, borderRadius: size.radius / 2, borderWidth: size.border * 2, borderColor: 'transparent' },
  text: { fontSize: size.fontBody },
  chosen: { fontWeight: '600' },
  disabled: { opacity: 0.5 },
  empty: { padding: size.spaceMd, fontSize: size.fontBody },
});
