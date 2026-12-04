'use client';

import React, { useContext, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  Slider as AriaSlider,
  SliderTrack as AriaSliderTrack,
  SliderThumb as AriaSliderThumb,
  SliderFill as AriaSliderFill,
  SliderOutput as AriaSliderOutput,
  SliderStateContext,
  Label as AriaLabel,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import './Slider.css';

/**
 * Slider: one value (a number) or a range (a `[min, max]` pair, two thumbs),
 * on React Aria's Slider. Keyboard (arrows, Page Up/Down, Home/End) and
 * pointer handling are React Aria's; each thumb is a native range input, so
 * the values take part in a form under `name`.
 */

/** One value, or a range as `[min, max]`. */
export type SliderValue = number | [number, number];

/** Where the formatted value of each thumb is drawn. */
export type SliderValueLabel = 'none' | 'below' | 'above';

export interface SliderProps<T extends SliderValue = SliderValue> {
  /** Visible field label (above the track). */
  label?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  /** Value (controlled). A number gives one thumb, a `[min, max]` pair gives two. */
  value?: T;
  /** Initial value (uncontrolled). A number gives one thumb, a `[min, max]` pair gives two. */
  defaultValue?: T;
  /** Fired on every change while dragging or on each key press. */
  onChange?: (value: T) => void;
  /** Fired once when the user lets go (pointer up, or after a key press). */
  onChangeEnd?: (value: T) => void;
  /** Smallest value. Default 0. */
  minValue?: number;
  /** Largest value. Default 100. */
  maxValue?: number;
  /** Step between values. Default 1. */
  step?: number;
  /** Intl.NumberFormat options for every printed value, e.g. `{ style: 'currency', currency: 'EUR' }`. */
  formatOptions?: Intl.NumberFormatOptions;
  /**
   * The formatted value of each thumb: under it (default), over it, or not
   * drawn. A drawn label inverts while its thumb is dragged. With `'none'` and
   * no `showOutput`, the value shows over the thumb while it is dragged or has
   * keyboard focus.
   */
  valueLabel?: SliderValueLabel;
  /** Show the whole value ("20 € – 80 €") at the end of the label row. Default false. */
  showOutput?: boolean;
  /** Accessible names of the two thumbs of a range. Default ["Minimum", "Maximum"]. */
  thumbLabels?: [string, string];
  /** Helper text below the slider. */
  description?: string;
  /** Error message: shown (and marks the thumbs invalid) when `variant="error"`. */
  errorMessage?: string;
  /** Visual / validation variant. */
  variant?: 'default' | 'error';
  /** Disable the whole slider. */
  disabled?: boolean;
  /** Form field name. A range submits two values under the same name, min first. */
  name?: string;
  /** Additional CSS class merged onto the root. */
  className?: string;
}

const DEFAULT_THUMB_LABELS: [string, string] = ['Minimum', 'Maximum'];
const RANGE_SEPARATOR = ' – ';

const labelClass = 'eidotter-slider__label text-dos-text-brand font-dos text-dos-text-base uppercase tracking-wider';
const descClass = 'eidotter-slider__description text-dos-text-muted font-dos text-dos-text-base';
const errClass = 'eidotter-slider__error text-dos-text-error font-dos text-dos-text-base';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : () => {};

/** Space kept between two range labels before they merge into one, in px. */
const LABEL_GAP = 16;

/**
 * The formatted value of each thumb, in one row under or over the track.
 * Decorative (`aria-hidden`): each thumb already carries its value as
 * `aria-valuetext`. A label sits at `left: p%` shifted back by `p%` of its own
 * width, so the first and last labels align inwards and never leave the box.
 * Two range labels that would touch merge into one ("20 – 80", or "50" when
 * both thumbs hold the same value) centred between the thumbs.
 */
function ValueLabels({ position }: { position: 'below' | 'above' }) {
  const state = useContext(SliderStateContext);
  const rowRef = useRef<HTMLDivElement>(null);
  const [merged, setMerged] = useState(false);

  const values = state?.values ?? [];
  const texts = values.map((_, i) => state!.getThumbValueLabel(i));
  const percents = values.map((_, i) => state!.getThumbPercent(i));
  const isRange = values.length > 1;

  useIsomorphicLayoutEffect(() => {
    const row = rowRef.current;
    if (!isRange || !row) {
      setMerged(false);
      return;
    }
    const check = () => {
      const width = row.clientWidth;
      const items = row.querySelectorAll<HTMLElement>('[data-thumb-label]');
      if (!width || items.length < 2) {
        setMerged(false);
        return;
      }
      const a = items[0].offsetWidth;
      const b = items[1].offsetWidth;
      const startA = percents[0] * (width - a);
      const startB = percents[1] * (width - b);
      setMerged(startA + a + LABEL_GAP > startB);
    };
    check();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(check);
    observer.observe(row);
    return () => observer.disconnect();
  }, [isRange, percents.join('|'), texts.join('|')]);

  if (!state) return null;

  const at = (p: number) => ({ '--eidotter-slider-p': `${p * 100}%` }) as React.CSSProperties;

  return (
    <div
      ref={rowRef}
      aria-hidden="true"
      className={cn('eidotter-slider__values', `eidotter-slider__values--${position}`, merged && 'eidotter-slider__values--merged')}
    >
      {texts.map((text, i) => (
        <span
          key={i}
          data-thumb-label={i}
          className={cn('eidotter-slider__value', state.isThumbDragging(i) && 'eidotter-slider__value--active')}
          style={at(percents[i])}
        >
          {text}
        </span>
      ))}
      {merged && (
        <span
          className="eidotter-slider__value eidotter-slider__value--merged"
          style={at((percents[0] + percents[1]) / 2)}
        >
          {texts[0] === texts[1] ? texts[0] : texts.join(RANGE_SEPARATOR)}
        </span>
      )}
    </div>
  );
}

/**
 * DOS-styled Slider on React Aria: square track and thumbs, the selected part
 * a solid brand fill against the outlined, empty rest of the track.
 */
export function Slider<T extends SliderValue = SliderValue>({
  label,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  minValue = 0,
  maxValue = 100,
  step = 1,
  formatOptions,
  valueLabel = 'below',
  showOutput = false,
  thumbLabels = DEFAULT_THUMB_LABELS,
  description,
  errorMessage,
  variant = 'default',
  disabled = false,
  name,
  className,
}: SliderProps<T>) {
  const id = useId();
  const isInvalid = variant === 'error';
  const isRange = Array.isArray(value ?? defaultValue);
  const thumbCount = isRange ? 2 : 1;

  const descId = `${id}-description`;
  const errId = `${id}-error`;
  const showDescription = Boolean(description) && !isInvalid;
  const showError = Boolean(errorMessage) && isInvalid;
  const describedBy = [showDescription && descId, showError && errId].filter(Boolean).join(' ') || undefined;

  /** React Aria reports a range as an array; hand it back as the pair the caller passed. */
  const out = (v: number | number[]): T => (Array.isArray(v) ? ([v[0], v[1]] as T) : (v as T));

  return (
    <AriaSlider<number | number[]>
      value={value as number | number[] | undefined}
      defaultValue={defaultValue as number | number[] | undefined}
      onChange={onChange ? (v) => onChange(out(v)) : undefined}
      onChangeEnd={onChangeEnd ? (v) => onChangeEnd(out(v)) : undefined}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      isDisabled={disabled}
      orientation="horizontal"
      aria-label={!label ? ariaLabel : undefined}
      aria-describedby={describedBy}
      className={cn(
        'eidotter-slider flex flex-col gap-1',
        isRange && 'eidotter-slider--range',
        isInvalid && 'eidotter-slider--error',
        disabled && 'eidotter-slider--disabled',
        className,
      )}
    >
      {({ state }) => (
        <>
          {(label || showOutput) && (
            <div className="eidotter-slider__header">
              {label && <AriaLabel className={labelClass}>{label}</AriaLabel>}
              {showOutput && (
                <AriaSliderOutput
                  className={cn(
                    'eidotter-slider__output text-dos-text-brand font-dos text-dos-text-base',
                    state.values.some((_, i) => state.isThumbDragging(i)) && 'eidotter-slider__value--active',
                  )}
                >
                  {state.values.map((_, i) => state.getThumbValueLabel(i)).join(RANGE_SEPARATOR)}
                </AriaSliderOutput>
              )}
            </div>
          )}
          {valueLabel === 'above' && <ValueLabels position="above" />}
          <div className="eidotter-slider__rail">
            <AriaSliderTrack className="eidotter-slider__track">
              <div className="eidotter-slider__bar" aria-hidden="true">
                <AriaSliderFill className="eidotter-slider__fill" />
              </div>
              {Array.from({ length: thumbCount }, (_, i) => {
                // The thumb nearer the middle sits on top, so two thumbs pushed
                // together at either end can still both be grabbed.
                const middle = isRange ? (state.getThumbPercent(0) + state.getThumbPercent(1)) / 2 : 0;
                const onTop = isRange && (i === 0 ? middle >= 0.5 : middle < 0.5);
                return (
                  <AriaSliderThumb
                    key={i}
                    index={i}
                    name={name}
                    aria-label={isRange ? thumbLabels[i] : undefined}
                    isInvalid={isInvalid || undefined}
                    className="eidotter-slider__thumb"
                    style={
                      {
                        '--eidotter-slider-p': `${state.getThumbPercent(i) * 100}%`,
                        ...(isRange ? { zIndex: onTop ? 2 : 1 } : null),
                      } as React.CSSProperties
                    }
                  >
                    {/* The centre dot marks the exact value under the handle;
                        the brackets show on hover and while grabbed. */}
                    <span className="eidotter-slider__bracket eidotter-slider__bracket--start" aria-hidden="true" />
                    <span className="eidotter-slider__dot" aria-hidden="true" />
                    <span className="eidotter-slider__bracket eidotter-slider__bracket--end" aria-hidden="true" />
                    {valueLabel === 'none' && !showOutput && (
                      <span className="eidotter-slider__readout" aria-hidden="true">
                        {state.getThumbValueLabel(i)}
                      </span>
                    )}
                  </AriaSliderThumb>
                );
              })}
            </AriaSliderTrack>
          </div>
          {valueLabel === 'below' && <ValueLabels position="below" />}
          {showDescription && (
            <span id={descId} className={descClass}>
              {description}
            </span>
          )}
          {showError && (
            <span id={errId} className={errClass}>
              {errorMessage}
            </span>
          )}
        </>
      )}
    </AriaSlider>
  );
}

Slider.displayName = 'Slider';
