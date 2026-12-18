import { armLines, lengthOf, line, rowsOf } from './geometry';
import type { Edges, Pt } from './geometry';

const last = (pts: Pt[]) => pts[pts.length - 1];
/** Labels 48px high; a row every 80px. */
const row = (xs: [number, number][], t = 0): Edges[] => xs.map(([l, r]) => ({ l, r, t, b: t + 48 }));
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
  const boxes = [...row([[80, 180], [210, 320]]), ...row([[80, 170], [200, 300]], 80)];

  it('every line ends under its own label and crosses no label text', () => {
    const { arms } = armLines({ boxes, current: 1, vertical: false, page });
    arms.forEach((pts, i) => {
      expect(last(pts).x).toBeCloseTo(boxes[i].r);
      expect(last(pts).y).toBeGreaterThanOrEqual(boxes[i].b - 8);
      for (const p of pts) {
        for (const b of boxes) expect(p.x > b.l && p.x < b.r && p.y > b.t + 6 && p.y < b.b - 10).toBe(false);
      }
    });
  });

  it('lines under one label lie side by side', () => {
    const { arms } = armLines({ boxes: row([[80, 180], [210, 320], [350, 450]]), current: -1, vertical: false });
    const ys = arms.map((pts) => pts.find((p) => p.x > 100)!.y).sort((a, b) => a - b);
    expect(ys[1] - ys[0]).toBeGreaterThan(3.2);
    expect(ys[2] - ys[1]).toBeGreaterThan(3.2);
  });

  it('the current line goes on along the top of the content, from either row', () => {
    const low = armLines({ boxes, current: 2, vertical: false, page }).join;
    expect(last(low)).toEqual({ x: expect.closeTo(page.r), y: expect.closeTo(page.t) });
    const high = armLines({ boxes, current: 0, vertical: false, page }).join;
    expect(last(high)).toEqual({ x: expect.closeTo(page.l), y: expect.closeTo(page.t) });
    for (const p of high) for (const b of boxes.slice(2)) expect(p.x > b.l && p.x < b.r && p.y > b.t && p.y < b.b - 8).toBe(false);
  });

  it('does not fold back when the content starts right below', () => {
    const { join } = armLines({ boxes: row([[80, 180]]), current: 0, vertical: false, page: { ...page, t: 56 } });
    join.slice(1).forEach((p, i) => expect(p.y).toBeGreaterThanOrEqual(join[i].y - 0.01));
  });

  it('draws none without a current item, without content, or when the content has scrolled under the menu', () => {
    expect(armLines({ boxes, current: -1, vertical: false, page }).join).toEqual([]);
    expect(armLines({ boxes, current: 0, vertical: false }).join).toEqual([]);
    expect(armLines({ boxes, current: 0, vertical: false, page: { ...page, t: 40 } }).join).toEqual([]);
  });
});

describe('vertical lines', () => {
  const boxes = [0, 1, 2].map((i) => ({ l: 62, r: 160, t: 56 + i * 48, b: 104 + i * 48 }));
  const beside: Edges = { l: 232, r: 900, t: 0, b: 1800 };

  it('every line stops where its label starts', () => {
    armLines({ boxes, current: 1, vertical: true, page: beside }).arms.forEach((pts, i) => {
      expect(Math.max(...pts.map((p) => p.x))).toBeLessThan(boxes[i].l);
      expect(last(pts).y).toBeCloseTo(boxes[i].t + 24);
    });
  });

  it('the current line becomes the left edge of the content', () => {
    const { join, edge } = armLines({ boxes, current: 1, vertical: true, page: beside });
    expect(last(join).x).toBeCloseTo(232);
    expect(edge).toEqual({ x: 232, t: expect.closeTo(last(join).y), b: 1800 });
    expect(lengthOf(join)).toBeGreaterThan(60);
  });

  it('draws none when the content is not beside the menu', () => {
    expect(armLines({ boxes, current: 1, vertical: true, page: { ...beside, l: 0 } }).edge).toBeNull();
  });
});
