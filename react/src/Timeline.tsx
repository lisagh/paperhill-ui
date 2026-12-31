import type { ReactNode } from 'react';
import { cx } from './util';

export type TimelineItem = { /** As people read it, such as "March 2026" or "9:30". */ time: string; title: string; content?: ReactNode };
export type TimelineProps = { /** What it is about, for screen readers. */ label: string; items: TimelineItem[]; headingLevel?: 2 | 3 | 4 | 5 | 6; className?: string };

/** Things in the order they happen: a career, or the plan of a day. For the steps of a task, use Steps. */
export function Timeline({ label, items, headingLevel = 3, className }: TimelineProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ol role="list" aria-label={label} className={cx('ph-timeline', className)}>
      {items.map(({ time, title, content }, i) => (
        <li key={i}><span className="ph-pin" aria-hidden="true" /><div className="ph-moment"><Heading><span className="ph-time">{time}<span className="ph-spoken">: </span></span>{title}</Heading>{content && <div className="ph-moment-text">{content}</div>}</div></li>
      ))}
    </ol>
  );
}
