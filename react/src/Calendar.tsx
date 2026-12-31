import { forwardRef, useEffect, useRef, useState } from 'react';
import { useValue } from '../../src/useValue';
import { IconButton } from './Button';
import { addDays, addMonths, sayDate, today, weekdayOf } from './dates';
import { Field, useField, type FieldText } from './Field';
import { Icon } from './Icon';
import { Popup } from './Layer';
import { Press } from './Press';
import { Hidden } from './Select';
import { cx, join, takeFocus } from './util';

export type CalendarProps = {
  label: string;
  /** Plain text, like 2027-01-20. */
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

export function Calendar({ label, value, onChange, min = '0001-01-01', max = '9999-12-31', autoFocus = false, locale, firstDay = 0 }: CalendarProps) {
  const inside = (iso: string) => (iso < min ? min : iso > max ? max : iso);
  const [at, setAt] = useState(() => inside(value || today()));      // the day the arrow keys are on
  const move = useRef(autoFocus);
  const day = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (move.current) day.current?.focus(); move.current = false; }, [at]);

  const weekday = (iso: string) => (weekdayOf(iso) - firstDay + 7) % 7;
  const month = at.slice(0, 7), first = `${month}-01`, start = addDays(first, -weekday(first)), title = sayDate(first, locale, { month: 'long', year: 'numeric' }), now = today();
  const weeks = Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d))).filter((week) => week.some((d) => d.startsWith(month)));
  const go = (iso: string, focus = true) => { move.current = focus; setAt(inside(iso)); };
  const steps: Record<string, () => string> = {
    ArrowLeft: () => addDays(at, -1), ArrowRight: () => addDays(at, 1), ArrowUp: () => addDays(at, -7), ArrowDown: () => addDays(at, 7),
    Home: () => addDays(at, -weekday(at)), End: () => addDays(at, 6 - weekday(at)), PageUp: () => addMonths(at, -1), PageDown: () => addMonths(at, 1),
    'Shift PageUp': () => addMonths(at, -12), 'Shift PageDown': () => addMonths(at, 12),
  };

  return (
    <div role="group" aria-label={label} className="ph-calendar">
      <div className="ph-calendar-head">
        <IconButton label="Previous month" icon="left" disabled={addDays(first, -1) < min} onClick={() => go(addMonths(at, -1), false)} />
        <span aria-live="polite">{title}</span>
        <IconButton label="Next month" icon="right" disabled={addMonths(first, 1) > max} onClick={() => go(addMonths(at, 1), false)} />
      </div>
      <table role="grid" aria-label={title}>
        <thead><tr>{weeks[0]!.map((d) => <th key={d} scope="col" aria-label={sayDate(d, locale, { weekday: 'long' })}>{sayDate(d, locale, { weekday: 'short' }).slice(0, 2)}</th>)}</tr></thead>
        <tbody onKeyDown={(event) => { const next = (event.shiftKey && steps[`Shift ${event.key}`]) || steps[event.key]; if (next && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); go(next()); } }}>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((d) => {
                if (!d.startsWith(month)) return <td key={d} />;
                const on = d === value;
                return (
                  <td key={d} aria-selected={on}>
                    <Press ref={d === at ? day : undefined} className="ph-day" tabIndex={d === at ? 0 : -1} disabled={d < min || d > max} aria-pressed={on} aria-current={d === now ? 'date' : undefined}
                      aria-label={`${sayDate(d, locale, { dateStyle: 'full' })}${d === now ? ', today' : ''}${on ? ', chosen' : ''}`} onClick={() => { setAt(d); onChange(d); }}>{Number(d.slice(8))}</Press>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export type DatePickerProps = FieldText & Omit<CalendarProps, 'autoFocus' | 'value' | 'onChange'> & {
  /** Leave it out to let the field remember for itself, starting from `defaultValue`. */
  value?: string;
  defaultValue?: string;
  onChange?: (date: string) => void;
  id?: string;
  /** The name a form sends it under. */
  name?: string;
};

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(props, ref) {
  const { label, help, error, required, disabled = false, className, name, locale, min, max, firstDay } = props;
  const [value, change] = useValue<string | undefined>('value' in props, props.value, props.defaultValue, props.onChange as (date: string | undefined) => void);
  const { id, aria } = useField({ help, error }, props.id);
  const { 'aria-invalid': invalid, ...tied } = aria;            // a button cannot be invalid or required; its text and name say so
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const said = value ? sayDate(value, locale) : 'Choose a date';
  return (
    <Field id={id} kind="button" label={label} help={help} error={error} required={required} disabled={disabled} className={className}>
      <button {...tied} ref={join(anchor, ref)} type="button" className="ph-select" data-invalid={invalid} disabled={disabled} aria-label={`${label}${required ? ', required' : ''}: ${said}`} aria-haspopup="dialog" aria-expanded={open} onClick={(event) => { takeFocus(event); setOpen(!open); }}>
        <span className={cx(!value && 'ph-empty-value')}>{said}</span>
        <Icon name="calendar" />
      </button>
      <Hidden name={name} value={value} disabled={disabled} />
      {open && (
        <Popup anchor={anchor} role="dialog" label={label} onClose={() => setOpen(false)}>
          <Calendar label={label} value={value} locale={locale} min={min} max={max} firstDay={firstDay} autoFocus onChange={(date) => { change(date); setOpen(false); anchor.current?.focus(); }} />
        </Popup>
      )}
    </Field>
  );
});
