/**
 * The page's mini yolk: YolkNav has one that follows the reading, and a
 * RestingHand on the same page borrows it. Shared on `globalThis`, because the
 * two can come from different bundles.
 */
export interface MiniPlace {
  /** Centre, viewport px. */
  x: number;
  y: number;
  /** Width, px. 0: it is not to be seen yet. */
  size: number;
}
export interface MiniLender {
  /** Whether its yolk, or the mini yolk, is on the screen. */
  seen: () => boolean;
  /** Lend the mini yolk for a hand at (x, y). Returns where it starts from. */
  take: (x: number, y: number) => MiniPlace;
  /** It goes back from here. */
  giveBack: (from: MiniPlace) => void;
}

const KEY = Symbol.for('eidotter.mini-yolk');
const shared = globalThis as unknown as Record<symbol, Set<MiniLender> | undefined>;
export const miniLenders = (shared[KEY] ??= new Set<MiniLender>());

/** The one on the screen first: a page can have a second, hidden header for phones. */
export function borrowMini(): MiniLender | undefined {
  const all = [...miniLenders].reverse();
  return all.find((lender) => lender.seen()) ?? all[0];
}
