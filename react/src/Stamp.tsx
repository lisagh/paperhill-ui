import { cx } from './util';

export type StampProps = {
  /** One or two words: Paid, Received, Approved. */
  children: string;
  /** A second line, such as a date or who did it. */
  detail?: string;
  ink?: 'accent' | 'danger' | 'text';
  /** In degrees. Nobody presses a stamp quite straight. */
  tilt?: number;
  className?: string;
};

/** Says that something was done and cannot be changed. For a state that still changes, use a Badge. */
export const Stamp = ({ children, detail, ink = 'accent', tilt = -6, className }: StampProps) => (
  <span className={cx('ph-stamp', className)} data-ink={ink} style={{ rotate: `${tilt}deg` }}><strong>{children}</strong>{detail && <><span className="ph-spoken">, </span><span>{detail}</span></>}</span>
);
