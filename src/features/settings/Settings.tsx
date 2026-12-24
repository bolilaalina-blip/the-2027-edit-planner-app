import { Link } from 'react-router';
import { PageTitle } from '@/components/PageTitle';
import { Card, Field, Toggle } from '@/components/ui';
import { update, useData } from '@/state/store';
import { BackupPanel } from './Backup';
import { RegionOptions, SectionOptions } from './Options';
import { ThemePicker } from './ThemePicker';

export default function Settings() {
  const { name, bloom } = useData((d) => d.settings);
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
        <Card title="Bloom"><Toggle label="Show my flower" checked={bloom} onChange={(v) => update((d) => { d.settings.bloom = v; })} /></Card>
        <Card title="Backup"><BackupPanel /></Card>
        <Card title="About">
          <p className="max-w-[56ch]">The 2027 Edit, by HerPlanToBloom. Version {__APP_VERSION__}. Everything you write stays on this device.</p>
          <Link to="/kit" className="-mb-2 inline-flex min-h-11 items-center font-semibold text-accent hover:underline">See the UI kit</Link>
        </Card>
      </div>
    </>
  );
}
