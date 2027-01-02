import { useId, type ReactNode } from 'react';
import { useValue } from '../../src/useValue';
import { Button } from './Button';
import { cx } from './util';

export type EnvelopeProps = {
  /** Written on the outside: who it is for, or what is in it. */
  title: string;
  /** The letter. */
  children: ReactNode;
  /** Leave it out to let the envelope remember for itself, starting from `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  onChange?: (open: boolean) => void;
  /** The words of the button while it is closed, and while it is open. */
  words?: [open: string, close: string];
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** For one message that deserves a moment: an invitation, a result, a thank-you. Say on the outside what it is. */
export function Envelope(props: EnvelopeProps) {
  const { title, children, words = ['Open', 'Put it back'], headingLevel = 3, className } = props;
  const id = useId(), Heading = `h${headingLevel}` as const;
  const [open, change] = useValue('open' in props, props.open ?? false, props.defaultOpen ?? false, props.onChange);
  return (
    <div className={cx('ph-envelope', className)} data-open={open || undefined}>
      <span className="ph-envelope-back" aria-hidden="true" />
      <span className="ph-envelope-flap" aria-hidden="true"><i /></span>
      <div className="ph-envelope-front">
        <Heading id={`${id}-title`}>{title}</Heading>
        <Button variant="secondary" aria-expanded={open} aria-controls={id} onClick={() => change(!open)}>{words[open ? 1 : 0]}</Button>
      </div>
      {/* After the button, so that is the next thing a screen reader or the Tab key finds. */}
      <div id={id} role="group" aria-labelledby={`${id}-title`} className="ph-envelope-letter" hidden={!open}>{children}</div>
    </div>
  );
}
