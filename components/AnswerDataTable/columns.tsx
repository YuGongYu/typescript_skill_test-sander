import type { ColumnDef } from '@tanstack/react-table';
import { ExternalLinkIcon, FilterIcon, TrendingDownIcon, TrendingUpIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { SentimentRowData } from './types';
import { getSentimentColor, getSentimentLabel } from './utils';

export const columns: ColumnDef<SentimentRowData>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={value => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'companyName',
    header: 'Company',
    cell: ({ row }) => (
      <div className="max-w-48">
        <div className="font-medium">{row.original.companyName}</div>
        <div className="text-sm text-muted-foreground">{row.original.companyIsin}</div>
      </div>
    ),
    enableHiding: false,
  },
  {
    accessorKey: 'questionText',
    header: 'Question/Aspect',
    cell: ({ row }) => (
      <div className="max-w-64">
        <div className="font-medium line-clamp-2">{row.original.questionText}</div>
        <Badge variant="outline" className="mt-1 text-xs">
          {row.original.questionTag}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: 'sentimentScore',
    header: ({ column }) => (
      <div className="text-center">
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="h-auto p-0 hover:bg-transparent"
        >
          Sentiment Score
          {column.getIsSorted() === 'asc' ? (
            <TrendingUpIcon className="ml-2 h-4 w-4" />
          ) : column.getIsSorted() === 'desc' ? (
            <TrendingDownIcon className="ml-2 h-4 w-4" />
          ) : (
            <FilterIcon className="ml-2 h-4 w-4" />
          )}
        </Button>
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-center">
        <Badge className={`${getSentimentColor(row.original.sentimentScore)} font-mono`}>
          {row.original.sentimentScore}/100
        </Badge>
        <div className="text-xs text-muted-foreground mt-1">
          {getSentimentLabel(row.original.sentimentScore)}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'created',
    header: 'Date',
    cell: ({ row }) => (
      <div className="text-sm">
        {new Date(row.original.created).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </div>
    ),
  },
  {
    accessorKey: 'source',
    header: 'Source',
    cell: ({ row }) => (
      <div className="max-w-32">
        {row.original.source ? (
          <a
            href={row.original.source}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 underline"
          >
            <ExternalLinkIcon className="h-3 w-3" />
            Source
          </a>
        ) : (
          <span className="text-sm text-muted-foreground">N/A</span>
        )}
      </div>
    ),
  },
];
