import { takeFocus } from './util';
import { forwardRef, useState, type ButtonHTMLAttributes } from 'react';

/**
 * The browser's own button, with one difference. A browser drops the focus of a button that becomes disabled, and a
 * keyboard user then starts again at the top of the page. So while it has the focus it only says that it is disabled.
 */
export const Press = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function Press({ disabled = false, onClick, onFocus, onBlur, ...rest }, ref) {
  const [focused, setFocused] = useState(false);
  const held = disabled && focused;
  return (
    <button
      type="button"
      aria-disabled={held || undefined}
      {...rest}
      ref={ref}
      disabled={disabled && !held}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      onClick={(event) => { takeFocus(event); if (disabled) event.preventDefault(); else onClick?.(event); }}
    />
  );
});
