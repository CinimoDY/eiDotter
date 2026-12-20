'use client';

import React, { useMemo, useState } from 'react';
import {
  Button as AriaButton,
  DateInput as AriaDateInput,
  DateRangePicker as AriaDateRangePicker,
  DateSegment as AriaDateSegment,
  Dialog as AriaDialog,
  FieldError as AriaFieldError,
  Group as AriaGroup,
  Label as AriaLabel,
  Popover as AriaPopover,
  RangeCalendar as AriaRangeCalendar,
  Text as AriaText,
} from 'react-aria-components';
import { endOfMonth, getLocalTimeZone, startOfMonth, today, type CalendarDate } from '@internationalized/date';
import { cn } from '../../../utils/cn';
import { CalendarMonth, textClass, toBound, toDate, toIso } from '../../DateInput/components/calendar';
import { DEFAULT_DATE_INPUT_LABELS } from '../../DateInput';
import type { DateInputFirstDayOfWeek, DateInputLabels } from '../../DateInput';
import { IconButton } from '../../IconButton';
import '../../../styles/keyframes.css';
import '../../DateInput/components/DateInput.css';
import './DateRangeInput.css';

/** Two dates, ISO `YYYY-MM-DD`. Both days belong to the range. */
export interface DateRange {
  from: string;
  to: string;
}

export interface DateRangePreset {
  label: string;
  /** Asked when the calendar opens, so that "Last 7 days" is right tomorrow too. */
  range: () => DateRange;
}

export interface DateRangeInputLabels extends DateInputLabels {
  /** Name of the group of presets. */
  presets: string;
}

export const DEFAULT_DATE_RANGE_LABELS: DateRangeInputLabels = { ...DEFAULT_DATE_INPUT_LABELS, presets: 'Common ranges' };

/** The last `days` days, today included. */
export function lastDays(days: number): DateRange {
  const to = today(getLocalTimeZone());
  return { from: to.subtract({ days: days - 1 }).toString(), to: to.toString() };
}

/** The whole current month. */
export function thisMonth(): DateRange {
  const now = today(getLocalTimeZone());
  return { from: startOfMonth(now).toString(), to: endOfMonth(now).toString() };
}

export interface DateRangeInputProps {
  label?: string;
  /** Name for screen readers when there is no visible `label`. */
  'aria-label'?: string;
  /** `null` for none; `undefined` means that the field keeps its own value. */
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  /** Called with a whole range, and with `null` when the field is cleared. */
  onChange?: (value: DateRange | null) => void;
  /** Ranges to choose with one press, beside the calendar. */
  presets?: DateRangePreset[];
  /** Earliest date, ISO. */
  minValue?: string;
  /** Latest date, ISO. */
  maxValue?: string;
  /** Default: from the locale. */
  firstDayOfWeek?: DateInputFirstDayOfWeek;
  description?: string;
  /** Says what is wrong; its presence marks the field as invalid. */
  errorMessage?: string;
  disabled?: boolean;
  isRequired?: boolean;
  /** Names in a form; hidden inputs submit the ISO dates. */
  startName?: string;
  endName?: string;
  labels?: Partial<DateRangeInputLabels>;
  className?: string;
}

const toRange = (range: DateRange | null | undefined) => {
  const [start, end] = [toDate(range?.from), toDate(range?.to)];
  return start && end ? { start, end } : null;
};

interface PresetsProps {
  label: string;
  presets: DateRangePreset[];
  range: DateRange | null;
  onChoose: (range: DateRange) => void;
}

/** A component of its own, so that the ranges are asked only while the calendar is open. */
const Presets: React.FC<PresetsProps> = ({ label, presets, range, onChoose }) => (
  <div role="group" aria-label={label} className="eidotter-date-range__presets">
    {presets.map((preset) => {
      const { from, to } = preset.range();
      return (
        // Outside the picker's slots: a plain button would take the calendar button's props.
        <AriaButton
          key={preset.label}
          slot={null}
          aria-pressed={range?.from === from && range.to === to}
          onPress={() => onChoose({ from, to })}
          className={cn('eidotter-date-range__preset', textClass)}
        >
          {preset.label}
        </AriaButton>
      );
    })}
  </div>
);

/**
 * From one date to another, typed or chosen in a calendar, with ranges such as
 * "Last 7 days" beside it. DateInput's field and calendar, on React Aria's
 * DateRangePicker.
 */
export const DateRangeInput: React.FC<DateRangeInputProps> = ({
  label, 'aria-label': ariaLabel, value, defaultValue, onChange, presets = [], minValue, maxValue, firstDayOfWeek,
  description, errorMessage, disabled, isRequired, startName, endName, labels, className,
}) => {
  const text = { ...DEFAULT_DATE_RANGE_LABELS, ...labels };
  const [open, setOpen] = useState(false);
  const [own, setOwn] = useState(defaultValue ?? null);
  const range = value === undefined ? own : value;
  const shown = useMemo(() => toRange(range), [range]);

  const change = (next: DateRange | null) => {
    setOwn(next);
    onChange?.(next);
  };
  const segments = (slot: 'start' | 'end') => (
    <AriaDateInput slot={slot} className="eidotter-date-input__segments flex items-center">
      {(segment) => <AriaDateSegment segment={segment} className="eidotter-date-input__segment" />}
    </AriaDateInput>
  );

  return (
    <AriaDateRangePicker<CalendarDate>
      aria-label={label ? undefined : ariaLabel}
      value={shown}
      onChange={(next) => change(next && { from: toIso(next.start)!, to: toIso(next.end)! })}
      isOpen={open}
      onOpenChange={setOpen}
      minValue={toBound(minValue)}
      maxValue={toBound(maxValue)}
      firstDayOfWeek={firstDayOfWeek}
      granularity="day"
      shouldForceLeadingZeros
      isDisabled={disabled}
      isRequired={isRequired}
      isInvalid={errorMessage ? true : undefined}
      startName={startName}
      endName={endName}
      className={cn('eidotter-date-range', className)}
    >
      {label && <AriaLabel className={cn('text-dos-text-brand uppercase tracking-wider', textClass)}>{label}</AriaLabel>}
      <AriaGroup
        className={cn(
          'eidotter-date-input__field eidotter-date-range__field text-dos-text-brand border-2 border-dos-border-default',
          textClass,
        )}
      >
        <div className="eidotter-date-range__dates">
          <span className="eidotter-date-range__date">{segments('start')}<span aria-hidden="true">–</span></span>
          {segments('end')}
        </div>
        <IconButton icon="Calendar" label={text.openCalendar} size="window" variant="bare" className="eidotter-date-input__trigger" />
      </AriaGroup>
      {description && !errorMessage && (
        <AriaText slot="description" className={cn('text-dos-text-muted', textClass)}>{description}</AriaText>
      )}
      <AriaFieldError className={cn('text-dos-text-error', textClass)}>{errorMessage}</AriaFieldError>
      <AriaPopover className="eidotter-date-input__popover eidotter-date-range__popover" placement="bottom start">
        <AriaDialog className="eidotter-date-input__dialog eidotter-date-range__dialog">
          {presets.length > 0 && (
            <Presets
              label={text.presets}
              presets={presets}
              range={range}
              onChoose={(next) => { change(next); setOpen(false); }}
            />
          )}
          <AriaRangeCalendar className="eidotter-date-range__calendar">
            <CalendarMonth previousMonth={text.previousMonth} nextMonth={text.nextMonth} />
          </AriaRangeCalendar>
        </AriaDialog>
      </AriaPopover>
    </AriaDateRangePicker>
  );
};

DateRangeInput.displayName = 'DateRangeInput';
