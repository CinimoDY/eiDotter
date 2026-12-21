'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Button as AriaButton } from 'react-aria-components';
import { useLandmark } from 'react-aria';
import { cn } from '../../../utils/cn';
import { Button } from '../../Button';
import { Icon } from '../../Icon/components/Icon';
import { IconButton } from '../../IconButton/components/IconButton';
import { Progress } from '../../Progress/components/Progress';
import { useAnimatedDismiss } from '../../../hooks/useAnimatedDismiss';
import type { AlertAction } from '../../Alert/components/Alert';
import '../../../styles/keyframes.css';
import '../../../styles/icon-ring.css';
import './Notification.css';
import {
  CONFIRMATION_TIMEOUT_MS,
  createNoticeTimer,
  once,
  resolveTiming,
} from './noticeTimer';
import type { PauseReason, TimerSnapshot } from './noticeTimer';

/*
 * Notification with an Undo that stays. Without `action` it renders the 0.47
 * markup and keeps the 0.47 timer (Notification.markup.test.tsx holds the
 * markup). With `action`:
 * - one eiDotter Button (secondary, sm) for the action, and a text Dismiss
 *   button in place of the corner ×;
 * - no timer by default (`persist` defaults to true). `persist={false}`
 *   starts one, never shorter than MIN_ACTION_TIMEOUT_MS, paused while the
 *   pointer is over the notice or focus is inside it, and never firing while
 *   the action button has focus;
 * - the action runs once; then the notice shows `confirmation` ("Restored")
 *   or, without it, closes.
 * The notice never takes focus on its own. Its buttons are ordinary tab
 * stops where it is rendered: put the stack (NotificationStack) once in the
 * app shell, after <main> as a labelled landmark.
 */

export type NotificationType = 'primary' | 'gray' | 'success' | 'warning' | 'error';

export interface NotificationActionProp {
  /** A verb: "Undo", "Rückgängig". */
  label: string;
  onPress: () => void;
}

export interface NotificationProps {
  /** Color/icon variant */
  type?: NotificationType;
  /** Title text */
  title?: string;
  /** Supporting text / description */
  children?: React.ReactNode;
  /** Action buttons */
  actions?: AlertAction[];
  /** Close handler — shows close button when provided */
  onClose?: () => void;
  /** Renders avatar element instead of featured icon */
  avatar?: React.ReactNode;
  /** Renders image element above text content */
  image?: React.ReactNode;
  /** Progress value 0-100 — renders Progress bar below text */
  progress?: number;
  /** Label for progress bar */
  progressLabel?: string;
  /**
   * Auto-dismiss after N milliseconds. With `action` it only applies when
   * `persist` is false, and never below MIN_ACTION_TIMEOUT_MS.
   */
  duration?: number;
  /** Hide the featured icon */
  showIcon?: boolean;
  /** Additional CSS class */
  className?: string;
  /** One action inside the notice, typically Undo. Runs once. */
  action?: NotificationActionProp;
  /**
   * Keep the notice until it is dismissed. Defaults to true when `action` is
   * set, so an Undo never fades away; set false to allow a timer.
   */
  persist?: boolean;
  /** Text of the Dismiss button on a notice with an action. Default "Dismiss". */
  dismissLabel?: string;
  /**
   * After the action: show this short text in place of the notice
   * ("Restored"), which closes itself after 5 s. Unset: the notice closes.
   */
  confirmation?: string;
  /**
   * The timer pauses while the pointer is over the notice or focus is inside
   * it. Always so with an `action`; off by default without one (the 0.47
   * timer). NotificationHost turns it on for every notice.
   */
  pausable?: boolean;
  /** Accessible name of the corner close button. Default "Close notification". */
  closeLabel?: string;
  /** Accessible name of the featured icon. Default "<type> notification". */
  iconLabel?: string;
}

const TYPE_ICONS = {
  primary: 'Info',
  gray: 'Info',
  success: 'Done',
  warning: 'Warning',
  error: 'Error',
} as const;

/** Set by NotificationStack: its persistent live region announces the notices. */
const InStackContext = createContext(false);

/** A pausable countdown bound to the component's lifetime. */
function usePausableTimer(
  timeoutMs: number | null,
  onExpire: () => void,
  isHeld: () => boolean,
) {
  const [snap, setSnap] = useState<TimerSnapshot | null>(null);
  const timer = useRef<ReturnType<typeof createNoticeTimer> | null>(null);
  const reasons = useRef(new Set<PauseReason>());
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire;
  const heldRef = useRef(isHeld);
  heldRef.current = isHeld;

  useEffect(() => {
    if (timeoutMs == null) {
      setSnap(null);
      return;
    }
    const t = createNoticeTimer(timeoutMs, () => expireRef.current(), {
      isHeld: () => heldRef.current(),
      onChange: setSnap,
      initialReasons: [...reasons.current],
    });
    timer.current = t;
    t.start();
    return () => {
      t.dispose();
      timer.current = null;
    };
  }, [timeoutMs]);

  const pause = useCallback((r: PauseReason) => {
    reasons.current.add(r);
    timer.current?.pause(r);
  }, []);
  const resume = useCallback((r: PauseReason) => {
    reasons.current.delete(r);
    timer.current?.resume(r);
  }, []);
  return { snap, pause, resume };
}

