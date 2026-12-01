/**
 * The Yolk's drawing as plain data: one tree of SVG elements, built
 * from a frame (`morphs.ts`) with the shared yolk geometry (`src/utils/yolkGeometry.ts`).
 * The React component maps the tree to elements; the static asset script
 * serialises the same tree to a file. So the component and the files cannot
 * drift apart (a test compares them).
 *
 * This file is the smooth painter (the reference look). A pixel mode
 * would be a second builder with the same input.
 */
import {
  armLut,
  domeGradient,
  domeIsoline,
  halfWidth,
  lutAt,
  membranePath,
  shine,
  tint,
  yolkRadius,
  YOLK_BOX,
  YOLK_CENTRE,
  YOLK_COLOURS,
  DOME_STOPS,
} from '../../../utils/yolkGeometry';
import type { Circle } from '../../../utils/yolkGeometry';
import type { YolkFrame } from './morphs';

export interface El {
  tag: string;
  attrs: Record<string, string>;
  children?: El[];
}

/**
 * Optical sizes. Below about 32px the dome's gradient, the shine and the neck
 * stop reading, so smaller marks get simpler drawings of the same shapes:
 * - `full` (56px and up): the drawing as it is.
 * - `md` (28 to 55px): the dome's gradient posterised into its three stops,
 *   each a flat disc on the gradient's own isolines; drawing 10% larger in
 *   its box.
 * - `sm` (under 28px): body, the dome in two flat tones (the deep crescent
 *   its 0.72 isoline leaves, and mid), the shine at least 1.25px; a calmer
 *   outline (runny 0.08) and 20% larger in its box.
 */
export type OpticalTier = 'full' | 'md' | 'sm';
export const TIER_MIN = { md: 28, full: 56 } as const;
export const opticalTier = (sizePx: number): OpticalTier => (sizePx < TIER_MIN.md ? 'sm' : sizePx < TIER_MIN.full ? 'md' : 'full');

const TIER = {
  full: { zoom: 1, runny: 0.15, segs: 34 },
  md: { zoom: 1.1, runny: 0.15, segs: 16 },
  sm: { zoom: 1.2, runny: 0.08, segs: 6 },
} as const;

export interface MarkTreeOptions {
  frame: YolkFrame;
  tier: OpticalTier;
  variant: 'full' | 'mono';
  /** Gradient ids are `${idPrefix}-…`, unique per mark on a page. */
  idPrefix: string;
  /** The view in node-box units. Default: the 48 × 48 box, widened to hold arms, drops and tags. */
  viewBox?: [number, number, number, number];
  /** One colour for the mono variant. Default `currentColor`. */
  monoColour?: string;
  /**
   * For light grounds: a contour round the body in this colour, so
   * the amber clears 3:1 against near-white. Off by default.
   */
  keyline?: string;
  /** Rendered size of the 48-unit box in px; sets the keyline to 1px. Default 48. */
  sizePx?: number;
  /**
   * Where arms leave the yolk: `'fluid'` (default) draws the body
   * out into each arm as one outline (see the junctions in `yolkGeometry`); `'neck'` is the
   * plain neck alone.
   */
  junction?: 'fluid' | 'neck';
}

/** How far a fluid junction reaches along an arm beyond the rim (units). */
export const JUNCTION_REACH = 12;

const f2 = (v: number) => (Math.round(v * 100) / 100).toString();
const el = (tag: string, attrs: Record<string, string | number | undefined>, children?: El[]): El => {
  const a: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined) a[k] = typeof v === 'number' ? f2(v) : v;
  return children ? { tag, attrs: a, children } : { tag, attrs: a };
};
const circle = (c: Circle, attrs: Record<string, string | number | undefined>) => el('circle', { cx: c.cx, cy: c.cy, r: c.r, ...attrs });
/** A circle as a path (two arcs), for the mono variant's knock-out. */
const circlePath = (c: Circle) =>
  `M${f2(c.cx - c.r)} ${f2(c.cy)}a${f2(c.r)} ${f2(c.r)} 0 1 0 ${f2(2 * c.r)} 0a${f2(c.r)} ${f2(c.r)} 0 1 0 ${f2(-2 * c.r)} 0Z`;

