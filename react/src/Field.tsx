import { useId, type ReactNode } from 'react';
import { cx } from './util';

export type FieldText = {
  /** Always visible. */
  label: string;
  help?: string;
  /** When set, the field is marked invalid and this text replaces `help`. */
  error?: string;
  disabled?: boolean;
  /** Adds the word to the label, and tells screen readers. */
  required?: boolean;
  /** For the element around the whole field. */
  className?: string;
};

/** The ids and states that tie a control to its label and message. */
export function useField({ help, error }: Pick<FieldText, 'help' | 'error'>, given?: string) {
  const own = useId(), id = given ?? own;
  return { id, aria: { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error || help ? `${id}-message` : undefined } as const };
}

type FieldProps = FieldText & {
  id: string;
  /** `group`: a set of controls, named by this text. `button`: pressing the label goes to the control but does not press it. */
  kind?: 'input' | 'button' | 'group';
  children: ReactNode;
};

/** The label above a control and the help or error text below it. */
export function Field({ id, label, help, error, disabled, required, className, kind = 'input', children }: FieldProps) {
  const words = <>{label}{required && <span aria-hidden="true"> (required)</span>}</>;
  return (
    <div className={cx('ph-field', className)} data-disabled={disabled || undefined}>
      {kind === 'group'
        ? <span id={`${id}-label`} className="ph-label">{words}</span>
        : <label id={`${id}-label`} className="ph-label" htmlFor={id} onClick={kind === 'button' ? (event) => { event.preventDefault(); document.getElementById(id)?.focus(); } : undefined}>{words}</label>}
      {children}
      <Message id={id} help={help} error={error} />
    </div>
  );
}

/** The word, not only the color, says that something is an error. */
export function Message({ id, help, error }: { id: string; help?: string; error?: string }) {
  if (error) return <p id={`${id}-message`} role="alert" className="ph-error">Error: {error}</p>;
  return help ? <p id={`${id}-message`} className="ph-help">{help}</p> : null;
}
