'use client';

import React, { createContext, forwardRef, useContext } from 'react';
import { cn } from '../../../utils/cn';
import { formatAmount, formatAmountMasked, isKnown } from './formatAmount';
import type { FormatAmountOptions } from './formatAmount';
import './Amount.css';

// formatAmount / formatAmountMasked are exported from ./formatAmount by the
// package index, not re-exported here: this module is 'use client', and a
// function re-exported through it would reach a server component as a client
// reference it cannot call.

/** The accessible name of a masked amount when neither the Amount nor a provider sets one. */
export const DEFAULT_MASKED_LABEL = 'Amount hidden';

const AmountMaskContext = createContext<{ masked: boolean; maskedLabel?: string }>({ masked: false });

/**
 * One app-level "hide amounts" switch. Every Amount below it is masked unless
 * its own `masked` prop says otherwise. `maskedLabel` sets the accessible name
 * of every masked Amount below it once (for example in the site's language);
 * an Amount's own `maskedLabel` overrides it.
 */
export function AmountMaskProvider({
  masked,
  maskedLabel,
  children,
}: {
  masked: boolean;
  /** Accessible name of a masked amount. Default "Amount hidden". */
  maskedLabel?: string;
  children?: React.ReactNode;
}) {
  return <AmountMaskContext.Provider value={{ masked, maskedLabel }}>{children}</AmountMaskContext.Provider>;
}

/** True when the nearest AmountMaskProvider masks amounts. False without a provider. */
export function useAmountMask(): boolean {
  return useContext(AmountMaskContext).masked;
}

export interface AmountProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'>,
    Omit<FormatAmountOptions, 'grouping'> {
  /** The amount. null, undefined and non-finite values render `--`. */
  value: number | null | undefined;
  /**
   * `sign` colours negatives with the error text role and positives with the
   * success role. The sign is always in the text, so colour never carries the
   * meaning alone. No effect with `display="magnitude"`, on zero, or when masked.
   */
  tone?: 'none' | 'sign';
  /**
   * Hide the value. Undefined follows the nearest AmountMaskProvider; true or
   * false overrides it.
   */
  masked?: boolean;
  /**
   * Accessible name of the masked amount ("Betrag verborgen"). Undefined
   * follows the nearest AmountMaskProvider's `maskedLabel`, then the default
   * "Amount hidden".
   */
  maskedLabel?: string;
}

/**
 * Amount: an inline amount in tabular figures that never wraps. Formatting is `formatAmount`; masked rendering puts no
 * trace of the value in the DOM.
 */
export const Amount = forwardRef<HTMLSpanElement, AmountProps>(
  (
    {
      value,
      currency,
      locale,
      digits,
      signed,
      display = 'signed',
      tone = 'none',
      masked,
      maskedLabel,
      className,
      ...rest
    },
    ref,
  ) => {
    const mask = useContext(AmountMaskContext);
    const isMasked = masked ?? mask.masked;

    if (isMasked) {
      // role="img" so the label is announced: aria-label on a plain span is
      // not reliably read. The bullets are then presentational.
      return (
        <span
          {...rest}
          ref={ref}
          role="img"
          aria-label={maskedLabel ?? mask.maskedLabel ?? DEFAULT_MASKED_LABEL}
          className={cn('eidotter-amount', 'eidotter-amount--masked', className)}
        >
          {formatAmountMasked()}
        </span>
      );
    }

    const options: FormatAmountOptions = { currency, locale, digits, signed, display };
    const text = formatAmount(value, options);
    // Colour follows the shown text, not the raw value: -0.001 shows as
    // "0.00" with no sign and must not be coloured as a loss. Comparing with
    // formatted zero works in any numbering system.
    let toneClass: string | undefined;
    if (tone === 'sign' && display === 'signed' && isKnown(value) && text !== formatAmount(0, options)) {
      toneClass = value < 0 ? 'text-dos-text-error' : 'text-dos-text-success';
    }

    return (
      <span
        {...rest}
        ref={ref}
        className={cn('eidotter-amount', toneClass, className)}
      >
        {text}
      </span>
    );
  },
);

Amount.displayName = 'Amount';
