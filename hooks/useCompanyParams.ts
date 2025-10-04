import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';
import { useCallback, useEffect, useState } from 'react';
import { parseCompaniesFromQuery, serializeCompanies } from '@/lib/url-params';

export function useCompaniesParams() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>(
    parseCompaniesFromQuery(Object.fromEntries(searchParams.entries()))
  );
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  useEffect(() => {
    const parsedCompanies = parseCompaniesFromQuery(Object.fromEntries(searchParams.entries()));
    setSelectedCompanies(parsedCompanies);
  }, [searchParams]);

  const updateURL = useCallback(
    (companies: string[]) => {
      const params = new URLSearchParams(searchParams.toString());

      if (companies.length > 0) {
        params.set('companies', serializeCompanies(companies));
      } else {
        params.delete('companies');
      }

      router.replace(`${router.pathname}?${params.toString()}`, undefined, { shallow: true });
    },
    [router, searchParams]
  );

  const setCompanies = useCallback(
    (companies: string[]) => {
      setSelectedCompanies(companies);
      updateURL(companies);
    },
    [updateURL]
  );

  const toggleCompany = useCallback(
    (isin: string) => {
      setSelectedCompanies(prev => {
        const newCompanies = prev.includes(isin) ? prev.filter(id => id !== isin) : [...prev, isin];

        updateURL(newCompanies);
        return newCompanies;
      });
      setSelectedRowIds([]);
    },
    [updateURL]
  );

  const addCompany = useCallback(
    (isin: string) => {
      setSelectedCompanies(prev => {
        if (prev.includes(isin)) {
          return prev;
        }

        const newCompanies = [...prev, isin];
        updateURL(newCompanies);
        return newCompanies;
      });
    },
    [updateURL]
  );

  const removeCompany = useCallback(
    (isin: string) => {
      setSelectedCompanies(prev => {
        const newCompanies = prev.filter(id => id !== isin);
        updateURL(newCompanies);
        return newCompanies;
      });
    },
    [updateURL]
  );

  const clearCompanies = useCallback(() => {
    setSelectedCompanies([]);
    updateURL([]);
  }, [updateURL]);

  const toggleAllCompanies = useCallback(
    (allCompanyIsins: string[]) => {
      const allSelected = allCompanyIsins.every(isin => selectedCompanies.includes(isin));
      const newSelection = allSelected ? [] : allCompanyIsins;
      setSelectedCompanies(newSelection);
      updateURL(newSelection);
      setSelectedRowIds([]);
    },
    [selectedCompanies, updateURL]
  );

  const isAllSelected = useCallback(
    (allCompanyIsins: string[]) => {
      return (
        allCompanyIsins.length > 0 &&
        allCompanyIsins.every(isin => selectedCompanies.includes(isin))
      );
    },
    [selectedCompanies]
  );

  return {
    selectedCompanies,
    setCompanies,
    toggleCompany,
    toggleAllCompanies,
    isAllSelected,
    addCompany,
    removeCompany,
    clearCompanies,
    hasCompaniesSelected: selectedCompanies.length > 0,
    selectedCount: selectedCompanies.length,
    isCompanyView: selectedCompanies.length > 0,
    hasMultipleSelected: selectedCompanies.length > 1,
    selectedRowIds,
    setSelectedRowIds,
    hasRowsSelected: selectedRowIds.length > 0,
  };
}
