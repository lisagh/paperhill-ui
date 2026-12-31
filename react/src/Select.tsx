import { forwardRef, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { moveTo } from '../../src/moveTo';
import { useTypeahead } from '../../src/typeahead';
import { useChoice, type Option, type RadioGroupProps } from './Choice';
import { Field, useField } from './Field';
import { Icon } from './Icon';
import { Popup } from './Layer';
import { Spoken } from './Spoken';
import { cx, join, takeFocus } from './util';

type ListProps = { id: string; label: string; options: Option[]; value?: string; active: number; onPick: (option: Option) => void };

/** The list that Select and Combobox open. The keyboard stays on the control, which points at the active option. */
function OptionList({ id, label, options, value, active, onPick }: ListProps) {
  const current = useRef<HTMLDivElement>(null);
  useEffect(() => { current.current?.scrollIntoView?.({ block: 'nearest' }); }, [active]);
  if (!options.length) return <p className="ph-nothing">Nothing found.</p>;
  return (
    <div id={id} role="listbox" aria-label={label}>
      {options.map((option, i) => (
        <div key={option.value} ref={i === active ? current : undefined} id={`${id}-${i}`} role="option" className="ph-option" data-active={i === active || undefined}
          aria-selected={option.value === value} aria-disabled={option.disabled || undefined} onClick={() => { if (!option.disabled) onPick(option); }}>
          {option.label}
          {option.value === value && <Icon name="check" />}
        </div>
      ))}
    </div>
  );
}

const Hidden = ({ name, value, disabled }: { name?: string; value?: string; disabled?: boolean }) => (name ? <input type="hidden" name={name} value={value ?? ''} disabled={disabled} /> : null);

export type SelectProps = RadioGroupProps & { id?: string };

/** Opens a list of choices. Typing goes to the choice that starts with those letters. */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(props, ref) {
  const { label, help, error, required, disabled = false, options, className, name } = props;
  const [value, change] = useChoice(props);
  const find = useTypeahead(options);
  const { id, aria } = useField({ help, error }, props.id);
  const anchor = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const chosen = options.findIndex((o) => o.value === value);
  const [active, setActive] = useState(0);

  const show = (at?: number) => { setActive(at ?? (chosen >= 0 ? chosen : options.findIndex((o) => !o.disabled))); setOpen(true); };
  const pick = (option: Option | undefined) => { if (option && !option.disabled) { change(option.value); setOpen(false); } };
  /** Says whether the key was used. */
  const onKey = (key: string): boolean => {
    const presses = key === 'Enter' || key === ' ';
    if (!open) {
      const at = find(key, chosen);
      if (at === undefined && !presses && key !== 'ArrowDown' && key !== 'ArrowUp') return false;
      show(at);
      return true;
    }
    if (key === 'Escape') { setOpen(false); return true; }
    if (key === 'Tab') { setOpen(false); return false; }
    const next = moveTo(key, active, options.map((o) => o.disabled), 'column') ?? find(key, active);
    if (next !== undefined) setActive(next); else if (presses) pick(options[active]); else return false;
    return true;
  };

  return (
    <Field id={id} kind="button" label={label} help={help} error={error} required={required} disabled={disabled} className={className}>
      <button {...aria} ref={join(anchor, ref)} type="button" role="combobox" className="ph-select" disabled={disabled} aria-labelledby={`${id}-label`} aria-required={required || undefined}
        aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? `${id}-list` : undefined} aria-activedescendant={open ? `${id}-list-${active}` : undefined}
        onClick={(event) => { takeFocus(event); if (open) setOpen(false); else show(); }}
        onKeyDown={(event) => { if (!event.ctrlKey && !event.metaKey && !event.altKey && onKey(event.key)) { event.preventDefault(); event.stopPropagation(); } }}
        // Firefox presses a button when the space bar comes up again.
        onKeyUp={(event) => { if (event.key === ' ') event.preventDefault(); }}>
        <span className={cx(chosen < 0 && 'ph-empty-value')}>{options[chosen]?.label ?? 'Choose one'}</span>
        <Icon name="down" />
      </button>
      <Hidden name={name} value={value} disabled={disabled} />
      {open && <Popup anchor={anchor} matchWidth leaveFocus onClose={() => setOpen(false)}><OptionList id={`${id}-list`} label={label} options={options} value={value} active={active} onPick={pick} /></Popup>}
    </Field>
  );
});

export type ComboboxProps = SelectProps;

/** A Select you can type into, for long lists. Text that matches no choice goes back to the last choice. */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(props, ref) {
  const { label, help, error, required, disabled = false, options, className, name } = props;
  const [value, change] = useChoice(props);
  const { id, aria } = useField({ help, error }, props.id);
  const anchor = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState<string>();          // undefined: show the chosen option
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const found = typed ? options.filter((o) => o.label.toLowerCase().includes(typed.trim().toLowerCase())) : options;

  const close = () => { setOpen(false); setActive(-1); };
  const pick = (option: Option | undefined) => { if (!option || option.disabled) return; change(option.value); setTyped(undefined); close(); };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;           // still choosing characters, for example in Chinese
    if (event.key === 'Escape' && (open || typed !== undefined)) { setTyped(undefined); close(); }
    else if (event.key === 'Enter' && open && active >= 0) pick(found[active]);
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { setOpen(true); setActive(moveTo(event.key, active < 0 && event.key === 'ArrowUp' ? 0 : active, found.map((o) => o.disabled), 'column') ?? -1); }
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <Field id={id} label={label} help={help} error={error} required={required} disabled={disabled} className={className}>
      <input {...aria} ref={join(anchor, ref)} type="text" role="combobox" className="ph-input" disabled={disabled} required={required} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
        aria-autocomplete="list" aria-expanded={open && found.length > 0} aria-controls={open && found.length ? `${id}-list` : undefined} aria-activedescendant={open && active >= 0 ? `${id}-list-${active}` : undefined}
        value={typed ?? options.find((o) => o.value === value)?.label ?? ''}
        onChange={(event) => { setTyped(event.target.value); setOpen(true); setActive(-1); }}
        onClick={() => setOpen(true)} onKeyDown={onKeyDown} onBlur={() => { setTyped(undefined); close(); }} />
      <Hidden name={name} value={value} disabled={disabled} />
      {/* Sighted people see the list get shorter. This says it. */}
      <Spoken live>{open && typed ? (found.length ? `${found.length} ${found.length === 1 ? 'choice' : 'choices'}` : 'Nothing found.') : ''}</Spoken>
      {open && <Popup anchor={anchor} matchWidth leaveFocus onClose={close}><OptionList id={`${id}-list`} label={label} options={found} value={value} active={active} onPick={pick} /></Popup>}
    </Field>
  );
});

export { Hidden };
