'use client';

import React, { forwardRef, useCallback, useLayoutEffect, useRef, useState } from 'react';
import {
  TextField as AriaTextField,
  TextArea as AriaTextArea,
  Label as AriaLabel,
  Text as AriaText,
  FieldError as AriaFieldError,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import './Textarea.css';

/** How the user may resize the box. Never horizontal: it would break the layout. */
export type TextareaResize = 'vertical' | 'none';

export interface TextareaLabels {
  /** Counter text at the end of the hint row. Default `120/500` (or `120` without a limit). */
  count?: (current: number, max?: number) => string;
  /** The limit as screen readers hear it in the description. Default "Up to 500 characters." */
  limit?: (max: number) => string;
}

export interface TextareaProps {
  /** Visible label above the box. */
  label?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  /** Hint below the box; replaced by the error text while the field is invalid. */
  description?: string;
  /** Error text, shown (and the field marked invalid) when `variant` is `error`. */
  errorMessage?: string;
  /** Validation state, as on Input. */
  variant?: 'default' | 'error';
  /** Required: an asterisk after the label (hidden from screen readers) and `aria-required` on the box. */
  isRequired?: boolean;
  /** Disables the field. */
  disabled?: boolean;
  /** Read only: focusable and selectable, not editable. */
  readOnly?: boolean;
  /** Form field name. */
  name?: string;
  /** Controlled value. */
  value?: string;
  /** Initial value (uncontrolled). */
  defaultValue?: string;
  /** Called with the new text on every change. */
  onChange?: (value: string) => void;
  /** Called when the box gains focus. */
  onFocus?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  /** Called when the box loses focus. */
  onBlur?: (e: React.FocusEvent<HTMLTextAreaElement>) => void;
  /** Focus the box on mount. */
  autoFocus?: boolean;
  /** Placeholder shown while the box is empty. */
  placeholder?: string;
  /** Visible lines. With `autoGrow`, the starting (and smallest) height. Default 4. */
  rows?: number;
  /** Resize grip. Default `vertical`; `none` with `autoGrow`. */
  resize?: TextareaResize;
  /** Most characters; further input is blocked. Screen readers hear the limit in the description. */
  maxLength?: number;
  /** Show a character counter ("120/500") at the end of the hint row. */
  showCount?: boolean;
  /** Grow with the content, from `rows` up to `maxRows` lines, then scroll. Turns the resize grip off. */
  autoGrow?: boolean;
  /** Tallest height in lines with `autoGrow`. Default 12. */
  maxRows?: number;
  /** Counter and limit texts, for other languages. */
  labels?: TextareaLabels;
  /** Id of the textarea, for an external `<label htmlFor>`. */
  id?: string;
  /** Extra classes on the root. */
  className?: string;
}

const DEFAULT_LABELS: Required<TextareaLabels> = {
  count: (current, max) => (max === undefined ? String(current) : `${current}/${max}`),
  limit: (max) => `Up to ${max} characters.`,
};

/** True where the browser sizes a textarea to its content in CSS. */
function supportsFieldSizing(): boolean {
  return typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('field-sizing', 'content');
}

/**
 * Textarea: the multiline form of Input, on React Aria `TextField` + `TextArea`.
 *
 * Frame, label, hint, error text, focus ring and disabled look are Input's;
 * only the height differs (`rows`, default 4). The box resizes vertically only.
 * `maxLength` blocks further input; `showCount` adds a counter at the end of
 * the hint row (hidden from screen readers, which hear the limit in the
 * description). `autoGrow` grows the box with its content up to `maxRows`
 * (CSS `field-sizing: content`, a scrollHeight fallback elsewhere). Long words
 * and URLs wrap inside the box. Ref forwards to the `<textarea>`.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({
  label,
  'aria-label': ariaLabel,
  description,
  errorMessage,
  variant = 'default',
  isRequired,
  disabled,
  readOnly,
  name,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  autoFocus,
  placeholder,
  rows = 4,
  resize = 'vertical',
  maxLength,
  showCount,
  autoGrow,
  maxRows = 12,
  labels,
  id,
  className,
}, ref) => {
  const isInvalid = variant === 'error';
  const words = { ...DEFAULT_LABELS, ...labels };
  const isControlled = value !== undefined;
  const [ownLength, setOwnLength] = useState(() => (defaultValue ?? '').length);
  const length = isControlled ? value.length : ownLength;
  const boxRef = useRef<HTMLTextAreaElement | null>(null);

  const setRefs = useCallback((node: HTMLTextAreaElement | null) => {
    boxRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }, [ref]);

  // autoGrow fallback: without `field-sizing: content`, set the height from
  // scrollHeight after every change. CSS min-height / max-height (in lines)
  // still bound it, and overflow scrolls past maxRows.
  const fitHeight = useCallback(() => {
    const el = boxRef.current;
    if (!autoGrow || !el || supportsFieldSizing()) return;
    el.style.height = 'auto';
    const style = window.getComputedStyle(el);
    const border = (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
    el.style.height = `${el.scrollHeight + border}px`;
  }, [autoGrow]);

  useLayoutEffect(() => {
    fitHeight();
  }, [fitHeight, value]);

  const handleChange = (next: string) => {
    if (!isControlled) setOwnLength(next.length);
    onChange?.(next);
    fitHeight();
  };

  const limitText = maxLength !== undefined ? words.limit(maxLength) : undefined;
  const effectiveResize: TextareaResize = autoGrow ? 'none' : resize;
  const boxStyle = {
    '--eidotter-textarea-rows': rows,
    '--eidotter-textarea-max-rows': Math.max(maxRows, rows),
  } as React.CSSProperties;

  return (
    <AriaTextField
      aria-label={label ? undefined : ariaLabel}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      onFocus={onFocus as (e: React.FocusEvent<Element>) => void}
      onBlur={onBlur as (e: React.FocusEvent<Element>) => void}
      autoFocus={autoFocus}
      maxLength={maxLength}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={isInvalid}
      isRequired={isRequired}
      name={name}
      id={id}
      className={cn('eidotter-textarea', 'flex flex-col gap-1', className)}
    >
      {({ isInvalid: invalid }) => (
        <>
          {label && (
            <AriaLabel className="text-dos-text-brand font-dos text-dos-text-base uppercase tracking-wider">
              {label}
              {isRequired && (
                <span className="eidotter-textarea__required" aria-hidden="true"> *</span>
              )}
            </AriaLabel>
          )}
          <div className="eidotter-textarea__box">
            <AriaTextArea
              ref={setRefs}
              rows={rows}
              placeholder={placeholder}
              style={boxStyle}
              className={cn(
                'w-full bg-transparent text-dos-text-brand font-dos text-dos-text-base p-2',
                'border-2 border-dos-border-default outline-none box-border',
                'eidotter-textarea__input',
                `eidotter-textarea__input--resize-${effectiveResize}`,
                autoGrow && 'eidotter-textarea__input--auto-grow',
                invalid && 'eidotter-textarea__input--error',
                disabled && 'eidotter-textarea__input--disabled',
              )}
            />
            {effectiveResize === 'vertical' && !disabled && (
              <span className="eidotter-textarea__grip" aria-hidden="true" />
            )}
          </div>
          {(description || errorMessage || limitText || showCount) && (
            <div className="eidotter-textarea__hint-row">
              <div className="eidotter-textarea__hints">
                {(description && !invalid) || limitText ? (
                  <AriaText slot="description" className="eidotter-textarea__hint text-dos-text-muted font-dos text-dos-text-base">
                    {!invalid && description}
                    {limitText && (
                      <span className="sr-only">{!invalid && description ? ` ${limitText}` : limitText}</span>
                    )}
                  </AriaText>
                ) : null}
                <AriaFieldError className="eidotter-textarea__hint text-dos-text-error font-dos text-dos-text-base">
                  {errorMessage}
                </AriaFieldError>
              </div>
              {showCount && (
                <span
                  className="eidotter-textarea__count text-dos-text-muted font-dos text-dos-text-base"
                  aria-hidden="true"
                  data-full={maxLength !== undefined && length >= maxLength ? '' : undefined}
                >
                  {words.count(length, maxLength)}
                </span>
              )}
            </div>
          )}
        </>
      )}
    </AriaTextField>
  );
});

Textarea.displayName = 'Textarea';
