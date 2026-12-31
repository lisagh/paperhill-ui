import { forwardRef, useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { IconButton } from './Button';
import { Icon, type IconName } from './Icon';
import { cx, takeFocus } from './util';

export type CardProps = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  /** Always visible. It is the card's heading, and the name screen readers give the card. */
  title: string;
  /** The heading's place in the page outline. It does not change the look. */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Sheets that show behind the card. */
  layers?: 0 | 1 | 2;
  /** A strip of the accent color along the top. */
  banner?: boolean;
};

export const Card = forwardRef<HTMLElement, CardProps>(function Card({ title, headingLevel = 2, layers = 1, banner = false, className, children, ...rest }, ref) {
  const id = useId(), Heading = `h${headingLevel}` as const;
  return (
    <section {...rest} ref={ref} aria-labelledby={id} className={cx('ph-card', className)} data-layers={layers}>
      {layers > 1 && <span className="ph-card-sheet" data-sheet="2" aria-hidden="true" />}
      {layers > 0 && <span className="ph-card-sheet" data-sheet="1" aria-hidden="true" />}
      <div className="ph-card-face">
        {banner && <span className="ph-card-banner" aria-hidden="true" />}
        <div className="ph-card-content"><Heading id={id} className="ph-card-title">{title}</Heading>{children}</div>
      </div>
    </section>
  );
});

export type Tone = 'info' | 'success' | 'warning' | 'danger';
export type NoticeProps = { tone?: Tone; title: string; children?: ReactNode; onClose?: () => void; className?: string };

const toneIcon: Record<Tone, IconName> = { info: 'info', success: 'check', warning: 'alert', danger: 'alert' };
const toneWord: Record<Tone, string> = { info: 'Note', success: 'Done', warning: 'Warning', danger: 'Problem' };

/** A message that stays on the page. The sign and a word give the tone, so it never depends on color. */
export const Notice = ({ tone = 'info', title, children, onClose, className }: NoticeProps) => (
  <div role={tone === 'danger' ? 'alert' : 'status'} className={cx('ph-notice', className)} data-tone={tone}>
    <span className="ph-sign"><Icon name={toneIcon[tone]} /></span>
    <div className="ph-notice-text"><strong>{toneWord[tone]}: {title}</strong>{children && <div>{children}</div>}</div>
    {onClose && <IconButton label={`Close: ${title}`} icon="close" onClick={onClose} />}
  </div>
);

export type ProgressBarProps = { label: string; /** From 0 to 100. If you do not know how far it is, use a Spinner. */ value: number; className?: string };

export function ProgressBar({ label, value, className }: ProgressBarProps) {
  const now = Math.round(Math.min(100, Math.max(0, value)));
  return (
    <div className={cx('ph-progress', className)}>
      <div className="ph-progress-text" aria-hidden="true"><span>{label}</span><span>{now}%</span></div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={now} className="ph-slot"><span className="ph-fill" style={{ width: `${now}%` }} /></div>
    </div>
  );
}

export type SpinnerProps = { /** What is happening, for example "Loading messages". */ label: string; className?: string };
export const Spinner = ({ label, className }: SpinnerProps) => <div role="status" className={cx('ph-spinner', className)}><span className="ph-spin" aria-hidden="true" />{label}</div>;

export type SkeletonProps = { lines?: number; className?: string };

/** Grey lines where text will come. Hidden from screen readers: add a Spinner or a status text for them. */
export const Skeleton = ({ lines = 3, className }: SkeletonProps) => <div aria-hidden="true" className={cx('ph-skeleton', className)}>{Array.from({ length: lines }, (_, i) => <span key={i} />)}</div>;

export type EmptyStateProps = { title: string; text?: string; action?: ReactNode; className?: string };

/** For a place that has nothing in it yet. Say what will be here and how to begin. */
export const EmptyState = ({ title, text, action, className }: EmptyStateProps) => <div className={cx('ph-empty', className)}><strong>{title}</strong>{text && <p>{text}</p>}{action}</div>;

export type BadgeProps = { /** A word or a number. It must make sense without the color. */ children: ReactNode; tone?: Tone; className?: string };
export const Badge = ({ children, tone = 'info', className }: BadgeProps) => <span className={cx('ph-badge', className)} data-tone={tone}>{children}</span>;

export type TagProps = { label: string; onRemove?: () => void; className?: string };

/** A label someone chose, such as a filter, that can be taken off again. The ref holds its remove button. */
export const Tag = forwardRef<HTMLButtonElement, TagProps>(function Tag({ label, onRemove, className }, ref) {
  return <span className={cx('ph-tag', className)}>{label}{onRemove && <button ref={ref} type="button" className="ph-remove" aria-label={`Remove ${label}`} onClick={onRemove}><Icon name="close" /></button>}</span>;
});

