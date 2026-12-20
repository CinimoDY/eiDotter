/**
 * Rhizomorph geometry. Pure functions: measured boxes in, arm samples
 * out. No DOM and no drawing here, so the same samples can be drawn by the
 * smooth painter today and by a pixel painter later (see `painters.tsx`).
 *
 * Model: a trunk with branches, where the trunk is a bundle of strands. Items
 * sit in line with the yolk, with the trunk threading through them.
 *
 * - Level 1 is a row trunk, items in line: one strand per item, laid
 *   side by side, fanning out of the yolk over 16px; each strand turns to its
 *   item's colour along its whole length and ends on the item's near border.
 *   The bundle gets thinner where a strand ends.
 * - Lower levels hang from their opened tag: the line leaves the opened tag's
 *   bottom-left corner on its border line, so the border carries on down,
 *   turns through a corner of radius <= 8 and lands on the child's top-left
 *   corner, where it runs on as that border; it is as wide as the border all
 *   along and in the item's colour. There is no tooth per item: the row's
 *   items are threaded by one line.
 * - Only the first visual line of each level is threaded; wrapped lines are
 *   plain rows (a strand to a wrapped item would be a tooth).
 * - Where the levels do not lie under their opened tag (a level beside the
 *   content, the opened path on a phone), they hang from the node: one spine
 *   straight down from it, and a branch to the first tag of each line.
 * - Optionally (`join="line"`) the current page's tag runs on straight
 *   down to the content: 2px, in the tag's colour.
 */

import { armShare, clamp, ease, HOLD, lerp, W8 } from '../../../utils/yolkGeometry';

export interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

export interface MeasuredItem {
  key: string;
  box: Box;
  /** CSS colour of the item (usually `var(--…)`). */
  colour: string;
  /** On the opened path or the current page. */
  onPath: boolean;
}

export interface MeasuredLevel {
  depth: number;
  /** Key of the opened item whose children this level shows (nested levels). */
  parentKey?: string;
  /** CSS colour the strands start from: amber for level 1, the opened tag's colour below. */
  colour: string;
  items: MeasuredItem[];
  /**
   * What a lower level hangs from: its opened tag's bottom edge (default), the
   * node, or the side of its opened tag (the row above the content, when its
   * parent stands in the column beside it).
   */
  hang?: 'tag' | 'node' | 'side';
}

/** One sample along a strand (position, colour position, half-width). */
export interface ArmSample {
  x: number;
  y: number;
  /** Distance along the strand from its start (px). */
  s: number;
  /** Colour position, 0 (start colour) to 1 (item colour). */
  c: number;
  /** Half the width before emphasis (px). */
  h: number;
  /** The stroke from this sample to the next runs under a tag: not drawn. */
  hide?: boolean;
  /**
   * Nested lines only: how far the width has gone from the border width (0)
   * to the nested width (1, `--rhizomorph-nested-width`). The painter turns it
   * into a CSS width, so the nested width can be dialled in CSS.
   */
  k?: number;
}

export interface Strand {
  id: string;
  /** Level the strand belongs to (1 = the row in line with the node). */
  level: number;
  /** The item it ends on. */
  itemKey: string;
  from: string;
  to: string;
  samples: ArmSample[];
  /** Distance along the line from the node to the start of this strand (px), for growth timing. */
  dist: number;
  length: number;
}

/** A plain connector (the content join): one width, one colour. */
export interface Connector {
  id: string;
  level: number;
  points: Array<[number, number]>;
  colour: string;
  width: number;
  dist: number;
  length: number;
}

export interface GeometryInput {
  node: Box;
  levels: MeasuredLevel[];
  /** Base colour of the arms where they leave the node (amber). */
  base: string;
  /** Item border width (px), default 1. */
  border?: number;
  /** Width of the content join (px), default 2. */
  line?: number;
  /** How thick the arms are (`--effect-web-yolk-arm-weight`), default 1. */
  weight?: number;
  /** Where the content starts, when `join="line"` and a current page exists. */
  join?: { itemKey: string; content: Box } | null;
}

