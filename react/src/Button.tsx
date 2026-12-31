import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';
import { Press } from './Press';
import { cx } from './util';

/** The same in every theme. Use one to tell things apart, not to say something: not everyone sees colors. */
export type ButtonColor = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'gray';
type Native = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'>;

export type ButtonProps = Native & {
  /** `primary` is strong, `secondary` is soft. */
  variant?: 'primary' | 'secondary' | 'danger';
  /** Instead of the theme's color. `danger` keeps its own. */
  color?: ButtonColor;
  /** Shows a spinner and ignores presses. The words stay, so the button keeps its name and width. */
  loading?: boolean;
};

/** `type` is "button" unless you say "submit", so it never sends a form by accident. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', color, loading = false, disabled = false, className, children, ...rest }, ref) {
  return (
    <Press {...rest} ref={ref} disabled={disabled || loading} aria-busy={loading || undefined} className={cx('ph-button', className)} data-variant={variant} data-color={color}>
      {loading && <span className="ph-spin" aria-hidden="true" />}
      {children}
    </Press>
  );
});

export type IconButtonProps = Omit<Native, 'children'> & {
  /** Not shown, but read by screen readers. Say what it does, not what the picture is. */
  label: string;
  icon: IconName;
  variant?: 'primary' | 'secondary';
  color?: ButtonColor;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ label, icon, variant = 'secondary', color, className, ...rest }, ref) {
  return <Press {...rest} ref={ref} aria-label={label} className={cx('ph-button ph-icon-button', className)} data-variant={variant} data-color={color}><Icon name={icon} /></Press>;
});

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; /** The page that is open now. */ current?: boolean };

/** Goes somewhere. For something that happens on this page, use a Button. */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ current = false, className, children, ...rest }, ref) {
  return <a {...rest} ref={ref} aria-current={current ? 'page' : undefined} className={cx('ph-link', className)}>{children}</a>;
});
