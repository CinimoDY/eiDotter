'use client';

import React from 'react';
import {
  FieldError as AriaFieldError,
  Label as AriaLabel,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  Text as AriaText,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import './RadioGroup.css';

export interface RadioOption {
  value: string;
  label: string;
  /** A line below the label, when the label alone does not say enough. */
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  /** The question, above the options. */
  label?: string;
  /** Name for screen readers when there is no visible `label`. */
  'aria-label'?: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Help below the options. */
  description?: string;
  /** Says what is wrong; its presence marks the group as invalid. */
  errorMessage?: string;
  /** Default `vertical`. Horizontal options wrap. */
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  isRequired?: boolean;
  /** Name in a form. */
  name?: string;
  className?: string;
}

/**
 * One choice out of a few, all of them in sight: `(•)` for the chosen one. With
 * more than about six options use Select; for on and off, Switch or Checkbox.
 */
export const RadioGroup: React.FC<RadioGroupProps> = ({
  label, options, value, defaultValue, onChange, description, errorMessage, orientation = 'vertical',
  disabled, isRequired, name, className, 'aria-label': ariaLabel,
}) => (
  <AriaRadioGroup
    aria-label={label ? undefined : ariaLabel}
    value={value}
    defaultValue={defaultValue}
    onChange={onChange}
    orientation={orientation}
    isDisabled={disabled}
    isRequired={isRequired}
    isInvalid={!!errorMessage}
    name={name}
    className={cn('eidotter-radio-group', className)}
  >
    {label && <AriaLabel className="eidotter-radio-group__label">{label}</AriaLabel>}
    <div className="eidotter-radio-group__options">
      {options.map((option) => (
        <AriaRadio key={option.value} value={option.value} isDisabled={option.disabled} className="eidotter-radio">
          {({ isSelected }) => (
            <>
              <span className="eidotter-radio__mark" aria-hidden="true">{isSelected ? '(•)' : '( )'}</span>
              <span>
                {option.label}
                {option.description && <span className="eidotter-radio__description">{option.description}</span>}
              </span>
            </>
          )}
        </AriaRadio>
      ))}
    </div>
    {description && !errorMessage && (
      <AriaText slot="description" className="eidotter-radio-group__description">{description}</AriaText>
    )}
    <AriaFieldError className="eidotter-radio-group__error">{errorMessage}</AriaFieldError>
  </AriaRadioGroup>
);

RadioGroup.displayName = 'RadioGroup';
