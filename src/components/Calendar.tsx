import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { part, web, type Box } from '../part';
import { Press } from '../Press';
import { useTheme } from '../theme';
import { size } from '../tokens.generated';
import { IconButton } from './IconButton';

export type CalendarProps = {
  label: string;
  /** Dates are plain text, like 2027-01-20, so no time zone can shift them by a day. */
  value: string | undefined;
  onChange: (date: string) => void;
  min?: string;
  max?: string;
  /** Moves the keyboard to the chosen day when it opens. */
  autoFocus?: boolean;
  locale?: string;
  /** 0 is Sunday, 1 is Monday. */
  firstDay?: 0 | 1;
};

const DAY = 86400000;
const read = (iso: string) => new Date(`${iso}T00:00:00Z`);
const write = (date: Date) => date.toISOString().slice(0, 10);
const today = () => { const d = new Date(); return write(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))); };
const addDays = (iso: string, n: number) => write(new Date(read(iso).getTime() + n * DAY));
/** The same day in another month, or that month's last day. */
const addMonths = (iso: string, n: number) => {
  const d = read(iso), last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0));
  return write(new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d.getUTCDate(), last.getUTCDate()))));
};
export const sayDate = (iso: string, locale = 'en-US', style: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) => new Intl.DateTimeFormat(locale, { ...style, timeZone: 'UTC' }).format(read(iso));

export function Calendar({ label, value, onChange, min = '0001-01-01', max = '9999-12-31', autoFocus = false, locale, firstDay = 0 }: CalendarProps) {
  const theme = useTheme();
  const inside = (iso: string) => (iso < min ? min : iso > max ? max : iso);
  const [at, setAt] = useState(() => inside(value ?? today()));      // the day the arrow keys are on
  const move = useRef(autoFocus);
  const day = useRef<Box | null>(null);
  useEffect(() => { if (move.current) day.current?.focus(); move.current = false; }, [at]);

  const weekday = (iso: string) => (read(iso).getUTCDay() - firstDay + 7) % 7;
  const month = at.slice(0, 7), first = `${month}-01`, start = addDays(first, -weekday(first));
  const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d))).filter((week) => week.some((d) => d.startsWith(month)));
  const go = (iso: string, focus = true) => { move.current = focus; setAt(inside(iso)); };
  const steps: Record<string, () => string> = {
    ArrowLeft: () => addDays(at, -1), ArrowRight: () => addDays(at, 1), ArrowUp: () => addDays(at, -7), ArrowDown: () => addDays(at, 7),
    Home: () => addDays(at, -weekday(at)), End: () => addDays(at, 6 - weekday(at)), PageUp: () => addMonths(at, -1), PageDown: () => addMonths(at, 1),
    'Shift PageUp': () => addMonths(at, -12), 'Shift PageDown': () => addMonths(at, 12),
  };

  return (
    <View role="group" aria-label={label} {...part('calendar')}>
      <View style={styles.head}>
        <IconButton label="Previous month" icon="left" disabled={addDays(first, -1) < min} onPress={() => go(addMonths(at, -1), false)} />
        <Text aria-live="polite" style={[styles.month, { color: theme.text }]}>{sayDate(first, locale, { month: 'long', year: 'numeric' })}</Text>
        <IconButton label="Next month" icon="right" disabled={addMonths(first, 1) > max} onPress={() => go(addMonths(at, 1), false)} />
      </View>
      <View role="grid" aria-label={sayDate(first, locale, { month: 'long', year: 'numeric' })}>
        <View role="row" style={styles.week}>
          {weeks[0]!.map((d) => <Text key={d} role="columnheader" aria-label={sayDate(d, locale, { weekday: 'long' })} style={[styles.weekday, { color: theme.textMuted }]}>{sayDate(d, locale, { weekday: 'short' }).slice(0, 2)}</Text>)}
        </View>
        {weeks.map((week) => (
          <View key={week[0]} role="row" style={styles.week}>
            {week.map((d) => {
              if (!d.startsWith(month)) return <View key={d} role={'gridcell' as 'cell'} style={styles.cell} />;
              const on = d === value;
              return (
                <View key={d} role={'gridcell' as 'cell'} aria-selected={on} style={styles.cell}>
                  <Press role="button" name="day" label={`${sayDate(d, locale, { dateStyle: 'full' })}${d === today() ? ', today' : ''}${on ? ', chosen' : ''}`} disabled={d < min || d > max} tabStop={d === at} aria={{ 'aria-pressed': on, ...web({ 'aria-current': d === today() ? 'date' : undefined }) }}
                    ref={d === at ? (element) => { day.current = element; } : undefined} onPress={() => { setAt(d); onChange(d); }} onKey={(key, shift) => { const next = (shift && steps[`Shift ${key}`]) || steps[key]; if (!next) return false; go(next()); return true; }}
                    ringStyle={styles.ring} style={[styles.day, on && { backgroundColor: theme.accent }, d === today() && !on && { borderColor: theme.borderField }, (d < min || d > max) && styles.disabled]}>
                    <Text style={[styles.number, { color: on ? theme.onAccent : theme.text }]}>{Number(d.slice(8))}</Text>
                  </Press>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { fontSize: size.fontBody, fontWeight: '700' },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { width: 42, textAlign: 'center', fontSize: size.fontSmall, fontWeight: '600', paddingVertical: size.spaceXs },
  cell: { width: 42, height: 42 },
  ring: { padding: 0 },
  day: { height: 36, borderRadius: size.radius, borderWidth: size.border, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  number: { fontSize: size.fontBody },
  disabled: { opacity: 0.4 },
});
