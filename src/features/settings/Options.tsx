import { COUNTRIES } from '@/data/holidays';
import { Segmented, Select, Toggle } from '@/components/ui';
import { SECTIONS } from '@/data/sections';
import type { SectionId, Settings } from '@/lib/model';
import { update, useData } from '@/state/store';

const CURRENCIES: [Settings['currency'], string][] = [['€', 'Euro'], ['$', 'US dollar'], ['£', 'Pound'], ['₴', 'Hryvnia'], ['zł', 'Złoty'], ['CA$', 'Canadian dollar'], ['A$', 'Australian dollar'], ['CHF', 'Swiss franc'], ['kr', 'Krona / krone'], ['Kč', 'Czech koruna']];
const put = (patch: Partial<Settings>) => update((d) => { Object.assign(d.settings, patch); });

export function RegionOptions() {
  const s = useData((d) => d.settings);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Segmented label="Week starts on" value={s.weekStart} onChange={(weekStart) => put({ weekStart })} options={[{ id: 'mon', label: 'Monday' }, { id: 'sun', label: 'Sunday' }]} />
      <Segmented label="Time" value={s.timeFormat} onChange={(timeFormat) => put({ timeFormat })} options={[{ id: '24', label: '18:30' }, { id: '12', label: '6:30 pm' }]} />
      <Select label="Currency" value={s.currency} onChange={(e) => put({ currency: e.target.value as Settings['currency'] })}>{CURRENCIES.map(([id, name]) => <option key={id} value={id}>{id} {name}</option>)}</Select>
      <Select label="Public holidays" value={s.holidays ?? ''} onChange={(e) => put({ holidays: e.target.value || null })}>
        <option value="">Do not show</option>
        {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
    </div>
  );
}

export function SectionOptions() {
  const hidden = useData((d) => d.settings.hidden);
  return (
    <div className="grid gap-x-8 md:grid-cols-2">
      {SECTIONS.filter((s) => !['today', 'garden', 'settings'].includes(s.id)).map((s) => {
        const id = s.id as SectionId;
        return <Toggle key={id} label={s.label} checked={!hidden.includes(id)} onChange={(on) => put({ hidden: on ? hidden.filter((x) => x !== id) : [...hidden, id] })} />;
      })}
    </div>
  );
}