export const Notification: React.FC<NotificationProps> = ({
  type = 'primary',
  title,
  children,
  actions,
  onClose,
  avatar,
  image,
  progress,
  progressLabel,
  duration,
  showIcon = true,
  className,
  action,
  persist,
  dismissLabel = 'Dismiss',
  confirmation,
  pausable = false,
  closeLabel = 'Close notification',
  iconLabel,
}) => {
  const inStack = useContext(InStackContext);
  const { isClosing, triggerClose, handleAnimationEnd } = useAnimatedDismiss('eidotter-pop-out', onClose);
  const rootRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<'open' | 'acted' | 'confirmed'>('open');
  const focusWasInside = useRef(false);

  const hasAction = action != null;
  const timing = resolveTiming({ hasAction, duration, persist });
  const pauses = hasAction || pausable;

  // The 0.47.1 auto-dismiss timer, unchanged, for a notice that does not pause.
  useEffect(() => {
    if (pauses || timing.timeoutMs == null || !onClose) return;
    const timer = setTimeout(() => triggerClose(), timing.timeoutMs);
    return () => clearTimeout(timer);
  }, [pauses, timing.timeoutMs, onClose, triggerClose]);

  // The pausable timer: a notice with an action and its confirmation, or any
  // notice with `pausable`.
  const pausableMs =
    !pauses || !onClose
      ? null
      : phase === 'confirmed'
        ? CONFIRMATION_TIMEOUT_MS
        : phase === 'open'
          ? timing.timeoutMs
          : null;
  const isHeld = useCallback(
    () => actionRef.current != null && typeof document !== 'undefined' && document.activeElement === actionRef.current,
    [],
  );
  const { snap, pause, resume } = usePausableTimer(pausableMs, triggerClose, isHeld);

  // Runs at most once per notice; the body reads the latest props.
  const guard = useRef(once((body: () => void) => body()));
  const runAction = () =>
    guard.current(() => {
      focusWasInside.current =
        typeof document !== 'undefined' && !!rootRef.current?.contains(document.activeElement);
      action?.onPress();
      if (confirmation) {
        setPhase('confirmed');
      } else {
        setPhase('acted');
        triggerClose();
      }
    });

  // The action button is gone after it ran. If focus was on it, keep focus
  // in the notice instead of dropping it to <body>. Focus goes to the
  // confirmation itself, not to its Dismiss: a double Enter on Undo must not
  // dismiss the confirmation (seen in the browser).
  useEffect(() => {
    if (phase !== 'confirmed' || !focusWasInside.current) return;
    rootRef.current?.focus();
  }, [phase]);

  const hasIcon = showIcon && !avatar;
  const hasProgress = progress != null;
  const cornerClose = onClose && !hasAction;
  const role = type === 'error' ? 'alert' : inStack ? undefined : 'status';

  const pausableHandlers = pauses
    ? {
        onPointerEnter: () => pause('hover'),
        onPointerLeave: () => resume('hover'),
        onFocus: () => pause('focus'),
        onBlur: (e: React.FocusEvent) => {
          if (!rootRef.current?.contains(e.relatedTarget as Node | null)) resume('focus');
        },
      }
    : {};

  const timerAttrs =
    snap && snap.state !== 'expired'
      ? {
          'data-timer': snap.state,
          'data-timer-remaining': String(Math.round(snap.remainingMs)),
          ...(snap.endsAt != null ? { 'data-timer-ends-at': String(snap.endsAt) } : {}),
        }
      : {};

  if (phase === 'confirmed') {
    return (
      <div
        ref={rootRef}
        className={cn(
          'w-full max-w-[400px]',
          'font-dos text-dos-text-base',
          'border border-dos-border-default',
          'eidotter-notification',
          `eidotter-notification--${type}`,
          'eidotter-notification--with-action eidotter-notification--confirmed',
          isClosing && 'eidotter-notification--closing',
          className,
        )}
        onAnimationEnd={handleAnimationEnd}
        role={role}
        data-type={type}
        tabIndex={-1}
        {...timerAttrs}
        {...pausableHandlers}
      >
        <div className="flex flex-row gap-4 p-4 items-center">
          <div className="flex-1 min-w-0 eidotter-notification__title font-dos leading-[140%]">
            {confirmation}
          </div>
          {onClose && (
            <Button ref={dismissRef} variant="link" size="sm" className="eidotter-notification__button" onPress={triggerClose}>
              {dismissLabel}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        'w-full max-w-[400px]',
        'font-dos text-dos-text-base',
        'border border-dos-border-default',
        'eidotter-notification',
        `eidotter-notification--${type}`,
        hasAction && 'eidotter-notification--with-action',
        isClosing && 'eidotter-notification--closing',
        className,
      )}
      onAnimationEnd={handleAnimationEnd}
      role={role}
      data-type={type}
      {...timerAttrs}
      {...pausableHandlers}
    >
      {/* Optional image above content */}
      {image && (
        <div className="eidotter-notification__image">
          {image}
        </div>
      )}

      <div className="flex flex-row gap-4 p-4">
        {/* Featured icon or avatar */}
        {avatar && (
          <div className="eidotter-notification__avatar flex-shrink-0">
            {avatar}
          </div>
        )}
        {hasIcon && (
          <div className="eidotter-notification__icon">
            <Icon
              name={TYPE_ICONS[type] || 'Info'}
              size="S"
              aria-label={iconLabel ?? `${type} notification`}
            />
          </div>
        )}

        {/* Content column */}
        <div className={cn('flex-1 flex flex-col gap-3 min-w-0', cornerClose && !hasIcon && !avatar && 'pr-8')}>
          {(title || children) && (
            <div className="flex flex-col gap-1">
              {title && (
                <div className="eidotter-notification__title font-dos leading-[140%]">
                  {title}
                </div>
              )}
              {children && (
                <div className="eidotter-notification__text font-dos leading-[140%]">
                  {children}
                </div>
              )}
            </div>
          )}

          {hasProgress && (
            <div className="flex flex-col gap-1">
              <Progress
                value={progress}
                max={100}
                size="sm"
                fullWidth
                showLabel={false}
              />
              {progressLabel && (
                <div className="eidotter-notification__text font-dos text-dos-text-base">
                  {progressLabel}
                </div>
              )}
            </div>
          )}

          {actions && actions.length > 0 && (
            <div className="flex flex-row gap-3">
              {actions.map((a, i) => (
                <AriaButton
                  key={i}
                  className="eidotter-notification__action"
                  onPress={a.onClick}
                >
                  {a.label}
                  {a.icon}
                </AriaButton>
              ))}
            </div>
          )}

          {hasAction && (phase === 'open' || onClose) && (
            <div className="eidotter-notification__buttons">
              {phase === 'open' && (
                <Button ref={actionRef} variant="secondary" size="sm" className="eidotter-notification__button" onPress={() => runAction()}>
                  {action.label}
                </Button>
              )}
              {onClose && (
                <Button ref={dismissRef} variant="link" size="sm" className="eidotter-notification__button" onPress={triggerClose}>
                  {dismissLabel}
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Close button */}
        {cornerClose && (
          <IconButton
            icon="Close"
            label={closeLabel}
            className="eidotter-notification__close"
            onPress={triggerClose}
          />
        )}
      </div>
    </div>
  );
};

Notification.displayName = 'Notification';

/**
 * Minimal stack, only as far as needed for timing, order and announcement.
 * Mount it once in the app shell, after <main>, and
 * render notices into it, oldest first: DOM order is reading and Tab order,
 * and the newest sits nearest the bottom edge.
 *
 * - A labelled landmark (`section`, "Notifications") with a persistent
 *   polite live region, so a notice added later is announced. Notices
 *   inside it drop their own `status` role; errors keep `alert`.
 * - `data-react-aria-top-layer`: when a React Aria modal is open, the stack
 *   is not hidden from screen readers, a press on it does not close the
 *   modal, and focus may move into it.
 * - `useLandmark`: F6 / Shift+F6 move focus between landmarks, so a keyboard
 *   user can reach an Undo even while a modal traps Tab.
 * Fixed at the bottom end, above modals. It owns no queue: state stays with
 * the app.
 */
export function NotificationStack({
  label = 'Notifications',
  className,
  children,
}: {
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { landmarkProps } = useLandmark({ role: 'region', 'aria-label': label }, ref);
  return (
    <InStackContext.Provider value>
      <section
        ref={ref}
        {...landmarkProps}
        className={cn('eidotter-notification-stack', className)}
        data-react-aria-top-layer="true"
      >
        <div className="eidotter-notification-stack__list" aria-live="polite" aria-relevant="additions text">
          {children}
        </div>
      </section>
    </InStackContext.Provider>
  );
}
