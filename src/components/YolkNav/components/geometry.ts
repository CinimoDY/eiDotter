/**
 * Where the lines of a YolkNav run. Pure functions: label boxes in, points
 * out. Coordinates are px from the nav's top left corner, where the yolk's
 * 48px box sits.
 */
import { clamp, lerp, YOLK_CENTRE as C } from '../../../utils/yolkGeometry';

export interface Pt {
  x: number;
  y: number;
}

/** A label's or the content's box: left, right, top, bottom. */
export interface Edges {
  l: number;
  r: number;
  t: number;
  b: number;
}

/** A strand's width; strands lie side by side, so it is also their pitch. */
export const STRAND = 3.2;
const LANE = STRAND + 0.4;

/** Where the fingers of a resting hand lie: angles (rad) and distance (px) from the yolk's centre. */
const HAND = [-0.05, 0.47, 1.08];
export const HAND_ANGLES: readonly number[] = HAND;
export const handAt = (i: number): Pt => ({ x: C + 112 * Math.cos(HAND[i]), y: C + 112 * Math.sin(HAND[i]) });

/** Points about 4px apart, evenly spaced, so a share of the points is the same share of the length. */
function resample(raw: Pt[]): Pt[] {
  const at = [0];
  for (let i = 1; i < raw.length; i++) at.push(at[i - 1] + Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y));
  const length = at[at.length - 1];
  const n = Math.max(2, Math.ceil(length / 4));
  let k = 1;
  return Array.from({ length: n + 1 }, (_, i) => {
    const want = (i / n) * length;
    while (k < raw.length - 1 && at[k] < want) k++;
    const t = clamp((want - at[k - 1]) / Math.max(1e-6, at[k] - at[k - 1]), 0, 1);
    return { x: lerp(raw[k - 1].x, raw[k].x, t), y: lerp(raw[k - 1].y, raw[k].y, t) };
  });
}

/** A line built from straight and curved pieces. */
export function line(x0: number, y0: number) {
  const raw: Pt[] = [{ x: x0, y: y0 }];
  const last = () => raw[raw.length - 1];
  const curve = (f: (t: number) => Pt) => {
    for (let i = 1; i <= 24; i++) raw.push(f(i / 24));
  };
  const self = {
    to(x: number, y: number) {
      raw.push({ x, y });
      return self;
    },
    /** A quadratic curve by way of (cx, cy). */
    turn(cx: number, cy: number, x: number, y: number) {
      const p = last();
      curve((t) => ({ x: lerp(lerp(p.x, cx, t), lerp(cx, x, t), t), y: lerp(lerp(p.y, cy, t), lerp(cy, y, t), t) }));
      return self;
    },
    /** A cubic curve by way of (ax, ay) and (bx, by). */
    sweep(ax: number, ay: number, bx: number, by: number, x: number, y: number) {
      const p = last();
      const mix = (a: number, b: number, c: number, d: number, t: number) =>
        (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
      curve((t) => ({ x: mix(p.x, ax, bx, x, t), y: mix(p.y, ay, by, y, t) }));
      return self;
    },
    points: () => resample(raw),
  };
  return self;
}

export const lengthOf = (pts: Pt[]) =>
  pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0), 0);

/** The labels of a wrapped menu, grouped into the rows they landed in. */
export function rowsOf(boxes: Edges[]): number[][] {
  const rows: number[][] = [];
  boxes.forEach((b, i) => {
    const row = rows[rows.length - 1];
    if (row && Math.abs(boxes[row[0]].t - b.t) < (b.b - b.t) / 2) row.push(i);
    else rows.push([i]);
  });
  return rows;
}

export interface ArmInput {
  boxes: Edges[];
  /** Index of the current page's item, -1 for none. */
  current: number;
  vertical: boolean;
  /** How far the yolk has walked from its place. */
  dx?: number;
  /** The page content, when its edge should be drawn. */
  page?: Edges | null;
}

export interface ArmLines {
  arms: Pt[][];
  /** The current item's line from its label to the content. Empty when there is none to draw. */
  join: Pt[];
  /** Vertical menu: the content's left edge below the join, as far as the content goes. */
  edge: { x: number; t: number; b: number } | null;
}

const NO_JOIN = { join: [] as Pt[], edge: null };

