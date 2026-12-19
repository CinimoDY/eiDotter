'use client';

import React, { useId } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import type { NavLinkComponent } from '../../Nav';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import './Pager.css';

/**
 * Pager: previous / position / next, optionally
 * with first and last. Each end is a link (`href`) or a button (`onPress`),
 * independently. An end without a target stays in place as a disabled
 * control: no href, focusable, `aria-disabled`, and its `disabledReason` as
 * the accessible description. Its box does not change, so nothing shifts.
 */

/** One end: a link or a press, never both. `label` overrides the visible text (an article title, say). */
export type PagerTarget =
  | { href: string; onPress?: never; label?: string }
  | { onPress: () => void; href?: never; label?: string };

export type PagerEndName = 'first' | 'previous' | 'next' | 'last';

export interface PagerProps {
  /** Previous end. Absent (or an unsafe href): disabled. */
  previous?: PagerTarget;
  /** Next end. Absent (or an unsafe href): disabled. */
  next?: PagerTarget;
  /** Show first and last ends as well. Default false. */
  showFirstLast?: boolean;
  first?: PagerTarget;
  last?: PagerTarget;
  /** Centre label: "March 2026", "Step 2 of 5", "Rows 51–100", or a link back to an overview. */
  position?: React.ReactNode;
  /** Name of the `nav` landmark. Default `Pagination: <position>` when `position` is a string, else "Pagination". Two pagers for the same list, above and below it, need a `label` each. */
  label?: string;
  /** Default visible text per end, for other languages. */
  labels?: Partial<Record<PagerEndName, string>>;
  /** Why an end is disabled, read as its description and shown on hover and focus. */
  disabledReason?: Partial<Record<PagerEndName, string>>;
  /** A router link for internal hrefs, as on Breadcrumb and Header. */
  linkComponent?: NavLinkComponent;
  /** Inline, tighter variant for a month stepper inside a header row. */
  compact?: boolean;
  className?: string;
}

const DEFAULT_LABELS: Record<PagerEndName, string> = {
  first: 'First',
  previous: 'Previous',
  next: 'Next',
  last: 'Last',
};

const GLYPHS: Record<PagerEndName, string> = {
  first: '«',
  previous: '‹',
  next: '›',
  last: '»',
};

const REL: Partial<Record<PagerEndName, string>> = { previous: 'prev', next: 'next' };

/** The end on the other side, whose role a disabled end borrows. */
const OPPOSITE: Record<PagerEndName, PagerEndName> = {
  first: 'last',
  previous: 'next',
  next: 'previous',
  last: 'first',
};

function usable(t: PagerTarget | undefined): t is PagerTarget {
  if (!t) return false;
  if (typeof t.href === 'string') return isSafeHref(t.href);
  return typeof t.onPress === 'function';
}

export const Pager: React.FC<PagerProps> = ({
  previous,
  next,
  showFirstLast = false,
  first,
  last,
  position,
  label = typeof position === 'string' ? `Pagination: ${position}` : 'Pagination',
  labels,
  disabledReason,
  linkComponent,
  compact = false,
  className,
}) => {
  const id = useId();
  const targets: Record<PagerEndName, PagerTarget | undefined> = { first, previous, next, last };

  const renderEnd = (name: PagerEndName) => {
    const target = targets[name];
    const text = (usable(target) && target.label) || labels?.[name] || DEFAULT_LABELS[name];
    const glyph = (
      <span className="eidotter-pager__glyph" aria-hidden="true">
        {GLYPHS[name]}
      </span>
    );
    const before = name === 'first' || name === 'previous';
    const inner = (
      <>
        {before && glyph}
        <span className="eidotter-pager__text">{text}</span>
        {!before && glyph}
      </>
    );
    const classes = cn('eidotter-pager__end', `eidotter-pager__end--${name}`);

    if (usable(target)) {
      if (typeof target.href === 'string') {
        const LinkTag = (linkComponent as React.ElementType | undefined) ?? 'a';
        return (
          <span className="eidotter-pager__slot">
            <LinkTag href={target.href} rel={REL[name]} className={classes}>
              {inner}
            </LinkTag>
          </span>
        );
      }
      const onPress = target.onPress as () => void;
      return (
        <span className="eidotter-pager__slot">
          <AriaButton className={classes} onPress={() => onPress()}>
            {inner}
          </AriaButton>
        </span>
      );
    }

    // Disabled end: same box, not a link, still a tab stop, and says why.
    const reason = disabledReason?.[name];
    const reasonId = `${id}-${name}-reason`;
    const opposite = targets[OPPOSITE[name]];
    const asButton = usable(opposite) && typeof opposite.onPress === 'function';
    const disabledProps = {
      className: cn(classes, 'eidotter-pager__end--disabled'),
      'aria-disabled': true as const,
      'aria-describedby': reason ? reasonId : undefined,
    };
    const reasonNode = reason ? (
      <span id={reasonId} className="eidotter-pager__reason">
        {reason}
      </span>
    ) : null;

    return (
      <span className="eidotter-pager__slot">
        {asButton ? (
          <button type="button" {...disabledProps}>
            {inner}
          </button>
        ) : (
          <span role="link" tabIndex={0} {...disabledProps}>
            {inner}
          </span>
        )}
        {reasonNode}
      </span>
    );
  };

  return (
    <nav aria-label={label} className={cn('eidotter-pager', compact && 'eidotter-pager--compact', className)}>
      <div className="eidotter-pager__side eidotter-pager__side--start">
        {showFirstLast && renderEnd('first')}
        {renderEnd('previous')}
      </div>
      <div className="eidotter-pager__position" aria-live="polite">
        {position}
      </div>
      <div className="eidotter-pager__side eidotter-pager__side--end">
        {renderEnd('next')}
        {showFirstLast && renderEnd('last')}
      </div>
    </nav>
  );
};

Pager.displayName = 'Pager';
