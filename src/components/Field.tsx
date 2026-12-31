import { useEffect, useId, type ReactNode } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';

export type FieldText = {
  /** Always visible. */
  label: string;
  help?: string;
  /** When set, the field is marked invalid and this text replaces `help`. */
  error?: string;
  disabled?: boolean;
  /** Adds the word to the label, and tells screen readers. */
  required?: boolean;
};

/** The ids and states that tie a control to its label and message. */
export function useField({ label, help, error, required }: FieldText) {
  const id = useId();
  // Android announces the live region below and browsers announce role="alert". iOS has neither.
  useEffect(() => {
    if (error && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(`${label}: ${error}`);
  }, [error, label]);
  const message = error ?? help;
  return {
    id,
    aria: Platform.OS === 'web'
      ? { id, 'aria-required': required || undefined, 'aria-invalid': Boolean(error), 'aria-describedby': message ? `${id}-message` : undefined }
      : { accessibilityHint: message },
  };
}

/** The label above a control and the help or error text below it. */
export function Field({ id, label, help, error, disabled, required, children }: FieldText & { id: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={disabled && styles.disabled}>
      {/* Pressing the label goes to the control, as with the browser's own label. */}
      <Text nativeID={`${id}-label`} style={[styles.label, { color: theme.text }]} aria-hidden onPress={() => { if (Platform.OS === 'web' && !disabled) document.getElementById(id)?.focus(); }}>{label}{required && ' (required)'}</Text>
      {children}
      <Message id={id} help={help} error={error} />
    </View>
  );
}

export function Message({ id, help, error }: { id: string; help?: string; error?: string }) {
  const theme = useTheme();
  if (!error && !help) return null;
  return (
    <Text
      nativeID={`${id}-message`}
      role={error ? 'alert' : undefined}
      accessibilityLiveRegion={error ? 'polite' : 'none'}
      style={[styles.message, { color: error ? theme.danger : theme.textMuted }]}
    >
      {/* The word, not only the color, says this is an error. */}
      {error ? `Error: ${error}` : help}
    </Text>
  );
}

const inset = size.focusRing * 2;

const styles = StyleSheet.create({
  label: { alignSelf: 'flex-start', cursor: 'auto', fontSize: size.fontSmall, fontWeight: '600', marginLeft: inset },
  message: { fontSize: size.fontSmall, marginLeft: inset },
  disabled: { opacity: 0.5 },
});
