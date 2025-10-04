import { format } from 'date-fns';

export interface DateRange {
  from: Date;
  to: Date;
}

export const getDefaultDateRange = (): DateRange => ({
  from: new Date('2021-01-01T00:00:00.000Z'),
  to: new Date('2021-03-31T23:59:59.999Z'),
});

export function parseDateRangeFromQuery(
  query: Record<string, string | string[] | undefined>
): DateRange {
  const { start, end } = query;

  if (typeof start === 'string' && typeof end === 'string') {
    try {
      const startDate = new Date(`${start}T00:00:00.000Z`);
      const endDate = new Date(`${end}T23:59:59.999Z`);

      if (!Number.isNaN(startDate.getTime()) && !Number.isNaN(endDate.getTime())) {
        return { from: startDate, to: endDate };
      }
    } catch {
      console.warn('Invalid date format in URL params');
    }
  }

  return getDefaultDateRange();
}

export function parseCompaniesFromQuery(
  query: Record<string, string | string[] | undefined>
): string[] {
  const { companies } = query;

  if (typeof companies === 'string' && companies.trim()) {
    try {
      return companies.split(',').filter(isin => isin.trim());
    } catch {
      console.warn('Invalid companies format in URL params');
    }
  }

  return [];
}

export function serializeDateRange(dateRange: DateRange): { start: string; end: string } {
  return {
    start: format(dateRange.from, 'yyyy-MM-dd'),
    end: format(dateRange.to, 'yyyy-MM-dd'),
  };
}

export function serializeCompanies(companies: string[]): string {
  return companies.join(',');
}
