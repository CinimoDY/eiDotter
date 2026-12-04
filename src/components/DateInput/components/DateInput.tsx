'use client';

import React, { useMemo } from 'react';
import {
  DatePicker as AriaDatePicker,
  DateInput as AriaDateInput,
  DateSegment as AriaDateSegment,
  Group as AriaGroup,
  Popover as AriaPopover,
  Dialog as AriaDialog,
  Calendar as AriaCalendar,
  CalendarGrid as AriaCalendarGrid,
  CalendarGridHeader as AriaCalendarGridHeader,
  CalendarHeaderCell as AriaCalendarHeaderCell,
  CalendarGridBody as AriaCalendarGridBody,
  CalendarCell as AriaCalendarCell,
  Heading as AriaHeading,
  Label as AriaLabel,
  Text as AriaText,
  FieldError as AriaFieldError,
  ButtonContext,
  useSlottedContext,
  type DateValue,
} from 'react-aria-components';
import { parseDate, toCalendarDate, type CalendarDate } from '@internationalized/date';
import { IconButton } from '../../IconButton/components/IconButton';
import { cn } from '../../../utils/cn';
import '../../../styles/keyframes.css';
import './DateInput.css';

/** The strings DateInput speaks; pass any of them in `labels` to translate. */
export interface DateInputLabels {
  /** Name of the calendar button at the end of the field. Default "Open calendar". */
  openCalendar: string;
  /** Name of the previous-month button in the calendar. Default "Previous month". */
  previousMonth: string;
  /** Name of the next-month button in the calendar. Default "Next month". */
  nextMonth: string;
}

export const DEFAULT_DATE_INPUT_LABELS: DateInputLabels = {
  openCalendar: 'Open calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
};

export type DateInputFirstDayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export interface DateInputProps {
  /** Visible field label, above the field. */
  label?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  /** Helper text below the field (hidden while the field shows an error). */
  description?: string;
  /** Error text. Shown only together with `variant="error"` (as on Input); alone it renders nothing. */
  errorMessage?: string;
  /** Visual and validation variant, as on Input. */
  variant?: 'default' | 'error';
  /** Disable the field and the calendar button. */
  disabled?: boolean;
  /** Mark the field required. */
  isRequired?: boolean;
  /** Form field name: a hidden input submits the ISO date (`YYYY-MM-DD`), empty when there is none. */
  name?: string;
  /** Id of the field root, not of a focusable control: label the field with `label`, not an external `htmlFor`. */
  id?: string;
  /** Extra classes merged onto the root. */
  className?: string;
  /** Selected date (controlled), ISO `YYYY-MM-DD`; `null` (not `undefined`, which means uncontrolled) for none. A string that is not a valid date counts as none. */
  value?: string | null;
  /** Initial date (uncontrolled), ISO `YYYY-MM-DD`. */
  defaultValue?: string | null;
  /** Called with the ISO date when a whole date is entered or chosen, and with `null` when the field is cleared. */
  onChange?: (value: string | null) => void;
  /** Earliest date that can be chosen, ISO `YYYY-MM-DD`. */
  minValue?: string;
  /** Latest date that can be chosen, ISO `YYYY-MM-DD`. */
  maxValue?: string;
  /** Return true for a date that cannot be chosen (a holiday, a closed day). Receives the ISO date. */
  isDateUnavailable?: (iso: string) => boolean;
  /** First column of the calendar. Default: from the locale (Monday in de-DE, Sunday in en-US). */
  firstDayOfWeek?: DateInputFirstDayOfWeek;
  /** Translated names for the buttons. */
  labels?: Partial<DateInputLabels>;
}

/** ISO string to CalendarDate; anything that is not a valid date is `null`. */
function toDate(iso: string | null | undefined): CalendarDate | null {
  if (!iso) return null;
  try {
    return parseDate(iso);
  } catch {
    return null;
  }
}

/** Optional ISO bound to CalendarDate, `undefined` when absent or invalid. */
const toBound = (iso: string | undefined): CalendarDate | undefined => toDate(iso) ?? undefined;

const toIso = (value: DateValue | null): string | null => (value ? toCalendarDate(value).toString() : null);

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

const textClass = 'font-dos text-dos-text-base';

