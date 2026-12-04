'use client';

import React from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { Icon } from '../../Icon';
import { cn } from '../../../utils/cn';
import './Stepper.css';

/**
 * Stepper: progress steps for a multi-step flow (a checkout, a setup). A
 * numbered marker per step, joined by a connector line; complete, current and
 * upcoming steps differ by fill, border style and glyph, never by colour
 * alone. Below a 480px container width the horizontal row keeps only the
 * markers and shows one line under them ("2/4  Shipping"); the per-step labels
 * stay in the accessibility tree at every width.
 */

export interface StepperStep {
  /** Visible label. */
  label: string;
  /** Shorter label for the compact line (below 480px). */
  shortLabel?: string;
  /** Optional supporting line under the label. */
  description?: string;
}

export interface StepperLabels {
  /** Status words for screen readers. Defaults: "Completed", "Current", "Upcoming". */
  complete?: string;
  current?: string;
  upcoming?: string;
  /** Position text. Default: (position, total) => `Step ${position} of ${total}`. */
  position?: (position: number, total: number) => string;
}

export interface StepperProps {
  steps: StepperStep[];
  /** Zero-based index of the current step. Steps before it are complete, after it upcoming. `current >= steps.length` means all complete. */
  current: number;
  /** Called with the index when a COMPLETED step is activated. When set, completed steps are buttons; current and upcoming steps are never interactive. */
  onStepPress?: (index: number) => void;
  /** Row of steps (default) or a vertical list. */
  orientation?: 'horizontal' | 'vertical';
  /** Accessible name of the list. Default "Progress". */
  label?: string;
  labels?: StepperLabels;
  className?: string;
}

type StepState = 'complete' | 'current' | 'upcoming';

const DEFAULT_STATUS: Record<StepState, string> = {
  complete: 'Completed',
  current: 'Current',
  upcoming: 'Upcoming',
};

const defaultPosition = (position: number, total: number) => `Step ${position} of ${total}`;

export const Stepper: React.FC<StepperProps> = ({
  steps,
  current,
  onStepPress,
  orientation = 'horizontal',
  label = 'Progress',
  labels,
  className,
}) => {
  const total = steps.length;
  // A negative or fractional index never makes a step complete by accident.
  const active = Math.max(0, Math.floor(Number.isFinite(current) ? current : 0));
  const positionText = labels?.position ?? defaultPosition;
  const stateOf = (i: number): StepState => (i < active ? 'complete' : i === active ? 'current' : 'upcoming');

  // The compact line names the current step, or the last one when all are complete.
  const compactIndex = Math.min(active, total - 1);
  const compactStep = steps[compactIndex];

  return (
    <div
      role="group"
      aria-label={label}
      className={cn('eidotter-stepper', `eidotter-stepper--${orientation}`, className)}
    >
      <ol className="eidotter-stepper__list">
        {steps.map((step, i) => {
          const state = stateOf(i);
          const status = labels?.[state] ?? DEFAULT_STATUS[state];
          const inner = (
            <>
              <span className="eidotter-stepper__sr">{`${status}: ${positionText(i + 1, total)}, `}</span>
              <span className="eidotter-stepper__marker" aria-hidden="true">
                {state === 'complete' ? <Icon name="Check" size="S" decorative /> : i + 1}
              </span>
              <span className="eidotter-stepper__label">{step.label}</span>
            </>
          );
          const pressable = state === 'complete' && typeof onStepPress === 'function';

          return (
            <li
              key={i}
              className={cn('eidotter-stepper__item', `eidotter-stepper__item--${state}`)}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              {pressable ? (
                <AriaButton
                  className="eidotter-stepper__step eidotter-stepper__step--button"
                  onPress={() => onStepPress(i)}
                >
                  {inner}
                </AriaButton>
              ) : (
                <span className="eidotter-stepper__step">{inner}</span>
              )}
              {step.description ? (
                <span className="eidotter-stepper__description">{step.description}</span>
              ) : null}
            </li>
          );
        })}
      </ol>
      {orientation === 'horizontal' && compactStep ? (
        <p className="eidotter-stepper__compact" aria-hidden="true">
          <span className="eidotter-stepper__compact-position">{`${compactIndex + 1}/${total}`}</span>
          <span className="eidotter-stepper__compact-label">{compactStep.shortLabel ?? compactStep.label}</span>
        </p>
      ) : null}
    </div>
  );
};

Stepper.displayName = 'Stepper';