export type TagGroupProps = { /** What the tags are, for screen readers. */ label: string; tags: string[]; onRemove: (tag: string) => void; className?: string };

/** Tags that can be taken off. The focus then goes to the next one, not back to the top of the page. */
export function TagGroup({ label, tags, onRemove, className }: TagGroupProps) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const go = useRef<number>(undefined);
  useEffect(() => {
    if (go.current !== undefined) buttons.current[Math.min(go.current, tags.length - 1)]?.focus();
    go.current = undefined;
  }, [tags]);
  return <ul role="list" aria-label={label} className={cx('ph-tags', className)}>{tags.map((tag, i) => <li key={tag}><Tag label={tag} ref={(element) => { buttons.current[i] = element; }} onRemove={() => { go.current = i; onRemove(tag); }} /></li>)}</ul>;
}

export type AvatarProps = { name: string; src?: string; className?: string };

/** A picture of someone, or the first letters of their name if there is no picture or it does not load. */
export function Avatar({ name, src, className }: AvatarProps) {
  const [failed, setFailed] = useState<string>();
  const words = name.trim().split(/\s+/), letters = [words[0], words.length > 1 ? words.at(-1) : ''].map((w) => [...(w ?? '')][0] ?? '').join('').toUpperCase();
  return <span role="img" aria-label={name} className={cx('ph-avatar', className)}>{src && src !== failed ? <img src={src} alt="" onError={() => setFailed(src)} /> : <span aria-hidden="true">{letters}</span>}</span>;
}

export type ListItem = { title: string; detail?: string; /** A picture or sign before the text. */ start?: ReactNode; /** For something that happens on this page. */ onClick?: () => void; /** For another page. */ href?: string };
export type ListProps = { label: string; items: ListItem[]; className?: string };

export const List = ({ label, items, className }: ListProps) => (
  <ul role="list" aria-label={label} className={cx('ph-list', className)}>
    {items.map(({ title, detail, start, onClick, href }, i) => {
      const words = <>{start}<span className="ph-row-text"><strong>{title}</strong>{detail && <span>{detail}</span>}</span></>;
      return (
        <li key={i}>
          {href ? <a className="ph-row" href={href} onClick={onClick}>{words}<Icon name="right" /></a> : onClick ? <button type="button" className="ph-row" onClick={(event) => { takeFocus(event); onClick(); }}>{words}<Icon name="right" /></button> : <div className="ph-row">{words}</div>}
        </li>
      );
    })}
  </ul>
);

export const Divider = ({ className }: { className?: string }) => <hr className={cx('ph-divider', className)} />;

export type Column = { key: string; label: string; /** Numbers read best on the right. */ align?: 'left' | 'right'; sortable?: boolean };
export type Sort = { key: string; down: boolean };
export type TableProps = {
  /** Shown above the table, and its name for screen readers. */
  title: string;
  /** The first column names each row. */
  columns: Column[];
  rows: ({ id: string } & Record<string, ReactNode>)[];
  /** You sort the rows; the table shows which way and asks for a change. */
  sort?: Sort;
  onSort?: (sort: Sort) => void;
  className?: string;
};

/** Too wide for the screen? The table scrolls sideways, not the page. */
export function Table({ title, columns, rows, sort, onSort, className }: TableProps) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  // A stop for the Tab key only when there is something to scroll.
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => setScrolls(element.scrollWidth > element.clientWidth + 1));
    watch.observe(element);
    watch.observe(element.firstElementChild!);
    return () => watch.disconnect();
  }, []);
  return (
    <div className={cx('ph-table', className)}>
      <span id={id} className="ph-label">{title}</span>
      <div ref={box} className="ph-table-scroll" {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': `${title}, scrolls sideways` } : {})}>
        <table aria-labelledby={id}>
          <thead>
            <tr>
              {columns.map(({ key, label, align, sortable }) => {
                const on = sort?.key === key;
                return (
                  <th key={key} scope="col" data-align={align} aria-sort={on ? (sort.down ? 'descending' : 'ascending') : undefined}>
                    {sortable && onSort ? <button type="button" className="ph-sort" data-on={on || undefined} onClick={() => onSort({ key, down: on ? !sort.down : false })}>{label}<Icon name={on && !sort.down ? 'up' : 'down'} /></button> : label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>{rows.map((row) => <tr key={row.id}>{columns.map(({ key, align }, i) => (i === 0 ? <th key={key} scope="row" data-align={align}>{row[key]}</th> : <td key={key} data-align={align}>{row[key]}</td>))}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
