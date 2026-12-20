'use client';

import React, { useState } from 'react';
import { cn } from '../../../utils/cn';
import { formatValue, isKnown, provenanceLabel, resolveLabels } from '../../../utils/health';
import type { FormatValueOptions, HealthLabels, Provenance } from '../../../utils/health';
import { EmptyState } from '../../EmptyState';
import './TrendLine.css';

export interface TrendPoint {
  /** ISO `YYYY-MM-DD`. A day that is not in the list counts as missing. */
  date: string;
  /** `null` for a day without a value. */
  value: number | null;
}

/** The range to compare with. The site supplies it: eiDotter ships no medical numbers. */
export interface TrendBand {
  from: number;
  to: number;
  /** What the range is, for example "Your usual range". */
  label: string;
}

export interface TrendLineLabels extends Pick<HealthLabels, 'estimated' | 'modelled'> {
  /** A day without a value. */
  noValue: string;
  /** Where a value stands, seen from the band. */
  within: string;
  above: string;
  below: string;
  /** Shown without any value. */
  empty: string;
}

export const DEFAULT_TREND_LINE_LABELS: TrendLineLabels = {
  estimated: 'estimated',
  modelled: 'modelled',
  noValue: 'no value',
  within: 'in range',
  above: 'above range',
  below: 'below range',
  empty: 'No values yet',
};

export interface TrendLineProps {
  /** What is measured. */
  label: string;
  /** One value a day, in any order. */
  points: TrendPoint[];
  band?: TrendBand;
  unit?: string;
  /** Lower end of the scale. Default: from the values and the band. */
  min?: number;
  /** Upper end of the scale. */
  max?: number;
  /** BCP 47 locale for numbers and dates. Default `en`. */
  locale?: string;
  format?: Pick<FormatValueOptions, 'digits' | 'percent' | 'signed'>;
  /** Where the values come from; `estimated` and `modelled` are written beside the label. */
  provenance?: Provenance;
  labels?: Partial<TrendLineLabels>;
  className?: string;
}

const DAY = 86_400_000;

/** Days since 1970, or null for a date that is none. */
const toDay = (iso: string) => {
  const ms = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? Date.parse(`${iso}T00:00:00Z`) : NaN;
  return Number.isFinite(ms) ? ms / DAY : null;
};

/**
 * One value over days, as a line, with a range to compare it with. Days
 * without a value are dashed. The line above the picture reads out the latest
 * day, or the one under the pointer; with the arrow keys, every day in turn.
 */
