/*
 * The queue behind NotificationHost. Plain TypeScript, no React, so `notify`
 * can be called from anywhere (an event handler, a fetch wrapper, a store)
 * and the rules can be tested without a DOM.
 */
import type { ReactNode } from 'react';
import type { NotificationActionProp, NotificationType } from './Notification';

/**
 * How long a notice without an action stays when the caller gives no
 * `duration`. Errors and notices with an action get no default timer.
 */
export const DEFAULT_NOTIFY_DURATION_MS = 6_000;

export interface NotifyOptions {
  /**
   * A stable id. Calling `notify` again with the same id replaces that notice
   * in place (a "Saving" notice that becomes "Saved"). Omitted: a new id.
   */
  id?: string;
  /** Tone: primary (info, default), success, warning, error or gray. */
  type?: NotificationType;
  title?: string;
  /** Supporting text under the title. */
  message?: ReactNode;
  /**
   * Auto-dismiss after N ms. Default: DEFAULT_NOTIFY_DURATION_MS, except for
   * an error or a notice with an action, which stay until dismissed.
   */
  duration?: number;
  /** Keep the notice until it is dismissed, whatever its type. */
  persist?: boolean;
  /** One action inside the notice, typically Undo. Runs once. */
  action?: NotificationActionProp;
  /** Shown in place of the notice after the action ran ("Restored"). */
  confirmation?: string;
  /** Text of the Dismiss button on a notice with an action. Default: the host's. */
  dismissLabel?: string;
  /** Accessible name of the corner close button. Default: the host's. */
  closeLabel?: string;
  /** Accessible name of the featured icon. Default: the host's for this type. */
  iconLabel?: string;
  /** Called once when the notice leaves, by timer, by hand or by `dismiss`. */
  onClose?: () => void;
}

export interface NotificationRecord extends NotifyOptions {
  id: string;
  /** Set by `dismiss`: the host plays the exit animation, then removes it. */
  leaving?: boolean;
}

export interface NotificationStore {
  /** Adds a notice (or replaces the one with the same id). Returns its id. */
  notify(options: NotifyOptions): string;
  /**
   * Dismisses one notice. With a host mounted the notice is marked `leaving`,
   * plays its exit animation and is then removed; with no subscriber it is
   * removed at once.
   */
  dismiss(id: string): void;
  /** Removes one notice at once, without its exit animation. */
  remove(id: string): void;
  /** Removes every notice. */
  clear(): void;
  subscribe(listener: () => void): () => void;
  /** Oldest first. The same array until the queue changes. */
  getSnapshot(): readonly NotificationRecord[];
}

/** The timer a host gives a notice: the caller's, or the default by type. */
export function resolveNotifyDuration({
  duration,
  type,
  action,
}: Pick<NotifyOptions, 'duration' | 'type' | 'action'>): number | undefined {
  if (duration != null) return duration;
  if (type === 'error' || action != null) return undefined;
  return DEFAULT_NOTIFY_DURATION_MS;
}

export function createNotificationStore(): NotificationStore {
  let items: readonly NotificationRecord[] = [];
  let counter = 0;
  const listeners = new Set<() => void>();

  const set = (next: readonly NotificationRecord[]) => {
    items = next;
    // A listener may unsubscribe while it runs: iterate a copy.
    [...listeners].forEach((listener) => listener());
  };

  return {
    notify(options) {
      const id = options.id ?? `eidotter-notice-${++counter}`;
      const record: NotificationRecord = { ...options, id };
      const index = items.findIndex((item) => item.id === id);
      set(index === -1 ? [...items, record] : items.map((item, i) => (i === index ? record : item)));
      return id;
    },
    dismiss(id) {
      const record = items.find((item) => item.id === id);
      if (!record) return;
      if (listeners.size === 0) return this.remove(id);
      if (record.leaving) return;
      set(items.map((item) => (item === record ? { ...record, leaving: true } : item)));
    },
    remove(id) {
      const record = items.find((item) => item.id === id);
      if (!record) return;
      set(items.filter((item) => item.id !== id));
      record.onClose?.();
    },
    clear() {
      if (items.length === 0) return;
      const gone = items;
      set([]);
      gone.forEach((record) => record.onClose?.());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => items,
  };
}

/*
 * One default store per page, also when the package is loaded twice (the `.`
 * barrel and `eidotter/components/Notification` are separate bundles): a
 * `notify` from one must reach a host from the other.
 */
const STORE_KEY = Symbol.for('eidotter.notifications');

export function getDefaultNotificationStore(): NotificationStore {
  const scope = globalThis as { [STORE_KEY]?: NotificationStore };
  return (scope[STORE_KEY] ??= createNotificationStore());
}

const onServer = () => typeof window === 'undefined';

/**
 * Raises a notice in the page's NotificationHost. Callable outside React.
 * Returns the id, for `dismissNotification` or a later replacing `notify`.
 * Does nothing on the server: the default store is per page, and a server
 * process serves many.
 */
export function notify(options: NotifyOptions): string {
  if (onServer()) return options.id ?? '';
  return getDefaultNotificationStore().notify(options);
}

/** Dismisses one notice raised with `notify`; it leaves with its exit animation. */
export function dismissNotification(id: string): void {
  if (onServer()) return;
  getDefaultNotificationStore().dismiss(id);
}

/** Removes every notice raised with `notify`. */
export function clearNotifications(): void {
  if (onServer()) return;
  getDefaultNotificationStore().clear();
}
