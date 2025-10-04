'use client';
import { endOfDay, format, startOfDay, subDays, subMonths, subYears } from 'date-fns';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { useDateRangeParams } from '@/hooks/useDateRangeParams';
import type { DateRange } from '@/lib/url-params';
import { cn } from '@/lib/utils';

type TimeRangePreset =
  | 'last-7-days'
  | 'last-30-days'
  | 'last-3-months'
  | 'last-6-months'
  | 'last-year'
  | 'custom';

const CURRENT_DATE = new Date('2021-01-20');

const PRESET_RANGES: Record<Exclude<TimeRangePreset, 'custom'>, () => DateRange> = {
  'last-7-days': () => ({
    from: startOfDay(subDays(CURRENT_DATE, 6)),
    to: endOfDay(CURRENT_DATE),
  }),
  'last-30-days': () => ({
    from: startOfDay(subDays(CURRENT_DATE, 29)),
    to: endOfDay(CURRENT_DATE),
  }),
  'last-3-months': () => ({
    from: startOfDay(subMonths(CURRENT_DATE, 3)),
    to: endOfDay(CURRENT_DATE),
  }),
  'last-6-months': () => ({
    from: startOfDay(subMonths(CURRENT_DATE, 6)),
    to: endOfDay(CURRENT_DATE),
  }),
  'last-year': () => ({
    from: startOfDay(subYears(CURRENT_DATE, 1)),
    to: endOfDay(CURRENT_DATE),
  }),
};

const PRESET_LABELS: Record<TimeRangePreset, string> = {
  'last-7-days': 'Last 7 days',
  'last-30-days': 'Last 30 days',
  'last-3-months': 'Last 3 months',
  'last-6-months': 'Last 6 months',
  'last-year': 'Last year',
  custom: 'Custom range',
};

