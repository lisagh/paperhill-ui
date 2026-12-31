import { StyleSheet, View } from 'react-native';
import { part } from '../part';

export type IconName = 'check' | 'minus' | 'plus' | 'close' | 'up' | 'down' | 'left' | 'right' | 'search' | 'calendar' | 'info' | 'alert' | 'more';

/** A small sign drawn with plain boxes, so it needs no icon font and no picture. The control around it gives the name. */
export function Icon({ name, color }: { name: IconName; color: string }) {
  const bar = (width: number, height: number, more?: object) => <View style={[styles.bar, { width, height, backgroundColor: color, left: 9 - width / 2, top: 9 - height / 2 }, more]} />;
  const corner = (rotate: string, dx = 0, dy = 0) => <View style={[styles.bar, styles.corner, { borderColor: color, left: 5 + dx, top: 5 + dy, transform: [{ rotate }] }]} />;
  return (
    <View style={styles.box} aria-hidden {...part('icon')}>
      {name === 'check' && <View style={[styles.bar, styles.check, { borderColor: color }]} />}
      {name === 'minus' && bar(12, 2.5)}
      {name === 'plus' && <>{bar(12, 2.5)}{bar(2.5, 12)}</>}
      {name === 'close' && <>{bar(15, 2.5, turn('45deg'))}{bar(15, 2.5, turn('-45deg'))}</>}
      {name === 'down' && corner('45deg', 0, -2)}
      {name === 'up' && corner('225deg', 0, 2)}
      {name === 'left' && corner('135deg', 2)}
      {name === 'right' && corner('-45deg', -2)}
      {name === 'search' && <><View style={[styles.bar, styles.ring, { borderColor: color }]} />{bar(7, 2.5, { left: 10, top: 13, ...turn('45deg') })}</>}
      {name === 'calendar' && <><View style={[styles.bar, styles.page, { borderColor: color }]} />{bar(14, 3, { top: 5 })}{bar(4, 4, { left: 10, top: 10 })}</>}
      {name === 'info' && <>{bar(3, 3, { top: 2 })}{bar(3, 9, { top: 7 })}</>}
      {name === 'alert' && <>{bar(3, 9, { top: 2 })}{bar(3, 3, { top: 13 })}</>}
      {name === 'more' && <>{bar(3.5, 3.5, { left: 1 })}{bar(3.5, 3.5)}{bar(3.5, 3.5, { left: 13.5 })}</>}
    </View>
  );
}

const turn = (rotate: string) => ({ transform: [{ rotate }] });

const styles = StyleSheet.create({
  box: { width: 18, height: 18 },
  bar: { position: 'absolute', borderRadius: 1 },
  corner: { width: 8, height: 8, borderRightWidth: 2.5, borderBottomWidth: 2.5 },
  check: { left: 6, top: 1, width: 6, height: 12, borderRightWidth: 2.5, borderBottomWidth: 2.5, transform: [{ rotate: '45deg' }] },
  ring: { left: 1, top: 1, width: 12, height: 12, borderRadius: 6, borderWidth: 2.5 },
  page: { left: 2, top: 3, width: 14, height: 13, borderWidth: 2 },
});
