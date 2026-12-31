import { Linking, Platform, StyleSheet, Text } from 'react-native';
import type { Shared } from '../focus';
import { web } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';

export type LinkProps = Shared & { label: string; href: string; /** The page that is open now. */ current?: boolean };

/** Goes somewhere. For something that happens on this page, use a Button. */
export function Link({ label, href, current = false, ref, testID }: LinkProps) {
  const theme = useTheme();
  return (
    <Press ref={ref} testID={testID} role="link" name="link" style={styles.link} onPress={() => { if (Platform.OS !== 'web') Linking.openURL(href); }} aria={web({ href, 'aria-current': current ? 'page' : undefined })} ringStyle={styles.ring}>
      <Text style={[styles.text, { color: current ? theme.text : theme.accent }, current && styles.current]}>{label}</Text>
    </Press>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 24, justifyContent: 'center' },        // the smallest size WCAG 2.2 allows
  ring: { alignSelf: 'flex-start' },
  text: { fontSize: size.fontBody, fontWeight: '600', textDecorationLine: 'underline' },
  current: { textDecorationLine: 'none' },
});