function verticalLines({ boxes, current, dx = 0, page }: ArmInput): ArmLines {
  const X = C + dx;
  // Down beside the others, then across to where the label starts, at half its height. No further.
  const arms = boxes.map((b, i) => {
    const x = C + ((boxes.length - 1) / 2 - i) * STRAND;
    const y = (b.t + b.b) / 2;
    return line(X, C).sweep(X, 42, x, 34, x, 54).to(x, y - 10).turn(x, y, x + 10, y).to(b.l - 2, y).points();
  });
  const b = boxes[current];
  if (!b || !page || page.l < b.r + 18) return { arms, ...NO_JOIN };
  const y = (b.t + b.b) / 2;
  if (y < page.t - 1 || y > page.b) return { arms, ...NO_JOIN };
  const join = line(b.r + 6, y).to(page.l - 12, y).turn(page.l, y, page.l, y + 12).points();
  return { arms, join, edge: { x: page.l, t: y + 12, b: Math.max(page.b, y + 40) } };
}

function horizontalLines({ boxes, current, dx = 0, page }: ArmInput): ArmLines {
  const X = C + dx;
  const rows = rowsOf(boxes);
  // How far below a label line i runs: under it lie the lines still on their way, the current page's lowest.
  const lane = (row: number[], i: number, j: number) =>
    row.filter((k) => k >= j && k !== i && (i === current || (k !== current && k < i))).length * LANE;
  const level = (row: number[], i: number, j: number) => boxes[j].b - 8 + lane(row, i, j);
  /** From label to label along a row, up to and including label `end`. */
  const along = (l: ReturnType<typeof line>, row: number[], i: number, from: number, end: number) => {
    for (let k = from; k < end; k++) {
      const a = boxes[row[k]].r;
      const b = boxes[row[k + 1]].l;
      const mid = (a + b) / 2;
      const ya = level(row, i, row[k]);
      const yb = level(row, i, row[k + 1]);
      l.to(a, ya).sweep(mid, ya, mid, yb, b, yb);
    }
    return l;
  };
  // Lines to lower rows go down beside each other left of the rows; the first to turn off lies furthest right.
  const down = rows.slice(1).flatMap((row) => [...row].sort((a, b) => level(row, a, row[0]) - level(row, b, row[0])));
  const arms: Pt[][] = [];
  rows.forEach((row, r) => {
    row.forEach((i, at) => {
      const first = boxes[row[0]];
      const y0 = level(row, i, row[0]);
      const l = line(X, C);
      if (r === 0) {
        l.sweep(X + 24, C + 8, C + 24, y0, first.l - 4, y0);
      } else {
        const x = C + ((down.length - 1) / 2 - down.indexOf(i)) * STRAND;
        l.sweep(X, 42, x, 34, x, 54).to(x, y0 - 10).turn(x, y0, x + 10, y0).to(first.l - 4, y0);
      }
      arms[i] = along(l, row, i, 0, at).to(boxes[i].r, level(row, i, i)).points();
    });
  });
  const b = boxes[current];
  const foot = Math.max(...boxes.map((x) => x.b));
  if (!b || !page || page.t < foot + 6) return { arms, ...NO_JOIN };
  const r = rows.findIndex((row) => row.includes(current));
  const row = rows[r];
  const y = level(row, current, current);
  if (r === rows.length - 1) {
    const x = b.r;
    const q = Math.min(12, (page.t - y) / 2);
    const join = line(x, y).turn(x + q, y, x + q, y + q).to(x + q, page.t - q).turn(x + q, page.t, x + 2 * q, page.t).to(page.r, page.t).points();
    return { arms, join, edge: null };
  }
  // More rows below: on under the rest of its row, down past the labels' right end, and back along the content.
  const x = Math.min(Math.max(...boxes.map((k) => k.r)) + 12, page.r - STRAND / 2);
  const last = row[row.length - 1];
  const yl = level(row, current, last);
  const join = along(line(b.r, y), row, current, row.indexOf(current), row.length - 1)
    .to(boxes[last].r, yl)
    .to(Math.max(boxes[last].r, x - 12), yl)
    .turn(x, yl, x, yl + 12)
    .to(x, page.t - 12)
    .turn(x, page.t, x - 12, page.t)
    .to(page.l, page.t)
    .points();
  return { arms, join, edge: null };
}

/** The lines of a menu, for the labels as they are laid out now. */
export const armLines = (o: ArmInput): ArmLines => (o.vertical ? verticalLines(o) : horizontalLines(o));
