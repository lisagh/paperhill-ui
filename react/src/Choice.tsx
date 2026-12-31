import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes } from 'react';
import { useValue } from '../../src/useValue';
import { Field, Message, useField, type FieldText } from './Field';
import { Icon } from './Icon';
import { cx, join } from './util';

/* These are the browser's own checkboxes and radio buttons, with a drawing beside them. So the keys, the Tab order, forms
   and screen readers on phones work as everywhere else, and a form can be reset. */

type Native = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'defaultChecked' | 'onChange' | 'value'>;

export type CheckboxProps = Native & Pick<FieldText, 'help' | 'error'> & {
  label: string;
  /** Leave it out to let the checkbox remember for itself, starting from `defaultChecked`. */
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** Some, but not all, of the things below it are checked. */
  mixed?: boolean;
  /** What a form sends when it is checked. */
  value?: string;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, help, error, mixed = false, onChange, className, id: given, ...input }, ref) {
  const { id, aria } = useField({ help, error }, given);
  const box = useRef<HTMLInputElement>(null);
  // No attribute exists for this. The browser clears it on every click, so it is set again after every change.
  useEffect(() => { if (box.current) box.current.indeterminate = mixed; });
  return (
    <div className={cx('ph-field', className)}>
      <label className="ph-choice">
        <input {...input} {...aria} ref={join(box, ref)} type="checkbox" onChange={(event) => onChange?.(event.target.checked)} />
        <span className="ph-box"><Icon name={mixed ? 'minus' : 'check'} /></span>
        <span>{label}{input.required && <span aria-hidden="true"> (required)</span>}</span>
      </label>
      <Message id={id} help={help} error={error} />
    </div>
  );
});

export type SwitchProps = Native & {
  label: string;
  /** Leave it out to let the switch remember for itself, starting from `defaultOn`. */
  on?: boolean;
  defaultOn?: boolean;
  onChange?: (on: boolean) => void;
  /** What a form sends when it is on. */
  value?: string;
};

/** For a setting that takes effect at once. In a form that is sent later, use a Checkbox. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, on, defaultOn, onChange, className, ...input }, ref) {
  return (
    <label className={cx('ph-choice ph-switch', className)}>
      <span>{label}</span>
      <input {...input} ref={ref} type="checkbox" role="switch" checked={on} defaultChecked={defaultOn} onChange={(event) => onChange?.(event.target.checked)} />
      <span className="ph-track"><span className="ph-thumb" /></span>
    </label>
  );
});

export type Option = { value: string; label: string; disabled?: boolean };
export type RadioGroupProps = FieldText & {
  options: Option[];
  /** Leave it out to let the group remember for itself, starting from `defaultValue`. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** The name a form sends it under. */
  name?: string;
};

/** The chosen value of anything with options. */
export const useChoice = (props: Pick<RadioGroupProps, 'value' | 'defaultValue' | 'onChange'>) =>
  useValue<string | undefined>('value' in props, props.value, props.defaultValue, props.onChange as (value: string | undefined) => void);

function Radios({ segments, ...props }: RadioGroupProps & { segments: boolean }) {
  const { label, help, error, required, disabled, className, options } = props;
  const [value, change] = useChoice(props);
  const { id, aria } = useField({ help, error });
  const own = useId(), name = props.name ?? own;
  return (
    <Field id={id} kind="group" label={label} help={help} error={error} required={required} disabled={disabled} className={className}>
      <div role="radiogroup" aria-labelledby={`${id}-label`} aria-required={required || undefined} {...aria} className={segments ? 'ph-segments' : 'ph-radios'}>
        {options.map((option) => (
          <label key={option.value} className={segments ? 'ph-segment' : 'ph-choice'}>
            <input type="radio" name={name} value={option.value} checked={option.value === value} disabled={disabled || option.disabled} required={required} onChange={() => change(option.value)} />
            {!segments && <span className="ph-dot"><span className="ph-mark" /></span>}
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </Field>
  );
}

export const RadioGroup = (props: RadioGroupProps) => <Radios {...props} segments={false} />;

export type SegmentedControlProps = RadioGroupProps;

/** A RadioGroup in one row, for two to four short choices. */
export const SegmentedControl = (props: SegmentedControlProps) => <Radios {...props} segments />;

export type SliderProps = Omit<FieldText, 'required'> & Omit<Native, keyof FieldText | 'min' | 'max' | 'step'> & {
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

/** The browser's own range input, so it also works with the gestures of screen readers on phones. */
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(props, ref) {
  const { label, help, error, className, id: given, min = 0, max = 100, step = 1, format = String, value: _value, defaultValue, onChange, ...input } = props;
  const [value, change] = useValue('value' in props, props.value ?? min, defaultValue ?? min, onChange);
  const { id, aria } = useField({ help, error }, given);
  const share = max > min ? (Math.min(max, Math.max(min, value)) - min) / (max - min) : 0;
  return (
    <Field id={id} label={label} help={help} error={error} disabled={input.disabled} className={cx('ph-slider-field', className)}>
      <div className="ph-slider" style={{ '--share': share } as object}>
        <span className="ph-slot" /><span className="ph-slider-fill" />
        <input {...input} {...aria} ref={ref} type="range" min={min} max={max} step={step} value={value} aria-valuetext={format(value)} onChange={(event) => change(Number(event.target.value))} />
        <span className="ph-knob" />
      </div>
      <span className="ph-slider-value" aria-hidden="true">{format(value)}</span>
    </Field>
  );
});