/** The 48 box widened to hold everything the frame reaches. */
export function autoViewBox(frame: YolkFrame): [number, number, number, number] {
  let x0 = 0;
  let y0 = 0;
  let x1 = YOLK_BOX;
  let y1 = YOLK_BOX;
  const R = yolkRadius();
  for (const a of frame.arms) {
    const d = R + a.length * a.reach + 6;
    x0 = Math.min(x0, YOLK_CENTRE + d * Math.cos(a.angle));
    x1 = Math.max(x1, YOLK_CENTRE + d * Math.cos(a.angle));
    y0 = Math.min(y0, YOLK_CENTRE + d * Math.sin(a.angle));
    y1 = Math.max(y1, YOLK_CENTRE + d * Math.sin(a.angle));
  }
  for (const t of frame.tags) {
    x1 = Math.max(x1, t.x + t.w + 1);
    y0 = Math.min(y0, t.y - 1);
    y1 = Math.max(y1, t.y + t.h + 1);
  }
  for (const d of frame.drops) {
    const m = Math.max(d.rx, d.ry);
    x0 = Math.min(x0, d.x - m);
    x1 = Math.max(x1, d.x + m);
    y0 = Math.min(y0, d.y - m);
    y1 = Math.max(y1, d.y + m);
  }
  return [Math.floor(x0), Math.floor(y0), Math.ceil(x1 - Math.floor(x0)), Math.ceil(y1 - Math.floor(y0))];
}

export interface MarkTree {
  viewBox: [number, number, number, number];
  children: El[];
}

