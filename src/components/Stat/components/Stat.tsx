'use client';

import React, { forwardRef } from 'react';
import { useTextScramble } from '../../../hooks/useTextScramble';
import { cn } from '../../../utils/cn';
import './Stat.css';

/*
 * Which direction is good: `goodDirection` and `trendLabels`. A caller who
 * passes neither gets the 0.47 markup, byte for byte (Stat.markup.test.tsx
 * holds it).
 *
 * With either of them set:
 * - the arrow shows the real direction of change, as before;
 * - the colour role and a visible word ("better" / "worse") show whether that
 *   direction is good, so the meaning rests on neither colour nor arrow;
 * - the visible trend is aria-hidden and a visually hidden text carries one
 *   phrase for screen readers: "up 12%, worse". The plain `aria-label` on a
 *   plain span is dropped in this mode, because a name on a generic element
 *   is not reliably read.
 */

export type StatGoodDirection = 'up' | 'down' | 'none';

export interface StatTrendLabels {
  /** Visible and spoken when the change is good. Default "better". */
  better?: string;
  /** Visible and spoken when the change is bad. Default "worse". */
  worse?: string;
  /** Spoken direction for an upward trend. Default "up". */
  up?: string;
  /** Spoken direction for a downward trend. Default "down". */
  down?: string;
  /** Visible and spoken for a neutral trend. Default "no change". */
  unchanged?: string;
}

export interface StatProps {
  /** The label describing the metric */
  label: string;
  /** The metric value to display */
  value: string | number;
  /** Optional trend direction */
  trend?: 'up' | 'down' | 'neutral';
  /** Optional trend value (e.g., "+5%", "-12") */
  trendValue?: string;
  /**
   * Which direction of change is good. `up` (default) is the 0.47.1
   * colouring: rising is success. `down` for spending or a value above its
   * range. `none` when a change is neither good nor bad: no success or error
   * colour. Setting it (or `trendLabels`) adds the visible verdict word.
   */
  goodDirection?: StatGoodDirection;
  /** Words for the trend, e.g. German. Unset keys use the English defaults. */
  trendLabels?: StatTrendLabels;
  /** Size variant. Use sm/md/lg — small/medium/large are @deprecated aliases. */
  size?: 'sm' | 'md' | 'lg' | 'small' | 'medium' | 'large';
  /** Optional unit rendered after the value (e.g., "kg") */
  unit?: string;
  /** Optional muted note rendered below the value */
  note?: string;
  /** Optional target text rendered below the value; the consumer supplies the copy */
  target?: string;
  /** Whether to animate value changes with a text scramble effect */
  scramble?: boolean;
  /** Optional CSS class name */
  className?: string;
}

const sizeClasses: Record<string, { root: string; label: string; value: string; trend: string }> = {
  sm:     { root: 'gap-0.5', label: 'text-dos-text-base', value: 'text-dos-display-xs', trend: 'text-dos-text-base' },
  md:     { root: 'gap-1',   label: 'text-dos-text-base', value: 'text-dos-display-sm', trend: 'text-dos-text-base' },
  lg:     { root: 'gap-1.5', label: 'text-dos-text-base', value: 'text-dos-display-md', trend: 'text-dos-text-base' },
  small:  { root: 'gap-0.5', label: 'text-dos-text-base', value: 'text-dos-display-xs', trend: 'text-dos-text-base' },
  medium: { root: 'gap-1',   label: 'text-dos-text-base', value: 'text-dos-display-sm', trend: 'text-dos-text-base' },
  large:  { root: 'gap-1.5', label: 'text-dos-text-base', value: 'text-dos-display-md', trend: 'text-dos-text-base' },
};

const trendColorClasses: Record<string, string> = {
  up:      'text-dos-text-success',
  down:    'text-dos-text-error',
  neutral: 'text-dos-text-brand',
};

const trendIcons: Record<string, string> = {
  up: '▲',
  down: '▼',
  neutral: '►',
};

const trendLabels: Record<string, string> = {
  up: 'increasing',
  down: 'decreasing',
  neutral: 'unchanged',
};

const DEFAULT_TREND_LABELS: Required<StatTrendLabels> = {
  better: 'better',
  worse: 'worse',
  up: 'up',
  down: 'down',
  unchanged: 'no change',
};

export type StatVerdict = 'better' | 'worse' | 'neutral';

/** Whether a change in `trend` is good, bad or neither, given `goodDirection`. */
export function trendVerdict(
  trend: 'up' | 'down' | 'neutral',
  goodDirection: StatGoodDirection = 'up',
): StatVerdict {
  if (trend === 'neutral' || goodDirection === 'none') return 'neutral';
  return trend === goodDirection ? 'better' : 'worse';
}

const verdictColorClasses: Record<StatVerdict, string> = {
  better: 'text-dos-text-success',
  worse: 'text-dos-text-error',
  neutral: 'text-dos-text-brand',
};

/** The trend value without its leading sign: the direction word already says it. */
const unsigned = (v: string) => v.replace(/^[\s+\-−±]+/, '');

