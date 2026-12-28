/** Ms of script from which a frame is dear, and under which it is cheap again. */
const DEAR = 3;
const CHEAP = 2;
/** So many in a row, before anything changes: a new page's first frames are slow on any computer. */
const IN_A_ROW = 5;

/**
 * The menu's frames, all in one queue. Where they are dear (a slow computer),
 * every second one is left to the page, which may be drawing a new page just
 * then. Movement goes by the clock, so it takes as long as before.
 */
export function createFrames(win: Pick<Window, 'requestAnimationFrame'> & { performance: Pick<Performance, 'now'> }) {
  let queue: FrameRequestCallback[] = [];
  let asked = false;
  let row = 0;
  let sparing = false;
  let left = false;

  const ask = () => {
    if (!asked) win.requestAnimationFrame(flush);
    asked = true;
  };
  function flush(now: number) {
    asked = false;
    left = sparing && !left;
    if (left) {
      ask();
      return;
    }
    const due = queue;
    queue = [];
    const from = win.performance.now();
    due.forEach((f) => f(now));
    const ms = win.performance.now() - from;
    row = (sparing ? ms < CHEAP : ms > DEAR) ? row + 1 : 0;
    if (row < IN_A_ROW) return;
    sparing = !sparing;
    row = 0;
  }
  /** Call `f` in the next frame that is drawn. */
  return (f: FrameRequestCallback) => {
    queue.push(f);
    ask();
  };
}