/**
 * DateInput: one date in a form field, typed by segments or chosen in a
 * calendar popover (DMNC-1725). Built on React Aria `DatePicker`: the segments
 * follow the locale's order and separators (`I18nProvider`), arrow keys step a
 * segment, and the calendar keeps keyboard focus in its grid. The value is an
 * ISO date string (`YYYY-MM-DD`); no time, no range.
 *
 * The frame is Input's (2px border, focus glow and ring, error border,
 * disabled at half opacity). The calendar button is an `IconButton` at the end
 * of the field. Choosing a day commits it and closes the calendar.
 */
export const DateInput: React.FC<DateInputProps> = ({
  label,
  'aria-label': ariaLabel,
  description,
  errorMessage,
  variant = 'default',
  disabled,
  isRequired,
  name,
  id,
  className,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  isDateUnavailable,
  firstDayOfWeek,
  labels,
}) => {
  const text = { ...DEFAULT_DATE_INPUT_LABELS, ...labels };
  const isControlled = value !== undefined;
  const controlledValue = useMemo(() => (isControlled ? toDate(value) : undefined), [isControlled, value]);
  const initialValue = useMemo(() => toDate(defaultValue), [defaultValue]);
  const unavailable = useMemo(
    () => (isDateUnavailable ? (date: DateValue) => isDateUnavailable(toCalendarDate(date).toString()) : undefined),
    [isDateUnavailable],
  );

  return (
    <AriaDatePicker<CalendarDate>
      id={id}
      aria-label={!label ? ariaLabel : undefined}
      value={controlledValue}
      defaultValue={isControlled ? undefined : initialValue}
      onChange={(next) => onChange?.(toIso(next))}
      minValue={toBound(minValue)}
      maxValue={toBound(maxValue)}
      isDateUnavailable={unavailable}
      firstDayOfWeek={firstDayOfWeek}
      granularity="day"
      shouldForceLeadingZeros
      isDisabled={disabled}
      isInvalid={variant === 'error' ? true : undefined}
      isRequired={isRequired}
      name={name}
      className={cn('eidotter-date-input', 'flex flex-col gap-1', className)}
    >
      {({ isInvalid }) => (
        <>
          {label && (
            <AriaLabel className={cn('eidotter-date-input__label text-dos-text-brand uppercase tracking-wider', textClass)}>
              {label}
            </AriaLabel>
          )}
          <AriaGroup
            className={cn(
              'eidotter-date-input__field flex items-center w-full bg-transparent text-dos-text-brand',
              'border-2 border-dos-border-default box-border',
              textClass,
              isInvalid && 'eidotter-date-input__field--error',
              disabled && 'eidotter-date-input__field--disabled',
            )}
          >
            <AriaDateInput className="eidotter-date-input__segments flex flex-1 min-w-0 items-center">
              {(segment) => <AriaDateSegment segment={segment} className="eidotter-date-input__segment" />}
            </AriaDateInput>
            <IconButton
              icon="Calendar"
              label={text.openCalendar}
              size="window"
              variant="bare"
              className="eidotter-date-input__trigger"
            />
          </AriaGroup>
          {description && !isInvalid && (
            <AriaText slot="description" className={cn('eidotter-date-input__description text-dos-text-muted', textClass)}>
              {description}
            </AriaText>
          )}
          <AriaFieldError className={cn('eidotter-date-input__error text-dos-text-error', textClass)}>
            {variant === 'error' ? errorMessage : undefined}
          </AriaFieldError>
          <AriaPopover className="eidotter-date-input__popover" placement="bottom start">
            <AriaDialog className="eidotter-date-input__dialog">
              <AriaCalendar className="eidotter-date-input__calendar">
                <header className="eidotter-date-input__header">
                  <SlotIconButton slot="previous" icon="Chevron Left" label={text.previousMonth} variant="bare" />
                  <AriaHeading className={cn('eidotter-date-input__month text-dos-text-brand', textClass)} />
                  <SlotIconButton slot="next" icon="Chevron Right" label={text.nextMonth} variant="bare" />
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
              </AriaCalendar>
            </AriaDialog>
          </AriaPopover>
        </>
      )}
    </AriaDatePicker>
  );
};

DateInput.displayName = 'DateInput';
