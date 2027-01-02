import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Button } from './Button';
import { Field, useField, type FieldText } from './Field';
import { cx } from './util';

export type Signature = { /** The drawing, as the text of an SVG picture. */ drawn: string } | { /** The name, if it was typed. */ typed: string };
export type SignatureFieldProps = FieldText & {
  /** Undefined when it is empty again. */
  onChange?: (signature: Signature | undefined) => void;
  /** The name a form sends it under: the SVG text, or the typed name. */
  name?: string;
};

const width = 600, height = 180;

/** Sign with a finger, a pen or a mouse, or type the name: not everyone can draw. Ask your lawyer whether either is enough. */
export function SignatureField({ label, help, error, required, disabled = false, className, onChange, name }: SignatureFieldProps) {
  const [lines, setLines] = useState<string[]>([]), [typing, setTyping] = useState(false), [typed, setTyped] = useState('');
  const { id, aria } = useField({ help, error });
  const pad = useRef<SVGSVGElement>(null), box = useRef<HTMLInputElement>(null), now = useRef<string>(undefined), swapped = useRef(false);
  const picture = (all: string[]) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${all.join('')}" fill="none" stroke="#000" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const draw = (next: string[]) => { setLines(next); onChange?.(next.length ? { drawn: picture(next) } : undefined); };
  const write = (next: string) => { setTyped(next); onChange?.(next.trim() ? { typed: next.trim() } : undefined); };

  const at = (event: PointerEvent) => { const r = pad.current!.getBoundingClientRect(); return `${((event.clientX - r.left) * width / r.width).toFixed(1)} ${((event.clientY - r.top) * height / r.height).toFixed(1)}`; };
  const down = (event: PointerEvent) => {
    if (disabled || event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    pad.current!.setPointerCapture?.(event.pointerId);
    now.current = `M${at(event)}l0 .1`;               // a dot is a mark too
    setLines([...lines, now.current]);
  };
  const move = (event: PointerEvent) => { if (now.current === undefined) return; now.current += `L${at(event)}`; setLines([...lines.slice(0, -1), now.current]); };
  const up = () => { if (now.current === undefined) return; const last = now.current; now.current = undefined; draw([...lines.slice(0, -1), last]); };

  useEffect(() => { if (swapped.current && typing) box.current?.focus(); swapped.current = false; }, [typing]);
  useEffect(() => {
    const form = pad.current?.closest('form') ?? box.current?.form, clear = () => { setLines([]); setTyped(''); onChange?.(undefined); };
    form?.addEventListener('reset', clear);
    return () => form?.removeEventListener('reset', clear);
  }, [typing]);
  const swap = () => { swapped.current = true; setLines([]); setTyped(''); onChange?.(undefined); setTyping(!typing); };

  return (
    <Field id={id} kind="group" label={label} help={help} error={error} required={required} disabled={disabled} className={cx('ph-signature', className)}>
      <div role="group" aria-labelledby={`${id}-label`} aria-describedby={aria['aria-describedby']} className="ph-sign-paper" data-invalid={error ? true : undefined}>
        {typing
          ? <input ref={box} className="ph-sign-name" aria-label={`${label}: your full name`} aria-invalid={aria['aria-invalid']} autoComplete="name" value={typed} disabled={disabled} onChange={(event) => write(event.target.value)} />
          : (
            <svg ref={pad} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={lines.length ? 'Signed by hand' : 'Not signed yet. Draw here, or use the button to type your name.'} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <path d={lines.join('')} />
            </svg>
          )}
        <span className="ph-sign-cross" aria-hidden="true">×</span>
      </div>
      {name && !disabled && <input type="hidden" name={name} value={typing ? typed.trim() : lines.length ? picture(lines) : ''} />}
      <div className="ph-actions">
        <Button variant="secondary" disabled={disabled} onClick={swap}>{typing ? 'Draw it' : 'Type my name'}</Button>
        {!typing && <Button variant="secondary" disabled={disabled || !lines.length} onClick={() => draw([])}>Clear</Button>}
      </div>
    </Field>
  );
}
