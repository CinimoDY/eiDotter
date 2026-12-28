/**
 * @jest-environment node
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ARM_COLOURS, armColour, armLut, armToken, armWidth, LUT_N, membranePath, membranePoints, openBulge, yolkRadius } from './yolkGeometry';
import type { Junction, MembraneOptions } from './yolkGeometry';

const R = yolkRadius();
const C = 24;

/** The outline's vertical extent at x (all crossings of a vertical line with the closed polygon). */
function widthAt(pts: Array<[number, number]>, x: number): number {
  const ys: number[] = [];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    if ((x1 - x) * (x2 - x) <= 0 && x1 !== x2) ys.push(y1 + ((x - x1) / (x2 - x1)) * (y2 - y1));
  }
  return ys.length < 2 ? 0 : Math.max(...ys) - Math.min(...ys);
}

/** The Rhizomorph's bundle half-widths: 1 arm (3.2 × emphasis), n strands of 1.6 side by side, the widest forward. */
const bundles: Array<[string, number]> = [
  ['one arm', 3.2],
  ['one arm, selected', 3.2 * 1.27],
  ['two strands', 1.6 + 1.6],
  ['four strands', 3 * 1.6 + 1.6],
  ['four strands, one selected', 3 * 1.6 + 1.6 * 1.27],
];

const states: Array<[string, Partial<MembraneOptions>]> = [
  ['resting', {}],
  ['lean (4 pulls)', { pulls: [0, 1, 2, 3].map(() => ({ a: 0, k: 1 })) }],
  ['bulge', { pulls: [{ a: 0, k: 1 }], bumps: [openBulge(R)] }],
  ['swell 1.16 about the centre', { pulls: [{ a: 0, k: 1 }], scale: 1 + 0.35 * 0.45, scaleOrigin: 'centre' }],
  ['wobble', { pulls: [{ a: 0, k: 1 }], wobble: { amp: 0.5, ph: 1.3 } }],
];

describe('fluid junction: geometry', () => {
  for (const [bn, half] of bundles) {
    for (const [sn, extra] of states) {
      it(`${bn}, ${sn}: one closed outline through body and arm root, never narrower than the bundle`, () => {
        const j: Junction = { a: 0, e0: half, r0: R, rEnd: R + 22 };
        const o: MembraneOptions = { ...extra, junctions: [j] };
        const d = membranePath(o);
        // one closed path
        expect(d.match(/M/g)).toHaveLength(1);
        expect(d.endsWith('Z')).toBe(true);
        const pts = membranePoints(o);
        expect(pts[0][0]).toBeCloseTo(pts[pts.length - 1][0], 9);
        expect(pts[0][1]).toBeCloseTo(pts[pts.length - 1][1], 9);
        // through the arm root: the outline reaches out along the arm to rEnd
        const s = o.scale && o.scaleOrigin === 'centre' ? o.scale : 1;
        expect(Math.max(...pts.map((p) => p[0]))).toBeGreaterThanOrEqual(C + (R + 22) * s - 0.01);
        // along the neck, from the rim to the end, never narrower than the bundle it feeds
        // (0.2px: the 1° polygon cuts the corner where the end arc meets the arm's edge)
        for (let x = C + R; x <= C + (R + 22) * s - 1.5; x += 0.5) {
          expect(widthAt(pts, x)).toBeGreaterThanOrEqual(2 * half - 0.2);
        }
      });
    }
  }

  it('no corner, notch or step: the outline bends no tighter than 2.5px radius up to the arm (the body without junctions: 4.3px)', () => {
    for (const [, half] of bundles) {
      for (const n of [0, 1, 4]) {
        const pts = membranePoints({ pulls: Array.from({ length: n }, () => ({ a: 0, k: 1 })), junctions: [{ a: 0, e0: half, r0: R, rEnd: R + 22 }] });
        for (let i = 1; i < pts.length - 1; i++) {
          // the end of the union, where the arm itself carries on, is a corner by design
          if (pts[i][0] > C + R + 20) continue;
          const l1 = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          const l2 = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
          const a1 = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
          const a2 = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
          const turn = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)));
          expect((l1 + l2) / 2 / Math.max(turn, 1e-9)).toBeGreaterThan(2.5);
        }
      }
    }
  });

  it('the union ends as wide as the arm (no bulb at its end)', () => {
    for (const [, half] of bundles) {
      const pts = membranePoints({ pulls: [0, 1, 2, 3].map(() => ({ a: 0, k: 1 })), junctions: [{ a: 0, e0: half, r0: R, rEnd: R + 22 }] });
      expect(widthAt(pts, C + R + 21)).toBeLessThan(2 * half + 0.3);
    }
  });

  it('several arms at different angles (the Yolk arc) give one closed outline', () => {
    const angles = [6, 32, 58, 84].map((deg) => (deg * Math.PI) / 180);
    const d = membranePath({ junctions: angles.map((a) => ({ a, e0: 5, r0: R, rEnd: R + 12, slope: -0.04 })) });
    expect(d.match(/M/g)).toHaveLength(1);
    expect(d.endsWith('Z')).toBe(true);
  });

  it('without junctions the outline is the plain body (unchanged)', () => {
    expect(membranePath({ pulls: [{ a: 0, k: 1 }] })).toBe(membranePath({ pulls: [{ a: 0, k: 1 }], junctions: [] }));
  });
});

describe('arms', () => {
  it('armWidth runs 5, 3.2, 3.6 and stays in range outside 0 to 1', () => {
    expect([0, 0.5, 1, -1, 2].map(armWidth)).toEqual([5, 3.2, 3.6, 5, 3.6]);
  });

  it('armColour holds the first colour for 35%, then runs into the second', () => {
    expect(armColour(0.35, '#ffb000', '#55ffff')).toBe('#ffb000');
    expect(armColour(1, '#ffb000', '#55ffff')).toBe('#55ffff');
    expect(armColour(0.675, '#ffb000', '#55ffff')).toMatch(/^#[0-9a-f]{6}$/);
    expect(armColour(0.675, 'var(--color-cga-amber)', 'var(--color-cga-cyan)')).toBe('color-mix(in oklab, var(--color-cga-amber), var(--color-cga-cyan) 50%)');
  });

  it('the colour table is armColour at even steps', () => {
    expect(armLut('var(--color-cga-amber)', 'var(--color-cga-cyan)')[12]).toBe(armColour(12 / (LUT_N - 1), 'var(--color-cga-amber)', 'var(--color-cga-cyan)'));
  });
});

describe('armToken', () => {
  it('gives the arm colours of the theme in turn, then starts again', () => {
    expect(Array.from({ length: ARM_COLOURS + 1 }, (_, i) => armToken(i).slice(-1))).toEqual(['1', '2', '3', '4', '5', '6', '1']);
  });

  it('names as many colours as the tokens hold', () => {
    const { arm } = JSON.parse(readFileSync(resolve(__dirname, '../tokens/web.tokens.json'), 'utf-8')).color.semantic;
    expect(Object.keys(arm).filter((k) => k !== 'root')).toHaveLength(ARM_COLOURS);
  });
});
