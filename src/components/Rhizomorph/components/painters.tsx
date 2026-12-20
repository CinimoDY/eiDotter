import React from 'react';
import { alphaFor, widthMul } from './geometry';
import type { Connector, Strand } from './geometry';
import { armLut, domeGradient, lutAt, membranePath, shine, tint, yolkRadius } from '../../../utils/yolkGeometry';

/**
 * The one seam between what the Rhizomorph draws and how it is drawn.
 *
 * Geometry (`geometry.ts`) decides where the arms run and how wide and which
 * colour they are at each sample; a painter turns that into SVG. Only the
 * smooth painter exists: the reference look. A pixel painter (the
 * same shapes on the pixel grid, with dithering and colour cycling)
 * could be added; it would be a second object with the same three
 * functions. Nothing outside this file draws.
 */
export interface RhizomorphPainter {
  /** The node: drawn inside a 48×48 box centred on (24, 24). */
  Node: React.FC<{
    /** How many arms leave the node (each pulls the body toward the trunk). */
    pulls: number;
    uid: string;
    bodyRef?: React.Ref<SVGPathElement>;
    domeRef?: React.Ref<SVGCircleElement>;
    tintRef?: React.Ref<SVGCircleElement>;
    /**
     * The fluid junction (default; null = the original
     * junction): the body is drawn out into the bundle as one outline, as
     * wide as the bundle (`half`, px) up to `rEnd` px from the centre, and
     * fades out over its last 8px so the strands emerge from under it.
     */
    junction?: { half: number; rEnd: number } | null;
    /** A level hangs from the node: the body sags towards it. */
    hangs?: boolean;
    /** How far the body runs into the arms, 0 to 1 (`--effect-web-yolk-flow`). */
    flow?: number;
  }>;
  /** One strand, at an emphasis (−0.45 … 1). */
  Strand: React.FC<{ strand: Strand; emph: number }>;
  /** A plain connector (the content join). */
  Connector: React.FC<{ connector: Connector }>;
}

/** The node's own pulls: one per arm leaving it, all at the trunk's angle (0), so the body necks into the line. */
const pullsOf = (n: number) => Array.from({ length: n }, () => ({ a: 0, k: 1 }));

/** Over how many px the fluid junction's end fades into the strands. */
export const JUNCTION_FADE = 8;
/** How far the fluid junction reaches beyond the rim: past the strands' 16px fan, so they leave it at full width. */
export const JUNCTION_REACH = 22;

const fmt = (v: number) => (Math.round(v * 100) / 100).toString();

export const smoothPainter: RhizomorphPainter = {
  Node: ({ pulls, uid, bodyRef, domeRef, tintRef, junction, hangs, flow }) => {
    // The yolk, drawn from the one shared source (`src/utils/yolkGeometry.ts`, also used
    // by the Yolk): body, firm yolk, tint and shine.
    const g = domeGradient();
    const sh = shine();
    const ti = tint();
    const bumps = hangs ? [{ a: Math.PI / 2, h: yolkRadius() * 0.35, sig: 0.4 }] : [];
    const body = junction
      ? membranePath({
          pulls: pullsOf(pulls),
          bumps,
          flow,
          junctions: [{ a: 0, e0: junction.half, r0: yolkRadius(), rEnd: junction.rEnd }],
        })
      : membranePath({ pulls: pullsOf(pulls), bumps, flow });
    const fadeTo = 24 + (junction?.rEnd ?? 0);
    return (
      <>
        <defs>
          <radialGradient
            id={`${uid}-yolk`}
            gradientUnits="userSpaceOnUse"
            cx={g.cx}
            cy={g.cy}
            r={g.r}
            fx={g.fx}
            fy={g.fy}
            fr={g.fr}
          >
            <stop offset="0" style={{ stopColor: 'var(--rhizomorph-yolk-light, #ffdc7a)' }} />
            <stop offset="0.72" style={{ stopColor: 'var(--rhizomorph-yolk-mid, #ffb400)' }} />
            <stop offset="1" style={{ stopColor: 'var(--rhizomorph-yolk-deep, #de8a00)' }} />
          </radialGradient>
          {junction && (
            <linearGradient id={`${uid}-neck`} gradientUnits="userSpaceOnUse" x1={fadeTo - JUNCTION_FADE} y1="0" x2={fadeTo} y2="0">
              <stop offset="0" style={{ stopColor: 'var(--rhizomorph-amber)', stopOpacity: 1 }} />
              <stop offset="1" style={{ stopColor: 'var(--rhizomorph-amber)', stopOpacity: 0 }} />
            </linearGradient>
          )}
        </defs>
        <path
          ref={bodyRef}
          className={junction ? 'rhizomorph__body rhizomorph__body--fluid' : 'rhizomorph__body'}
          d={body}
          style={junction ? { fill: `url(#${uid}-neck)` } : undefined}
        />
        <circle ref={domeRef} className="rhizomorph__dome" cx={g.cx} cy={g.cy} r={g.r} fill={`url(#${uid}-yolk)`} />
        {/* The tint the pulse leaves (radius R * 0.62). */}
        <circle ref={tintRef} className="rhizomorph__tint" cx={ti.cx} cy={ti.cy} r={ti.r} opacity="0" />
        {/* The shine. */}
        <circle className="rhizomorph__shine" cx={sh.cx} cy={sh.cy} r={sh.r} />
      </>
    );
  },
  /**
   * The draw loop: one short stroke per
   * sample, as wide as twice its half-width times the emphasis, in the colour
   * table's entry for its position. The group carries the fade.
   */
  Strand: ({ strand: a, emph }) => {
    const lut = armLut(a.from, a.to);
    const wMul = widthMul(emph);
    const alpha = alphaFor(emph);
    const pts = a.samples;
    const segs: React.ReactNode[] = [];
    for (let j = 0; j < pts.length - 1; j++) {
      const q = pts[j];
      const r = pts[j + 1];
      if (q.hide || (q.x === r.x && q.y === r.y)) continue;
      segs.push(
        <line
          key={j}
          x1={fmt(q.x)}
          y1={fmt(q.y)}
          x2={fmt(r.x)}
          y2={fmt(r.y)}
          data-s={Math.round(q.s)}
          data-len={fmt(r.s - q.s)}
          style={{
            stroke: lutAt(lut, q.c),
            // Nested lines: from the border width at the tags to --rhizomorph-nested-width between them.
            strokeWidth:
              q.k == null
                ? fmt(2 * q.h * wMul)
                : `calc(${fmt(2 * q.h)}px + (var(--rhizomorph-nested-width, 2px) - ${fmt(2 * q.h)}px) * ${fmt((q.k + (r.k ?? q.k)) / 2)})`,
          }}
        />,
      );
    }
    return (
      <g
        className="rhizomorph__strand"
        data-level={a.level}
        data-dist={Math.round(a.dist)}
        data-item={a.itemKey}
        opacity={alpha < 1 ? fmt(alpha) : undefined}
        // Round caps always: the group carries the opacity, so caps never
        // stack into beads.
        strokeLinecap="round"
      >
        {segs}
      </g>
    );
  },
  /** The content join: one straight line in the tag's colour. */
  Connector: ({ connector: c }) => (
    <path
      className="rhizomorph__connector"
      data-level={c.level}
      data-dist={Math.round(c.dist)}
      data-length={Math.round(c.length)}
      d={`M${c.points.map((p) => `${fmt(p[0])} ${fmt(p[1])}`).join('L')}`}
      style={{ stroke: c.colour, strokeWidth: c.width }}
    />
  ),
};