export function TimeRangeSelector() {
  const { dateRange, setDateRange } = useDateRangeParams();
  const [isOpen, setIsOpen] = useState(false);
  const [tempRange, setTempRange] = useState<DateRange | undefined>();
  const [activePreset, setActivePreset] = useState<TimeRangePreset>('custom');

  useEffect(() => {
    const matchingPreset = Object.entries(PRESET_RANGES).find(([, getRangeFunc]) => {
      const presetRange = getRangeFunc();
      return (
        format(presetRange.from, 'yyyy-MM-dd') === format(dateRange.from, 'yyyy-MM-dd') &&
        format(presetRange.to, 'yyyy-MM-dd') === format(dateRange.to, 'yyyy-MM-dd')
      );
    });

    if (matchingPreset) {
      setActivePreset(matchingPreset[0] as Exclude<TimeRangePreset, 'custom'>);
    } else {
      setActivePreset('custom');
    }
  }, [dateRange]);

  const handlePresetChange = (preset: Exclude<TimeRangePreset, 'custom'>) => {
    const range = PRESET_RANGES[preset]();
    setDateRange(range);
    setActivePreset(preset);
    setIsOpen(false);
  };

  const handleDateRangeSelect = (range: { from?: Date; to?: Date } | undefined) => {
    if (range?.from && range?.to) {
      const dateRange: DateRange = {
        from: range.from,
        to: range.to,
      };
      setTempRange(dateRange);
    }
  };

  const applyCustomRange = () => {
    if (tempRange) {
      setDateRange(tempRange);
      setActivePreset('custom');
      setTempRange(undefined);
      setIsOpen(false);
    }
  };

  const cancelCustomRange = () => {
    setTempRange(undefined);
    setIsOpen(false);
  };

  const formatDateRange = () => {
    if (activePreset !== 'custom') {
      return PRESET_LABELS[activePreset];
    }

    const fromStr = format(dateRange.from, 'MMM d, yyyy');
    const toStr = format(dateRange.to, 'MMM d, yyyy');
    return `${fromStr} - ${toStr}`;
  };

  const isCustomActive = activePreset === 'custom' || tempRange;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'min-w-[240px] justify-between text-left font-normal',
            'hover:bg-accent hover:text-accent-foreground',
            'shadow-sm border-border/50'
          )}
        >
          <div className="flex items-center">
            <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
            {formatDateRange()}
          </div>
          <ChevronDownIcon className="h-4 w-4 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 shadow-lg" align="start" sideOffset={4}>
        <div className="flex flex-col md:flex-row">
          {/* Preset options sidebar */}
          <div className="border-r border-border/50 p-4 space-y-1 min-w-[180px] bg-muted/20">
            <div className="text-sm font-semibold text-foreground mb-3">Quick select</div>
            <div className="space-y-1">
              {(Object.keys(PRESET_LABELS) as TimeRangePreset[])
                .filter(key => key !== 'custom')
                .map(presetKey => (
                  <Button
                    key={presetKey}
                    variant={activePreset === presetKey ? 'secondary' : 'ghost'}
                    size="sm"
                    className={cn(
                      'w-full justify-start h-9 px-3 text-sm font-normal',
                      activePreset === presetKey && 'bg-primary/10 text-primary font-medium'
                    )}
                    onClick={() =>
                      handlePresetChange(presetKey as Exclude<TimeRangePreset, 'custom'>)
                    }
                  >
                    {PRESET_LABELS[presetKey]}
                  </Button>
                ))}
            </div>

            <Separator className="my-3" />

            <Button
              variant={isCustomActive ? 'secondary' : 'ghost'}
              size="sm"
              className={cn(
                'w-full justify-start h-9 px-3 text-sm font-normal',
                isCustomActive && 'bg-primary/10 text-primary font-medium'
              )}
              onClick={() => setActivePreset('custom')}
            >
              {PRESET_LABELS.custom}
            </Button>
          </div>

          <div className="p-4 bg-background">
            <div className="text-sm font-semibold text-foreground mb-4">
              {isCustomActive ? 'Select custom date range' : 'Selected range preview'}
            </div>
            <Calendar
              mode="range"
              defaultMonth={dateRange.from}
              selected={{
                from:
                  tempRange?.from || (activePreset === 'custom' ? dateRange.from : dateRange.from),
                to: tempRange?.to || (activePreset === 'custom' ? dateRange.to : dateRange.to),
              }}
              onSelect={handleDateRangeSelect}
              numberOfMonths={2}
              disabled={date => date > CURRENT_DATE}
              className="rounded-md border-0"
              classNames={{
                months: 'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
                month: 'space-y-4',
                caption: 'flex justify-center pt-1 relative items-center',
                caption_label: 'text-sm font-medium',
                nav: 'space-x-1 flex items-center',
                nav_button: cn('h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100'),
                nav_button_previous: 'absolute left-1',
                nav_button_next: 'absolute right-1',
                table: 'w-full border-collapse space-y-1',
                head_row: 'flex',
                head_cell: 'text-muted-foreground rounded-md w-8 font-normal text-[0.8rem]',
                row: 'flex w-full mt-2',
                cell: cn(
                  'relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected].day-range-middle)]:rounded-none',
                  '[&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md'
                ),
                day: cn(
                  'h-8 w-8 p-0 font-normal aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground rounded-md'
                ),
                day_range_start: 'day-range-start rounded-l-md',
                day_range_end: 'day-range-end rounded-r-md',
                day_selected:
                  'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground',
                day_today: 'bg-accent text-accent-foreground font-semibold',
                day_outside:
                  'day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30',
                day_disabled: 'text-muted-foreground opacity-50',
                day_range_middle:
                  'day-range-middle aria-selected:bg-accent aria-selected:text-accent-foreground rounded-none',
                day_hidden: 'invisible',
              }}
            />

            {/* Custom range actions */}
            {tempRange && (
              <div className="flex gap-2 pt-4 mt-4 border-t border-border/50">
                <Button
                  size="sm"
                  onClick={applyCustomRange}
                  className="flex-1"
                  disabled={!tempRange.from || !tempRange.to}
                >
                  Apply Range
                </Button>
                <Button size="sm" variant="outline" onClick={cancelCustomRange} className="flex-1">
                  Cancel
                </Button>
              </div>
            )}

            {/* Display selected custom range */}
            {tempRange?.from && tempRange?.to && (
              <div className="mt-3 p-2 bg-muted/50 rounded-md">
                <div className="text-xs text-muted-foreground mb-1">Selected range:</div>
                <div className="text-sm font-medium">
                  {format(tempRange.from, 'MMM d, yyyy')} - {format(tempRange.to, 'MMM d, yyyy')}
                </div>
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
