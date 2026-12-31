import { useId, useRef, useState, type ReactNode } from 'react';
import { moveTo } from '../../src/moveTo';
import { useValue } from '../../src/useValue';
import { IconButton, Link } from './Button';
import { Icon } from './Icon';
import { Press } from './Press';
import { Spoken } from './Spoken';
import { cx } from './util';

/* Lists say role="list" because Safari forgets that a list is one when its dots are taken away. */

export type Tab = { value: string; label: string; content: ReactNode; disabled?: boolean };
export type TabsProps = { label: string; tabs: Tab[]; /** Leave it out to let Tabs remember the open tab, starting from `defaultValue`. */ value?: string; defaultValue?: string; onChange?: (value: string) => void; className?: string };

export function Tabs(props: TabsProps) {
  const { label, tabs, className } = props;
  const id = useId();
  const [value, open] = useValue('value' in props, props.value ?? '', props.defaultValue ?? tabs.find((t) => !t.disabled)?.value ?? '', props.onChange);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const at = Math.max(0, tabs.findIndex((t) => t.value === value));
  return (
    <div className={cx('ph-tabs', className)}>
      <div role="tablist" aria-label={label} className="ph-tablist">
        {tabs.map((tab, i) => (
          <button key={tab.value} type="button" role="tab" className="ph-tab" id={`${id}-tab-${i}`} disabled={tab.disabled} tabIndex={i === at ? 0 : -1} aria-selected={i === at} aria-controls={i === at ? `${id}-panel` : undefined}
            ref={(element) => { items.current[i] = element; }} onClick={() => open(tab.value)}
            onKeyDown={(event) => { const next = event.altKey || event.metaKey || event.ctrlKey ? undefined : moveTo(event.key, i, tabs.map((t) => t.disabled), 'row'); if (next === undefined) return; event.preventDefault(); items.current[next]?.focus(); open(tabs[next]!.value); }}>
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${at}`} tabIndex={0} className="ph-tabpanel">{tabs[at]?.content}</div>
    </div>
  );
}

export type AccordionProps = { items: { title: string; content: ReactNode }[]; /** The places of the sections that are open at first. */ defaultOpen?: number[]; headingLevel?: 2 | 3 | 4 | 5 | 6; className?: string };

/** Sections that open and close. Several can be open at once, so nothing closes without being asked. */
export function Accordion({ items, headingLevel = 3, defaultOpen = [], className }: AccordionProps) {
  const id = useId(), Heading = `h${headingLevel}` as const;
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={cx('ph-accordion', className)}>
      {items.map(({ title, content }, i) => {
        const on = open.includes(i);
        return (
          <div key={i} className="ph-accordion-item">
            <Heading><button type="button" className="ph-fold" id={`${id}-${i}`} aria-expanded={on} aria-controls={on ? `${id}-${i}-panel` : undefined} onClick={() => setOpen(on ? open.filter((n) => n !== i) : [...open, i])}>{title}<Icon name={on ? 'up' : 'down'} /></button></Heading>
            {on && <div role="region" id={`${id}-${i}-panel`} aria-labelledby={`${id}-${i}`} className="ph-folded">{content}</div>}
          </div>
        );
      })}
    </div>
  );
}

export type BreadcrumbsProps = { /** From the top page to this one. */ items: { label: string; href: string }[]; className?: string };

export const Breadcrumbs = ({ items, className }: BreadcrumbsProps) => (
  <nav aria-label="Breadcrumbs" className={className}>
    <ol role="list" className="ph-breadcrumbs">{items.map((item, i) => <li key={i}>{i > 0 && <Icon name="right" />}<Link href={item.href} current={i === items.length - 1}>{item.label}</Link></li>)}</ol>
  </nav>
);

export type PaginationProps = { page: number; pages: number; onChange: (page: number) => void; label?: string; className?: string };

/** First, last, and the pages around this one. A gap of a single page is shown as that page. */
export function pagesToShow(page: number, pages: number): (number | 'gap')[] {
  const wanted = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return wanted.flatMap((n, i) => {
    const skipped = n - (wanted[i - 1] ?? 0) - 1;
    return skipped === 0 ? [n] : skipped === 1 ? [n - 1, n] : ['gap' as const, n];
  });
}

export const Pagination = ({ page, pages, onChange, label = 'Pages', className }: PaginationProps) => (
  <nav aria-label={label} className={cx('ph-pagination', className)}>
    <IconButton label="Previous page" icon="left" disabled={page <= 1} onClick={() => onChange(page - 1)} />
    {pagesToShow(page, pages).map((n, i) => (n === 'gap'
      ? <span key={`gap-${i}`} aria-hidden="true">…</span>
      : <button key={n} type="button" className="ph-page" aria-label={`Page ${n}`} aria-current={n === page ? 'page' : undefined} onClick={() => onChange(n)}>{n}</button>))}
    <IconButton label="Next page" icon="right" disabled={page >= pages} onClick={() => onChange(page + 1)} />
  </nav>
);

export type StepsProps = { label: string; steps: string[]; /** Counted from 0. */ current: number; className?: string };

/** Shows how far along a task is. Each step says its state in words for screen readers. */
export const Steps = ({ label, steps, current, className }: StepsProps) => (
  <ol role="list" aria-label={label} className={cx('ph-steps', className)}>
    {steps.map((step, i) => {
      const state = i < current ? 'done' : i === current ? 'now' : 'next';
      return (
        <li key={i} data-state={state} aria-current={state === 'now' ? 'step' : undefined}>
          <span className="ph-step" aria-hidden="true">{state === 'done' ? <Icon name="check" /> : i + 1}</span>
          <Spoken>{`Step ${i + 1} of ${steps.length}: ${step}${state === 'done' ? ', done' : ''}`}</Spoken>
          <span aria-hidden="true">{step}</span>
        </li>
      );
    })}
  </ol>
);
