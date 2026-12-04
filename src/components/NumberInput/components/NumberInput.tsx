'use client';

import React, { forwardRef } from 'react';
import {
  NumberField as AriaNumberField,
  Group as AriaGroup,
  Input as AriaInput,
  Label as AriaLabel,
  Text as AriaText,
  FieldError as AriaFieldError,
} from 'react-aria-components';
import { IconButton } from '../../IconButton/components/IconButton';
import { cn } from '../../../utils/cn';
import './NumberInput.css';

/**
 * Where the step buttons sit. `sides`: minus at the start, plus at the end.
 * `stacked`: a chevron column at the end (up over down). `none`: no buttons,
 * the keyboard and the wheel still step.
 */
export type NumberInputControls = 'sides' | 'stacked' | 'none';

/** Alignment of the value text. `end` lines amounts up in a column. */
export type NumberInputAlign = 'start' | 'end';

export interface NumberInputLabels {
  /** First word of the increment button's accessible name. Default "Increase". */
  increment?: string;
  /** First word of the decrement button's accessible name. Default "Decrease". */
  decrement?: string;
}

export interface NumberInputProps {
  /** Visible label above the field. */
  label?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  /** Hint below the field; replaced by the error text while the field is invalid. */
  description?: string;
  /** Error text, shown (and the field marked invalid) when `variant` is `error`. */
  errorMessage?: string;
  /** Validation state, as on Input. */
  variant?: 'default' | 'error';
  /** Required: an asterisk after the label (hidden from screen readers) and `aria-required` on the input. */
  isRequired?: boolean;
  /** Disables the field and both step buttons. */
  disabled?: boolean;
  /** Form field name. The form receives the raw number ("1080.5"), not the formatted text. */
  name?: string;
  /** Controlled value. `NaN` means empty. */
  value?: number;
  /** Initial value (uncontrolled). */
  defaultValue?: number;
  /** Called with the new number when the value is committed (blur, Enter, a step). `NaN` when cleared. */
  onChange?: (value: number) => void;
  /** Smallest allowed value. The decrement button is disabled at it. */
  minValue?: number;
  /** Largest allowed value. The increment button is disabled at it. */
  maxValue?: number;
  /** Step for the buttons and the arrow keys; typed values snap to it. Default 1. */
  step?: number;
  /** `Intl.NumberFormat` options: decimals, currency, percent, units. The locale comes from React Aria's `I18nProvider`. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Step buttons. Default `sides`. */
  controls?: NumberInputControls;
  /** Value text alignment. Default `start`, as on Input. */
  align?: NumberInputAlign;
  /** Words for the step buttons' accessible names, for other languages. */
  labels?: NumberInputLabels;
  /** Placeholder shown while the field is empty. */
  placeholder?: string;
  /** Id of the input, for an external `<label htmlFor>`. */
  id?: string;
  /** Extra classes on the root. */
  className?: string;
}

const DEFAULT_LABELS: Required<NumberInputLabels> = {
  increment: 'Increase',
  decrement: 'Decrease',
};

/**
 * NumberInput: a number field with step buttons, on React Aria `NumberField`.
 *
 * React Aria gives the locale formatting and parsing, min/max/step clamping,
 * the arrow keys, Page Up/Down, Home/End and the wheel (while focused). The
 * frame, label, hint and error text are Input's. The step buttons sit inside
 * the frame, are IconButtons (the inverted pair on hover), stay out of the Tab
 * order (the keyboard steps with the arrows) and are disabled at a bound.
 * Ref forwards to the `<input>`.
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(({
  label,
  'aria-label': ariaLabel,
  description,
  errorMessage,
  variant = 'default',
  isRequired,
  disabled,
  name,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  step,
  formatOptions,
  controls = 'sides',
  align = 'start',
  labels,
  placeholder,
  id,
  className,
}, ref) => {
  const isInvalid = variant === 'error';
  const words = { ...DEFAULT_LABELS, ...labels };
  // React Aria's own convention: the action, then the field ("Increase Quantity").
  const fieldName = label || ariaLabel;
  const buttonNames = {
    increment: fieldName ? `${words.increment} ${fieldName}` : words.increment,
    decrement: fieldName ? `${words.decrement} ${fieldName}` : words.decrement,
  };

  const glyphs = controls === 'stacked'
    ? { increment: 'Chevron Up', decrement: 'Chevron Down' } as const
    : { increment: 'Add', decrement: 'Cancel' } as const;

  const stepButton = (which: 'increment' | 'decrement') => (
    <IconButton
      slot={which}
      icon={glyphs[which]}
      label={buttonNames[which]}
      variant="bare"
      className={cn('eidotter-number-input__step', `eidotter-number-input__step--${which}`)}
    />
  );

  return (
    <AriaNumberField
      aria-label={label ? undefined : ariaLabel}
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      // Set here too, so React Aria drops its own aria-labelledby on the buttons.
      incrementAriaLabel={buttonNames.increment}
      decrementAriaLabel={buttonNames.decrement}
      isDisabled={disabled}
      isInvalid={isInvalid}
      isRequired={isRequired}
      name={name}
      id={id}
      className={cn(
        'eidotter-number-input',
        `eidotter-number-input--${controls}`,
        'flex flex-col gap-1',
        className,
      )}
    >
      {({ isInvalid: invalid }) => (
        <>
          {label && (
            <AriaLabel className="text-dos-text-brand font-dos text-dos-text-base uppercase tracking-wider">
              {label}
              {isRequired && (
                <span className="eidotter-number-input__required" aria-hidden="true"> *</span>
              )}
            </AriaLabel>
          )}
          <AriaGroup
            className={cn(
              'eidotter-number-input__group',
              invalid && 'eidotter-number-input__group--error',
              disabled && 'eidotter-number-input__group--disabled',
            )}
          >
            {controls === 'sides' && stepButton('decrement')}
            <AriaInput
              ref={ref}
              placeholder={placeholder}
              className={cn(
                'eidotter-number-input__input',
                'bg-transparent text-dos-text-brand font-dos text-dos-text-base p-2',
                align === 'end' && 'eidotter-number-input__input--end',
              )}
            />
            {controls === 'sides' && stepButton('increment')}
            {controls === 'stacked' && (
              <span className="eidotter-number-input__stack">
                {stepButton('increment')}
                {stepButton('decrement')}
              </span>
            )}
          </AriaGroup>
          {description && !invalid && (
            <AriaText slot="description" className="text-dos-text-muted font-dos text-dos-text-base">
              {description}
            </AriaText>
          )}
          <AriaFieldError className="text-dos-text-error font-dos text-dos-text-base">
            {errorMessage}
          </AriaFieldError>
        </>
      )}
    </AriaNumberField>
  );
});

NumberInput.displayName = 'NumberInput';
