import { useEffect, useRef, useState } from 'react';
import { Field, useField, type FieldText } from './Field';
import { Icon } from './Icon';
import { Spoken } from './Spoken';

export type FileUploadProps = FieldText & {
  /** What a browser offers first and what is taken, such as "image/*,.pdf". Your server still has to check. */
  accept?: string;
  multiple?: boolean;
  /** The largest file, in megabytes. */
  maxSize?: number;
  /** All files that are chosen now. A form gets them too, under `name`. */
  onChange?: (files: File[]) => void;
  name?: string;
  id?: string;
};

export const fileSize = (bytes: number) => (bytes < 1000 ? `${bytes} bytes` : bytes < 999_500 ? `${Math.round(bytes / 1000)} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`);

/** The rule of the `accept` attribute, which browsers do not apply to files that are dropped. */
export const accepts = (accept: string | undefined, { name, type }: { name: string; type: string }) => !accept?.trim() || accept.split(',').map((one) => one.trim().toLowerCase()).filter(Boolean).some((one) => (one.startsWith('.') ? name.toLowerCase().endsWith(one) : one.endsWith('/*') ? type.toLowerCase().startsWith(one.slice(0, -1)) : type.toLowerCase() === one));

const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/** The browser's own file field, lying unseen over the drawing: a click, the keyboard and dropping a file all work. */
export function FileUpload({ label, help, error, required, disabled, className, accept, multiple = false, maxSize, onChange, name, id: given }: FileUploadProps) {
  const [files, setFiles] = useState<File[]>([]), [problem, setProblem] = useState<string>(), [said, setSaid] = useState<string>(), [over, setOver] = useState(false);
  const wrong = error ?? problem, { id, aria } = useField({ help, error: wrong }, given);
  const input = useRef<HTMLInputElement>(null), buttons = useRef<(HTMLButtonElement | null)[]>([]), go = useRef<number>(undefined);

  /** The field must hold the same files as the list, or a form would send others. */
  const keep = (next: File[]) => {
    if (input.current && typeof DataTransfer !== 'undefined') { const all = new DataTransfer(); next.forEach((file) => all.items.add(file)); input.current.files = all.files; }
    setFiles(next);
    onChange?.(next);
  };
  const add = (chosen: File[]) => {
    const bad: string[] = [], good = chosen.filter((file) => {
      const why = !accepts(accept, file) ? 'is not a type we can take' : maxSize !== undefined && file.size > maxSize * 1_000_000 ? `is larger than ${maxSize} MB` : undefined;
      if (why) bad.push(`${file.name} ${why}.`);
      return !why;
    });
    setProblem(bad.join(' ') || undefined);
    const fresh = good.filter((file) => !multiple || !files.some((old) => same(old, file)));
    if (fresh.length) setSaid(`Added: ${fresh.map((file) => file.name).join(', ')}`);
    keep(multiple ? [...files, ...fresh] : fresh.length ? fresh.slice(0, 1) : files);
  };
  const remove = (i: number) => { go.current = i; setProblem(undefined); setSaid(`Removed: ${files[i]!.name}`); keep(files.filter((_, n) => n !== i)); };

  // The button that was pressed is gone, so the focus goes to the next one.
  useEffect(() => {
    if (go.current !== undefined) (files.length ? buttons.current[Math.min(go.current, files.length - 1)] : input.current)?.focus();
    go.current = undefined;
  }, [files]);
  useEffect(() => {
    const form = input.current?.form, clear = () => { setFiles([]); setProblem(undefined); setSaid(undefined); };
    form?.addEventListener('reset', clear);
    return () => form?.removeEventListener('reset', clear);
  }, []);

  return (
    <Field id={id} label={label} help={help} error={wrong} required={required} disabled={disabled} className={className}>
      <div className="ph-upload" data-over={over || undefined} data-invalid={wrong ? true : undefined}>
        <span className="ph-upload-back" aria-hidden="true" />
        <span className="ph-upload-letter"><Icon name="upload" /><span id={`${id}-words`}>{multiple ? 'Choose files' : 'Choose a file'}<span aria-hidden="true"> or drop {multiple ? 'them' : 'it'} here</span></span></span>
        <span className="ph-upload-pocket" aria-hidden="true" />
        <input {...aria} ref={input} type="file" name={name} accept={accept} multiple={multiple} disabled={disabled} required={required} aria-labelledby={`${id}-label ${id}-words`}
          onDragEnter={() => setOver(true)} onDragLeave={() => setOver(false)} onDrop={() => setOver(false)}
          onChange={(event) => { const chosen = [...(event.target.files ?? [])]; if (chosen.length) add(chosen); else keep(files); }} />
      </div>
      {files.length > 0 && (
        <ul role="list" aria-label={`${label}, chosen`} className="ph-files">
          {files.map((file, i) => <li key={`${file.name}-${file.size}-${file.lastModified}`}><span className="ph-file-name">{file.name}</span><span className="ph-file-size">{fileSize(file.size)}</span><button ref={(element) => { buttons.current[i] = element; }} type="button" className="ph-remove" aria-label={`Remove ${file.name}`} disabled={disabled} onClick={() => remove(i)}><Icon name="close" /></button></li>)}
        </ul>
      )}
      <Spoken live>{said}</Spoken>
    </Field>
  );
}
