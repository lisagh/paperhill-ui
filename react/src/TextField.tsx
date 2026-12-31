import { forwardRef, useEffect, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { useValue } from '../../src/useValue';
import { IconButton } from './Button';
import { Field, useField, type FieldText } from './Field';
import { Spoken } from './Spoken';

/** There is no placeholder: it disappears as soon as someone types. */
type Native<T> = Omit<T, keyof FieldText | 'placeholder' | 'value' | 'defaultValue' | 'onChange'>;
type Text = FieldText & { value?: string; defaultValue?: string; onChange?: (value: string) => void };

export type TextFieldProps = Text & Native<InputHTMLAttributes<HTMLInputElement>>;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField({ label, help, error, className, id: given, onChange, ...input }, ref) {
  const { id, aria } = useField({ help, error }, given);
  return (
    <Field id={id} label={label} help={help} error={error} required={input.required} disabled={input.disabled} className={className}>
      <input {...input} {...aria} ref={ref} className="ph-input" onChange={(event) => onChange?.(event.target.value)} />
    </Field>
  );
});

export type TextAreaProps = Text & Native<TextareaHTMLAttributes<HTMLTextAreaElement>>;

/** A TextField for more than one line. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ label, help, error, className, id: given, onChange, rows = 4, ...input }, ref) {
  const { id, aria } = useField({ help, error }, given);
  return (
    <Field id={id} label={label} help={help} error={error} required={input.required} disabled={input.disabled} className={className}>
      <textarea {...input} {...aria} rows={rows} ref={ref} className="ph-input" onChange={(event) => onChange?.(event.target.value)} />
    </Field>
  );
});

export type SearchFieldProps = Omit<TextFieldProps, 'type'> & { onSearch: (value: string) => void };

/** The Enter key and the button both search. */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(props, ref) {
  const { onSearch, onKeyDown, className, value: _value, defaultValue, onChange, ...field } = props;
  const [value, change] = useValue('value' in props, props.value ?? '', defaultValue ?? '', onChange);
  return (
    <div role="search" className={className ? `ph-search ${className}` : 'ph-search'}>
      <TextField autoCapitalize="none" autoComplete="off" enterKeyHint="search" {...field} ref={ref} type="search" value={value} onChange={change}
        onKeyDown={(event) => { onKeyDown?.(event); if (event.key === 'Enter' && !event.nativeEvent.isComposing && !event.defaultPrevented) { event.preventDefault(); onSearch(value); } }} />
      <IconButton label={`Search: ${field.label}`} icon="search" variant="primary" disabled={field.disabled} onClick={() => onSearch(value)} />
    </div>
  );
});

export type NumberFieldProps = FieldText & Omit<Native<InputHTMLAttributes<HTMLInputElement>>, 'min' | 'max' | 'step' | 'type'> & {
  /** Leave it out to let the field remember for itself, starting from `defaultValue`. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
};

/** Type a number, press the buttons, or use the up and down arrow keys. */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(props, ref) {
  const { label, help, error, className, id: given, min = -Infinity, max = Infinity, step = 1, value: _value, defaultValue, onChange, onBlur, onKeyDown, ...input } = props;
  const [value, change] = useValue('value' in props, props.value ?? 0, defaultValue ?? 0, onChange);
  const [said, setSaid] = useState<string>();
  const { id, aria } = useField({ help, error }, given);
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);

  const inside = (next: number) => Number(Math.min(max, Math.max(min, next)).toFixed(6));
  const set = (next: number) => { const clean = inside(next); setText(String(clean)); if (clean !== value) change(clean); return clean; };
  // What was typed counts when the person leaves the field, so "1" on the way to "12" is not corrected.
  const typed = () => (text.trim() === '' || Number.isNaN(Number(text)) ? value : Number(text));
  /** A change that was not typed has to be read out. */
  const by = (steps: number) => setSaid(String(set(typed() + steps * step)));

  return (
    <Field id={id} label={label} help={help} error={error} required={input.required} disabled={input.disabled} className={className}>
      <div className="ph-number">
        <IconButton label={`Decrease ${label}`} icon="minus" disabled={input.disabled || value <= min} onClick={() => by(-1)} />
        {/* Not role="spinbutton": VoiceOver cannot move to one that is also a text box (React Aria leaves it out too). */}
        <input autoComplete="off" inputMode="decimal" {...input} {...aria} ref={ref} type="text" className="ph-input" aria-roledescription="number field" value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={(event) => { set(typed()); onBlur?.(event); }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key];
            if (event.key === 'Enter') set(typed());
            if (!steps || event.defaultPrevented) return;
            event.preventDefault();
            by(steps);
          }} />
        <IconButton label={`Increase ${label}`} icon="plus" disabled={input.disabled || value >= max} onClick={() => by(1)} />
        <Spoken live>{said}</Spoken>
      </div>
    </Field>
  );
});
