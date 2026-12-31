import { useId } from 'react';
import { useValue } from '../../src/useValue';
import { Field, useField, type FieldText } from './Field';

export type RatingProps = FieldText & {
  /** 0 is no answer yet. With `readOnly` it can be a part, such as 4.5. Leave it out to let it remember for itself, starting from `defaultValue`. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  /** Shows a rating instead of asking for one. */
  readOnly?: boolean;
  /** The name a form sends it under. */
  name?: string;
};

/** One star, cut by hand. `share` is how much of it is filled. */
const Star = ({ share }: { share: number }) => {
  const id = useId(), path = 'M16.200 3.100 20 11.300l9 1.200-6.700 6 1.900 9-8.200-4.500-7.900 4.700 1.700-9.100-6.800-6.100 9.200-1.300z';
  return (
    <svg className="ph-star-cut" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
      {share > 0 && share < 1 && <clipPath id={id}><path d={`M0 0h${32 * share}v32H0z`} /></clipPath>}
      <path d={path} className="ph-star-empty" />
      {share > 0 && <path d={path} className="ph-star-full" clipPath={share < 1 ? `url(#${id})` : undefined} />}
      <path d={path} className="ph-star-edge" />
    </svg>
  );
};

/** Radio buttons drawn as stars, so the arrow keys, forms and screen readers work as usual. */
export function Rating(props: RatingProps) {
  const { label, help, error, required, disabled, className, max = 5, readOnly = false } = props;
  const [value, change] = useValue('value' in props, props.value ?? 0, props.defaultValue ?? 0, props.onChange);
  const { id, aria } = useField({ help, error });
  const own = useId(), name = props.name ?? own, stars = Array.from({ length: max }, (_, i) => i + 1);
  const share = (n: number) => Math.min(1, Math.max(0, value - n + 1));
  const words = value > 0 ? `${value} of ${max}` : 'No rating';
  return (
    <Field id={id} kind="group" label={label} help={help} error={error} required={required} disabled={disabled} className={className}>
      <div className="ph-rating">
        {readOnly
          ? <div role="img" aria-label={`${label}: ${value > 0 ? `${value} of ${max} stars` : 'no rating'}`} className="ph-stars">{stars.map((n) => <span key={n} className="ph-star"><Star share={share(n)} /></span>)}</div>
          : (
            <div role="radiogroup" aria-labelledby={`${id}-label`} aria-required={required || undefined} {...aria} className="ph-stars">
              {stars.map((n) => (
                <label key={n} className="ph-star">
                  <input type="radio" name={name} value={n} checked={n === value} disabled={disabled} required={required} aria-label={n === 1 ? '1 star' : `${n} stars`} onChange={() => change(n)} />
                  <Star share={n <= value ? 1 : 0} />
                </label>
              ))}
            </div>
          )}
        <span className="ph-rating-value" aria-hidden="true">{words}</span>
      </div>
    </Field>
  );
}