export function markTree(o: MarkTreeOptions): MarkTree {
  const { frame, tier, variant, idPrefix } = o;
  const t = TIER[tier];
  const c = YOLK_CENTRE;
  const R = yolkRadius() * t.zoom;
  const mono = variant === 'mono';
  const ink = o.monoColour ?? 'currentColor';
  const viewBox = o.viewBox ?? autoViewBox(frame);
  const defs: El[] = [];
  const out: El[] = [];
  /** Positions in the frame are for zoom 1; scale them about the centre. */
  const z = (v: number) => c + (v - c) * t.zoom;

  // Tags first: the tag border, where an arm or the pulse starts.
  for (const tg of frame.tags) {
    out.push(
      el('rect', {
        class: 'eidotter-yolk__tag',
        x: z(tg.x) + 0.5,
        y: z(tg.y) + 0.5,
        width: tg.w * t.zoom - 1,
        height: tg.h * t.zoom - 1,
        fill: 'none',
        stroke: mono ? ink : tg.colour,
        'stroke-width': 1,
      }),
    );
  }

  // Arms under the body (arms are drawn first). One short stroke per
  // sample along the arm.
  frame.arms.forEach((a) => {
    if (a.reach <= 0.002) return;
    const lut = mono ? [] : armLut(YOLK_COLOURS.body, a.colour);
    const n = Math.max(1, Math.ceil(t.segs * a.reach));
    const cos = Math.cos(a.angle);
    const sin = Math.sin(a.angle);
    const at = (s: number) => [c + (R + s * a.length * t.zoom) * cos, c + (R + s * a.length * t.zoom) * sin];
    const lines: El[] = [];
    for (let j = 0; j < n; j++) {
      const s0 = (j / n) * a.reach;
      const s1 = ((j + 1) / n) * a.reach;
      const [x1, y1] = at(s0);
      const [x2, y2] = at(s1);
      // Width and colour by position along the grown arm: thick at the root,
      // down to the tip's half-width; amber held, then the tag's colour.
      const h = halfWidth((s0 + s1) / 2, a.tip) * t.zoom;
      lines.push(
        el('line', {
          x1,
          y1,
          x2,
          y2,
          stroke: mono ? undefined : lutAt(lut, s0),
          'stroke-width': 2 * h,
        }),
      );
    }
    out.push(el('g', { class: 'eidotter-yolk__arm', 'stroke-linecap': 'round', stroke: mono ? ink : undefined }, lines));
  });

  const fluid = (o.junction ?? 'fluid') === 'fluid';
  const junctions = fluid
    ? frame.arms
        .filter((a) => a.reach > 0.002)
        .map((a) => {
          const grown = a.reach * a.length;
          const reach = Math.min(JUNCTION_REACH, grown);
          const e0 = halfWidth(0, a.tip) * t.zoom;
          const eEnd = halfWidth(reach / a.length, a.tip) * t.zoom;
          const span = reach * t.zoom;
          return {
            a: a.angle,
            e0,
            r0: R,
            rEnd: R + span,
            slope: span > 0 ? (eEnd - e0) / span : 0,
            // A wider, longer arm pulls a fuller neck; the pull grows with the arm (reach / 30).
            k: 1.6 * e0 * Math.min(1, grown / 30),
          };
        })
    : [];
  const body = membranePath({
    R,
    runny: t.runny,
    junctions: junctions.length ? junctions : undefined,
    scaleOrigin: junctions.length ? 'centre' : undefined,
    pulls: frame.pulls,
    bumps: frame.bumps.map((b) => ({ ...b, h: b.h * t.zoom })),
    wobble: frame.wobble ?? undefined,
    scale: frame.bodyScale,
  });
  const g = domeGradient(c, c, R, undefined, frame.domeScale);
  const sh = shine(c, c, R);
  if (tier === 'sm') sh.r = Math.max(sh.r, (YOLK_BOX / (o.sizePx ?? YOLK_BOX)) * 1.25);

  if (mono) {
    // One colour: the body's silhouette; a thin ring knocked out round the
    // dome keeps the firm yolk apart from the runny body (the "ring and yolk"
    // reading), and the shine is knocked out of the dome.
    // Even-odd: body, gap (hole), dome (filled), shine (hole).
    const gap = Math.max(R * 0.08, YOLK_BOX / (o.sizePx ?? YOLK_BOX));
    const d = `${body}${circlePath({ ...g, r: g.r + gap })}${circlePath(g)}${circlePath(sh)}`;
    out.push(el('path', { class: 'eidotter-yolk__body eidotter-yolk__mono', d, 'fill-rule': 'evenodd', fill: ink }));
  } else {
    const kl = o.keyline;
    const kw = kl ? Math.max(1, YOLK_BOX / (o.sizePx ?? YOLK_BOX)) * 2 : 0;
    out.push(
      el('path', {
        class: 'eidotter-yolk__body',
        d: body,
        fill: YOLK_COLOURS.body,
        stroke: kl,
        'stroke-width': kl ? kw : undefined,
        'paint-order': kl ? 'stroke' : undefined,
        'stroke-linejoin': kl ? 'round' : undefined,
      }),
    );
    if (tier === 'full') {
      const id = `${idPrefix}-dome`;
      defs.push(
        el(
          'radialGradient',
          { id, gradientUnits: 'userSpaceOnUse', cx: g.cx, cy: g.cy, r: g.r, fx: g.fx, fy: g.fy, fr: g.fr },
          [YOLK_COLOURS.light, YOLK_COLOURS.mid, YOLK_COLOURS.deep].map((col, i) => el('stop', { offset: String(DOME_STOPS[i]), 'stop-color': col })),
        ),
      );
      out.push(circle(g, { class: 'eidotter-yolk__dome', fill: `url(#${id})` }));
    } else if (tier === 'md') {
      // The gradient's three stops as flat discs on its own isolines.
      out.push(circle(g, { class: 'eidotter-yolk__dome', fill: YOLK_COLOURS.deep }));
      out.push(circle(domeIsoline(g, 0.86), { class: 'eidotter-yolk__dome eidotter-yolk__dome-tone', fill: YOLK_COLOURS.mid }));
      out.push(circle(domeIsoline(g, 0.36), { class: 'eidotter-yolk__dome eidotter-yolk__dome-tone', fill: YOLK_COLOURS.light }));
    } else {
      // Two tones: the deep rim shows only as the crescent the gradient's
      // own 0.72 isoline leaves (lower right); the rest of the dome is mid.
      out.push(circle(g, { class: 'eidotter-yolk__dome', fill: YOLK_COLOURS.deep }));
      out.push(circle(domeIsoline(g, DOME_STOPS[1]), { class: 'eidotter-yolk__dome eidotter-yolk__dome-tone', fill: YOLK_COLOURS.mid }));
    }
    if (frame.tint && frame.tint.opacity > 0.001) {
      out.push(circle(tint(c, c, R), { class: 'eidotter-yolk__tint', fill: frame.tint.colour, opacity: frame.tint.opacity }));
    }
    out.push(circle(sh, { class: 'eidotter-yolk__shine', fill: YOLK_COLOURS.shine }));
  }

  // The pulse's drop, on top (drawn last).
  frame.drops.forEach((d, i) => {
    if (d.opacity <= 0.001) return;
    let fill = ink;
    if (!mono) {
      const id = `${idPrefix}-drop${i}`;
      defs.push(
        el('radialGradient', { id }, [
          el('stop', { offset: '0', 'stop-color': d.colour }),
          el('stop', { offset: '0.55', 'stop-color': d.colour }),
          el('stop', { offset: '1', 'stop-color': YOLK_COLOURS.body }),
        ]),
      );
      fill = `url(#${id})`;
    }
    out.push(
      el('ellipse', {
        class: 'eidotter-yolk__drop',
        cx: z(d.x),
        cy: z(d.y),
        rx: d.rx * t.zoom,
        ry: d.ry * t.zoom,
        transform: d.rot ? `rotate(${f2(d.rot)} ${f2(z(d.x))} ${f2(z(d.y))})` : undefined,
        fill,
        opacity: d.opacity < 1 ? d.opacity : undefined,
      }),
    );
  });

  return { viewBox, children: defs.length ? [el('defs', {}, defs), ...out] : out };
}

const escAttr = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Serialise elements as React's `renderToStaticMarkup` writes them (explicit end tags). */
export function serialise(els: El[]): string {
  return els
    .map((e) => {
      const attrs = Object.entries(e.attrs)
        .map(([k, v]) => ` ${k}="${escAttr(v)}"`)
        .join('');
      return `<${e.tag}${attrs}>${e.children ? serialise(e.children) : ''}</${e.tag}>`;
    })
    .join('');
}
