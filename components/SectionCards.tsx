import _ from 'lodash';
import { TrendingDownIcon, TrendingUpIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnswersQuery } from '@/hooks/useAnswersQuery';
import { useCompaniesParams } from '@/hooks/useCompanyParams';
import type { Answer } from '@/models';

export function SectionCards() {
  const { data: answers, isLoading, isError, error } = useAnswersQuery();

  if (isLoading) {
    return (
      <div className="*:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-4 grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-6">
        {Array.from({ length: 4 }, (_, i) => `skeleton-card-${i}`).map(key => (
          <Card key={key} className="@container/card animate-pulse">
            <CardHeader className="relative">
              <div className="h-4 w-24 bg-muted rounded" />
              <div className="h-8 w-32 bg-muted rounded" />
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1 text-sm">
              <div className="h-4 w-40 bg-muted rounded" />
              <div className="h-4 w-32 bg-muted rounded" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="px-4 lg:px-6">
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Error Loading Data</CardTitle>
            <CardDescription>{error.message}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="*:data-[slot=card]:shadow-xs @xl/main:grid-cols-2 @5xl/main:grid-cols-3 grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card lg:px-6">
      <AverageScoreCard answers={answers || []} />
      <TotalAnswersCard answers={answers || []} />
      <PositiveSentimentCard answers={answers || []} />
    </div>
  );
}

function AverageScoreCard({ answers }: { answers: Answer[] }) {
  const { selectedCompanies, isCompanyView, selectedRowIds, hasRowsSelected } =
    useCompaniesParams();

  const averageScore = useMemo(() => {
    if (!answers) return 0;
    return answers.reduce((sum, answer) => sum + answer.value, 0) / answers.length;
  }, [answers]);

  const trend = useMemo(() => {
    if (answers.length === 0) return 0;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const oldAnswers = answers.filter(answer => new Date(answer.created) < thirtyDaysAgo);
    const recentAnswers = answers.filter(answer => new Date(answer.created) >= thirtyDaysAgo);
    const oldAvg = oldAnswers.reduce((sum, answer) => sum + answer.value, 0) / oldAnswers.length;
    const recentAvg =
      recentAnswers.reduce((sum, answer) => sum + answer.value, 0) / recentAnswers.length;
    if (oldAvg === 0) return 0;
    return ((recentAvg - oldAvg) / oldAvg) * 100;
  }, [answers]);

  const sentimentCategory = useMemo(() => {
    if (averageScore >= 80) return { label: 'Excellent', color: 'text-green-600' };
    if (averageScore >= 60) return { label: 'Good', color: 'text-green-500' };
    if (averageScore >= 40) return { label: 'Moderate', color: 'text-yellow-600' };
    if (averageScore >= 20) return { label: 'Poor', color: 'text-orange-600' };
    return { label: 'Very Poor', color: 'text-red-600' };
  }, [averageScore]);

  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardDescription>
          {hasRowsSelected
            ? `Selected Responses (${selectedRowIds.length})`
            : isCompanyView && selectedCompanies.length > 0
              ? `Average Sentiment (${selectedCompanies.length} ${selectedCompanies.length === 1 ? 'Company' : 'Companies'})`
              : 'Average Sentiment Score'}
        </CardDescription>
        <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
          {averageScore.toFixed(1)}
        </CardTitle>
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1 text-sm">
        <div className={`line-clamp-1 flex gap-2 font-medium ${sentimentCategory.color}`}>
          {sentimentCategory.label} sentiment{' '}
          {trend >= 0 ? (
            <TrendingUpIcon className="size-4" />
          ) : (
            <TrendingDownIcon className="size-4" />
          )}
        </div>
        <div className="text-muted-foreground">
          {hasRowsSelected
            ? 'Average sentiment from selected responses'
            : isCompanyView && selectedCompanies.length > 0
              ? 'Selected companies sentiment'
              : 'Overall market sentiment score'}
        </div>
      </CardFooter>
    </Card>
  );
}

function TotalAnswersCard({ answers }: { answers: Answer[] }) {
  const totalAnswers = answers.length;
  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardDescription>Total Responses</CardDescription>
        <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
          {totalAnswers.toLocaleString()}
        </CardTitle>
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1 text-sm">
        <span className="line-clamp-1 flex gap-2 font-medium">
          Strong engagement <TrendingUpIcon className="size-4" />
        </span>
        <span className="text-muted-foreground">Responses from selected companies</span>
      </CardFooter>
    </Card>
  );
}

function PositiveSentimentCard({ answers }: { answers: Answer[] }) {
  const positiveAnswers = useMemo(() => {
    return answers.filter(answer => answer.value >= 60);
  }, [answers]);

  const positiveCompanies = useMemo(() => {
    return Object.keys(_.groupBy(positiveAnswers, 'company.isin')).length;
  }, [positiveAnswers]);

  const positiveSentimentPercentage = useMemo(() => {
    if (answers.length === 0) return 0;
    return (positiveAnswers.length / answers.length) * 100;
  }, [positiveAnswers, answers]);

  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardDescription>Positive Sentiment</CardDescription>
        <CardTitle className="@[250px]/card:text-3xl text-2xl font-semibold tabular-nums">
          {positiveSentimentPercentage.toFixed(1)}%
        </CardTitle>
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1 text-sm">
        <div className="line-clamp-1 flex gap-2 font-medium text-green-600">
          Above 60 sentiment score <TrendingUpIcon className="size-4" />
        </div>
        <div className="text-muted-foreground">
          {positiveCompanies} of selected companies have positive sentiment
        </div>
      </CardFooter>
    </Card>
  );
}
