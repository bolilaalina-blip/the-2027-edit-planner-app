import { useLocation } from 'react-router';
import { Fold } from '@/components/Fold';
import { PageTitle } from '@/components/PageTitle';
import { Button, Field, Toggle } from '@/components/ui';
import { RoomStyles, roomOf } from '@/features/room/RoomStyles';
import { MONTHS, parts } from '@/lib/dates';
import { play } from '@/lib/sound';
import { isInstalled } from '@/state/app';
import { update, useData } from '@/state/store';
import { setCover } from '@/state/ui';
import { BackupPanel } from './Backup';
import { HomeScreenPanel } from './HomeScreen';
import { RegionOptions, SectionOptions } from './Options';
import { Reminders } from './Reminders';
import { THEMES, ThemePicker } from './ThemePicker';

/** Every group is folded and says in one line how it is set. A link can open one: state={{ open: 'backup' }}. */
export default function Settings() {
  const s = useData((d) => d.settings);
  const { state } = useLocation();
  const start = (state as { open?: string } | null)?.open;
  const { name, bloom, room, gamification, sounds, hidden } = s;
  const saved = s.backupOn && parts(s.backupOn);
  return (
    <>
      <PageTitle line="Make it yours.">Settings</PageTitle>
      <div className="grid max-w-[820px] gap-3">
        <Fold title="Theme" now={THEMES.find((t) => t.id === s.theme)?.label}><ThemePicker /></Fold>
        <Fold title="Name and dates" now={[name.trim(), s.currency].filter(Boolean).join(', ')}>
          <div className="mb-4 md:max-w-[calc(50%-0.5rem)]"><Field label="Name" value={name} maxLength={40} autoComplete="given-name" onChange={(e) => update((d) => { d.settings.name = e.target.value; })} /></div>
          <RegionOptions />
        </Fold>
        <Fold title="Sections" now={hidden.length ? `${hidden.length} hidden` : 'All shown'}>
          <p className="mb-1 text-muted">Hide what you do not need. Nothing you wrote is deleted.</p>
          <SectionOptions />
        </Fold>
        <Fold title="Room" now={room ? roomOf(s.roomStyle).label : 'Off'}>
          <Toggle label="Show my room on Today" checked={room} onChange={(v) => update((d) => { d.settings.room = v; })} />
          <p className="mt-1 text-sm text-muted">Tap a thing in the room to open its part of the planner. Drag sideways to look around.</p>
          {room && <div className="mt-4"><RoomStyles /></div>}
        </Fold>
        <Fold title="Flowers and coins" now={!bloom ? 'Off' : gamification ? 'On' : 'Flowers only'}>
          <Toggle label="Show my flowers" checked={bloom} onChange={(v) => update((d) => { d.settings.bloom = v; })} />
          {bloom && <><Toggle label="Coins, quests and seals" checked={gamification} onChange={(v) => update((d) => { d.settings.gamification = v; })} /><Toggle label="Soft sounds" checked={sounds} onChange={(v) => { update((d) => { d.settings.sounds = v; }); if (v) play('chime'); }} /></>}
          <p className="mt-1 text-sm text-muted">Turn off whatever you do not need. Everything you earned stays safe.</p>
        </Fold>
        <Fold title="Reminders" start={start === 'reminders'} now="In your calendar"><Reminders /></Fold>
        <Fold title="Backup" start={start === 'backup'} now={saved ? `Last on ${saved.d} ${MONTHS[saved.m - 1]!.slice(0, 3)}` : 'Not saved yet'}><BackupPanel /></Fold>
        <Fold title="On your home screen" now={isInstalled() ? 'Done' : 'How to'}><HomeScreenPanel /></Fold>
        <Fold title="About" now={`Version ${__APP_VERSION__}`}>
          <p className="max-w-[56ch]">2027 Planner, by HerPlanToBloom. Everything you write stays on this device.</p>
          <p className="mt-3 text-muted">The opening plays the first time: a year of petals that gathers into a flower.</p>
          <Button variant="outline" className="mt-3" onClick={() => setCover(true)}>Play the opening again</Button>
        </Fold>
      </div>
    </>
  );
}
