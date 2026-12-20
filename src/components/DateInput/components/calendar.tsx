'use client';

/** What DateInput and DateRangeInput share: ISO dates, and one month of a calendar. */
import React from 'react';
import {
  ButtonContext,
  CalendarCell as AriaCalendarCell,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridBody as AriaCalendarGridBody,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  Heading as AriaHeading,
  useSlottedContext,
  type DateValue,
} from 'react-aria-components';
import { parseDate, toCalendarDate, type CalendarDate } from '@internationalized/date';
import { IconButton } from '../../IconButton/components/IconButton';
import { cn } from '../../../utils/cn';

export const textClass = 'font-dos text-dos-text-base';

/** ISO string to CalendarDate; anything that is not a valid date is `null`. */
export function toDate(iso: string | null | undefined): CalendarDate | null {
  if (!iso) return null;
  try {
    return parseDate(iso);
  } catch {
    return null;
  }
}

/** Optional ISO bound to CalendarDate, `undefined` when absent or invalid. */
export const toBound = (iso: string | undefined): CalendarDate | undefined => toDate(iso) ?? undefined;

export const toIso = (value: DateValue | null): string | null => (value ? toCalendarDate(value).toString() : null);

/**
 * An IconButton that takes the props React Aria gives a slotted button
 * (the calendar's previous / next). IconButton does not pass `slot`, so the
 * slot's props are handed on as plain button context.
 */
function SlotIconButton({
  slot,
  ...props
}: { slot: string } & React.ComponentProps<typeof IconButton>) {
  const slotProps = useSlottedContext(ButtonContext, slot);
  return (
    <ButtonContext.Provider value={slotProps ?? null}>
      <IconButton {...props} />
    </ButtonContext.Provider>
  );
}

/** The month's name between two buttons, and its days. Stands inside a React Aria Calendar or RangeCalendar. */
export const CalendarMonth: React.FC<{ previousMonth: string; nextMonth: string }> = ({ previousMonth, nextMonth }) => (
  <>
    <header className="eidotter-date-input__header">
      <SlotIconButton slot="previous" icon="Chevron Left" label={previousMonth} variant="bare" />
      <AriaHeading className={cn('eidotter-date-input__month text-dos-text-brand', textClass)} />
      <SlotIconButton slot="next" icon="Chevron Right" label={nextMonth} variant="bare" />
    </header>
    <AriaCalendarGrid className="eidotter-date-input__grid" weekdayStyle="short">
      <AriaCalendarGridHeader>
        {(day) => (
          <AriaCalendarHeaderCell className={cn('eidotter-date-input__weekday text-dos-text-muted', textClass)}>
            {day}
          </AriaCalendarHeaderCell>
        )}
      </AriaCalendarGridHeader>
      <AriaCalendarGridBody>
        {(date) => <AriaCalendarCell date={date} className={cn('eidotter-date-input__day', textClass)} />}
      </AriaCalendarGridBody>
    </AriaCalendarGrid>
  </>
);
