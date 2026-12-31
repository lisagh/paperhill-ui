import { useId, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
import { cx } from './util';

export type NavLink = { label: string; href: string; /** The page that is open now. */ current?: boolean; onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void };
export type NavBarProps = {
  /** The name of the site. It links to the first page. */
  name: string;
  /** A picture before the name. It is decoration, because the name is beside it. */
  logo?: ReactNode;
  /** The first page. */
  href?: string;
  links: NavLink[];
  /** At the end of the bar, such as one Button. */
  children?: ReactNode;
  /** The name of the links for screen readers. */
  label?: string;
  className?: string;
};

/** The strip across the top of a site. Where it is too narrow for the links, they go behind a Menu button. */
export function NavBar({ name, logo, href = '/', links, children, label = 'Main', className }: NavBarProps) {
  const id = useId(), [open, setOpen] = useState(false), menu = useRef<HTMLButtonElement>(null);
  return (
    <header className={cx('ph-navbar', className)} onKeyDown={(event) => { if (event.key === 'Escape' && open && !event.defaultPrevented) { setOpen(false); menu.current?.focus(); } }}>
      <div className="ph-navbar-row">
        <a className="ph-brand" href={href}>{logo && <span className="ph-logo" aria-hidden="true">{logo}</span>}{name}</a>
        <Button ref={menu} variant="secondary" className="ph-navbar-menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} />Menu</Button>
        <nav id={id} aria-label={label} data-open={open || undefined}>
          <ul role="list">{links.map((link) => <li key={link.href + link.label}><a className="ph-nav-link" href={link.href} aria-current={link.current ? 'page' : undefined} onClick={(event) => { setOpen(false); link.onClick?.(event); }}>{link.label}</a></li>)}</ul>
        </nav>
        {children && <div className="ph-navbar-end">{children}</div>}
      </div>
    </header>
  );
}
