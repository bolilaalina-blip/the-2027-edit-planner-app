import { Link } from 'react-router';
import { usePrefs } from '@/app/prefs';
import { Segmented } from '@/components/ui';
import { ThemePicker } from './ThemePicker';

export default function Settings() {
  const { weekStart, setWeekStart } = usePrefs();
  return (
    <>
      <h1 className="font-display text-[56px] leading-none tracking-[-0.02em] md:text-[96px]">Settings</h1>
      <p className="mt-4 font-serif text-2xl text-muted italic md:text-3xl">Make it yours.</p>
      <div className="mt-10 space-y-9">
        <ThemePicker />
        <div className="max-w-[420px]"><Segmented label="Week starts on" value={weekStart} onChange={setWeekStart} options={[{ id: 'mon', label: 'Monday' }, { id: 'sun', label: 'Sunday' }]} /></div>
        <section className="border-t border-line pt-6">
          <h2 className="font-display text-2xl">About</h2>
          <p className="mt-2 max-w-[56ch]">The 2027 Edit, by HerPlanToBloom. Version {__APP_VERSION__}. Everything you write stays on this device.</p>
          <Link to="/kit" className="mt-2 inline-flex min-h-11 items-center underline decoration-line underline-offset-[6px] hover:text-accent">See the UI kit</Link>
        </section>
      </div>
    </>
  );
}
