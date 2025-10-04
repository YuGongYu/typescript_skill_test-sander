'use client';

import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggleGroup';
import { useAnswersQuery } from '@/hooks/useAnswersQuery';
import { useCompaniesParams } from '@/hooks/useCompanyParams';
import { useIsMobile } from '@/hooks/useMobile';

// Define colors for different companies - vibrant hex colors for great visual distinction
const COMPANY_COLORS = [
  '#3B82F6', // Blue - primary, trustworthy
  '#EF4444', // Red - attention-grabbing, important
  '#10B981', // Emerald - positive, growth
  '#F59E0B', // Amber - warning, highlighted
  '#8B5CF6', // Violet - premium, distinctive
  '#EC4899', // Pink - creative, standout
  '#06B6D4', // Cyan - fresh, modern
  '#84CC16', // Lime - energetic, positive
  '#F97316', // Orange - warm, engaging
  '#6366F1', // Indigo - professional, stable
  '#14B8A6', // Teal - balanced, calm
  '#F43F5E', // Rose - passionate, dynamic
];

export function AnswerChart() {
  const isMobile = useIsMobile();
  const [timeRange, setTimeRange] = useState(isMobile ? '7d' : '30d');
  const { selectedCompanies, isCompanyView, selectedRowIds, hasRowsSelected } =
    useCompaniesParams();

  const {
    data: answerData = [],
    isLoading: answersLoading,
    error: answersError,
  } = useAnswersQuery();

  const loading = answersLoading;
  const error = answersError;

  const companiesToShow = useMemo(() => {
    if (!answerData || answerData.length === 0) return [];

    const uniqueCompanies = answerData.reduce(
      (acc: { [isin: string]: (typeof answerData)[0]['company'] }, answer) => {
        if (!acc[answer.company.isin]) {
          acc[answer.company.isin] = answer.company;
        }
        return acc;
      },
      {}
    );

    return Object.values(uniqueCompanies);
  }, [answerData]);

  const chartConfig = useMemo(() => {
    const config: ChartConfig = {};
    companiesToShow.forEach((company, index) => {
      config[company.isin] = {
        label: company.title,
        color: COMPANY_COLORS[index % COMPANY_COLORS.length],
      };
    });
    return config;
  }, [companiesToShow]);

  const processChartData = useMemo(() => {
    if (!answerData || answerData.length === 0) return [];

    const filteredAnswers = answerData;

    const groupedByDate = filteredAnswers.reduce(
      (
        acc: {
          [dateKey: string]: {
            [isin: string]: { totalScore: number; count: number; companyTitle: string };
          };
        },
        answer
      ) => {
        const date = new Date(answer.created);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

        if (!acc[dateKey]) {
          acc[dateKey] = {};
        }
        if (!acc[dateKey][answer.company.isin]) {
          acc[dateKey][answer.company.isin] = {
            totalScore: 0,
            count: 0,
            companyTitle: answer.company.title,
          };
        }
        acc[dateKey][answer.company.isin].totalScore += answer.value;
        acc[dateKey][answer.company.isin].count += 1;

        return acc;
      },
      {}
    );

    const allDates = Object.keys(groupedByDate).sort();
    return allDates.map(date => {
      const dataPoint: { date: string; [key: string]: string | number | null } = { date };

      companiesToShow.forEach(company => {
        const companyData = groupedByDate[date]?.[company.isin];
        dataPoint[company.isin] = companyData
          ? Math.round(companyData.totalScore / companyData.count)
          : null;
      });

      return dataPoint;
    });
  }, [answerData, companiesToShow]);

  if (loading) {
    return (
      <Card className="@container/card">
        <CardHeader className="relative">
          <div className="h-6 w-48 bg-muted rounded animate-pulse" />
          <div className="h-4 w-32 bg-muted rounded animate-pulse mt-2" />
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <div className="aspect-auto h-[250px] w-full bg-muted rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="@container/card border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Error Loading Chart Data</CardTitle>
          <CardDescription>{error?.toString() || 'An error occurred'}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardTitle>
          {hasRowsSelected
            ? `Selected Responses Trends (${selectedRowIds.length} ${selectedRowIds.length === 1 ? 'Response' : 'Responses'})`
            : isCompanyView && selectedCompanies.length > 0
              ? `Sentiment Trends - ${selectedCompanies.length} ${selectedCompanies.length === 1 ? 'Company' : 'Companies'}`
              : 'Market Sentiment Trends'}
        </CardTitle>
        <CardDescription>
          <span className="@[540px]/card:block hidden">
            {hasRowsSelected
              ? `Analyzing sentiment trends from ${selectedRowIds.length} selected ${selectedRowIds.length === 1 ? 'response' : 'responses'}`
              : isCompanyView && selectedCompanies.length > 0
                ? `Comparing sentiment trends across ${selectedCompanies.length} selected ${selectedCompanies.length === 1 ? 'company' : 'companies'}`
                : 'Historical sentiment score trends across all Finnish companies'}
          </span>
          <span className="@[540px]/card:hidden">
            {hasRowsSelected
              ? 'Selected responses trends'
              : isCompanyView && selectedCompanies.length > 0
                ? 'Selected companies trends'
                : 'Market trends'}
          </span>
        </CardDescription>
        <div className="absolute right-4 top-4">
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={setTimeRange}
            variant="outline"
            className="@[767px]/card:flex hidden"
          >
            <ToggleGroupItem value="90d" className="h-8 px-2.5">
              90 days
            </ToggleGroupItem>
            <ToggleGroupItem value="30d" className="h-8 px-2.5">
              30 days
            </ToggleGroupItem>
            <ToggleGroupItem value="7d" className="h-8 px-2.5">
              7 days
            </ToggleGroupItem>
          </ToggleGroup>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="@[767px]/card:hidden flex w-40" aria-label="Select a value">
              <SelectValue placeholder="90 days" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg">
                90 days
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                30 days
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                7 days
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {processChartData.length === 0 ? (
          <div className="aspect-auto h-[250px] w-full flex items-center justify-center text-muted-foreground">
            No sentiment data available for the selected time range
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={processChartData}>
              <defs>
                {companiesToShow.map(company => (
                  <linearGradient
                    key={`gradient-${company.isin}`}
                    id={`gradient-${company.isin}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor={chartConfig[company.isin]?.color}
                      stopOpacity={0.8}
                    />
                    <stop
                      offset="95%"
                      stopColor={chartConfig[company.isin]?.color}
                      stopOpacity={0}
                    />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={value => {
                  const date = new Date(value);
                  return date.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  });
                }}
              />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tickMargin={8} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={value => {
                      return new Date(value).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      });
                    }}
                    indicator="dot"
                    formatter={(value, name) => {
                      const company = companiesToShow.find(c => c.isin === name);
                      return [value ? `${value}/100` : 'No data', company?.title || name];
                    }}
                  />
                }
              />
              {companiesToShow.map(company => (
                <Area
                  key={company.isin}
                  dataKey={company.isin}
                  type="monotone"
                  stroke={chartConfig[company.isin]?.color}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={`url(#gradient-${company.isin})`}
                  connectNulls={true}
                />
              ))}
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