/**
 * The one phrase a screen reader hears, e.g. "up 12%, worse".
 * Exported for tests and for callers who build their own summary sentence.
 */
export function trendPhrase(
  trend: 'up' | 'down' | 'neutral',
  trendValue: string | undefined,
  goodDirection: StatGoodDirection = 'up',
  labels?: StatTrendLabels,
): string {
  const l = { ...DEFAULT_TREND_LABELS, ...labels };
  const verdict = trendVerdict(trend, goodDirection);
  if (trend === 'neutral') {
    return trendValue ? `${l.unchanged}, ${unsigned(trendValue)}` : l.unchanged;
  }
  const head = `${trend === 'up' ? l.up : l.down}${trendValue ? ` ${unsigned(trendValue)}` : ''}`;
  return verdict === 'neutral' ? head : `${head}, ${l[verdict]}`;
}

/**
 * DOS-styled Stat component for displaying metrics with optional trends.
 * Pure presentational — no React Aria needed.
 */
export const Stat = forwardRef<HTMLDivElement, StatProps>(({
  label,
  value,
  trend,
  trendValue,
  goodDirection,
  trendLabels: trendWords,
  size = 'md',
  scramble = false,
  unit,
  note,
  target,
  className,
  ...props
}, ref) => {
  const { text: scrambledValue } = useTextScramble(String(value), {
    speed: 30,
    enabled: scramble,
  });
  const displayValue = scramble ? scrambledValue : String(value);
  const s = sizeClasses[size] || sizeClasses.md;
  // The new trend markup only when the caller asks for it, so every existing
  // caller keeps the 0.47.1 markup.
  const knowsDirection = goodDirection !== undefined || trendWords !== undefined;

  return (
    <div
      ref={ref}
      className={cn(
        'flex flex-col font-dos',
        'eidotter-stat',
        s.root,
        className,
      )}
      {...props}
    >
      <span className={cn('text-dos-text-brand uppercase tracking-wider leading-tight', s.label)}>
        {label}
      </span>
      <span className={cn('font-dos-heading text-dos-text-accent font-bold leading-none tabular-nums', s.value)}>
        {displayValue}
        {/* The leading space is the line-break opportunity: in a narrow card the
            unit drops under the value instead of overflowing (DMNC-1610). */}
        {unit && (
          <span className="eidotter-stat__unit text-[0.5em] font-normal text-dos-text-brand">
            {' '}
            {unit}
          </span>
        )}
      </span>
      {note && (
        <span className={`eidotter-stat__note text-dos-text-muted leading-tight ${s.trend}`}>
          {note}
        </span>
      )}
      {target && (
        <span className={`eidotter-stat__target text-dos-text-brand leading-tight ${s.trend}`}>
          {target}
        </span>
      )}
      {trend && !knowsDirection && (
        <span
          className={cn(
            'inline-flex items-center gap-1 leading-none',
            trendColorClasses[trend],
            s.trend,
          )}
          aria-label={`Trend: ${trendLabels[trend]}${trendValue ? `, ${trendValue}` : ''}`}
        >
          <span className="text-[0.8em]" aria-hidden="true">
            {trendIcons[trend]}
          </span>
          {trendValue && (
            <span className="tabular-nums">{trendValue}</span>
          )}
        </span>
      )}
      {trend && knowsDirection && (
        <TrendWithVerdict
          trend={trend}
          trendValue={trendValue}
          goodDirection={goodDirection ?? 'up'}
          labels={trendWords}
          sizeClass={s.trend}
        />
      )}
    </div>
  );
});

Stat.displayName = 'Stat';

function TrendWithVerdict({
  trend,
  trendValue,
  goodDirection,
  labels,
  sizeClass,
}: {
  trend: 'up' | 'down' | 'neutral';
  trendValue?: string;
  goodDirection: StatGoodDirection;
  labels?: StatTrendLabels;
  sizeClass: string;
}) {
  const l = { ...DEFAULT_TREND_LABELS, ...labels };
  const verdict = trendVerdict(trend, goodDirection);
  // Neutral trend: "no change". goodDirection none: no verdict word at all,
  // because the change is neither good nor bad.
  const word = trend === 'neutral' ? l.unchanged : verdict === 'neutral' ? undefined : l[verdict];

  return (
    <span
      className={cn('eidotter-stat__trend leading-none', verdictColorClasses[verdict], sizeClass)}
      data-verdict={verdict}
    >
      <span className="eidotter-stat__trend-shown" aria-hidden="true">
        <span className="eidotter-stat__trend-move">
          <span className="text-[0.8em]">{trendIcons[trend]}</span>
          {trendValue && <span className="tabular-nums">{trendValue}</span>}
        </span>
        {word && <span className="eidotter-stat__verdict">{word}</span>}
      </span>
      <span className="eidotter-stat__sr-only">
        {trendPhrase(trend, trendValue, goodDirection, labels)}
      </span>
    </span>
  );
}
