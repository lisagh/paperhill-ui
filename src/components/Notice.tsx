import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { part } from '../part';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon, type IconName } from './Icon';
import { IconButton } from './IconButton';

export type Tone = 'info' | 'success' | 'warning' | 'danger';
export type NoticeProps = { tone?: Tone; title: string; children?: ReactNode; onClose?: () => void };

export const toneIcon: Record<Tone, IconName> = { info: 'info', success: 'check', warning: 'alert', danger: 'alert' };
const toneWord: Record<Tone, string> = { info: 'Note', success: 'Done', warning: 'Warning', danger: 'Problem' };

/** A message that stays on the page. The sign and a word give the tone, so it never depends on color. */
export function Notice({ tone = 'info', title, children, onClose }: NoticeProps) {
  const theme = useTheme();
  const strong = tone === 'danger' ? theme.danger : theme.accent;
  return (
    <View role={tone === 'danger' ? 'alert' : 'status'} style={[styles.box, { backgroundColor: theme.surfaceSubtle, borderColor: strong }]} {...part('notice', { tone })}>
      <View style={[styles.sign, { backgroundColor: strong }]} {...part('sign')}><Icon name={toneIcon[tone]} color={tone === 'danger' ? theme.onDanger : theme.onAccent} /></View>
      <View style={styles.text}>
        <Text style={[styles.title, { color: theme.text }]}>{toneWord[tone]}: {title}</Text>
        {typeof children === 'string' ? <Text style={[styles.body, { color: theme.text }]}>{children}</Text> : children}
      </View>
      {onClose && <IconButton label={`Close: ${title}`} icon="close" onPress={onClose} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: size.spaceMd, padding: size.spaceMd, borderRadius: size.radius, borderWidth: size.border },
  sign: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
  title: { fontSize: size.fontBody, fontWeight: '700' },
  body: { fontSize: size.fontSmall },
});
