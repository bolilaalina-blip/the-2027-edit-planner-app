import { PageTitle } from '@/components/PageTitle';
import { Button, Card, Field, Segmented, Toggle } from '@/components/ui';
import { levelName } from '@/lib/play';
import { play } from '@/lib/sound';
import { RoomStyles } from '@/features/room/RoomStyles';
import { update, useData } from '@/state/store';
import { setCover } from '@/state/ui';
import { HomeScreenPanel } from './HomeScreen';
import { BackupPanel } from './Backup';
import { RegionOptions, SectionOptions } from './Options';
import { ThemePicker } from './ThemePicker';

export default function Settings() {
  const { name, bloom, room, gentleDays, gamification, sounds, opening } = useData((d) => d.settings);
  const level = useData((d) => d.play.level);
  return (
    <>
      <PageTitle line="Make it yours.">Settings</PageTitle>
      <div className="space-y-5">
        <ThemePicker />
        <Card title="You"><div className="max-w-[420px]"><Field label="Name" value={name} maxLength={40} autoComplete="given-name" onChange={(e) => update((d) => { d.settings.name = e.target.value; })} /></div>{bloom && gamification && <p className="mt-3 text-muted">Gardener level {level}: {levelName(level)}</p>}</Card>
        <Card title="Dates and money"><RegionOptions /></Card>
        <Card title="Sections">
          <p className="mb-1 text-muted">Hide what you do not need. Nothing you wrote is deleted.</p>
          <SectionOptions />
        </Card>
        <Card title="Flower room"><Toggle label="Show my room on Today" checked={room} onChange={(v) => update((d) => { d.settings.room = v; })} /><p className="mt-1 text-sm text-muted">Tap a thing in the room to open its part of the planner. Drag sideways to look around.</p>{room && <div className="mt-4"><RoomStyles /></div>}</Card>
        <Card title="The opening"><Toggle label="Open my planner with a flower" checked={opening} onChange={(v) => update((d) => { d.settings.opening = v; })} /><p className="mt-1 text-sm text-muted">Once a day, for a few seconds. Every day gives it one more petal.</p><Button variant="outline" className="mt-3" onClick={() => setCover('story')}>Play it again</Button></Card>
        <Card title="Bloom"><Toggle label="Show my flowers" checked={bloom} onChange={(v) => update((d) => { d.settings.bloom = v; })} />
          {bloom && <><Toggle label="Levels, quests and seals" checked={gamification} onChange={(v) => update((d) => { d.settings.gamification = v; })} /><Toggle label="Soft sounds" checked={sounds} onChange={(v) => { update((d) => { d.settings.sounds = v; }); if (v) play('chime'); }} /></>}
          <p className="mt-1 text-sm text-muted">Turn off whatever you do not need. Everything you earned stays safe.</p></Card>
        <Card title="Gentle days"><p className="mb-3 max-w-[60ch] text-muted">A gentle day pauses your habits and keeps every streak.</p><div className="max-w-[420px]"><Segmented label="In each month" value={String(gentleDays) as '1' | '2'} onChange={(v) => update((d) => { d.settings.gentleDays = Number(v) as 1 | 2; })} options={[{ id: '1', label: 'One' }, { id: '2', label: 'Two' }]} /></div></Card>
        <Card title="On your home screen"><HomeScreenPanel /></Card>
        <Card title="Backup"><BackupPanel /></Card>
        <Card title="About">
          <p className="max-w-[56ch]">The 2027 Edit, by HerPlanToBloom. Version {__APP_VERSION__}. Everything you write stays on this device.</p>
        </Card>
      </div>
    </>
  );
}
