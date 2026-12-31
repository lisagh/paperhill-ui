import { useId, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Sheet } from '../Layer';
import { noOutline } from '../noOutline';
import { web } from '../part';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { IconButton } from './IconButton';

export type DialogProps = {
  open: boolean;
  title: string;
  /** Called by the close button, the Escape key, Android's back button and a click beside the dialog. */
  onClose: () => void;
  children: ReactNode;
  /** Buttons at the end. */
  actions?: ReactNode;
  /** For a question that needs an answer: read out at once, and a click beside it does not close it. */
  alert?: boolean;
};

/** Stops the page to ask or tell something. */
export const Dialog = (props: DialogProps) => (props.open ? <Content {...props} kind="dialog" /> : null);

/** A Dialog that comes from the side, for longer content such as filters or a menu of pages. */
export const Drawer = (props: DialogProps) => (props.open ? <Content {...props} kind="drawer" /> : null);

function Content({ title, onClose, children, actions, kind, alert = false }: DialogProps & { kind: 'dialog' | 'drawer' }) {
  const theme = useTheme();
  const id = useId();
  return (
    <Sheet kind={kind} labelledBy={id} describedBy={alert ? `${id}-body` : undefined} alert={alert} onClose={onClose}>
      <View style={styles.head}>
        <Text role="heading" aria-level={2} nativeID={id} {...web({ tabIndex: -1 })} style={[styles.title, noOutline, { color: theme.text }]}>{title}</Text>
        <IconButton label="Close" icon="close" onPress={onClose} />
      </View>
      <View nativeID={`${id}-body`} style={styles.body}>{children}</View>
      {actions && <View style={styles.actions}>{actions}</View>}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: size.spaceMd },
  title: { fontSize: size.fontTitle, fontWeight: '700', flexShrink: 1, marginLeft: size.focusRing * 2 },
  body: { paddingVertical: size.spaceMd, gap: size.spaceMd },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: size.spaceSm },
});
