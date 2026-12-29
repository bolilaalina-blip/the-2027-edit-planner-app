import { useNavigate, useParams } from 'react-router';
import { PageTitle } from '@/components/PageTitle';
import { Segmented } from '@/components/ui';
import { clampToYear, monthKey } from '@/lib/dates';
import { useDeviceToday } from '@/state/ui';
import { MonthMoney } from './MonthMoney';
import { Savings } from './Savings';
import { YearMoney } from './YearMoney';

export default function Money() {
  const { view: param = '' } = useParams();
  const navigate = useNavigate();
  const device = useDeviceToday();
  const month = /^(0[1-9]|1[0-2])$/.test(param) ? `2027-${param}` : monthKey(clampToYear(device));
  const view = param === 'savings' || param === 'year' ? param : 'month';
  return (
    <>
      <PageTitle line="Know where it goes, and choose.">Money</PageTitle>
      <div className="mb-5 max-w-[480px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'month' ? '/money' : `/money/${v}`, { replace: true })} options={[{ id: 'month', label: 'Month' }, { id: 'savings', label: 'Savings' }, { id: 'year', label: 'Year' }]} /></div>
      {view === 'savings' ? <Savings today={device} /> : view === 'year' ? <YearMoney today={device} /> : <MonthMoney key={month} month={month} today={device} />}
      <p className="mt-6 text-sm text-muted">For personal tracking only, not financial advice.</p>
    </>
  );
}
