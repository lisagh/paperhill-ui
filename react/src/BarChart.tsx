import { cx } from './util';

export type BarChartProps = {
  /** What is counted, and in what. It shows above the strips. */
  title: string;
  /** From 0 up. Sort them yourself, unless they have an order of their own, such as months. */
  bars: { label: string; value: number }[];
  /** The label of the one the text is about. It alone gets the strong color. */
  mark?: string;
  /** The value of a strip over the full width. The largest bar, if you leave it out. */
  max?: number;
  /** How to write a value, for example (v) => `${v} g`. */
  format?: (value: number) => string;
  className?: string;
};

/** Strips of paper, cut to length. Every one has its value beside it, so there is no axis and no legend to look up. */
export function BarChart({ title, bars, mark, max, format = String, className }: BarChartProps) {
  const full = max ?? Math.max(0, ...bars.map((bar) => bar.value));
  const share = (value: number) => (full > 0 ? Math.min(1, Math.max(0, value / full)) : 0);
  return (
    <figure className={cx('ph-bars', className)}>
      <figcaption>{title}</figcaption>
      <ul role="list">
        {bars.map(({ label, value }, i) => (
          <li key={i} data-mark={label === mark || undefined}>
            <span className="ph-bar-label">{label}<span className="ph-spoken">: </span></span>
            <span className="ph-bar-lane"><span className="ph-bar" style={{ width: `calc((100% - 5.5em) * ${share(value).toFixed(4)})` }} /><span className="ph-bar-value">{format(value)}</span></span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
