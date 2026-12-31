import { StyleSheet, Text } from 'react-native';

/** Words for screen readers only. With `live`, they are read out when they change; keep it on the page, also while empty. */
export const Spoken = ({ children, live = false }: { children?: string; live?: boolean }) => (
  <Text role={live ? 'status' : undefined} accessibilityLiveRegion={live ? 'polite' : 'none'} style={styles.hidden}>{children}</Text>
);

const styles = StyleSheet.create({ hidden: { position: 'absolute', width: 1, height: 1, margin: -1, overflow: 'hidden', opacity: 0.01 } });
