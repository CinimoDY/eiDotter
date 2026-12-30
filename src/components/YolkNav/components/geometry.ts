/**
 * Where the lines of a YolkNav run. Pure functions: label boxes in, points
 * out. The yolk is always 48 wide here, whatever its size on the page
 * (engine.ts converts), so every length is a share of it. Coordinates count
 * from the nav's top left corner, where the yolk's box sits.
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

/** Width of a strand of the options' comb; they lie side by side, so it is also their pitch. */
export const STRAND = 3.2;
/** How far a level stands in from the item it opened under. */
export const INDENT = 22;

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
  /** The items that made way for an opened one: no line leads to them, or past them. */
  gone?: boolean[];
  /** Index of the current page's item, -1 for none. */
  current: number;
  vertical: boolean;
  /** The page content, when its edge should be drawn. */
  page?: Edges | null;
  /** The labels' outline in px, which the lines go on from. Default 2. */
  width?: number;
  /** The arms serve: every label has one, and no line runs from an opened item to those under it. */
  serving?: boolean;
}

export interface ArmLines {
  /** The items with an arm of their own from the yolk (arms.ts): the first row, or the column. Those of a wrapped row have none. */
  own: number[];
  /** For each item under an opened one the line that leads to it; none for the others. */
  under: Pt[][];
  /** The current item's line from its label to the content. Empty when there is none to draw. */
  join: Pt[];
  /** Vertical menu: the content's left edge below the join, as far as the content goes. */
  edge: { x: number; t: number; b: number } | null;
}