/** Half-width of one strand (`W8.mid * 0.5`). */
export const STRAND_HALF = W8.mid * 0.5;
/** Half the width of one of `n` strands side by side, at an arm weight. */
export const strandHalf = (n: number, weight: number) => STRAND_HALF * weight * armShare(n);
/** Where a lower level's drop leaves its opened tag: on its left border line (half the border width in). */
export const DROP_INSET = 0.5;
/** How far the child row starts beyond the drop (22px). */
export const ROW_INDENT = 22;

/** Tolerance (px) for "on the same visual line". */
const SAME_LINE = 6;

const cy = (b: Box) => (b.t + b.b) / 2;
const cx = (b: Box) => (b.l + b.r) / 2;

/** The node's radius: 0.42 of its box. */
export const nodeRadius = (node: Box) => (node.r - node.l) * 0.42;

/** Emphasis: hover wins; otherwise the selected arm is forward. */
export function emphasisFor(key: string, hovered: string | null, selected: string | null): number {
  if (hovered) return hovered === key ? 1 : selected === key ? -0.15 : -0.45;
  if (selected) return selected === key ? 0.45 : -0.3;
  return 0;
}
/** Width multiplier for an emphasis (line 652, weight 1). */
export const widthMul = (emph: number) => 1 + 0.6 * Math.max(emph, 0);
/** Opacity for an emphasis (line 655). */
export const alphaFor = (emph: number) => clamp(1 + Math.min(emph, 0), 0.35, 1);

interface StrandPath {
  pts: Array<{ x: number; y: number; s: number }>;
  L: number;
  sB: number;
  horiz: boolean;
}

/**
 * The trunk path: along the trunk axis from
 * `u0`, through a rounded corner (radius ≤ 12), then across to the item.
 * `horiz` true: the trunk runs along x (a row); false: along y (a column).
 */
function trunkPath(horiz: boolean, u0: number, ov: number, eu: number, ev: number): StrandPath {
  const su = Math.sign(eu - u0) || 1;
  const sv = Math.sign(ev - ov) || 1;
  const r = Math.max(0, Math.min(12, (eu - u0) * su, (ev - ov) * sv));
  const xy = (u: number, v: number) => (horiz ? { x: u, y: v } : { x: v, y: u });
  const pts: StrandPath['pts'] = [];
  let s = 0;
  const add = (p: { x: number; y: number }) => {
    const q = pts[pts.length - 1];
    if (q) s += Math.hypot(p.x - q.x, p.y - q.y);
    pts.push({ ...p, s });
  };
  const line = (ua: number, va: number, ub: number, vb: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(ub - ua, vb - va) / 5));
    for (let j = 1; j <= n; j++) add(xy(lerp(ua, ub, j / n), lerp(va, vb, j / n)));
  };
  add(xy(u0, ov));
  line(u0, ov, eu - su * r, ov);
  const sB = s;
  for (let j = 1; j <= 6; j++) {
    const th = (j / 6) * (Math.PI / 2);
    add(xy(eu - su * r + su * r * Math.sin(th), ov + sv * r * (1 - Math.cos(th))));
  }
  line(eu, ov + sv * r, eu, ev);
  return { pts, L: Math.max(s, 1), sB, horiz };
}

/**
 * A nested connector path: along
 * one axis from S, round a corner of radius ≤ 8 (5 points), then across to E.
 */
