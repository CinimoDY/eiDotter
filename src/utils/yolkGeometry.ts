/**
 * The yolk, one source. Pure functions: numbers in,
 * path strings and circles out. No DOM and no React, so the same drawing can
 * be rendered by the Rhizomorph's node, by the Yolk, by the static asset
 * script (`scripts/build-brand.mjs`) and, later, by a pixel painter
 * that rasterises the same shapes onto a grid.
 *
 * What is drawn:
 * - the body, `membrane`, in its blob form:
 *   radius R * 0.78, uneven by `runny`, a bulge toward each arm leaving it
 *   (`flow`), neighbouring bulges merging, an optional wobble;
 * - the firm yolk ("dome"): a two-circle radial gradient;
 * - the shine; R = size * 0.42;
 * - the defaults `flow 0.5, runny 0.15, yolk 0.5`;
 * - an extra bump on the body: the bulge down when a level is open,
 *   R * 0.35 at 90°, width 0.4;
 * - the tint the pulse leaves (R * 0.62);
 * - the arm's half-width profile and its colour table (OKLab).
 *
 * The coordinates are the node's own 48 × 48 box, centre (24, 24), as the
 * Rhizomorph draws its node. Callers scale the box.
 */

/** The node box the yolk is drawn in (the Rhizomorph's 48px node). */
export const YOLK_BOX = 48;
export const YOLK_CENTRE = 24;

/** The yolk radius for a box: R = size * 0.42. */
export const yolkRadius = (box = YOLK_BOX) => box * 0.42;

/** The body's default shape parameters. */
export const BODY = { flow: 0.5, runny: 0.15, yolk: 0.5 } as const;

/** The yolk's colours, fixed (the brand's colouring). */
export const YOLK_COLOURS = {
  /** The body (amber). */
  body: '#ffb000',
  /** The dome's gradient: light at the focus, mid at 0.72, deep at the rim. */
  light: '#ffdc7a',
  mid: '#ffb400',
  deep: '#de8a00',
  /** The shine. */
  shine: '#ffe2a0',
} as const;

/** The dome gradient's stop offsets. */
export const DOME_STOPS = [0, 0.72, 1] as const;

export const wrap = (a: number) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** Ease in-out (quadratic). */
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/** One arm pulling on the body (angle `a`, strength `k` = reach / 30). */
export interface Pull {
  a: number;
  k: number;
}

/** An extra bump on the body (lean and bulge): height `h` px at angle `a`, width `sig` rad. */
export interface Bump {
  a: number;
  h: number;
  sig: number;
}

export interface MembraneOptions {
  cx?: number;
  cy?: number;
  /** The yolk radius (default 48 * 0.42). */
  R?: number;
  pulls?: readonly Pull[];
  bumps?: readonly Bump[];
  flow?: number;
  runny?: number;
  /** Wobble: amplitude 0…1 and phase. */
  wobble?: { amp: number; ph: number };
  /**
   * Swell: scale about the body's own bounding-box centre, as CSS does
   * with `transform-box: fill-box; transform-origin: center`.
   */
  scale?: number;
  /** Points round the outline (72; 360 when there are junctions). */
  steps?: number;
  /**
   * Fluid junctions (extra): arms drawn out of the
   * membrane. Each arm's root is merged into the body with a smooth union,
   * so the outline runs into the arm's edges with a continuous tangent and
   * never pinches narrower than the arm. When set, `pulls` should be empty
   * or light: the junction does the necking.
   */
  junctions?: readonly Junction[];
  /** What a swell scales about: the outline's bounding-box centre or the yolk's centre. Default `'bbox'`. */
  scaleOrigin?: 'bbox' | 'centre';
}

/**
 * An arm leaving the body, for a fluid junction: along angle `a` from the
 * yolk's centre, with half-width `e0` at radius `r0` (the rim) changing by
 * `slope` per px outward. The union reaches out to `rEnd` along the arm,
 * where it is exactly as wide as the arm; beyond that the arm carries on.
 * `k` is the fillet (smooth-union) radius; default 1.2 × `e0` (at least
 * 0.3 × `r0`), so a wider arm pulls a fuller neck.
 */
