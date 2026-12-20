/**
 * A resting pointer: the mouse lies still on an element for a while. The shared
 * trigger of the resting hand gesture (YolkNav's options, RestingHand).
 */

/** How long the mouse lies still before the options come, in ms. */
export const REST_DELAY = 900;
/** A hand is never quite still: this many px do not count as moving. */
const TREMOR = 6;

export interface Rest {
  /** The mouse is here now. Counts again from 0 when it has moved. */
  move: (x: number, y: number) => void;
  /** The mouse left, or something else happened. `spent`: not again before it has left, or moved on by `again` px. */
  stop: (spent?: boolean) => void;
}

export function createRest(onRest: (x: number, y: number) => void, delay = REST_DELAY, again = Infinity): Rest {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let at: { x: number; y: number } | null = null;
  let done = false;
  return {
    move(x, y) {
      at ??= done ? { x, y } : null;
      if (at && Math.hypot(x - at.x, y - at.y) < (done ? again : TREMOR)) return;
      done = false;
      at = { x, y };
      clearTimeout(timer);
      timer = setTimeout(() => {
        done = true;
        onRest(x, y);
      }, delay);
    },
    stop(spent = false) {
      clearTimeout(timer);
      if (!spent) at = null;
      done = spent;
    },
  };
}

/**
 * Asks the resting hand at a place for its options from something other than
 * the pointer, such as YolkNav's mini yolk. Dispatch it, cancelable and
 * bubbling, on the element at the place; a RestingHand around it opens there
 * and calls `preventDefault()`.
 */
export const HAND_EVENT = 'eidotter-resting-hand';
export interface HandAsk {
  /** Viewport px: where the hand opens. */
  x: number;
  y: number;
  /** The options have gone: `chosen` when one was picked, `by` the event that sent them away. */
  closed?: (how: { chosen: boolean; by?: Event }) => void;
}
