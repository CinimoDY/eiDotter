'use client';

import React, { useId } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { CopyButton } from '../../CopyButton';
import type { NavLinkComponent } from '../../Nav';
import './LedgerRow.css';

export interface LedgerRowProps {
  /** Primary label (left side). */
  label: React.ReactNode;
  /** Optional secondary note under the label. */
  note?: React.ReactNode;
  /**
   * Right-aligned value. Pass a **pre-formatted** string or node — the consumer
   * owns currency/locale formatting (the DS stays locale-agnostic). Rendered
   * with the accent colour + `tabular-nums` for column alignment.
   */
  value: React.ReactNode;
  /** When set, renders a {@link CopyButton} that copies this raw string. */
  copyValue?: string;
  /** Optional trailing content (badges, links, toggles) right of the value. */
  trailing?: React.ReactNode;
  /** Dim the row while a mutation is in flight. */
  pending?: boolean;
  /** Additional CSS class name. */
  className?: string;
  /**
   * Static rows only: keep an invisible copy of the link cue (`›`) at the end,
   * so the value lines up with link and press rows in the same list. Set it on
   * the static rows of a list that mixes static and interactive rows. Off by
   * default, and off renders the static row exactly as before.
   */
  reserveCue?: boolean;
}

/** A static row: neither `href` nor `onPress`. */
export type LedgerRowStaticProps = LedgerRowProps & {
  href?: undefined;
  onPress?: undefined;
  external?: never;
  linkComponent?: never;
};

/** The whole row is one link. */
export type LedgerRowLinkProps = LedgerRowProps & {
  /** Makes the whole row one link. */
  href: string;
  /** Opens in a new tab with `rel="noopener noreferrer"`; always a plain anchor. */
  external?: boolean;
  /** A router link for internal hrefs (Next.js `Link`, passed directly). */
  linkComponent?: NavLinkComponent;
  onPress?: never;
};

/** The whole row is one button. */
export type LedgerRowPressProps = LedgerRowProps & {
  /** Makes the whole row one button. */
  onPress: () => void;
  href?: never;
  external?: never;
  linkComponent?: never;
};

/** Every prop set LedgerRow takes: static, link or press, never two at once. */
export type LedgerRowModeProps = LedgerRowStaticProps | LedgerRowLinkProps | LedgerRowPressProps;

/**
 * DOS-styled ledger row — a label/note on the left and a right-aligned value
 * with optional copy + trailing slot. A generic value-row primitive.
 *
 * Generalised from a private consumer's money-specific LedgerRow (DMNC-857): currency
 * formatting, Paperless links, and verify/shared badges are intentionally NOT
 * built in — pass a pre-formatted `value`, a raw `copyValue` for the copy
 * affordance, and compose domain chrome via `trailing`. Routes through
 * `text-dos-*` semantic roles so it re-themes.
 *
 * Link and press modes:
 * - Neither `href` nor `onPress`: the static row, markup unchanged from 0.47.
 * - `href`: the label becomes a real `<a>` (or `linkComponent`) whose
 *   stretched `::after` covers the whole row, so the row is one link with one
 *   tab stop, and middle-click / open in new tab work.
 * - `onPress`: the same, with a React Aria Button as the target.
 *
 * The copy button and the `trailing` slot stay siblings of the target, raised
 * above its `::after`, so nothing interactive is nested inside the link or
 * button. Unsafe hrefs fall back to the static row.
 */
export const LedgerRow: React.FC<LedgerRowModeProps> = (props) => {
  const linkMode = typeof props.href === 'string' && isSafeHref(props.href);
  const pressMode = !linkMode && typeof props.onPress === 'function';

  if (!linkMode && !pressMode) {
    return <StaticLedgerRow {...props} />;
  }

  return <InteractiveLedgerRow {...props} linkMode={linkMode} />;
};

LedgerRow.displayName = 'LedgerRow';

/** The static row. Without `reserveCue` its markup is exactly the 0.47 one. */
function StaticLedgerRow({
  label,
  note,
  value,
  copyValue,
  trailing,
  pending,
  className,
  reserveCue,
}: LedgerRowProps) {
  return (
    <div
      className={cn(
        'eidotter-ledger-row',
        'flex items-center gap-3 py-2 border-b border-dos-border-disabled',
        reserveCue && 'eidotter-ledger-row--reserve-cue',
        pending && 'opacity-50',
        className,
      )}
    >
      <div className="flex-1 min-w-0">
        <div className="font-dos text-dos-text-base text-dos-text-primary">{label}</div>
        {note && <p className="font-dos text-dos-text-base text-dos-text-muted mt-0.5">{note}</p>}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span className="font-dos text-dos-text-base text-dos-text-accent tabular-nums">{value}</span>
        {copyValue !== undefined && <CopyButton value={copyValue} />}
        {trailing}
        {reserveCue && (
          <span className="eidotter-ledger-row__cue eidotter-ledger-row__cue--reserved" aria-hidden="true">
            ›
          </span>
        )}
      </div>
    </div>
  );
}

function InteractiveLedgerRow(props: LedgerRowModeProps & { linkMode: boolean }) {
  const { label, note, value, copyValue, trailing, pending, className, linkMode } = props;
  const id = useId();
  const noteId = `${id}-note`;
  const valueId = `${id}-value`;
  // The target's name is the label; note and value are read as its description.
  const describedBy = [note ? noteId : null, valueId].filter(Boolean).join(' ');

  let target: React.ReactNode;
  if (linkMode) {
    const { href, external = false, linkComponent } = props as LedgerRowLinkProps;
    const common = {
      href,
      className: 'eidotter-ledger-row__target',
      'aria-describedby': describedBy,
    };
    if (external) {
      target = (
        <a {...common} target="_blank" rel="noopener noreferrer">
          {label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      );
    } else {
      const LinkTag = (linkComponent as React.ElementType | undefined) ?? 'a';
      target = <LinkTag {...common}>{label}</LinkTag>;
    }
  } else {
    const { onPress } = props as LedgerRowPressProps;
    target = (
      <AriaButton
        className="eidotter-ledger-row__target"
        onPress={() => onPress()}
        aria-describedby={describedBy}
      >
        {label}
      </AriaButton>
    );
  }

  const external = linkMode && (props as LedgerRowLinkProps).external;

  return (
    <div
      className={cn(
        'eidotter-ledger-row',
        'flex items-center gap-3 py-2 border-b border-dos-border-disabled',
        'eidotter-ledger-row--interactive',
        pending && 'opacity-50',
        className,
      )}
      data-mode={linkMode ? 'link' : 'press'}
    >
      <div className="flex-1 min-w-0">
        <div className="font-dos text-dos-text-base text-dos-text-primary">{target}</div>
        {note && (
          <p id={noteId} className="font-dos text-dos-text-base text-dos-text-muted mt-0.5">
            {note}
          </p>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <span id={valueId} className="font-dos text-dos-text-base text-dos-text-accent tabular-nums">
          {value}
        </span>
        {copyValue !== undefined && <CopyButton value={copyValue} />}
        {trailing}
        <span className="eidotter-ledger-row__cue" aria-hidden="true">
          {external ? '↗' : '›'}
        </span>
      </div>
    </div>
  );
}
