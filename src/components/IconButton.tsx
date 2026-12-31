import { StyleSheet } from 'react-native';
import type { Shared } from '../focus';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon, type IconName } from './Icon';

export type IconButtonProps = Shared & {
  /** Not shown, but read by screen readers. Say what it does, not what the picture is. */
  label: string;
  icon: IconName;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
};

export function IconButton({ label, icon, onPress, variant = 'secondary', disabled, ref, testID }: IconButtonProps) {
  const theme = useTheme();
  const primary = variant === 'primary';
  return (
    <Press ref={ref} testID={testID} role="button" label={label} disabled={disabled} onPress={onPress} ringStyle={styles.ring}
      style={[styles.button, { backgroundColor: primary ? theme.accent : theme.surfaceSubtle, borderColor: primary ? theme.accent : theme.borderField }, disabled && styles.disabled]}>
      <Icon name={icon} color={primary ? theme.onAccent : theme.text} />
    </Press>
  );
}

const styles = StyleSheet.create({
  ring: { alignSelf: 'flex-start' },
  button: { width: size.controlHeight, height: size.controlHeight, borderRadius: size.radius, borderWidth: size.border, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.5 },
});