function combPath(S: { x: number; y: number }, E: { x: number; y: number }, horiz: boolean): StrandPath {
  const ou = horiz ? S.x : S.y;
  const ov = horiz ? S.y : S.x;
  const eu = horiz ? E.x : E.y;
  const ev = horiz ? E.y : E.x;
  const su = Math.sign(eu - ou) || 1;
  const sv = Math.sign(ev - ov) || 1;
  const r = Math.max(0, Math.min(8, (eu - ou) * su, (ev - ov) * sv));
  const xy = (u: number, v: number) => (horiz ? { x: u, y: v } : { x: v, y: u });
  const pts: StrandPath['pts'] = [];
  let s = 0;
  const add = (p: { x: number; y: number }) => {
    const q = pts[pts.length - 1];
    if (q) s += Math.hypot(p.x - q.x, p.y - q.y);
    pts.push({ ...p, s });
  };
  const line = (ua: number, va: number, ub: number, vb: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(ub - ua, vb - va) / 5));
    for (let j = 1; j <= n; j++) add(xy(lerp(ua, ub, j / n), lerp(va, vb, j / n)));
  };
  add(xy(ou, ov));
  line(ou, ov, eu - su * r, ov);
  const sB = s;
  for (let j = 1; j <= 5; j++) {
    const th = (j / 5) * (Math.PI / 2);
    add(xy(eu - su * r + su * r * Math.sin(th), ov + sv * r * (1 - Math.cos(th))));
  }
  line(eu, ov + sv * r, eu, ev);
  return { pts, L: Math.max(s, 1), sB, horiz };
}

/** Over how many px a nested line narrows to the border width where it meets a tag. */
export const NESTED_EASE = 8;

/**
 * The nested connector line (2px between the tags), in the item's colour all along.
 * Where it meets a tag (the opened tag at its start, the child at its end) it
 * narrows to that tag's border width over the last 8px, so that at the item
 * the arm is exactly as thick as the border and runs on into a 1px border
 * without a step. `h` is the border's
 * half-width; `k` (0 at the tags, 1 between) carries the rest to the painter.
 */
function nestedSamples(path: StrandPath, border: number): ArmSample[] {
  return path.pts.map((p) => {
    const k = ease(clamp(Math.min(p.s, path.L - p.s) / NESTED_EASE, 0, 1));
    return { x: p.x, y: p.y, s: p.s, c: 1, h: border / 2, k };
  });
}

/**
 * Samples for strands, for one
 * group of strands that share a trunk (`mates`, sorted by where they leave).
 */
function strandSamples(path: StrandPath, mates: StrandPath[], border: number, weight: number, fan: number): ArmSample[] {
  const out: ArmSample[] = [];
  const z = path.pts[path.pts.length - 1];
  const p0 = path.pts[0];
  const side = Math.sign(path.horiz ? z.y - p0.y : z.x - p0.x) || 1;
  const hS = strandHalf(mates.length, weight);
  const single = W8.mid * weight;
  const tip = border / 2; // "at the item the arm is exactly as thick as the border" (line 653, weight 1)
  const idx = mates.indexOf(path);
  const lane = side * ((mates.length - 1) / 2 - idx) * 2 * hS;
  const put = (p: { x: number; y: number; s: number }) => {
    const u = clamp((p.s - path.sB) / Math.max(path.L - path.sB, 1), 0, 1);
    if (mates.length > 1) {
      // fan out of the root, fold back in through the corner
      const f = ease(clamp(p.s / fan, 0, 1)) * (1 - ease(clamp((p.s - path.sB) / 18, 0, 1)));
      out.push({
        x: p.x + (path.horiz ? 0 : lane * f),
        y: p.y + (path.horiz ? lane * f : 0),
        s: p.s,
        c: clamp(p.s / path.L, 0, 1),
        h: p.s <= path.sB ? hS : lerp(hS, tip, ease(u)),
      });
      return;
    }
    // A single arm: a plain trunk (amber along the trunk, colour only in the branch).
    out.push({
      x: p.x,
      y: p.y,
      s: p.s,
      c: p.s <= path.sB ? 0 : HOLD + u * (1 - HOLD),
      h: p.s <= path.sB ? single : lerp(single, tip, ease(u)),
    });
  };
  for (const q of path.pts) put(q);
  return out;
}

/** Inside a tag, past its border's centre line (the content). */
export function insideContent(x: number, y: number, b: Box, border = 1): boolean {
  const e = border / 2 + 0.01;
  return x > b.l + e && x < b.r - e && y > b.t + e && y < b.b - e;
}

