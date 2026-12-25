import { Sheet } from '@/components/Sheet';
import { IconButton, QuickAdd } from '@/components/ui';
import { newId, type Category } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

const KINDS: { id: Category['kind']; label: string }[] = [{ id: 'variable', label: 'Everyday' }, { id: 'fixed', label: 'Fixed' }, { id: 'income', label: 'Money in' }];

export function Categories({ onClose }: { onClose: () => void }) {
  const categories = useData((d) => d.money.categories);
  const edit = (id: string, fn: (c: Category) => void) => update((d) => { const c = d.money.categories.find((x) => x.id === id); if (c) fn(c); });
  const remove = (c: Category) => { edit(c.id, (x) => { x.gone = true; }); toast(`${c.name} hidden. Its entries stay.`, () => edit(c.id, (x) => { delete x.gone; })); };
  return (
    <Sheet open onClose={onClose} title="Categories">
      <div className="space-y-5">
        {KINDS.map((k) => (
          <section key={k.id}>
            <h3 className="font-semibold">{k.label}</h3>
            <ul className="divide-y divide-dashed divide-line">
              {categories.filter((c) => c.kind === k.id && !c.gone).map((c) => (
                <li key={c.id} className="flex min-h-12 items-center"><input defaultValue={c.name} aria-label={`Name of ${c.name}`} maxLength={24} onChange={(e) => e.target.value.trim() && edit(c.id, (x) => { x.name = e.target.value.trim(); })} onBlur={(e) => { if (!e.target.value.trim()) e.target.value = c.name; }} className="min-h-11 min-w-0 flex-1 rounded-control bg-transparent text-base" /><IconButton label={`Hide ${c.name}`} icon="close" className="-mr-2 text-muted" onClick={() => remove(c)} /></li>
              ))}
            </ul>
            <QuickAdd label={`Add to ${k.label}`} hint="Add a category" onAdd={(name) => update((d) => { d.money.categories.push({ id: newId(), name: name.slice(0, 24), kind: k.id }); })} />
          </section>
        ))}
      </div>
    </Sheet>
  );
}
