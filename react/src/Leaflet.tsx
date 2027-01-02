import { useId, type CSSProperties, type ReactNode } from 'react';
import { useValue } from '../../src/useValue';
import { Button } from './Button';
import { cx } from './util';

export type LeafletProps = {
  /** The first is the cover, which always shows. Three or four fit best. */
  panels: { title: string; content: ReactNode }[];
  /** Leave it out to let the leaflet remember for itself, starting from `defaultOpen`. */
  open?: boolean;
  defaultOpen?: boolean;
  onChange?: (open: boolean) => void;
  /** The words of the button while it is folded, and while it is open. */
  words?: [open: string, close: string];
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  className?: string;
};

/** One sheet, folded like a map. It opens to the side, or downwards where there is little room. */
export function Leaflet(props: LeafletProps) {
  const { panels, words = ['Unfold', 'Fold up'], headingLevel = 3, className } = props;
  const id = useId(), Heading = `h${headingLevel}` as const;
  const [open, change] = useValue('open' in props, props.open ?? false, props.defaultOpen ?? false, props.onChange);
  return (
    <div className={cx('ph-leaflet', className)} data-open={open || undefined}>
      <div id={id} className="ph-leaflet-sheet" style={{ '--panels': panels.length } as CSSProperties}>
        {(open ? panels : panels.slice(0, 1)).map(({ title, content }, i) => (
          <div key={i} className="ph-leaflet-panel" style={{ '--i': i } as CSSProperties}><Heading>{title}</Heading>{content}</div>
        ))}
      </div>
      {panels.length > 1 && <Button variant="secondary" aria-expanded={open} aria-controls={id} onClick={() => change(!open)}>{words[open ? 1 : 0]}</Button>}
    </div>
  );
}