/**
 * Arms run under the tags, hidden by the tags' opaque ground.
 * The strokes under a tag are also left out, so no arm crosses a tag's
 * content whatever the ground: where a stroke enters or leaves a tag, a sample
 * is added on the tag's border (found by bisection), and the strokes inside
 * are marked `hide`.
 */
export function clipUnderTags(samples: ArmSample[], boxes: Box[], border = 1): ArmSample[] {
  // Under a tag: strictly between its side borders, from its top border line to its bottom border line
  // (a strand running on to a later child travels along an earlier child's top border).
  const e = border / 2 + 0.01;
  const inside = (x: number, y: number) =>
    boxes.some((b) => insideContent(x, y, b, border) || (x > b.l + e && x < b.r - e && y >= b.t - 0.01 && y <= b.b + 0.01));
  const out: ArmSample[] = [];
  for (let j = 0; j < samples.length; j++) {
    const q = samples[j];
    out.push({ ...q });
    const r = samples[j + 1];
    if (!r) break;
    const a = inside(q.x, q.y);
    const z = inside(r.x, r.y);
    if (a !== z) {
      let lo = 0;
      let hi = 1;
      for (let k = 0; k < 14; k++) {
        const mid = (lo + hi) / 2;
        if (inside(lerp(q.x, r.x, mid), lerp(q.y, r.y, mid)) === a) lo = mid;
        else hi = mid;
      }
      const t = a ? hi : lo; // the point just outside
      out.push({ x: lerp(q.x, r.x, t), y: lerp(q.y, r.y, t), s: lerp(q.s, r.s, t), c: lerp(q.c, r.c, t), h: lerp(q.h, r.h, t), ...(q.k != null ? { k: lerp(q.k, r.k ?? q.k, t) } : {}) });
    }
  }
  for (let j = 0; j < out.length - 1; j++) {
    const q = out[j];
    const r = out[j + 1];
    out[j].hide = inside((q.x + r.x) / 2, (q.y + r.y) / 2) || inside(q.x, q.y) || inside(r.x, r.y);
  }
  return out;
}

/** On one line through `points`, with corners of radius ≤ 8. */
function bentPath(points: Array<[number, number]>): StrandPath {
  const raw: Array<[number, number]> = [points[0]];
  points.slice(1).forEach(([x, y], i) => {
    const next = points[i + 2];
    const [px, py] = points[i];
    const inLen = Math.hypot(x - px, y - py);
    const outLen = next ? Math.hypot(next[0] - x, next[1] - y) : 0;
    const r = Math.min(8, inLen / 2, outLen / 2);
    if (r < 0.5) {
      raw.push([x, y]);
      return;
    }
    const a: [number, number] = [x - ((x - px) / inLen) * r, y - ((y - py) / inLen) * r];
    const b: [number, number] = [x + ((next[0] - x) / outLen) * r, y + ((next[1] - y) / outLen) * r];
    for (let j = 0; j <= 5; j++) {
      const t = j / 5;
      raw.push([lerp(lerp(a[0], x, t), lerp(x, b[0], t), t), lerp(lerp(a[1], y, t), lerp(y, b[1], t), t)]);
    }
  });
  const pts: StrandPath['pts'] = [{ x: raw[0][0], y: raw[0][1], s: 0 }];
  for (const [x, y] of raw.slice(1)) {
    const q = pts[pts.length - 1];
    const len = Math.hypot(x - q.x, y - q.y);
    const n = Math.max(1, Math.ceil(len / 5));
    for (let j = 1; j <= n; j++) pts.push({ x: lerp(q.x, x, j / n), y: lerp(q.y, y, j / n), s: q.s + (len * j) / n });
  }
  const L = Math.max(pts[pts.length - 1].s, 1);
  return { pts, L, sB: L, horiz: false };
}

/** The spine down from the node and its branch to an item: amber, as wide as a strand, then the item's colour and border width. */
function spineSamples(path: StrandPath, branch: number, border: number, weight: number): ArmSample[] {
  return path.pts.map((p) => {
    const u = ease(clamp((p.s - (path.L - branch)) / Math.max(branch, 1), 0, 1));
    return { x: p.x, y: p.y, s: p.s, c: u, h: lerp(STRAND_HALF * weight, border / 2, u) };
  });
}

