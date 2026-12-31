import { useRef, useState } from 'react';
import { StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { join, type Shared } from '../focus';
import { noOutline } from '../noOutline';
import { part, web, type Box } from '../part';
import { useTheme } from '../theme';
import { useValue } from '../useValue';
import { size } from '../tokens.generated';
import { Field, useField, type FieldText } from './Field';

export type SliderProps = Omit<FieldText, 'required'> & Shared & {
  /** Leave it out to let the slider remember for itself, starting from `defaultValue`. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** How to show and say the value, for example (v) => `${v}%`. */
  format?: (value: number) => string;
};

export function Slider(props: SliderProps) {
  const { label, help, error, disabled = false, min = 0, max = 100, step = 1, format = String, ref, testID } = props;
  const [value, onChange] = useValue('value' in props, props.value ?? min, props.defaultValue ?? min, props.onChange);
  const theme = useTheme();
  const { id, aria } = useField({ label, help, error });
  const [focused, setFocused] = useState(false);
  const track = useRef<Box>(null);
  const [width, setWidth] = useState(0);
  const share = (Math.min(max, Math.max(min, value)) - min) / (max - min);

  const set = (next: number) => {
    const snapped = min + Math.round((next - min) / step) * step;
    const clean = Number(Math.min(max, Math.max(min, snapped)).toFixed(6));
    if (clean !== value) onChange(clean);
  };
  const drag = (event: GestureResponderEvent) => { if (width) set(min + ((event.nativeEvent.locationX - knob / 2) / (width - knob)) * (max - min)); };
  const big = Math.max(step, (max - min) / 10);
  const keys: Record<string, number> = { ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step, PageUp: value + big, PageDown: value - big, Home: min, End: max };

  return (
    <Field id={id} label={label} help={help} error={error} disabled={disabled}>
      <View style={[styles.ring, { borderColor: focused ? theme.focus : 'transparent' }]}>
        <View
          ref={join(track, ref)}
          testID={testID}
          role="slider"
          aria-label={label}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={format(value)}
          aria-disabled={disabled}
          accessible
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => set(value + (event.nativeEvent.actionName === 'increment' ? step : -step))}
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => !disabled}
          onMoveShouldSetResponder={() => !disabled}
          onResponderTerminationRequest={() => false}
          onResponderGrant={(event) => { track.current?.focus(); drag(event); }}
          onResponderMove={drag}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...aria}
          {...web({
            tabIndex: disabled ? -1 : 0,
            onKeyDown: (event: { key: string; shiftKey: boolean; preventDefault: () => void }) => {
              // Shift makes an arrow key take a big step.
              const next = event.shiftKey && event.key.startsWith('Arrow') ? value + big * Math.sign(keys[event.key]! - value) : keys[event.key];
              if (next === undefined || disabled) return;
              event.preventDefault();
              set(next);
            },
          })}
          style={[styles.area, noOutline]}
          {...part('slider')}
        >
          <View style={[styles.slot, { backgroundColor: theme.surfaceSubtle, borderColor: theme.borderField }]} {...part('slot')} />
          <View style={[styles.fill, { width: `${share * 100}%`, backgroundColor: theme.accent }]} {...part('fill')} />
          <View style={[styles.knobLane]}><View style={[styles.knob, { left: `${share * 100}%`, backgroundColor: theme.accent, borderColor: theme.surface }]} {...part('knob')} /></View>
        </View>
      </View>
      <Text aria-hidden style={[styles.value, { color: theme.text }]}>{format(value)}</Text>
    </Field>
  );
}

const knob = 26;

const styles = StyleSheet.create({
  ring: { borderWidth: size.focusRing, borderRadius: size.radius + size.focusRing * 2, padding: size.focusRing },
  // A finger that moves up or down scrolls the page; sideways it moves the slider.
  area: { ...({ touchAction: 'pan-y' } as object), height: 44, justifyContent: 'center' },
  slot: { height: 10, borderRadius: 5, borderWidth: size.border, pointerEvents: 'none' },
  fill: { position: 'absolute', left: 0, height: 10, borderRadius: 5, pointerEvents: 'none' },
  knobLane: { position: 'absolute', left: 0, right: knob, top: 9, height: knob, pointerEvents: 'none' },
  knob: { position: 'absolute', width: knob, height: knob, borderRadius: knob / 2, borderWidth: size.border * 2 },
  value: { position: 'absolute', right: size.focusRing * 2, top: 0, fontSize: size.fontSmall, fontWeight: '600' },
});
