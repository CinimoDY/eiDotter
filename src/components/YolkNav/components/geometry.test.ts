import { armLines, lengthOf, line, rowsOf } from './geometry';
import type { Edges, Pt } from './geometry';

const last = (pts: Pt[]) => pts[pts.length - 1];
/** Labels 32px high. */
const row = (xs: [number, number][], t = 0): Edges[] => xs.map(([l, r]) => ({ l, r, t, b: t + 32 }));
const page: Edges = { l: 0, r: 900, t: 220, b: 2000 };

describe('line', () => {
  it('samples evenly, whatever it is built from', () => {
    const pts = line(0, 0).to(100, 0).turn(120, 0, 120, 20).sweep(120, 60, 200, 60, 200, 100).points();
    const steps = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThan(0.2);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(last(pts).x).toBeCloseTo(200);
    expect(last(pts).y).toBeCloseTo(100);
  });
});

describe('rowsOf', () => {
  it('groups the labels of a wrapped menu', () => {
    expect(rowsOf([...row([[80, 160], [190, 270]]), ...row([[80, 160]], 80)])).toEqual([[0, 1], [2]]);
  });
});

describe('horizontal lines', () => {
  const boxes = [...row([[78, 180], [192, 320], [332, 450]], 8), ...row([[78, 170], [182, 300]], 52)];

  it('one bundle runs straight through the first row and each strand ends at its label', () => {
    const { arms, width } = armLines({ boxes, current: -1, vertical: false });
    arms.slice(0, 3).forEach((pts, i) => {
      expect(last(pts).x).toBeCloseTo(boxes[i].l);
      const straight = pts.filter((p) => p.x >= 62).map((p) => p.y);
      expect(Math.max(...straight) - Math.min(...straight)).toBeLessThan(0.5);
    });
    expect(last(arms[0]).y - last(arms[1]).y).toBeCloseTo(width);
    expect(last(arms[1]).y).toBeCloseTo(24);
  });

  it('draws no strand to a wrapped row', () => {
    expect(armLines({ boxes, current: -1, vertical: false }).arms.slice(3)).toEqual([[], []]);
  });

  it('the bundle stays inside the labels, however many there are', () => {
    const many = row(Array.from({ length: 14 }, (_, i): [number, number] => [78 + i * 100, 166 + i * 100]), 8);
    const ys = armLines({ boxes: many, current: -1, vertical: false }).arms.map((pts) => last(pts).y);
    expect(Math.min(...ys)).toBeGreaterThan(16);
    expect(Math.max(...ys)).toBeLessThan(32);
  });

  it('the current line goes straight down and along the top of the content', () => {
    const { join } = armLines({ boxes, current: 3, vertical: false, page });
    expect(join[0]).toEqual({ x: 79, y: 84 });
    expect(last(join)).toEqual({ x: expect.closeTo(page.r), y: expect.closeTo(page.t) });
  });

  it('from an upper row it is only drawn when no label is below', () => {
    expect(armLines({ boxes, current: 2, vertical: false, page }).join[0]).toEqual({ x: 333, y: 40 });
    expect(armLines({ boxes, current: 1, vertical: false, page }).join).toEqual([]);
  });

  it('does not fold back when the content starts right below', () => {
    const { join } = armLines({ boxes: row([[78, 180]], 8), current: 0, vertical: false, page: { ...page, t: 64 } });
    join.slice(1).forEach((p, i) => expect(p.y).toBeGreaterThanOrEqual(join[i].y - 0.01));
  });

  it('draws none without a current item, without content, or when the content has scrolled under the menu', () => {
    expect(armLines({ boxes, current: -1, vertical: false, page }).join).toEqual([]);
    expect(armLines({ boxes, current: 0, vertical: false }).join).toEqual([]);
    expect(armLines({ boxes, current: 0, vertical: false, page: { ...page, t: 40 } }).join).toEqual([]);
  });
});

describe('vertical lines', () => {
  const boxes = [0, 1, 2].map((i) => ({ l: 0, r: 120, t: 72 + i * 44, b: 104 + i * 44 }));
  const beside: Edges = { l: 232, r: 900, t: 0, b: 1800 };

  it('the bundle runs down through the labels and each strand ends at its own', () => {
    armLines({ boxes, current: 1, vertical: true, page: beside }).arms.forEach((pts, i) => {
      expect(last(pts).y).toBeCloseTo(boxes[i].t);
      expect(Math.abs(last(pts).x - 24)).toBeLessThan(8);
    });
  });

  it('the current line becomes the left edge of the content', () => {
    const { join, edge } = armLines({ boxes, current: 1, vertical: true, page: beside });
    expect(join[0]).toEqual({ x: 120, y: 132 });
    expect(last(join).x).toBeCloseTo(232);
    expect(edge).toEqual({ x: 232, t: expect.closeTo(last(join).y), b: 1800 });
    expect(lengthOf(join)).toBeGreaterThan(60);
  });

  it('draws none when the content is not beside the menu', () => {
    expect(armLines({ boxes, current: 1, vertical: true, page: { ...beside, l: 0 } }).edge).toBeNull();
  });
});
