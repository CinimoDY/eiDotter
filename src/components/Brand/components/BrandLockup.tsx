import React, { forwardRef } from 'react';
import type { HTMLAttributes } from 'react';
import { cn } from '../../../utils/cn';
import { Logo } from './Logo';
import { Wordmark } from './Wordmark';

export interface BrandLockupProps extends HTMLAttributes<HTMLDivElement> {
  /** Logo size in pixels. Defaults to 32. */
  logoSize?: number | string;
  /**
   * Show the word "eiDotter" next to the mark. Default `false`: since 0.48 the
   * mark stands alone and "eiDotter" is the accessible name.
   */
  word?: boolean;
  /** Render only the logo (no wordmark, also with `word`). */
  iconOnly?: boolean;
  /** Render only the wordmark (no logo). */
  wordmarkOnly?: boolean;
  /** Add amber phosphor glow on both logo + wordmark. Defaults to true. */
  glow?: boolean;
}

/**
 * eiDotter brand lockup: the brand mark, named "eiDotter" for assistive
 * technology (`role="img"`). `word` adds the Wordmark beside it, as up to
 * 0.47. Scales by setting the host's `font-size` (wordmark) and `logoSize`
 * (mark); keep them roughly proportional, `logoSize ≈ font-size × 1.75`.
 */
export const BrandLockup = forwardRef<HTMLDivElement, BrandLockupProps>(
  ({ logoSize = 32, word = false, iconOnly = false, wordmarkOnly = false, glow = true, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('eidotter-brand-lockup inline-flex items-center gap-3', className)}
      role="img"
      aria-label="eiDotter"
      {...props}
    >
      {!wordmarkOnly && <Logo size={logoSize} glow={glow} title="" />}
      {(wordmarkOnly || (word && !iconOnly)) && <Wordmark glow={glow} aria-hidden="true" />}
    </div>
  ),
);

BrandLockup.displayName = 'BrandLockup';
