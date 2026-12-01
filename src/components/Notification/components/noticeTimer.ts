/*
 * Timing rules for Notification with an action. Plain TypeScript, no React,
 * so the rules can be tested with fake timers without a DOM.
 */

/**
 * The shortest time a notice with an action may stay before a timer removes
 * it. 15 s, not 10 s: a polite announcement waits until the
 * screen reader finishes what it is saying (often several seconds), reading
 * "Entry deleted. Undo" takes about 2 s, and reaching the notice by Tab or
 * landmark jump and pressing the action takes several more. 10 s leaves no
 * margin for that sum; 15 s does. It is still a floor, not a recommendation:
 * the default for a notice with an action is no timer at all.
 */
export const MIN_ACTION_TIMEOUT_MS = 15_000;

/** How long the "Restored" confirmation stays (paused like any timer). */
export const CONFIRMATION_TIMEOUT_MS = 5_000;

/** While the timer would expire but the action has focus, check again this often. */
export const HOLD_RECHECK_MS = 1_000;

export interface TimingInput {
  /** The notice has an action (Undo). */
  hasAction: boolean;
  /** The caller's `duration` in ms, if any. */
  duration?: number;
  /** The caller's `persist`, if set. */
  persist?: boolean;
}

export interface Timing {
  /** null = no timer. */
  timeoutMs: number | null;
  /** Pauses on hover and focus, and holds while the action has focus. */
  pausable: boolean;
}

/**
 * Without an action: today's rule exactly (a `duration` timer that does not
 * pause), except that `persist` set to true turns it off.
 * With an action: `persist` defaults to true, so there is no timer. Only
 * `persist={false}` starts one, at `duration` but never below the minimum.
 */
export function resolveTiming({ hasAction, duration, persist }: TimingInput): Timing {
  if (!hasAction) {
    return { timeoutMs: persist === true ? null : duration ?? null, pausable: false };
  }
  if (persist ?? true) return { timeoutMs: null, pausable: true };
  return { timeoutMs: Math.max(duration ?? MIN_ACTION_TIMEOUT_MS, MIN_ACTION_TIMEOUT_MS), pausable: true };
}

export type PauseReason = 'hover' | 'focus';

export interface TimerSnapshot {
  state: 'running' | 'paused' | 'expired';
  /** ms left when paused; ms left at the last change when running. */
  remainingMs: number;
  /** Epoch ms at which a running timer fires; null when paused or expired. */
  endsAt: number | null;
}

export interface NoticeTimer {
  start(): void;
  pause(reason: PauseReason): void;
  resume(reason: PauseReason): void;
  snapshot(): TimerSnapshot;
  dispose(): void;
}

/**
 * A countdown that pauses while any reason holds it (hover, focus) and, when
 * it would expire, waits while `isHeld()` is true (the action has focus).
 */
export function createNoticeTimer(
  timeoutMs: number,
  onExpire: () => void,
  {
    isHeld = () => false,
    onChange,
    initialReasons = [],
  }: {
    isHeld?: () => boolean;
    onChange?: (s: TimerSnapshot) => void;
    initialReasons?: PauseReason[];
  } = {},
): NoticeTimer {
  const reasons = new Set<PauseReason>(initialReasons);
  let remaining = timeoutMs;
  let endsAt: number | null = null;
  let handle: ReturnType<typeof setTimeout> | null = null;
  let started = false;
  let expired = false;

  const snapshot = (): TimerSnapshot => ({
    state: expired ? 'expired' : endsAt != null ? 'running' : 'paused',
    remainingMs: endsAt != null ? Math.max(0, endsAt - Date.now()) : remaining,
    endsAt,
  });
  const emit = () => onChange?.(snapshot());

  const clear = () => {
    if (handle != null) clearTimeout(handle);
    handle = null;
  };

  const fire = () => {
    handle = null;
    if (isHeld()) {
      // Never remove while the action has focus: look again shortly.
      endsAt = Date.now() + HOLD_RECHECK_MS;
      handle = setTimeout(fire, HOLD_RECHECK_MS);
      return;
    }
    expired = true;
    endsAt = null;
    remaining = 0;
    emit();
    onExpire();
  };

  const run = () => {
    if (!started || expired || reasons.size > 0 || endsAt != null) return;
    endsAt = Date.now() + remaining;
    handle = setTimeout(fire, remaining);
    emit();
  };

  const stop = () => {
    if (endsAt == null) return;
    remaining = Math.max(0, endsAt - Date.now());
    endsAt = null;
    clear();
    emit();
  };

  return {
    start() {
      started = true;
      if (reasons.size > 0) emit();
      else run();
    },
    pause(reason) {
      reasons.add(reason);
      stop();
    },
    resume(reason) {
      reasons.delete(reason);
      run();
    },
    snapshot,
    dispose() {
      clear();
      started = false;
    },
  };
}

/** Wraps `fn` so it runs at most once. */
export function once<A extends unknown[]>(fn: (...args: A) => void): (...args: A) => boolean {
  let done = false;
  return (...args: A) => {
    if (done) return false;
    done = true;
    fn(...args);
    return true;
  };
}
