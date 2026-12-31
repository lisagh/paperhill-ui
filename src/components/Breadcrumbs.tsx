import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { Icon } from './Icon';
import { Link } from './Link';

export type BreadcrumbsProps = { /** From the top page to this one. */ items: { label: string; href: string }[] };

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  const theme = useTheme();
  return (
    <View role="navigation" aria-label="Breadcrumbs">
      <View role="list" style={styles.row}>
        {items.map((item, i) => (
          <View key={item.href} role="listitem" style={styles.row}>
            {i > 0 && <Icon name="right" color={theme.textMuted} />}
            <Link {...item} current={i === items.length - 1} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' } });
