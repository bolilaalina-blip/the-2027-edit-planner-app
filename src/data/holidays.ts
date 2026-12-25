import type { ISODate } from '@/lib/dates';

/**
 * Public holidays 2027, national only.
 * TODO before the first sale: check every list against the government page of that country, then set `verified: true`.
 * December 2026: the dates agree with public sources found by search (see docs/QA.md), but not every government page was opened.
 * Left out on purpose, because they differ by region or are not settled:
 *   Australia: King's Birthday, Labour Day, substitute days for ANZAC Day, Christmas and Boxing Day
 *   Canada: provincial holidays (Family Day, Civic Holiday, Boxing Day)
 *   Germany: state holidays (Epiphany, Corpus Christi, Reformation Day, All Saints)
 *   UK: Scotland and Northern Ireland; the list is England and Wales
 */
export interface Country { id: string; name: string; verified: boolean; days: [ISODate, string][] }
const d = (md: string, name: string): [ISODate, string] => [`2027-${md}`, name];

export const COUNTRIES: Country[] = [
  { id: 'IE', name: 'Ireland', verified: false, days: [d('01-01', 'New Year’s Day'), d('02-01', 'St Brigid’s Day'), d('03-17', 'St Patrick’s Day'), d('03-29', 'Easter Monday'), d('05-03', 'May Day'), d('06-07', 'June Bank Holiday'), d('08-02', 'August Bank Holiday'), d('10-25', 'October Bank Holiday'), d('12-25', 'Christmas Day'), d('12-26', 'St Stephen’s Day')] },
  { id: 'GB', name: 'UK (England and Wales)', verified: false, days: [d('01-01', 'New Year’s Day'), d('03-26', 'Good Friday'), d('03-29', 'Easter Monday'), d('05-03', 'Early May bank holiday'), d('05-31', 'Spring bank holiday'), d('08-30', 'Summer bank holiday'), d('12-27', 'Christmas Day (substitute)'), d('12-28', 'Boxing Day (substitute)')] },
  { id: 'US', name: 'USA', verified: false, days: [d('01-01', 'New Year’s Day'), d('01-18', 'Martin Luther King Jr. Day'), d('02-15', 'Presidents’ Day'), d('05-31', 'Memorial Day'), d('06-19', 'Juneteenth'), d('07-04', 'Independence Day'), d('09-06', 'Labor Day'), d('10-11', 'Columbus / Indigenous Peoples’ Day'), d('11-11', 'Veterans Day'), d('11-25', 'Thanksgiving'), d('12-25', 'Christmas Day')] },
  { id: 'UA', name: 'Ukraine', verified: false, days: [d('01-01', 'New Year'), d('03-08', 'International Women’s Day'), d('05-01', 'Labour Day'), d('05-02', 'Easter'), d('05-08', 'Day of Remembrance and Victory'), d('06-20', 'Trinity'), d('06-28', 'Constitution Day'), d('07-15', 'Statehood Day'), d('08-24', 'Independence Day'), d('10-01', 'Defenders Day'), d('12-25', 'Christmas')] },
  { id: 'PL', name: 'Poland', verified: false, days: [d('01-01', 'New Year’s Day'), d('01-06', 'Epiphany'), d('03-28', 'Easter Sunday'), d('03-29', 'Easter Monday'), d('05-01', 'Labour Day'), d('05-03', 'Constitution Day'), d('05-16', 'Pentecost'), d('05-27', 'Corpus Christi'), d('08-15', 'Assumption / Armed Forces Day'), d('11-01', 'All Saints’ Day'), d('11-11', 'Independence Day'), d('12-24', 'Christmas Eve'), d('12-25', 'Christmas Day'), d('12-26', 'Second Day of Christmas')] },
  { id: 'DE', name: 'Germany', verified: false, days: [d('01-01', 'New Year’s Day'), d('03-26', 'Good Friday'), d('03-29', 'Easter Monday'), d('05-01', 'Labour Day'), d('05-06', 'Ascension Day'), d('05-17', 'Whit Monday'), d('10-03', 'German Unity Day'), d('12-25', 'Christmas Day'), d('12-26', 'Second Day of Christmas')] },
  { id: 'FR', name: 'France', verified: false, days: [d('01-01', 'New Year’s Day'), d('03-29', 'Easter Monday'), d('05-01', 'Labour Day'), d('05-06', 'Ascension Day'), d('05-08', 'Victory Day'), d('05-17', 'Whit Monday'), d('07-14', 'Bastille Day'), d('08-15', 'Assumption'), d('11-01', 'All Saints’ Day'), d('11-11', 'Armistice Day'), d('12-25', 'Christmas Day')] },
  { id: 'CA', name: 'Canada', verified: false, days: [d('01-01', 'New Year’s Day'), d('03-26', 'Good Friday'), d('05-24', 'Victoria Day'), d('07-01', 'Canada Day'), d('09-06', 'Labour Day'), d('09-30', 'Truth and Reconciliation Day'), d('10-11', 'Thanksgiving'), d('11-11', 'Remembrance Day'), d('12-25', 'Christmas Day')] },
  { id: 'AU', name: 'Australia', verified: false, days: [d('01-01', 'New Year’s Day'), d('01-26', 'Australia Day'), d('03-26', 'Good Friday'), d('03-29', 'Easter Monday'), d('04-25', 'ANZAC Day'), d('12-25', 'Christmas Day'), d('12-26', 'Boxing Day')] },
];

const maps = new Map(COUNTRIES.map((c) => [c.id, new Map(c.days)]));
export const holidayOn = (country: string | null, date: ISODate) => (country ? maps.get(country)?.get(date) : undefined);
