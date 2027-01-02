import { useState } from 'react';
import { cx } from './util';

export type PunchCardProps = {
  /** What is counted, such as "Folding classes". */
  title: string;
  /** How many holes are punched. */
  value: number;
  /** How many fit on the card. Up to 20 can still be counted at a glance. */
  max?: number;
  /** What the full card is good for. */
  reward?: string;
  className?: string;
};

/** Counts visits or lessons, one hole for each. For a share of something, use ProgressBar. */
export function PunchCard({ title, value, max = 10, reward, className }: PunchCardProps) {
  const done = Math.min(max, Math.max(0, Math.floor(value)));
  const [last, setLast] = useState({ done, from: done });
  if (last.done !== done) setLast({ done, from: last.done });
  return (
    <div className={cx('ph-punch', className)}>
      <div className="ph-punch-head"><strong>{title}</strong><span>{done} of {max}</span></div>
      <div className="ph-punch-holes" aria-hidden="true">{Array.from({ length: max }, (_, i) => <span key={i} data-punched={i < done || undefined} data-new={(i < done && i >= last.from) || undefined}>{i < done ? '' : i + 1}</span>)}</div>
      {reward && <p>{reward}</p>}
    </div>
  );
}
