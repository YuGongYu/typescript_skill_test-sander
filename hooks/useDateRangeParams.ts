import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import {
  type DateRange,
  getDefaultDateRange,
  parseDateRangeFromQuery,
  serializeDateRange,
} from '@/lib/url-params';

export function useDateRangeParams() {
  const router = useRouter();
  const [dateRange, setDateRangeState] = useState<DateRange>(getDefaultDateRange);

  useEffect(() => {
    if (!router.isReady) return;

    const parsedDateRange = parseDateRangeFromQuery(router.query);
    setDateRangeState(parsedDateRange);

    const { start, end } = router.query;
    const defaultRange = getDefaultDateRange();

    if (!start || !end) {
      const query = { ...router.query };
      const serialized = serializeDateRange(defaultRange);
      query.start = serialized.start;
      query.end = serialized.end;

      router.replace(
        {
          pathname: router.pathname,
          query,
        },
        undefined,
        { shallow: true }
      );
    }
  }, [router.isReady, router.query, router]);

  const setDateRange = useCallback(
    (range: DateRange) => {
      setDateRangeState(range);

      const query = { ...router.query };
      const serialized = serializeDateRange(range);
      query.start = serialized.start;
      query.end = serialized.end;

      router.replace(
        {
          pathname: router.pathname,
          query,
        },
        undefined,
        { shallow: true }
      );
    },
    [router]
  );

  return {
    dateRange,
    setDateRange,
  };
}
