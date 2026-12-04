'use client';

import React, { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { Notification, NotificationStack } from './Notification';
import { getDefaultNotificationStore, resolveNotifyDuration } from './notificationStore';
import type { NotificationType } from './Notification';
import type { NotificationRecord, NotificationStore } from './notificationStore';

export interface NotificationHostProps {
  /** Accessible name of the landmark. Default "Notifications". */
  label?: string;
  /**
   * How many notices show at once (default 3, at least 1). Later ones wait
   * and appear as earlier ones leave; a waiting notice's timer has not
   * started. An error never waits: it shows at once, over the limit.
   */
  max?: number;
  /** A store from `createNotificationStore`. Default: the one `notify` uses. */
  store?: NotificationStore;
  /**
   * Labels for every notice, for a language other than English. A notice's
   * own `closeLabel`, `dismissLabel` or `iconLabel` wins.
   */
  labels?: NotificationHostLabels;
  className?: string;
}

export interface NotificationHostLabels {
  /** The corner close button. Default "Close notification". */
  close?: string;
  /** The Dismiss button on a notice with an action. Default "Dismiss". */
  dismiss?: string;
  /** The featured icon, per type. Default "<type> notification". */
  icon?: Partial<Record<NotificationType, string>>;
}

const EMPTY: readonly NotificationRecord[] = [];
const getServerSnapshot = () => EMPTY;

function HostItem({
  record,
  store,
  labels,
  focusOriginRef,
}: {
  record: NotificationRecord;
  store: NotificationStore;
  labels?: NotificationHostLabels;
  focusOriginRef: React.MutableRefObject<HTMLElement | null>;
}) {
  const { id } = record;
  const ref = useRef<HTMLDivElement>(null);

  // Runs before the notice leaves the DOM. If focus is inside it, move focus
  // on instead of dropping it to <body>: to the next notice, else the one
  // before, else back to where focus was before it entered the stack.
  useLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (!el || !el.contains(document.activeElement)) return;
      const controls = [
        ...(el.parentElement?.querySelectorAll<HTMLElement>('.eidotter-notification button') ?? []),
      ].filter((control) => !el.contains(control));
      const next = controls.find((control) => el.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING);
      const target = next ?? controls[controls.length - 1] ?? focusOriginRef.current;
      if (target?.isConnected) target.focus();
    };
  }, [focusOriginRef]);

  // Remember the element focus came from when it enters the stack.
  const rememberOrigin = (event: React.FocusEvent) => {
    const from = event.relatedTarget;
    if (from instanceof HTMLElement && !from.closest('.eidotter-notification-stack')) focusOriginRef.current = from;
  };

  // Stable, so a change elsewhere in the queue does not restart this timer.
  const close = useCallback(() => store.dismiss(id), [store, id]);
  return (
    <div ref={ref} className="eidotter-notification-host__item" onFocus={rememberOrigin}>
      <Notification
        type={record.type}
        title={record.title}
        duration={resolveNotifyDuration(record)}
        persist={record.persist}
        action={record.action}
        confirmation={record.confirmation}
        dismissLabel={record.dismissLabel ?? labels?.dismiss}
        closeLabel={record.closeLabel ?? labels?.close}
        iconLabel={record.iconLabel ?? labels?.icon?.[record.type ?? 'primary']}
        pausable
        onClose={close}
      >
        {record.message}
      </Notification>
    </div>
  );
}

/**
 * The toast host: mount it once in the app shell, after `<main>`, then call
 * `notify({ title, message, type })` from anywhere. It renders the queue into
 * a NotificationStack (fixed at the bottom end, a labelled landmark with a
 * polite live region; errors are `alert`s), oldest first.
 *
 * - A notice without an action leaves after 6 s (`duration` changes it); an
 *   error or a notice with an action stays until it is dismissed. Every
 *   timer pauses while the pointer is over the notice or focus is inside it.
 * - Every notice can be dismissed by hand. When a notice leaves while focus is
 *   inside it, focus moves to the next notice, or back to where it was before
 *   it entered the stack.
 * - An error shows at once, also when `max` notices are already showing.
 * - Mount the host before the first `notify`: a screen reader announces what
 *   is added to the region, not what it already held when it appeared.
 * - On the server it renders the empty region.
 */
export function NotificationHost({ label, max = 3, store, labels, className }: NotificationHostProps) {
  const source = store ?? getDefaultNotificationStore();
  const items = useSyncExternalStore(source.subscribe, source.getSnapshot, getServerSnapshot);
  const limit = Math.max(1, max);
  const visible = items.filter((record, index) => index < limit || record.type === 'error');
  const focusOriginRef = useRef<HTMLElement | null>(null);
  return (
    <NotificationStack label={label} className={className}>
      {visible.map((record) => (
        <HostItem key={record.id} record={record} store={source} labels={labels} focusOriginRef={focusOriginRef} />
      ))}
    </NotificationStack>
  );
}

NotificationHost.displayName = 'NotificationHost';
