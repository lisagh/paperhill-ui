import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { join, useFocus, type Shared } from '../focus';
import { useTheme } from '../theme';
import { noOutline } from '../noOutline';
import { size } from '../tokens.generated';

export type ButtonProps = Shared & {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  /** Shows a spinner and ignores presses. The label stays, so the button keeps its name and width. */
  loading?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled = false, loading = false, ref, testID }: ButtonProps) {
  const theme = useTheme();
  const inactive = disabled || loading;
  const { element, off, ring, onFocus, onBlur } = useFocus(inactive);

  const fill = { primary: theme.accent, secondary: theme.surfaceSubtle, danger: theme.danger }[variant];
  const ink = { primary: theme.onAccent, secondary: theme.text, danger: theme.onDanger }[variant];
  const edge = variant === 'secondary' ? theme.borderField : fill;

  return (
    <View style={[styles.ring, { borderColor: ring ? theme.focus : 'transparent' }]}>
      <Pressable
        ref={join(element, ref)}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: off, busy: loading }}
        aria-busy={loading}
        disabled={off}
        onPress={() => { if (!inactive) onPress(); }}
        onFocus={onFocus}
        onBlur={onBlur}
        style={({ pressed }) => [
          styles.button,
          noOutline,
          { backgroundColor: fill, borderColor: edge },
          pressed && !inactive && variant === 'primary' && { backgroundColor: theme.accentPressed, borderColor: theme.accentPressed },
          pressed && !inactive && variant !== 'primary' && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        {loading && <ActivityIndicator color={ink} style={styles.spinner} aria-hidden />}
        <Text style={[styles.label, { color: ink }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // The ring always takes up space, so nothing moves when focus arrives.
  ring: { borderWidth: size.focusRing, borderRadius: size.radius + size.focusRing * 2, padding: size.focusRing },
  button: {
    minHeight: size.controlHeight,
    borderRadius: size.radius,
    borderWidth: size.border,
    paddingHorizontal: size.spaceLg,
    paddingVertical: size.spaceSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.5 },
  spinner: { marginRight: size.spaceSm },
  label: { fontSize: size.fontBody, fontWeight: '600', textAlign: 'center' },
});