/** From an opened item to the items under it: its left border runs on down, and on from label to label. */
function underArms(b: Edges, under: Edges[], vertical: boolean, width: number): Pt[][] {
  const mid = (u: Edges) => (u.t + u.b) / 2;
  const x = b.l + width / 2;
  if (vertical) return under.map((u) => line(x, b.b).to(x, mid(u) - 8).turn(x, mid(u), x + 8, mid(u)).to(u.l, mid(u)).points());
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

/** Where the left border of a label in a row can run on down to the page; null where another label or line is in the way. The fill says enough then. */
function freeBelow(boxes: Edges[], parents: number[], current: number, width: number): number | null {
  const b = boxes[current];
  const x = b.l + width / 2;
  if (boxes.some((o) => o.t >= b.b && o.l - 8 < x && o.r + 8 > x)) return null;
  // Nor across the line to an opened item's own.
  const below = boxes.filter((o, i) => (parents[i] ?? -1) >= 0 && o.t >= b.b);
  return below.some((o) => o.l - 32 < x) && below.some((o) => o.r > x) ? null : x;
}

/** Every line that does not come from the yolk itself: to the levels below the first, and from the current item to the content. */
export function armLines({ boxes, parents = [], gone = [], current, vertical, page, width = 2, serving = false }: ArmInput): ArmLines {
  const parent = (i: number) => parents[i] ?? -1;
  const top = boxes.map((_, i) => i).filter((i) => parent(i) < 0);
  const own = serving ? boxes.map((_, i) => i) : vertical ? top : (rowsOf(top.map((i) => boxes[i]))[0] ?? []).map((at) => top[at]);
  const under: Pt[][] = boxes.map(() => []);
  if (!serving) boxes.forEach((box, i) => {
    const kids = boxes.map((_, j) => j).filter((j) => parent(j) === i && !gone[j]);
    if (kids.length) underArms(box, kids.map((j) => boxes[j]), vertical, width).forEach((pts, at) => { under[kids[at]] = pts; });
  });
  const none = { own, under, join: [], edge: null };
  const b = boxes[current];
  if (!b || !page) return none;
  if (vertical) {
    const y = (b.t + b.b) / 2;
    if (page.l < b.r + 18 || y < page.t - 1 || y > page.b) return none;
    const join = line(b.r, y).to(page.l - 12, y).turn(page.l, y, page.l, y + 12).points();
    return { ...none, join, edge: { x: page.l, t: y + 12, b: Math.max(page.b, y + 40) } };
  }
  if (page.t < Math.max(...boxes.map((x) => x.b)) + 6) return none;
  // The label's left border runs on down and along the content's top.
  const x = freeBelow(boxes, parents, current, width);
  if (x === null) return none;
  const q = Math.min(12, (page.t - b.b) / 2);
  return { ...none, join: line(x, b.b).to(x, page.t - q).turn(x, page.t, x + q, page.t).to(page.r, page.t).points() };
}

/** The frame around the page, a closed outline that a yolk's arm runs on into. */
export interface Frame {
  box: Edges;
  round: number;
  /** Where the arm meets it, and all the way round: px along the outline, clockwise from the end of its top left corner, as an SVG `rect` runs. */
  at: number;
  length: number;
  /** The frame's own arms, straight out of the yolk: the angle, and how far until they are as thin as the frame. */
  roots: { a: number; length: number }[];
  /** From the current label to the frame. Empty when the yolk itself holds it. */
  join: Pt[];
}
export interface FrameInput extends Pick<ArmInput, 'boxes' | 'parents' | 'current' | 'width'> {
  /** The yolk is the frame's own corner, and the menu stands inside. Otherwise it goes round the content only. */
  corner: boolean;
  /** The labels stand in a column: beside the content, or above it on a phone. */
  column: 'beside' | 'above' | null;
  page: Edges;
  /** Where something stands on the frame's top line. The arm is as thin as the line before it. */
  end?: number;
}
/** The frame's corners: a quarter of the yolk. */
const ROUND = C / 2;
/** How far the arms run until they are the frame's line: 3.2 yolks. */
const ROOT = C * 6.4;

/** The frame, or null where there is no room for one. */
export function frameOf({ boxes, parents = [], current, width = 2, corner, column, page, end = Infinity }: FrameInput): Frame | null {
  const half = width / 2;
  const box: Edges = {
    l: corner ? C : column === 'beside' ? page.l + half : Math.max(C, page.l + half),
    t: corner ? C : page.t + half,
    r: page.r - half,
    b: page.b - half,
  };
  const across = box.r - box.l - 2 * ROUND;
  const along = box.b - box.t - 2 * ROUND;
  if (across <= 0 || along <= 0) return null;
  const bend = (ROUND * Math.PI) / 2;
  const length = 2 * (across + along) + 4 * bend;
  const made = (at: number, roots: Frame['roots'], join: Pt[] = []): Frame => ({ box, round: ROUND, at, length, roots, join });
  const atCorner = length - bend / 2;
  const down = (far: number) => ({ a: Math.PI / 2, length: far });
  if (corner) return made(atCorner, [down(Math.min(ROOT, along)), { a: 0, length: clamp(end - C - 12, ROUND, Math.min(ROOT, across)) }]);

  const b = boxes[current];
  if (column === 'beside') {
    if (!b || box.l < b.r + 18) return made(atCorner, []);
    const y = (b.t + b.b) / 2;
    const meet = clamp(y, box.t + ROUND, box.b - ROUND);
    const x = (b.r + box.l) / 2;
    return made(length - bend - (meet - box.t - ROUND), [], line(b.r, y).sweep(x, y, x, meet, box.l, meet).points());
  }
  const x = column || !b || box.t < Math.max(...boxes.map((o) => o.b)) + 6 ? null : freeBelow(boxes, parents, current, width);
  if (x !== null && x > box.l + ROUND && x < box.r - ROUND) return made(x - box.l - ROUND, [], line(x, b.b).to(x, box.t).points());
  return made(atCorner, box.l === C ? [down(box.t + ROUND - C)] : []);
}

/** The strand to option `i` of `n`, from the yolk's centre at (x, y). The strands lie side by side, so none crosses another. */
export function comb(i: number, n: number, x = C, y = C) {
  const at = optionAt(i);
  const lane = x + ((n - 1) / 2 - i) * STRAND;
  return line(lane, y).to(lane, y + at.y - 10).turn(lane, y + at.y, lane + 10, y + at.y).to(x + at.x, y + at.y);
}
