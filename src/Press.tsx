import type { ReactNode, Ref } from 'react';
import { Pressable, StyleSheet, View, type Role, type StyleProp, type ViewStyle } from 'react-native';
import { join, useFocus } from './focus';
import { noOutline } from './noOutline';
import { part, web, type Box } from './part';
import { useTheme } from './theme';
import { size } from './tokens.generated';

export type PressProps = {
  role: Role;
  onPress: () => void;
  /** Needed when the content has no text of its own. */
  label?: string;
  disabled?: boolean;
  id?: string;
  /** States, for example { 'aria-checked': true }. */
  aria?: Record<string, unknown>;
  /** False leaves it out of the Tab order, for items that are reached with arrow keys. */
  tabStop?: boolean;
  /** Return true for a key you used, and the browser will not act on it too. */
  onKey?: (key: string, shift: boolean) => boolean | void;
  ref?: Ref<Box>;
  testID?: string;
  /** The name for style sheets. Leave it out for something that should look like a button. */
  name?: string;
  style?: StyleProp<ViewStyle>;
  ringStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
};

type Key = { key: string; shiftKey: boolean; repeat?: boolean; ctrlKey?: boolean; metaKey?: boolean; preventDefault: () => void; stopPropagation: () => void };

/** Anything that can be pressed: one focus ring, one set of keys, and the states screen readers need. */
export function Press({ role, onPress, label, disabled = false, id, aria, tabStop, onKey, ref, testID, name, style, ringStyle, children }: PressProps) {
  const theme = useTheme();
  const { element, off, ring, onFocus, onBlur } = useFocus(disabled);
  // The browser and react-native-web already press buttons and links from the keyboard.
  const pressesItself = role === 'button' || role === 'link';
  // As in the browser, Enter does not change a checkbox or radio button.
  const keysThatPress = role === 'checkbox' || role === 'radio' ? [' '] : [' ', 'Enter'];

  const keys = web({
    onKeyDown: (event: Key) => {
      if (disabled || event.ctrlKey || event.metaKey) return;
      if (onKey?.(event.key, event.shiftKey)) { event.preventDefault(); event.stopPropagation(); return; }
      if (pressesItself || !keysThatPress.includes(event.key)) return;
      event.preventDefault();
      if (!event.repeat) onPress();
    },
  });

  return (
    <View style={[styles.ring, { borderColor: ring ? theme.focus : 'transparent' }, ringStyle]}>
      <Pressable
        ref={join(element, ref)}
        id={id}
        testID={testID}
        role={role}
        aria-label={label}
        disabled={off}
        onPress={(event) => {
          const type = (event as unknown as { type?: string } | undefined)?.type;
          if (disabled || (!pressesItself && type === 'keyup')) return;       // keys are handled above, when they go down
          onPress();
        }}
        onFocus={onFocus}
        onBlur={onBlur}
        {...(aria as object)}
        {...keys}
        {...(tabStop === undefined ? null : web({ tabIndex: tabStop && !disabled ? 0 : -1 }))}
        {...(name ? part(name) : null)}
        style={({ pressed }) => [style, noOutline, pressed && !disabled && styles.pressed]}
      >
        {children}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // The ring always takes up space, so nothing moves when focus arrives.
  ring: { borderWidth: size.focusRing, borderRadius: size.radius + size.focusRing * 2, padding: size.focusRing },
  pressed: { opacity: 0.8 },
});
