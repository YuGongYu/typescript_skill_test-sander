'use client';

import { Building2, CheckSquare, Square, ToggleLeft, ToggleRight } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/button';
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { useCompaniesQuery } from '@/hooks/useCompaniesQuery';
import { useCompaniesParams } from '@/hooks/useCompanyParams';
import type { Company } from '@/models';

export function NavCompanies() {
  const { data: companies = [], isLoading } = useCompaniesQuery();
  const { toggleAllCompanies, isAllSelected } = useCompaniesParams();

  const companyIsins = useMemo(() => companies?.map(c => c.isin) ?? [], [companies]);
  const allSelected = isAllSelected(companyIsins);

  if (isLoading) {
    return (
      <SidebarGroup>
        <SidebarGroupLabel>Finnish Companies</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {Array.from({ length: 6 }, (_, i) => `loading-company-${i}`).map(key => (
              <CompanyItemSkeleton key={key} />
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="flex items-center justify-between">
        <span>Finnish Companies</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggleAllCompanies(companyIsins)}
          className="h-auto p-1 text-xs text-muted-foreground hover:text-foreground"
        >
          {allSelected ? (
            <>
              <ToggleRight className="h-3 w-3 mr-1" />
              None
            </>
          ) : (
            <>
              <ToggleLeft className="h-3 w-3 mr-1" />
              All
            </>
          )}
        </Button>
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {companies.map(company => (
            <CompanyItem key={company.isin} company={company} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function CompanyItem({ company }: { company: Company }) {
  const { selectedCompanies, toggleCompany } = useCompaniesParams();

  const isSelected = useMemo(
    () => selectedCompanies.includes(company.isin),
    [selectedCompanies, company.isin]
  );

  return (
    <SidebarMenuItem key={company.isin}>
      <SidebarMenuButton
        onClick={() => toggleCompany(company.isin)}
        className="flex items-center gap-3 p-2 w-full hover:bg-sidebar-accent"
      >
        {isSelected ? (
          <CheckSquare className="h-4 w-4 shrink-0 text-primary" />
        ) : (
          <Square className="h-4 w-4 shrink-0 text-muted-foreground" />
        )}
        <Building2 className="h-4 w-4 shrink-0" />
        <div className="flex-1 min-w-0 flex flex-col">
          <span className="font-medium text-sm truncate">{company.title}</span>
          <span className="text-xs text-muted-foreground truncate">{company.isin}</span>
        </div>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function CompanyItemSkeleton() {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton className="flex items-center gap-3 p-2 w-full pointer-events-none">
        <Skeleton className="h-8 w-full rounded" />
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
