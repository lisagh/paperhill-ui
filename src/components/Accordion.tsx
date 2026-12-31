import { useId, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { part, web } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { Icon } from './Icon';

export type AccordionProps = { items: { title: string; content: ReactNode }[]; /** The places of the sections that are open at first. */ defaultOpen?: number[]; headingLevel?: 2 | 3 | 4 | 5 | 6 };

/** Sections that open and close. Several can be open at once, so nothing closes without being asked. */
export function Accordion({ items, headingLevel = 3, defaultOpen = [] }: AccordionProps) {
  const theme = useTheme();
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <View {...part('accordion')}>
      {items.map(({ title, content }, i) => {
        const on = open.includes(i);
        return (
          <View key={title} style={[styles.item, { borderColor: theme.borderSubtle }]}>
            <View role="heading" {...web({ 'aria-level': headingLevel })}>
              <Press role="button" name="fold" id={`${id}-${i}`} aria={{ 'aria-expanded': on, ...web({ 'aria-controls': on ? `${id}-${i}-panel` : undefined }) }} onPress={() => setOpen(on ? open.filter((n) => n !== i) : [...open, i])} style={styles.head}>
                <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
                <Icon name={on ? 'up' : 'down'} color={theme.text} />
              </Press>
            </View>
            {on && <View role="region" id={`${id}-${i}-panel`} aria-labelledby={`${id}-${i}`} style={styles.body} {...part('folded')}>{content}</View>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { borderBottomWidth: size.border },
  head: { minHeight: size.controlHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: size.spaceMd, paddingHorizontal: size.spaceMd },
  title: { fontSize: size.fontBody, fontWeight: '600', flexShrink: 1 },
  body: { paddingHorizontal: size.spaceLg, paddingBottom: size.spaceMd, paddingTop: size.spaceXs },
});
