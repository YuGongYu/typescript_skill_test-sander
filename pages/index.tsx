import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import type { GetServerSideProps } from 'next';
import type { CSSProperties } from 'react';
import { AnswerChart } from '@/components/AnswerChart';
import { AnswerDataTable } from '@/components/AnswerDataTable';
import { AppSidebar } from '@/components/AppSidebar';
import { SectionCards } from '@/components/SectionCards';
import { SiteHeader } from '@/components/SiteHeader';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { useCompaniesOptionsServer } from '@/hooks/useCompaniesQuery';

export default function Page({ dehydratedState }) {
  return (
    <HydrationBoundary state={dehydratedState}>
      <SidebarProvider
        style={
          {
            '--sidebar-width': 'calc(var(--spacing) * 72)',
            '--header-height': 'calc(var(--spacing) * 12)',
          } as CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex flex-1 flex-col">
            <div className="@container/main flex flex-1 flex-col gap-2">
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <SectionCards />
                <div className="px-4 lg:px-6">
                  <AnswerChart />
                </div>
                <AnswerDataTable />
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </HydrationBoundary>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const queryClient = new QueryClient();

  await queryClient.ensureQueryData(useCompaniesOptionsServer());

  return {
    props: {
      dehydratedState: dehydrate(queryClient),
    },
  };
};
