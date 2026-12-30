import { useId, useState, type ButtonHTMLAttributes, type ComponentProps, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon, type IconName } from './Icon';
import { Slant } from './Slant';

const VARIANTS = {
  primary: 'bg-cta text-on-cta hover:brightness-95',
  outline: 'bg-paper border border-control hover:bg-soft',
  quiet: 'text-accent hover:bg-soft hover:text-ink',
  danger: 'bg-paper border border-control text-(--urgent) hover:bg-soft',
};

export function Button({ variant = 'primary', className = '', ...p }: ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }) {
  return <button type="button" {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 font-medium transition-colors duration-150 disabled:opacity-45 ${VARIANTS[variant]} ${className}`} />;
}

export function Card({ title, aside, children, className = '' }: { title?: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-card bg-paper p-4 shadow-card md:p-5 ${className}`}>
      {title && <div className="mb-1.5 flex min-h-8 items-center justify-between gap-3"><h2 className="font-display text-[21px]"><Slant>{title}</Slant></h2>{aside}</div>}
      {children}
    </section>
  );
}

const control = 'mt-1 w-full min-h-12 rounded-control border border-control bg-paper px-3.5 py-2 text-base placeholder:text-muted';

function Labelled({ label, hint, id, children }: { label: string; hint?: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-medium">{label}</label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function Field({ label, hint, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const id = useId();
  return <Labelled {...{ label, hint, id }}><input id={id} aria-describedby={hint && `${id}-hint`} {...p} className={control} /></Labelled>;
}

export function Select({ label, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return <Labelled {...{ label, id }}><select id={id} {...p} className={control}>{children}</select></Labelled>;
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-11 w-full items-center justify-between gap-4 text-left">
      {label}
      <span className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-150 ${checked ? 'border-accent bg-accent' : 'border-control'}`}>
        <span className={`absolute top-[3px] left-[3px] h-4 w-4 rounded-full transition-transform duration-150 ${checked ? 'translate-x-5 bg-on-accent' : 'bg-control'}`} />
      </span>
    </button>
  );
}

/** Native radios underneath, so arrow keys work without extra code. */
export function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1 text-[15px] font-medium">{label}</legend>
      <div className="flex gap-1 rounded-full bg-paper p-1 shadow-card">
        {options.map((o) => (
          <label key={o.id} className={`relative flex min-h-11 flex-1 items-center justify-center text-center rounded-full ${options.length > 4 ? 'px-1 text-[14px] sm:px-2 sm:text-[15px]' : 'px-2 text-[15px]'} transition-colors duration-150 has-checked:bg-cta has-checked:font-medium has-checked:text-on-cta has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent`}>
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function IconButton({ label, icon, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; icon: IconName }) {
  return <button type="button" aria-label={label} {...p} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-soft disabled:opacity-35 ${className}`}><Icon name={icon} size={20} /></button>;
}

/** One line to type into, with a plus. Enter adds and keeps the cursor for the next one. */
export function QuickAdd({ label, hint = label, onAdd }: { label: string; hint?: string; onAdd: (text: string) => void }) {
  const [text, setText] = useState('');
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onAdd(text.trim()); setText(''); } }}
      className="mt-1 flex items-center gap-1"
    >
      <input value={text} onChange={(e) => setText(e.target.value)} aria-label={label} placeholder={hint} maxLength={200} enterKeyHint="done" className="min-h-11 min-w-0 flex-1 rounded-control bg-transparent text-base placeholder:text-muted" />
      <IconButton type="submit" label={`${label}: add`} icon="plus" disabled={!text.trim()} className="text-accent" />
    </form>
  );
}

/** Writing space that grows with the text. */
export function Lines({ label, hideLabel, rows = 2, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hideLabel?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-[15px] font-medium'}>{label}</label>
      <textarea id={id} rows={rows} maxLength={5000} {...p} className="ruled block w-full resize-none border-0 p-0 text-base [field-sizing:content] placeholder:text-muted" style={{ minHeight: rows * 32 }} />
    </div>
  );
}