export interface Junction {
  a: number;
  e0: number;
  r0: number;
  rEnd: number;
  slope?: number;
  k?: number;
}

/** The fillet radius of a junction: 1.2 × the arm's half-width, at least 0.3 R so a thin arm still flows out of the neck. */
export const junctionFillet = (j: Junction) => j.k ?? Math.max(1.2 * j.e0, 0.3 * j.r0);

/** Polynomial smooth minimum (C1): the fillet where two shapes join. */
export function smoothMin(a: number, b: number, k: number): number {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
}

/**
 * An arm's strip as a field (negative inside), relative to the yolk's
 * centre: a box along angle `a` out to `rEnd`, `e0` wide at
 * the rim and changing by `slope` per px.
 */
export function stripField(j: Junction, x: number, y: number, start = 0.7 * j.r0): number {
  const ca = Math.cos(j.a);
  const sa = Math.sin(j.a);
  const u = x * ca + y * sa;
  const v = -x * sa + y * ca;
  const e = Math.max(0.1, j.e0 + (j.slope ?? 0) * (u - j.r0));
  // It starts inside the body (`start`), so it blends with the body only at the neck.
  return Math.max(Math.abs(v) - e, u - j.rEnd, start - u);
}

/**
 * The body's outline as points (blob form): a runny mass of radius R * 0.78 that bulges toward every
 * arm leaving it; neighbouring bulges merge, they do not stack.
 */
export function membranePoints(o: MembraneOptions = {}): Array<[number, number]> {
  const cx = o.cx ?? YOLK_CENTRE;
  const cy = o.cy ?? YOLK_CENTRE;
  const R = o.R ?? yolkRadius();
  const flow = o.flow ?? BODY.flow;
  const runny = o.runny ?? BODY.runny;
  const pulls = o.pulls ?? [];
  const bumps = o.bumps ?? [];
  const junctions = o.junctions ?? [];
  const steps = o.steps ?? (junctions.length ? 360 : 72);
  const base = R * 0.78;
  const sig = 0.16 + 0.34 * flow;
  const H = R * 0.24 + flow * R * 0.35;
  const pts: Array<[number, number]> = [];
  // Angles to sample: evenly round the outline; with junctions, also
  // along each arm's straight edges and exactly at the corners of its end.
  let angles = Array.from({ length: steps + 1 }, (_, i) => (i / steps) * Math.PI * 2);
  if (junctions.length) {
    const extra: number[] = [];
    for (const j of junctions) {
      const m = j.slope ?? 0;
      for (let q = 0; q <= 16; q++) {
        const r = lerp(j.r0, j.rEnd, q / 16);
        const e = j.e0 + m * (r - j.r0);
        if (e <= 0) continue;
        const d = Math.atan2(e, r);
        for (const t of [j.a + d, j.a - d]) extra.push(((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI));
      }
    }
    angles = [...angles.slice(0, -1), ...extra].sort((x, y) => x - y);
    angles.push(angles[0] + Math.PI * 2);
  }
  const bodyRadius = (th: number) => {
    let r = base * (1 + runny * (0.5 * Math.sin(2 * th + 1.3) + 0.3 * Math.sin(3 * th + 4.1) + 0.2 * Math.sin(5 * th + 0.7)));
    if (o.wobble && o.wobble.amp > 0) {
      r += o.wobble.amp * R * 0.07 * (Math.sin(3 * th + o.wobble.ph) + 0.6 * Math.sin(2 * th - 1.3 * o.wobble.ph));
    }
    let keep = 1;
    for (const q of pulls) {
      const d = wrap(th - q.a) / sig;
      keep *= 1 - q.k * Math.exp(-d * d);
    }
    r += H * (1 - keep);
    for (const b of bumps) {
      const d = wrap(th - b.a) / b.sig;
      r += b.h * Math.exp(-d * d);
    }
    return r;
  };
  if (!junctions.length) {
    for (const th of angles) {
      const r = bodyRadius(th);
      pts.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]);
    }
  } else {
    // A field that is negative inside: the body (radial distance to its outline) smoothly
    // united with each arm's strip (a box along the arm), the fillet radius from the arm's width.
    // Each strip starts at 0.85 of the body's radius in its direction: inside, near the outline.
    const starts = junctions.map((j) => 0.85 * bodyRadius(j.a));
    const field = (x: number, y: number) => {
      const th = Math.atan2(y, x);
      let f = Math.hypot(x, y) - bodyRadius(th);
      junctions.forEach((j, i) => {
        f = smoothMin(f, stripField(j, x, y, starts[i]), junctionFillet(j));
      });
      return f;
    };
    const far = Math.max(...junctions.map((j) => j.rEnd)) + R * 2;
    for (const th of angles) {
      const c = Math.cos(th);
      const sn = Math.sin(th);
      // From outside inwards to the first point inside, then bisect.
      let hi = far;
      let lo = far;
      for (let r = far; r > 0; r -= 0.5) {
        if (field(r * c, r * sn) < 0) {
          lo = r;
          hi = r + 0.5;
          break;
        }
        lo = 0;
      }
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        if (field(mid * c, mid * sn) < 0) lo = mid;
        else hi = mid;
      }
      const r = (lo + hi) / 2;
      pts.push([cx + r * c, cy + r * sn]);
    }
  }
  const s = o.scale ?? 1;
  if (s === 1) return pts;
  if (o.scaleOrigin === 'centre') return pts.map(([x, y]) => [cx + (x - cx) * s, cy + (y - cy) * s]);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const mx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const my = (Math.min(...ys) + Math.max(...ys)) / 2;
  return pts.map(([x, y]) => [mx + (x - mx) * s, my + (y - my) * s]);
}