export const TrendLine: React.FC<TrendLineProps> = ({
  label, points, band, unit, min, max, locale = 'en', format, provenance, labels, className,
}) => {
  const text = { ...DEFAULT_TREND_LINE_LABELS, ...labels };
  const [touched, setTouched] = useState<number | null>(null);

  const values = new Map<number, number | null>();
  for (const { date, value } of points) {
    const day = toDay(date);
    if (day !== null) values.set(day, isKnown(value) ? value : null);
  }
  const known = [...values].filter((entry): entry is [number, number] => entry[1] !== null).sort(([a], [b]) => a - b);
  const tag = provenanceLabel(resolveLabels(text), provenance);
  const head = (
    <span className="eidotter-trend-line__label">
      {label}
      {tag && <span className="eidotter-trend-line__provenance">{tag}</span>}
    </span>
  );
  if (known.length === 0) {
    return (
      <div className={cn('eidotter-trend-line eidotter-health', className)}>
        {head}
        <EmptyState title={text.empty} />
      </div>
    );
  }

  const first = Math.min(...values.keys());
  const last = Math.max(...values.keys());
  const scale = [...known.map(([, value]) => value), ...(band ? [band.from, band.to] : [])].filter(Number.isFinite);
  const [least, most] = [Math.min(...scale), Math.max(...scale)];
  const room = (most - least) * 0.1 || Math.abs(most) * 0.1 || 1;
  // Even ends for the scale: 34 and 76, not 34.6 and 75.4.
  const step = 10 ** Math.floor(Math.log10(room));
  const low = min ?? Math.floor((least - room) / step) * step;
  const top = max ?? Math.ceil((most + room) / step) * step;
  const high = top > low ? top : low + 1;

  const x = (day: number) => (last === first ? 50 : ((day - first) / (last - first)) * 100);
  const y = (value: number) => 100 - Math.min(100, Math.max(0, ((value - low) / (high - low)) * 100));
  const written = (value: number) => formatValue(value, { locale, unit, ...format }).text;
  const dated = (day: number) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(day * DAY);
  const place = (value: number) => (band ? (value < band.from ? 'below' : value > band.to ? 'above' : 'within') : null);
  const spoken = (day: number) => {
    const value = values.get(day);
    if (value === null || value === undefined) return text.noValue;
    const where = place(value);
    return where ? `${written(value)}, ${text[where]}` : written(value);
  };

  // Days may have been taken out since the last touch.
  const day = touched === null ? known[known.length - 1][0] : Math.min(last, Math.max(first, touched));
  const value = values.get(day) ?? null;

  const onKeyDown = (event: React.KeyboardEvent) => {
    const to = { ArrowLeft: day - 1, ArrowDown: day - 1, ArrowRight: day + 1, ArrowUp: day + 1, PageDown: day - 7, PageUp: day + 7, Home: first, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setTouched(Math.min(last, Math.max(first, to)));
  };
  const onPointer = (event: React.PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width) setTouched(Math.round(first + Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) * (last - first)));
  };

  return (
    <div className={cn('eidotter-trend-line eidotter-health', className)}>
      <div className="eidotter-trend-line__head">
        {head}
        <span className="eidotter-trend-line__reading">
          <span className="eidotter-trend-line__date">{dated(day)}</span> {spoken(day)}
        </span>
      </div>
      <div className="eidotter-trend-line__body">
        <div className="eidotter-trend-line__scale" aria-hidden="true">
          <span>{formatValue(high, { locale, ...format }).text}</span>
          <span>{formatValue(low, { locale, ...format }).text}</span>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={last - first}
          aria-valuenow={day - first}
          aria-valuetext={`${dated(day)}: ${spoken(day)}`}
          className="eidotter-trend-line__plot"
          onKeyDown={onKeyDown}
          onPointerDown={onPointer}
          onPointerMove={onPointer}
          // A finger that lifts has left too, but its day stays until the next tap elsewhere.
          onPointerLeave={({ pointerType }) => { if (pointerType !== 'touch') setTouched(null); }}
          onBlur={() => setTouched(null)}
        >
          {band && (
            <span
              className="eidotter-trend-line__band"
              style={{ top: `${y(band.to)}%`, height: `${y(band.from) - y(band.to)}%` }}
            />
          )}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="eidotter-trend-line__lines">
            {known.slice(1).map(([to, b], i) => {
              const [from, a] = known[i];
              return (
                <line
                  key={to}
                  x1={x(from)}
                  y1={y(a)}
                  x2={x(to)}
                  y2={y(b)}
                  vectorEffect="non-scaling-stroke"
                  className={to - from > 1 ? 'eidotter-trend-line__gap' : undefined}
                />
              );
            })}
          </svg>
          {/* A value outside the band has a mark, so that it is seen without colour. A lone value would be invisible without one. */}
          {known.map(([at, one]) => {
            const outside = band && place(one) !== 'within';
            return (outside || known.length === 1) && (
              <span
                key={at}
                className={cn('eidotter-trend-line__mark', outside && 'eidotter-trend-line__mark--outside')}
                style={{ left: `${x(at)}%`, top: `${y(one)}%` }}
              />
            );
          })}
          <span className="eidotter-trend-line__cursor" style={{ left: `${x(day)}%` }} />
          {value !== null && <span className="eidotter-trend-line__now" style={{ left: `${x(day)}%`, top: `${y(value)}%` }} />}
        </div>
        <div className="eidotter-trend-line__days">
          <span>{dated(first)}</span>
          {last > first && <span>{dated(last)}</span>}
        </div>
      </div>
      {band && (
        <span className="eidotter-trend-line__legend">
          <span className="eidotter-trend-line__swatch" aria-hidden="true" />
          {band.label}, {formatValue(band.from, { locale, ...format }).text}–{written(band.to)}
        </span>
      )}
    </div>
  );
};

TrendLine.displayName = 'TrendLine';
