import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Banner } from '@/components/Banner';
import { Icon } from '@/components/Icon';
import { Button, Segmented } from '@/components/ui';
import { clampToYear, monthKey } from '@/lib/dates';
import { formatMoney, savedIn } from '@/lib/money';
import { useData } from '@/state/store';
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
  const saved = useData((d) => d.money.jars).reduce((n, j) => n + savedIn(j), 0);
  const cur = useData((d) => d.settings.currency);
  const [adding, setAdding] = useState(false);
  const added = () => setAdding(false);
  const add = () => { if (view === 'year') void navigate('/money', { replace: true }); setAdding(true); };
  return (
    <>
      <Banner over="Money" line={view === 'savings' ? 'Give every wish a jar and let it fill slowly.' : 'Know where it goes, and choose.'} stat={{ value: formatMoney(saved, cur), label: 'in jars' }} art="jar" action={<Button onClick={add}><Icon name="plus" size={18} />{view === 'savings' ? 'New jar' : 'Add an entry'}</Button>}>{view === 'savings' ? 'Saving for lovely things' : 'Money, without the knot'}</Banner>
      <div className="mb-5 max-w-[480px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'month' ? '/money' : `/money/${v}`, { replace: true })} options={[{ id: 'month', label: 'Month' }, { id: 'savings', label: 'Savings' }, { id: 'year', label: 'Year' }]} /></div>
      {view === 'savings' ? <Savings today={device} adding={adding} onAdded={added} /> : view === 'year' ? <YearMoney today={device} /> : <MonthMoney key={month} month={month} today={device} adding={adding} onAdded={added} />}
      <p className="mt-6 text-sm text-muted">For personal tracking only, not financial advice.</p>
    </>
  );
}