/** The items on the first visual line of a level (others wrapped below). */
export function firstLine(items: MeasuredItem[], lineY?: number): MeasuredItem[] {
  if (items.length === 0) return [];
  const y = lineY ?? cy(items[0].box);
  return items.filter((it) => Math.abs(cy(it.box) - y) < SAME_LINE).sort((a, b) => a.box.l - b.box.l);
}

/**
 * Where along an opened item's bottom border the drop can leave it without
 * crossing another item on its way down to `bottom`: from `l + DROP_INSET`
 * rightwards, the first x clear of every other item by 8px; null when none is.
 */
export function chooseDropX(parent: Box, others: Box[], bottom: number, inset = DROP_INSET): number | null {
  const lo = parent.l + inset;
  const hi = Math.max(lo, parent.r - inset);
  const blocked = (x: number) => others.some((o) => o.t < bottom && o.b > parent.b && o.l - 8 <= x && o.r + 8 >= x);
  for (let x = lo; x <= hi; x += 2) if (!blocked(x)) return x;
  return null;
}

/** Length of a polyline. */
export function polylineLength(points: Array<[number, number]>): number {
  let s = 0;
  for (let i = 1; i < points.length; i++) s += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  return s;
}

/** All strands and connectors for the measured layout. */
export function buildArms({ node, levels, base, border = 1, line: joinWidth = 2, weight = 1, join }: GeometryInput): { strands: Strand[]; connectors: Connector[] } {
  const strands: Strand[] = [];
  const connectors: Connector[] = [];
  const R = nodeRadius(node);
  // The strands fan out over a third of the node: 16px at 48px.
  const fan = (node.r - node.l) / 3;
  const ncx = cx(node);
  const ncy = cy(node);
  const sorted = [...levels].sort((a, b) => a.depth - b.depth);
  const all = sorted.flatMap((lv) => lv.items);
  /** Distance along the line from the node to where each item is reached. */
  const reach = new Map<string, number>();

  for (const lv of sorted) {
    if (lv.hang === 'node' || lv.hang === 'side') {
      const parent = all.find((it) => it.key === lv.parentKey);
      lv.items.forEach((it, i) => {
        const x = it.box.l + border / 2;
        const y = cy(it.box);
        const before = lv.items[i - 1] ?? (lv.hang === 'node' ? parent : undefined);
        const inLine = before && Math.abs(cy(before.box) - y) < SAME_LINE && before.box.r <= it.box.l;
        let path: StrandPath;
        let samples: ArmSample[];
        let dist = 0;
        if (inLine) {
          path = bentPath([[before.box.r - border / 2, y], [x, y]]);
          samples = nestedSamples(path, border);
          dist = reach.get(before.key) ?? before.box.l;
        } else if (lv.hang === 'node') {
          const top = ncy + R * 0.9;
          if (y <= top || x <= ncx) return;
          path = bentPath([[ncx, top], [ncx, y], [x, y]]);
          samples = spineSamples(path, x - ncx, border, weight);
        } else {
          // Out of the column, along the gutter, to the start of the line.
          const gutter = it.box.l - 14;
          if (!parent || gutter <= parent.box.r) return;
          path = bentPath([[parent.box.r - border / 2, cy(parent.box)], [gutter, cy(parent.box)], [gutter, y], [x, y]]);
          samples = nestedSamples(path, border);
          dist = reach.get(parent.key) ?? 0;
        }
        strands.push({
          id: `strand-${lv.depth}-${it.key}`,
          level: lv.depth,
          itemKey: it.key,
          from: !inLine && lv.hang === 'node' ? base : it.colour,
          to: it.colour,
          samples: clipUnderTags(samples, all.map((o) => o.box), border),
          dist,
          length: path.L,
        });
        reach.set(it.key, dist + path.L);
      });
      continue;
    }
    let line: MeasuredItem[];
    let paths: StrandPath[];
    let base0 = 0;
    let from: string;
    if (lv.depth === 1) {
      // The row trunk, items in line ("through", line 360): from the ring's edge to each item's near border.
      line = firstLine(lv.items, ncy);
      paths = line.map((it) => trunkPath(true, ncx + R, ncy, it.box.l + border / 2, ncy));
      from = base;
    } else {
      line = firstLine(lv.items);
      const parent = all.find((it) => it.key === lv.parentKey);
      if (line.length === 0 || !parent) continue;
      const parentLevel = sorted.find((l) => l.items.includes(parent));
      const top = parent.box.b - border / 2;
      const px = chooseDropX(
        parent.box,
        (parentLevel?.items ?? []).filter((o) => o !== parent).map((o) => o.box),
        line[0].box.t,
        border / 2,
      );
      if (px == null || line[0].box.t <= top) continue;
      // Vertical first: down from the tag, round the corner, onto each child's top-left corner.
      const ok = line.filter((it) => it.box.l + border / 2 > px + 1);
      paths = ok.map((it) => combPath({ x: px, y: top }, { x: it.box.l + border / 2, y: it.box.t + border / 2 }, false));
      line = ok;
      // Timed from the node: a parent on a wrapped, unthreaded line is timed from its own position.
      base0 = reach.get(parent.key) ?? parent.box.l;
      // Nested lines are in the item's colour all along.
      from = '';
    }
    if (paths.length === 0) continue;
    // mates sorted by where they leave the trunk (line 578), first to leave first (stable for ties).
    const mates = paths
      .map((p, i) => [p, i] as const)
      .sort((a, b) => a[0].sB - b[0].sB || a[1] - b[1])
      .map(([p]) => p);
    line.forEach((it, i) => {
      const path = paths[i];
      const raw = lv.depth === 1 ? strandSamples(path, mates, border, weight, fan) : nestedSamples(path, border);
      strands.push({
        id: `strand-${lv.depth}-${it.key}`,
        level: lv.depth,
        itemKey: it.key,
        from: lv.depth === 1 ? from : it.colour,
        to: it.colour,
        samples: clipUnderTags(raw, all.map((o) => o.box), border),
        dist: base0,
        length: path.L,
      });
      reach.set(it.key, base0 + path.L);
    });
  }

  if (join) {
    const item = all.find((it) => it.key === join.itemKey);
    const y = item ? cy(item.box) : 0;
    if (item && join.content.l >= item.box.r && y > join.content.t && y < join.content.b) {
      // The content stands beside its item: straight across, on to its border.
      connectors.push({
        id: 'join',
        level: 99,
        points: [
          [item.box.r, y],
          [join.content.l, y],
        ],
        colour: item.colour,
        width: joinWidth,
        dist: reach.get(item.key) ?? 0,
        length: join.content.l - item.box.r,
      });
    } else if (item) {
      const x = item.box.l + 14; // 14px in from the tag's left edge
      const top = item.box.b;
      const bottom = join.content.t;
      // Never cross another item on the way down.
      const blocked = all.some((o) => o !== item && o.box.t >= top - 1 && o.box.t < bottom && o.box.l <= x && o.box.r >= x);
      if (bottom - top > 2 && !blocked) {
        connectors.push({
          id: 'join',
          level: 99,
          points: [
            [x, top],
            [x, bottom],
          ],
          colour: item.colour,
          width: joinWidth,
          dist: reach.get(item.key) ?? 0,
          length: bottom - top,
        });
      }
    }
  }
  return { strands, connectors };
}

/**
 * The way back from a pressed top-row item to the node, for the pulse, along
 * the trunk's line.
 */
export function pulseRoute(node: Box, levels: MeasuredLevel[], key: string): Array<[number, number]> | null {
  const ncx = cx(node);
  const ncy = cy(node);
  const top = levels.find((l) => l.depth === 1);
  const it = top?.items.find((i) => i.key === key);
  if (!it || Math.abs(cy(it.box) - ncy) >= SAME_LINE) return null;
  return [
    [it.box.l, ncy],
    [ncx, ncy],
  ];
}
