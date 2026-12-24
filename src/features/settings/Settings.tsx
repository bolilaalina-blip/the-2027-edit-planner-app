import { Link } from 'react-router';
import { PageTitle } from '@/components/PageTitle';
import { Card, Field, Segmented, Toggle } from '@/components/ui';
import { update, useData } from '@/state/store';
import { BackupPanel } from './Backup';
import { RegionOptions, SectionOptions } from './Options';
import { ThemePicker } from './ThemePicker';

export default function Settings() {
  const { name, bloom, gentleDays } = useData((d) => d.settings);
  return (
    <>
      <PageTitle line="Make it yours.">Settings</PageTitle>
      <div className="space-y-5">
        <ThemePicker />
        <Card title="You"><div className="max-w-[420px]"><Field label="Name" value={name} maxLength={40} autoComplete="given-name" onChange={(e) => update((d) => { d.settings.name = e.target.value; })} /></div></Card>
        <Card title="Dates and money"><RegionOptions /></Card>
        <Card title="Sections">
          <p className="mb-1 text-muted">Hide what you do not need. Nothing you wrote is deleted.</p>
          <SectionOptions />
        </Card>
        <Card title="Bloom"><Toggle label="Show my flowers" checked={bloom} onChange={(v) => update((d) => { d.settings.bloom = v; })} /></Card>
        <Card title="Gentle days"><p className="mb-3 max-w-[60ch] text-muted">A gentle day pauses your habits and keeps every streak.</p><div className="max-w-[420px]"><Segmented label="In each month" value={String(gentleDays) as '1' | '2'} onChange={(v) => update((d) => { d.settings.gentleDays = Number(v) as 1 | 2; })} options={[{ id: '1', label: 'One' }, { id: '2', label: 'Two' }]} /></div></Card>
        <Card title="Backup"><BackupPanel /></Card>
        <Card title="About">
          <p className="max-w-[56ch]">The 2027 Edit, by HerPlanToBloom. Version {__APP_VERSION__}. Everything you write stays on this device.</p>
          <Link to="/kit" className="-mb-2 inline-flex min-h-11 items-center font-semibold text-accent hover:underline">See the UI kit</Link>
        </Card>
      </div>
    </>
  );
}
