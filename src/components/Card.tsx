import { useId, type ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';

export type CardProps = {
  /** Always visible. It is the card's heading, and the name screen readers give the card on the web. */
  title: string;
  /** The heading's place in the page outline. It does not change the look. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Sheets that show behind the card. */
  layers?: 0 | 1 | 2;
  /** A strip of the accent color along the top. */
  banner?: boolean;
  children: ReactNode;
};

/** Names a part for style sheets on the web, as data-card="…". Other platforms have no style sheets. */
const part = (name: string) => (Platform.OS === 'web' ? { dataSet: { card: name } } : null);

export function Card({ title, headingLevel = 2, layers = 1, banner = false, children }: CardProps) {
  const theme = useTheme();
  const id = useId();
  const sheets = [theme.accent, theme.borderField].slice(0, layers);

  return (
    <View role="region" aria-labelledby={`${id}-title`} style={{ marginRight: layers * step, marginBottom: layers * step }} {...part('root')}>
      {/* The furthest sheet first, so each one lies on the one before. */}
      {sheets.map((backgroundColor, i) => (
        <View key={i} aria-hidden style={[styles.sheet, { backgroundColor, transform: [{ translateX: step * (i + 1) }, { translateY: step * (i + 1) }] }]} {...part(`sheet-${i + 1}`)} />
      )).reverse()}
      <View style={[styles.face, { backgroundColor: theme.surface, borderColor: theme.borderSubtle }]} {...part('face')}>
        {banner && <View aria-hidden style={[styles.banner, { backgroundColor: theme.accent }]} {...part('banner')} />}
        <View style={styles.content} {...part('content')}>
          <Text role="heading" aria-level={headingLevel} nativeID={`${id}-title`} style={[styles.title, { color: theme.text }]}>{title}</Text>
          {children}
        </View>
      </View>
    </View>
  );
}

const step = size.spaceSm;

const styles = StyleSheet.create({
  sheet: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: size.radius },
  face: { borderWidth: size.border, borderRadius: size.radius, overflow: 'hidden' },
  banner: { height: size.spaceSm },
  content: { padding: size.spaceLg, gap: size.spaceMd },
  title: { fontSize: size.fontTitle, fontWeight: '700', marginHorizontal: size.focusRing * 2 },
});
