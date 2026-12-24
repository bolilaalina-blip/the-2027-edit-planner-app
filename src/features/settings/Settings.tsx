import { Link } from 'react-router';
import { usePrefs } from '@/app/prefs';
import { PageTitle } from '@/components/PageTitle';
import { Card, Segmented } from '@/components/ui';
import { ThemePicker } from './ThemePicker';

export default function Settings() {
  const { weekStart, setWeekStart } = usePrefs();
  return (
    <>
      <PageTitle line="Make it yours.">Settings</PageTitle>
      <div className="space-y-5">
        <ThemePicker />
        <Card><div className="max-w-[420px]"><Segmented label="Week starts on" value={weekStart} onChange={setWeekStart} options={[{ id: 'mon', label: 'Monday' }, { id: 'sun', label: 'Sunday' }]} /></div></Card>
        <Card title="About">
          <p className="max-w-[56ch]">The 2027 Edit, by HerPlanToBloom. Version {__APP_VERSION__}. Everything you write stays on this device.</p>
          <Link to="/kit" className="-mb-2 inline-flex min-h-11 items-center font-semibold text-accent hover:underline">See the UI kit</Link>
        </Card>
      </div>
    </>
  );
}