/** The body as a closed SVG path (2 decimals, as the Rhizomorph has always drawn it). */
export function membranePath(o: MembraneOptions = {}): string {
  return `M${membranePoints(o)
    .map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`)
    .join('L')}Z`;
}

export interface Circle {
  cx: number;
  cy: number;
  r: number;
}

/** The firm yolk's gradient outer circle, focus at (−0.35, −0.4) of its radius, focal radius 0.1. */
export interface DomeGradient extends Circle {
  fx: number;
  fy: number;
  fr: number;
}

export function domeGradient(cx = YOLK_CENTRE, cy = YOLK_CENTRE, R = yolkRadius(), yolk: number = BODY.yolk, scale = 1): DomeGradient {
  const yr = R * yolk * scale;
  return { cx, cy, r: yr, fx: cx - yr * 0.35, fy: cy - yr * 0.4, fr: yr * 0.1 };
}

/**
 * Where the dome's gradient reaches offset `t`: in a two-circle radial
 * gradient every such line is a circle between the focal circle (t = 0) and
 * the outer circle (t = 1). Used to posterise the dome into flat tones for
 * the small optical sizes, with no new shapes.
 */
export function domeIsoline(g: DomeGradient, t: number): Circle {
  return { cx: lerp(g.fx, g.cx, t), cy: lerp(g.fy, g.cy, t), r: lerp(g.fr, g.r, t) };
}

/** The shine. */
export function shine(cx = YOLK_CENTRE, cy = YOLK_CENTRE, R = yolkRadius()): Circle {
  return { cx: cx - R * 0.18, cy: cy - R * 0.2, r: R * 0.16 };
}

/** The tint the pulse leaves. */
export function tint(cx = YOLK_CENTRE, cy = YOLK_CENTRE, R = yolkRadius()): Circle {
  return { cx, cy, r: R * 0.62 };
}

/** The bulge when a level opens: R * 0.35 straight down, width 0.4. */
export const openBulge = (R = yolkRadius(), k = 1): Bump => ({ a: Math.PI / 2, h: R * 0.35 * k, sig: 0.4 });

// ── arms ────────────────────────────────────────────────────────────────

/** Connector's "delicate" weights. */
export const W8 = { base: 5, mid: 3.2, tip: 3.6 } as const;
/** More arms than five share the room beside the yolk: each is as much thinner. */
export const armShare = (n: number) => Math.min(1, 5 / Math.max(1, n));
/** The colour table's length and "Amber holds for" (24 entries, amber held for 0.35). */
export const LUT_N = 24;
export const HOLD = 0.35;

/** Half-width along an arm, base → mid → tip. */
export const halfWidth = (t: number, tip: number) =>
  t < 0.5 ? lerp(W8.base, W8.mid, ease(t / 0.5)) : lerp(W8.mid, tip, ease((t - 0.5) / 0.5));

/**
 * The width (px) of an arm at `t`, 0 at the yolk to 1 at the tip: 5, 3.2 in
 * the middle, 3.6 at the tip. For a site that draws its own arms: cut the
 * curve into short strokes and give each the width at its place.
 */
export const armWidth = (t: number) => halfWidth(clamp(t, 0, 1), W8.tip);

// OKLab colour mixing.
const hexRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toSrgb = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
function rgbLab([r0, g0, b0]: number[]): number[] {
  const r = toLin(r0);
  const g = toLin(g0);
  const b = toLin(b0);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}
function labRgb([L, a, b]: number[]): number[] {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(toSrgb);
}
const isHex = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const toHex = (rgb: number[]) =>
  '#' + rgb.map((v) => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');

/** Mix two colours in OKLab at `u`. Hex in, hex out; any other CSS colour falls back to `color-mix(in oklab, …)`. */
export function mixOklab(from: string, to: string, u: number): string {
  if (u <= 0 || from === to) return from;
  if (u >= 1) return to;
  if (isHex(from) && isHex(to)) {
    const a = rgbLab(hexRgb(from));
    const b = rgbLab(hexRgb(to));
    return toHex(labRgb(a.map((v, i) => lerp(v, b[i], u))));
  }
  return `color-mix(in oklab, ${from}, ${to} ${Math.round(u * 1000) / 10}%)`;
}

/**
 * The colour of an arm at `t`, 0 at the yolk to 1 at the tip: `from` (amber)
 * held for the first 35% (`hold`), then a smoothstep into `to`, mixed in
 * OKLab. Two hex colours give a hex colour; anything else, such as
 * `var(--…)`, gives a `color-mix(in oklab, …)`.
 */
export function armColour(t: number, from: string, to: string, hold = HOLD): string {
  const u = clamp((t - hold) / (1 - hold), 0, 1);
  return mixOklab(from, to, u * u * (3 - 2 * u));
}

/** The colour table: `armColour` at `LUT_N` even steps. */
export const armLut = (from: string, to: string, hold = HOLD): string[] =>
  Array.from({ length: LUT_N }, (_, i) => armColour(i / (LUT_N - 1), from, to, hold));

/** The table entry for a colour position 0…1. */
export const lutAt = (lut: string[], c: number) => lut[Math.min(LUT_N - 1, Math.max(0, Math.floor(c * LUT_N)))];

// ── timing ──────────────────────────────────────────────────────────────

/** A CSS cubic-bézier timing function, solved for x (as the Web Animations API easings). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const bx = (t: number, a: number, b: number) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (bx(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return bx((lo + hi) / 2, y1, y2);
  };
}
export const EASE_OUT = cubicBezier(0, 0, 0.58, 1);
export const EASE_IN = cubicBezier(0.42, 0, 1, 1);
export const EASE_IN_OUT = cubicBezier(0.42, 0, 0.58, 1);

/** Relative luminance and contrast ratio (WCAG 2), for hex colours. */
export function luminance(hex: string): number {
  const [r, g, b] = hexRgb(hex).map(toLin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** How many arm colours a theme has (`color.semantic.arm`). */
export const ARM_COLOURS = 6;
/** The arm colour token of the item at index `i`: the theme's colours in turn. */
export const armToken = (i: number) => `--color-semantic-arm-${(i % ARM_COLOURS) + 1}`;
