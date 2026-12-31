import { useRef, useState, type ReactNode } from 'react';
import { useValue } from '../../src/useValue';
import { IconButton } from './Button';
import { Spoken } from './Spoken';
import { cx } from './util';

export type Slide = { /** Its name, for screen readers. */ title: string; content: ReactNode };
export type CarouselProps = {
  /** What the cards are, for screen readers. */
  label: string;
  slides: Slide[];
  /** The card on top, counted from 0. Leave it out to let the carousel remember for itself, starting from `defaultValue`. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  className?: string;
};

/** A pile of cards, one on top. It never moves by itself: a person needs their own time to read. */
export function Carousel(props: CarouselProps) {
  const { label, slides, className } = props, last = slides.length - 1;
  const [value, change] = useValue('value' in props, props.value ?? 0, props.defaultValue ?? 0, props.onChange);
  const [said, setSaid] = useState<string>();
  const from = useRef<[number, number]>(undefined), pile = useRef<HTMLDivElement>(null);
  const at = Math.max(0, Math.min(last, value));
  const go = (next: number) => { if (next < 0 || next > last) return; change(next); setSaid(`${slides[next]!.title}, ${next + 1} of ${slides.length}`); };
  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className={cx('ph-carousel', className)}>
      <div ref={pile} className="ph-pile"
        onTouchStart={(event) => { const touch = event.touches[0]!; from.current = event.touches.length === 1 ? [touch.clientX, touch.clientY] : undefined; }}
        onTouchEnd={(event) => {
          const touch = event.changedTouches[0]!, [x, y] = from.current ?? [touch.clientX, touch.clientY], over = touch.clientX - x;
          from.current = undefined;
          if (Math.abs(over) < 48 || Math.abs(over) < 2 * Math.abs(touch.clientY - y)) return;
          go(at + (over < 0 === (getComputedStyle(pile.current!).direction !== 'rtl') ? 1 : -1));
        }}>
        {/* As many sheets below as there are cards left, up to two. */}
        {last - at > 1 && <span className="ph-card-sheet" data-sheet="2" aria-hidden="true" />}
        {last - at > 0 && <span className="ph-card-sheet" data-sheet="1" aria-hidden="true" />}
        {slides.map(({ title, content }, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${title}, ${i + 1} of ${slides.length}`} className="ph-card-face ph-slide" data-state={i < at ? 'past' : i === at ? 'now' : 'next'} style={{ zIndex: slides.length - i }}>{content}</div>
        ))}
      </div>
      <div className="ph-carousel-bar">
        <IconButton label="Previous card" icon="left" disabled={at <= 0} onClick={() => go(at - 1)} />
        <span aria-hidden="true">{slides.length ? at + 1 : 0} of {slides.length}</span>
        <IconButton label="Next card" icon="right" disabled={at >= last} onClick={() => go(at + 1)} />
      </div>
      <Spoken live>{said}</Spoken>
    </div>
  );
}
