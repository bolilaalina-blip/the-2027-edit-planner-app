import { toIcs, type Item } from '@/lib/ics';
import { saveFile } from '@/lib/storage/backup';
import { toast } from '@/state/ui';

/** Hands the entries to the phone's own calendar, which can ring while the planner is closed. */
export async function toCalendar(items: Item[], name = 'my-2027-dates') {
  if (!items.length) return;
  if (await saveFile(new File([toIcs(items)], `${name}.ics`, { type: 'text/calendar' }))) toast('Open the file to add it to your calendar');
}
