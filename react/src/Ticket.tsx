import type { ReactNode } from 'react';
import { useValue } from '../../src/useValue';
import { Button } from './Button';
import { Spoken } from './Spoken';
import { cx } from './util';

export type TicketProps = {
  title: string;
  /** What someone must know to use it, such as the place and the time. */
  children?: ReactNode;
  /** On the part that comes off, such as a seat. */
  stub: ReactNode;
  /** The words of the button on that part. */
  action?: string;
  /** What the part says once it is off. */
  done?: string;
  /** Leave it out to let the ticket remember for itself, starting from `defaultTorn`. */
  torn?: boolean;
  defaultTorn?: boolean;
  /** It is used now. It cannot be put back. */
  onTear?: () => void;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** For something that can be used once: a seat, a coupon, a collection. The stub comes off along the holes. */
export function Ticket(props: TicketProps) {
  const { title, children, stub, action = 'Tear off', done = 'Used', onTear, headingLevel = 3, className } = props;
  const Heading = `h${headingLevel}` as const;
  const [torn, tear] = useValue('torn' in props, props.torn ?? false, props.defaultTorn ?? false, () => onTear?.());
  return (
    <div className={cx('ph-ticket', className)} data-torn={torn || undefined}>
      <div className="ph-ticket-row">
        <div className="ph-ticket-main"><Heading>{title}</Heading>{children}</div>
        <div className="ph-ticket-stub">
          <div className="ph-ticket-seat">{stub}</div>
          {/* Still a button afterwards, so the keyboard does not lose its place. */}
          <Button variant="secondary" disabled={torn} onClick={() => tear(true)}>{torn ? done : action}</Button>
        </div>
      </div>
      <Spoken live>{torn ? `${title}: ${done}` : ''}</Spoken>
    </div>
  );
}
