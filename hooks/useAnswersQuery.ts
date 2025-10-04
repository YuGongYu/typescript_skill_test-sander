import { useQuery } from '@tanstack/react-query';
import { useCompaniesParams } from '@/hooks/useCompanyParams';
import { useDateRangeParams } from '@/hooks/useDateRangeParams';
import type { Answer, AnswersQuery } from '@/models';
import { getAnswers } from '@/pages/api/answers';

export function useAnswersOptions(query: AnswersQuery) {
  return {
    queryKey: ['answers', query],
    queryFn: () => {
      const searchParams = new URLSearchParams();
      if (query) {
        Object.entries(query).forEach(([key, value]) => {
          searchParams.set(key, value as string);
        });
      }
      return fetch(`/api/answers?${searchParams.toString()}`).then(res => res.json()) as Promise<
        Answer[]
      >;
    },
  };
}

export function useAnswersOptionsServer(query: AnswersQuery) {
  return {
    queryKey: ['answers', query],
    queryFn: () => {
      return getAnswers(query);
    },
  };
}

export function useAnswersQuery() {
  const { dateRange } = useDateRangeParams();
  const { selectedCompanies } = useCompaniesParams();
  const query: AnswersQuery = {
    start: dateRange.from.toISOString(),
    end: dateRange.to.toISOString(),
    isin: selectedCompanies.join(','),
  };
  return useQuery(useAnswersOptions(query));
}
