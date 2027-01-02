import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sayDate } from './dates';
import { cx } from './util';

export type DayLeafProps = {
  /** Plain text, like 2027-01-20. When a later day comes, the old leaf is torn off. */
  date: string;
  /** What happens on this day. */
  children?: ReactNode;
  locale?: string;
  className?: string;
};

const Face = ({ date, locale }: Pick<DayLeafProps, 'date' | 'locale'>) => (
  <><span className="ph-leaf-month">{sayDate(date, locale, { month: 'long' })}</span><span className="ph-leaf-day">{Number(date.slice(8))}</span><span className="ph-leaf-week">{sayDate(date, locale, { weekday: 'long' })}</span></>
);

/*
  The old leaf bends while it is pulled up. It is cut into strips, and the place of each strip is worked out here and
  drawn with flat transforms: real 3D is flattened by the shadow of a card around it, and not every browser draws it then.
*/
const strips = 24, duration = 950, steps = [0, .07, .14, .21, .28, .35, .42, .5, .58, .66, .74, 1];
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const bend: Keyframe[][][] = Array.from({ length: strips }, () => [[], [], []]);
for (const offset of steps) {
  const lift = ease(offset / .42), curl = ease((offset - .36) / .38), far = strips * 2.9, eye = strips * .2;
  const seen = (y: number, z: number) => eye + (y - eye) * far / (far - z);
  for (let i = 0, y = 0, z = 0; i < strips; i++) {
    const at = (i + .5) / strips, angle = lift * 99 * at * at + curl * (72 * at - 13 * at * at), turn = angle * Math.PI / 180;
    const nextY = y + Math.cos(turn), nextZ = z + Math.sin(turn), top = seen(y, z), height = seen(nextY, nextZ) - top;
    bend[i]![0]!.push({ offset, transform: `translateY(${((top - i) * 100).toFixed(1)}%) scale(${(far / (far - (z + nextZ) / 2)).toFixed(4)}, ${height.toFixed(4)})` });
    bend[i]![1]!.push({ offset, opacity: (Math.min(angle, 90) / 90 * .16).toFixed(3) });
    bend[i]![2]!.push({ offset, opacity: height < 0 ? 1 : 0 });
    y = nextY; z = nextZ;
  }
}

function Torn({ onEnd, ...day }: Pick<DayLeafProps, 'date' | 'locale'> & { onEnd: () => void }) {
  const leaf = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const running = [...leaf.current!.children].flatMap((strip, i) => [strip, ...strip.querySelectorAll('.ph-leaf-shade, .ph-leaf-back')].map((part, k) => part.animate?.(bend[i]![k]!, { duration, fill: 'both' })));
    return () => running.forEach((one) => one?.cancel());
  }, []);
  return (
    <span ref={leaf} className="ph-leaf-gone" aria-hidden="true" onAnimationEnd={onEnd}>
      {bend.map((_, i) => (
        <span key={i} className="ph-leaf-strip" style={{ '--at': i, '--strips': strips } as CSSProperties}>
          <span className="ph-leaf-front"><span className="ph-leaf-face"><Face {...day} /></span><span className="ph-leaf-shade" /></span>
          <span className="ph-leaf-back" />
        </span>
      ))}
    </span>
  );
}

/** One day, large, on a block of leaves. To choose a day, use DatePicker. */
export function DayLeaf({ date, children, locale, className }: DayLeafProps) {
  const [shown, setShown] = useState(date), [gone, setGone] = useState<string>();
  // A torn leaf cannot be put back, so an earlier day only changes the words.
  if (shown !== date) { setGone(date > shown ? shown : undefined); setShown(date); }
  return (
    <div className={cx('ph-leaf', className)}>
      <div className="ph-leaf-block">
        <time dateTime={date} className="ph-leaf-page"><span className="ph-spoken">{sayDate(date, locale, { dateStyle: 'full' })}</span><span className="ph-leaf-face" aria-hidden="true"><Face date={date} locale={locale} /></span></time>
        {gone && <Torn key={gone} date={gone} locale={locale} onEnd={() => setGone(undefined)} />}
      </div>
      {children && <div className="ph-leaf-note">{children}</div>}
    </div>
  );
}
