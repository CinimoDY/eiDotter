/**
 * The pulse: the current page has changed, and its label sends a drop home to
 * the yolk. It forms out of the label's border, runs back along the arm, faster
 * and longer the nearer it comes, and melts into the yolk. Numbers in, numbers
 * out; engine.ts draws them.
 */
import { clamp, lerp, YOLK_CENTRE as C } from '../../../utils/yolkGeometry';
import type { Point } from '../../../utils/yolkPhysics';
import { lengthOf } from './geometry';

/** Seconds it takes to form, and to melt. */
const FORM = 0.14;
const MELT = 0.18;
/** The drop's two radii at rest, as shares of the yolk: a little longer than wide. */
const LONG = C * 0.45;
const WIDE = C * 0.25;

export interface Drop extends Point { rx: number; ry: number; turn: number; alpha: number }

/** The point `s` along a line, and the way the line goes there. */
export function pointAlong(pts: Point[], s: number): Point & { turn: number } {
  let left = Math.max(0, s);
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (d > 0 && (left <= d || i === pts.length - 1)) {
      const q = Math.min(1, left / d);
      return { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q), turn: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    left -= d;
  }
  return { ...pts[pts.length - 1], turn: 0 };
}

/** When the drop reaches the yolk. `run`: seconds it needs for its way. */
export const hitAt = (run: number) => FORM + run;

/**
 * The drop at `t` seconds, or null once it has melted. `way`: from the yolk to
 * the label. `edge`: the middle of the label's left side, and half its height.
 */
export function dropAt(t: number, run: number, way: Point[], edge: Point & { half: number }, down: boolean): Drop | null {
  if (t < FORM) {
    const e = 1 - (1 - t / FORM) ** 2;
    const end = way[way.length - 1];
    const [rx, ry] = down ? [LONG, WIDE] : [WIDE, LONG];
    return { x: lerp(edge.x, end.x, e), y: lerp(edge.y, end.y, e), rx: lerp(1.5, rx, e), ry: lerp(edge.half, ry, e), turn: 0, alpha: 1 };
  }
  if (t < hitAt(run)) {
    const e = ((t - FORM) / run) ** 2;
    return { ...pointAlong(way, lengthOf(way) * (1 - e)), rx: LONG * lerp(1, 1.45, e), ry: WIDE * lerp(1, 0.85, e), alpha: 1 };
  }
  const e = (t - hitAt(run)) / MELT;
  if (e >= 1) return null;
  const { x, y, turn } = pointAlong(way, 0);
  return { x: lerp(x, C, e), y: lerp(y, C, e), rx: LONG * lerp(1.45, 2.4, e), ry: WIDE * lerp(0.85, 2.4, e), turn, alpha: 1 - e };
}

/** What the drop does to the yolk: how far it swells, 0 to 1, and how much of the drop's colour it has. */
export function swellAt(t: number, run: number): { swell: number; tint: number } {
  const since = t - hitAt(run) + 0.03;
  const beat = (length: number) => Math.sin(Math.PI * clamp(since / length, 0, 1));
  return { swell: beat(0.34), tint: 0.85 * beat(0.46) };
}
/** Seconds after the hit until the yolk is itself again. */
export const CALM = 0.5;
/** How big the yolk gets. */
export const SWELL = 1.35;
