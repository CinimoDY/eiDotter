/**
 * The round buttons of the resting hand: where they go, and the outline of one
 * with its stem. Pure: numbers in, places and paths out. Angles in radians,
 * 0 to the right, clockwise.
 */
import { clamp } from '../../../utils/yolkGeometry';
import type { Box } from './spread';

/** Radius of a button's outline. */
export const ROUND = 32;
/** Where the letters on the rim stand, and how tall the ground under them is. */
const RIM = ROUND + 7;
const LETTERS = 20;
/** The whole button with its label. */
const OUTER = RIM + LETTERS - 4;
/** Two neighbours this far apart: their labels can end side by side and keep clear of each other. */
const APART = 2 * (RIM + LETTERS / 2 - 4) + 18;
const AIR = 8;
/** The widest label that still reads as one line on the rim. */
export const RIM_LABEL = 116;
export const MOST_ROUND = 5;

const DISTANCES = [118, 128, 140, 154, 170, 190, 214, 242, 272, 304];
/** Where the middle of the hand points when nothing is in the way: up and to the right. */
const AHEAD = -50;
const rad = (deg: number) => (deg * Math.PI) / 180;

export interface Round {
  /** The middle of each button; the first option is the lowest, straight ahead of the hand. */
  ends: { x: number; y: number }[];
  box: Box;
}

/** Buttons around the pointer, all equally far from it. Null where they find no place. */
export function roundSpread({ x, y, n, room, clear = [] }: { x: number; y: number; n: number; room: Box; clear?: Box[] }): Round | null {
  let best: Round | null = null;
  let least = Infinity;
  for (const far of DISTANCES) {
    const step = (2 * Math.asin(APART / 2 / far) * 180) / Math.PI;
    if (step * n > 360) continue;
    for (let turn = -180; turn < 180; turn += 5) {
      for (const side of [1, -1]) {
        const cost = Math.abs(turn) + (far - DISTANCES[0]) * 0.6 + (side < 0 ? 40 : 0);
        if (cost >= least) continue;
        const ends = Array.from({ length: n }, (_, i) => {
          const a = rad(AHEAD + turn + ((n - 1) / 2 - i) * step);
          return { x: x + side * Math.cos(a) * far, y: y + Math.sin(a) * far };
        });
        const boxes = ends.map((e) => ({ l: e.x - OUTER, r: e.x + OUTER, t: e.y - OUTER, b: e.y + OUTER }));
        if (!boxes.every((q) => q.l >= room.l && q.r <= room.r && q.t >= room.t && q.b <= room.b)) continue;
        if (boxes.some((q) => clear.some((p) => q.l < p.r + AIR && q.r > p.l - AIR && q.t < p.b + AIR && q.b > p.t - AIR))) continue;
        least = cost;
        best = {
          ends,
          box: { l: Math.min(...boxes.map((q) => q.l)), r: Math.max(...boxes.map((q) => q.r)), t: Math.min(...boxes.map((q) => q.t)), b: Math.max(...boxes.map((q) => q.b)) },
        };
      }
    }
  }
  return best;
}

/**
 * One outline: a stem as wide as a fingertip that leaves the ring at `start`
 * and widens into a button of radius `r`, whose middle is `far` away at angle `a`.
 */
export function stemPath(from: { x: number; y: number }, a: number, start: number, far: number, r: number): string {
  const at = (along: number, across: number) =>
    `${(from.x + Math.cos(a) * along - Math.sin(a) * across).toFixed(1)} ${(from.y + Math.sin(a) * along + Math.cos(a) * across).toFixed(1)}`;
  const opening = 0.62;
  const neck = Math.max(start, far - r * Math.cos(opening));
  const wide = r * Math.sin(opening);
  const stem = Math.min(5, wide);
  const run = neck - start;
  // The last stretch lies on the button's own curve, so the outline has no corner there.
  const bend = Math.min(run * 0.5, (wide - stem) / Math.cos(opening));
  const [along, across] = [neck - bend * Math.sin(opening), wide - bend * Math.cos(opening)];
  return (
    `M${at(start, stem)}C${at(start + run * 0.5, stem)} ${at(along, across)} ${at(neck, wide)}` +
    `A${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${at(neck, -wide)}` +
    `C${at(along, -across)} ${at(start + run * 0.5, -stem)} ${at(start, -stem)}Z`
  );
}

/**
 * The arcs for a label on the rim, around 0 0: the ground under it and the line
 * its letters stand on. On top, or below where the stem comes from above, and
 * turned away from the stem as far as the label needs.
 */
export function rimPaths(a: number, width: number): { ground: string; letters: string } {
  const half = width / 2 / RIM;
  // Half the stem's mouth, and air.
  const need = half + 0.75;
  const turned = (top: number) => {
    const off = Math.atan2(Math.sin(top - a), Math.cos(top - a));
    return clamp(off, need - Math.PI, Math.PI - need) - off;
  };
  const up = turned(-Math.PI / 2);
  const down = turned(Math.PI / 2);
  const above = Math.abs(up) <= Math.abs(down) + 0.35;
  const middle = above ? up - Math.PI / 2 : down + Math.PI / 2;
  const arc = (r: number, span: number) => {
    const [p, q] = (above ? [-span, span] : [span, -span]).map((s) => `${(Math.cos(middle + s) * r).toFixed(1)} ${(Math.sin(middle + s) * r).toFixed(1)}`);
    return `M${p}A${r} ${r} 0 ${span > Math.PI / 2 ? 1 : 0} ${above ? 1 : 0} ${q}`;
  };
  return { ground: arc(RIM + LETTERS / 2 - 4, half + 0.08), letters: arc(above ? RIM : RIM + 12, half + 0.3) };
}
