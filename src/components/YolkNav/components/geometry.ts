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
/** However many strands there are, the bundle is no thicker than this: half a label's height. */
const BUNDLE = 16;
export const strandWidth = (n: number) => Math.min(STRAND, BUNDLE / Math.max(1, n));
/** The current item's line to the content, and the content's edge. */
export const JOIN = 2;

/** The options hang from the yolk on a comb: one bundle straight down, and a tooth to the left end of each. */
export const TOOTH = 32;
const COMB = { first: 58, pitch: 44 };
/** The left end of option `i`, in the middle of its height, from the yolk's centre. */
export const optionAt = (i: number): Pt => ({ x: TOOTH, y: COMB.first + i * COMB.pitch });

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
  /** For each label the index of the item it opened under, -1 in the first level. Default: all in the first level. */
  parents?: number[];
  /** Index of the current page's item, -1 for none. */
  current: number;
  vertical: boolean;
  /** How far the yolk has walked from its place. */
  dx?: number;
  /** The page content, when its edge should be drawn. */
  page?: Edges | null;
}

export interface ArmLines {
  /** One strand per item of the row (or column) in line with the yolk, and from an opened item to those under it; none for the items of a wrapped row. */
  arms: Pt[][];
  /** Width of a strand. */
  width: number;
  /** The current item's line from its label to the content. Empty when there is none to draw. */
  join: Pt[];
  /** Vertical menu: the content's left edge below the join, as far as the content goes. */
  edge: { x: number; t: number; b: number } | null;
}

/** From an opened item to the items under it: down from the item, and on from label to label. */
function underArms(b: Edges, under: Edges[], vertical: boolean): Pt[][] {
  const mid = (u: Edges) => (u.t + u.b) / 2;
  if (vertical) {
    const x = Math.min(b.l + 40, b.r - 8);
    return under.map((u) => line(x, b.b).to(x, mid(u) - 8).turn(x, mid(u), x + 8, mid(u)).to(u.l, mid(u)).points());
  }
  const x = Math.min(b.l + 20, b.r - 8);
  const row = rowsOf(under)[0];
  const first = under[0];
  // Near the right edge the labels lie back under their item; then it goes into the top of the nearest.
  const beside = first.l > x + 8;
  const off = (u: Edges) => Math.max(u.l - x, x - u.r, 0);
  const hit = beside ? 0 : row.reduce((a, i) => (off(under[i]) < off(under[a]) ? i : a), 0);
  return under.map((u, i) => {
    if (!row.includes(i)) return [];
    if (i !== hit) {
      const from = under[i > hit ? i - 1 : i + 1];
      return line(i > hit ? from.r : from.l, mid(u)).to(i > hit ? u.l : u.r, mid(u)).points();
    }
    if (beside) return line(x, b.b).to(x, mid(u) - 8).turn(x, mid(u), x + 8, mid(u)).to(u.l, mid(u)).points();
    const end = clamp(x, u.l + 8, u.r - 8);
    return line(x, b.b).sweep(x, u.t, end, b.b, end, u.t).points();
  });
}

/**
 * The labels stand in line with the yolk and one bundle runs through them,
 * behind their opaque ground. A strand ends at its own label, so the bundle
 * gets thinner from label to label and no strand needs a turn of its own.
 */
export function armLines({ boxes, parents = [], current, vertical, dx = 0, page }: ArmInput): ArmLines {
  const X = C + dx;
  const under = (i: number) => parents[i] ?? -1;
  const top = boxes.map((_, i) => i).filter((i) => under(i) < 0);
  const inLine = vertical ? top : (rowsOf(top.map((i) => boxes[i]))[0] ?? []).map((at) => top[at]);
  const width = strandWidth(inLine.length);
  const arms: Pt[][] = boxes.map(() => []);
  inLine.forEach((i, at) => {
    const lane = C + ((inLine.length - 1) / 2 - at) * width;
    arms[i] = vertical
      ? line(X, C).sweep(X, 42, lane, 38, lane, 60).to(lane, boxes[i].t).points()
      : line(X, C).sweep(X + 18, C, C + 14, lane, C + 36, lane).to(boxes[i].l, lane).points();
  });
  top.forEach((i) => {
    const own = boxes.map((_, j) => j).filter((j) => under(j) === i);
    if (own.length) underArms(boxes[i], own.map((j) => boxes[j]), vertical).forEach((pts, at) => { arms[own[at]] = pts; });
  });
  const none = { arms, width, join: [], edge: null };
  const b = boxes[current];
  if (!b || !page) return none;
  if (vertical) {
    const y = (b.t + b.b) / 2;
    if (page.l < b.r + 18 || y < page.t - 1 || y > page.b) return none;
    const join = line(b.r, y).to(page.l - 12, y).turn(page.l, y, page.l, y + 12).points();
    return { ...none, join, edge: { x: page.l, t: y + 12, b: Math.max(page.b, y + 40) } };
  }
  if (page.t < Math.max(...boxes.map((x) => x.b)) + 6) return none;
  // The label's left border runs on down and along the content's top. With another label below it the fill says enough.
  const x = b.l + JOIN / 2;
  if (boxes.some((o) => o.t >= b.b && o.l - 8 < x && o.r + 8 > x)) return none;
  // Nor across the line to an opened item's own.
  const below = boxes.filter((o, i) => under(i) >= 0 && o.t >= b.b);
  if (below.some((o) => o.l - 32 < x) && below.some((o) => o.r > x)) return none;
  const q = Math.min(12, (page.t - b.b) / 2);
  return { ...none, join: line(x, b.b).to(x, page.t - q).turn(x, page.t, x + q, page.t).to(page.r, page.t).points() };
}

/** The strand to option `i` of `n`, from the yolk's centre at (x, y). The strands lie side by side, so none crosses another. */
export function comb(i: number, n: number, x = C, y = C) {
  const at = optionAt(i);
  const lane = x + ((n - 1) / 2 - i) * STRAND;
  return line(lane, y).to(lane, y + at.y - 10).turn(lane, y + at.y, lane + 10, y + at.y).to(x + at.x, y + at.y);
}
