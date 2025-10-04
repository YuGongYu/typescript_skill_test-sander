import { useQuery } from '@tanstack/react-query';
import type { Company } from '@/models';
import { getCompanies } from '@/pages/api/companies';

export function useCompaniesOptions() {
  return {
    queryKey: ['companiesOptions'],
    queryFn: async (): Promise<Company[]> => {
      const response = await fetch('/api/companies');
      return response.json();
    },
  };
}
export function useCompaniesOptionsServer() {
  return {
    queryKey: ['companiesOptions'],
    queryFn: async (): Promise<Company[]> => {
      return getCompanies();
    },
  };
}

export function useCompaniesQuery() {
  return useQuery(useCompaniesOptions());
}
