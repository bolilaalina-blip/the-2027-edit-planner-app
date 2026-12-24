import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

const VARIANTS = {
  primary: 'bg-accent text-on-accent hover:brightness-110',
  outline: 'bg-paper border border-control hover:bg-soft',
  quiet: 'text-accent hover:bg-soft',
};

export function Button({ variant = 'primary', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS }) {
  return <button type="button" {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 font-semibold transition-colors duration-150 disabled:opacity-45 ${VARIANTS[variant]} ${className}`} />;
}

export function Card({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-card bg-paper p-4 shadow-card md:p-5 ${className}`}>
      {title && <h3 className="mb-2 font-display text-[21px]">{title}</h3>}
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

export function RuledArea({ label, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const id = useId();
  return <Labelled {...{ label, id }}><textarea id={id} rows={4} {...p} className="ruled block w-full resize-y border-0 bg-transparent p-0 text-base placeholder:text-muted" /></Labelled>;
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
    <fieldset>
      <legend className="mb-1 text-[15px] font-medium">{label}</legend>
      <div className="flex gap-1 rounded-control bg-line p-1">
        {options.map((o) => (
          <label key={o.id} className="relative flex min-h-11 flex-1 items-center justify-center px-2 text-center text-[15px] rounded-[9px] transition-colors duration-150 has-checked:bg-paper has-checked:font-semibold has-checked:shadow-card has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
