'use client';

import React, { useLayoutEffect, useRef } from 'react';
import { cn } from '../../../utils/cn';
import { Button } from '../../Button';
import '../../../styles/keyframes.css';
import './ActionBar.css';

export interface ActionBarAction {
  label: string;
  onPress: () => void;
  /** `primary` for the one that goes on, `destructive` for one that takes away. Default `secondary`. */
  variant?: 'primary' | 'secondary' | 'destructive';
  disabled?: boolean;
}

export interface ActionBarProps {
  /** Whether something waits for a decision. Keep the bar mounted and switch this, so a screen reader hears the text. */
  open: boolean;
  /** What waits: "2 selected", "Unsaved changes". Announced when it appears and when it changes. */
  children: React.ReactNode;
  /** Up to three read well; the one that goes on stands last. */
  actions: ActionBarAction[];
  /** The edge of the scrolling area the bar sticks to, or its own place in the page. Default `bottom`. */
  position?: 'bottom' | 'top' | 'static';
  /** Name of the group of buttons, for screen readers. Default 'Actions'. */
  label?: string;
  className?: string;
}

/** Tells the bar, before its buttons leave the page, whether one of them had the focus. */
function Actions({ onLeave, children, ...group }: { onLeave: (hadFocus: boolean) => void } & React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(onLeave);
  useLayoutEffect(() => { latest.current = onLeave; });
  useLayoutEffect(() => {
    const el = ref.current;
    return () => latest.current(!!el?.contains(document.activeElement));
  }, []);
  return <div ref={ref} role="group" {...group}>{children}</div>;
}

/**
 * A bar that appears when something waits for a decision: rows are selected, or
 * a form has changes. It says what waits and offers up to three buttons. Focus
 * that was in the bar when it closes goes back to where it came from.
 */
export const ActionBar: React.FC<ActionBarProps> = ({
  open, children, actions, position = 'bottom', label = 'Actions', className,
}) => {
  const root = useRef<HTMLDivElement>(null);
  const cameFrom = useRef<HTMLElement | null>(null);
  const lostFocus = useRef(false);

  useLayoutEffect(() => {
    if (open || !lostFocus.current) return;
    lostFocus.current = false;
    cameFrom.current?.focus();
    // That control is gone or disabled: the bar's own place, never the page body.
    if (document.activeElement === document.body) root.current?.focus();
  }, [open]);

  return (
    <div
      ref={root}
      tabIndex={-1}
      className={cn('eidotter-action-bar', `eidotter-action-bar--${position}`, open && 'eidotter-action-bar--open', className)}
      onFocus={(e) => {
        const from = e.relatedTarget as HTMLElement | null;
        if (from && !e.currentTarget.contains(from)) cameFrom.current = from;
      }}
    >
      {/* Always there, so the text is announced when it comes. */}
      <div role="status" className="eidotter-action-bar__text">{open && children}</div>
      {open && (
        <Actions
          className="eidotter-action-bar__actions"
          aria-label={label}
          onLeave={(hadFocus) => { lostFocus.current = hadFocus; }}
        >
          {actions.map(({ label: text, onPress, variant = 'secondary', disabled }) => (
            <Button key={text} size="sm" variant={variant} disabled={disabled} onPress={onPress}>{text}</Button>
          ))}
        </Actions>
      )}
    </div>
  );
};

ActionBar.displayName = 'ActionBar';
