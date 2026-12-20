/**
 * The touch targets of a fan opened by a press or a held finger: one slice for
 * each option, from a little way out from the centre to beyond its button. The
 * centre itself selects nothing. Pure: angles and distances in, paths out.
 * Angles in radians, 0 to the right, clockwise.
 */

/** The circle in the middle that cancels: a 48px touch area. */
export const CENTRE = 24;
/** Air between that circle and the slices. */
const GAP = 6;
/** Up to three options share a quarter, four or five a half circle. More get no slices. */
export const MOST_SLICED = 5;

export interface Aim {
  /** Direction of the option's middle from the centre. */
  a: number;
  /** How far its far edge is from the centre. */
  far: number;
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * One slice per aim, in the aims' order: `[from, to]` angles. The slices divide
 * a quarter (three options or fewer) or a half circle evenly, turned so the
 * options stand in their middles as near as can be, and wider where the options
 * themselves spread wider.
 */
export function sliceAngles(aims: Aim[]): [number, number][] | null {
  const n = aims.length;
  if (!n || n > MOST_SLICED) return null;
  const mid = Math.atan2(aims.reduce((s, x) => s + Math.sin(x.a), 0), aims.reduce((s, x) => s + Math.cos(x.a), 0));
  const offs = aims.map((x) => wrap(x.a - mid));
  const order = offs.map((o, i) => ({ o, i })).sort((p, q) => p.o - q.o);
  const spread = order[n - 1].o - order[0].o;
  const span = Math.max(n <= 3 ? Math.PI / 2 : Math.PI, n > 1 ? (spread * n) / (n - 1) : 0);
  const step = span / n;
  // Centre the slices on the options, not on their mean direction.
  const shift = (order[0].o + order[n - 1].o) / 2;
  const out: [number, number][] = new Array(n);
  order.forEach(({ i }, k) => {
    const from = mid + shift - span / 2 + k * step;
    out[i] = [from, from + step];
  });
  return out;
}

/** A slice: the ring between `CENTRE + GAP` and `far`, between angles `from` and `to`, around `c`. */
export function slicePath(c: { x: number; y: number }, from: number, to: number, far: number): string {
  const near = CENTRE + GAP;
  const at = (r: number, a: number) => `${(c.x + Math.cos(a) * r).toFixed(1)} ${(c.y + Math.sin(a) * r).toFixed(1)}`;
  const big = to - from > Math.PI ? 1 : 0;
  return `M${at(near, from)}L${at(far, from)}A${far.toFixed(1)} ${far.toFixed(1)} 0 ${big} 1 ${at(far, to)}L${at(near, to)}A${near} ${near} 0 ${big} 0 ${at(near, from)}Z`;
}
