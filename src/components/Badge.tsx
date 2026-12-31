import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Shared } from '../focus';
import { part, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon } from './Icon';
import type { Tone } from './Notice';

export type BadgeProps = { /** A word or a number. It must make sense without the color. */ text: string; tone?: Tone };

export function Badge({ text, tone = 'info' }: BadgeProps) {
  const theme = useTheme();
  const loud = tone === 'danger';
  return (
    <View style={[styles.badge, { backgroundColor: loud ? theme.danger : theme.surfaceSubtle, borderColor: loud ? theme.danger : theme.borderField }]} {...part('badge', { tone })}>
      <Text style={[styles.small, { color: loud ? theme.onDanger : theme.text }]}>{text}</Text>
    </View>
  );
}

export type TagProps = Shared & { label: string; onRemove?: () => void };

/** A label someone chose, such as a filter, that can be taken off again. */
export function Tag({ label, onRemove, ref, testID }: TagProps) {
  const theme = useTheme();
  return (
    <View style={[styles.tag, { backgroundColor: theme.surfaceSubtle, borderColor: theme.borderField }]} {...part('tag')}>
      <Text style={[styles.small, { color: theme.text }]}>{label}</Text>
      {onRemove && <Press ref={ref} testID={testID} role="button" name="remove" label={`Remove ${label}`} onPress={onRemove} ringStyle={styles.ring} style={styles.remove}><Icon name="close" color={theme.text} /></Press>}
    </View>
  );
}

export type TagGroupProps = { /** What the tags are, for screen readers. */ label: string; tags: string[]; onRemove: (tag: string) => void };

/** Tags that can be taken off. The focus then goes to the next one, not back to the top of the page. */
export function TagGroup({ label, tags, onRemove }: TagGroupProps) {
  const buttons = useRef<(Box | null)[]>([]);
  const go = useRef<number>(undefined);
  useEffect(() => {
    if (go.current !== undefined) buttons.current[Math.min(go.current, tags.length - 1)]?.focus();
    go.current = undefined;
  }, [tags]);
  return (
    <View role="list" aria-label={label} style={styles.group}>
      {tags.map((tag, i) => <View key={tag} role="listitem"><Tag label={tag} ref={(element) => { buttons.current[i] = element; }} onRemove={() => { go.current = i; onRemove(tag); }} /></View>)}
    </View>
  );
}

export type AvatarProps = { name: string; uri?: string };

/** A picture of someone, or the first letters of their name if there is no picture or it does not load. */
export function Avatar({ name, uri }: AvatarProps) {
  const theme = useTheme();
  const [failed, setFailed] = useState<string>();
  const words = name.trim().split(/\s+/), letters = [words[0], words.length > 1 ? words.at(-1) : ''].map((w) => [...(w ?? '')][0] ?? '').join('').toUpperCase();
  return (
    <View role="img" aria-label={name} style={[styles.avatar, { backgroundColor: theme.accent }]} {...part('avatar')}>
      {uri && uri !== failed ? <Image source={{ uri }} onError={() => setFailed(uri)} style={styles.picture} /> : <Text aria-hidden style={[styles.letters, { color: theme.onAccent }]}>{letters}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderRadius: size.radius, borderWidth: size.border, paddingHorizontal: size.spaceSm + 2, paddingVertical: 3 },
  small: { fontSize: size.fontSmall, fontWeight: '600' },
  tag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', minHeight: 36, borderRadius: size.radius, borderWidth: size.border, paddingLeft: size.spaceMd, paddingRight: size.spaceSm },
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: size.spaceSm },
  ring: { padding: 0 },
  remove: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  picture: { width: '100%', height: '100%' },
  letters: { fontSize: size.fontBody, fontWeight: '700' },
});
