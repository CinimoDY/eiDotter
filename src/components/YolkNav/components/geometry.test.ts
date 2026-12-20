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

  it('every label of the first row has an arm of its own, one of a wrapped row has none', () => {
    const { own, under } = armLines({ boxes, current: -1, vertical: false });
    expect(own).toEqual([0, 1, 2]);
    expect(under).toEqual([[], [], [], [], []]);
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

describe('a second level', () => {
  const tops = row([[78, 180], [192, 320]], 8);

  it('the left border of the opened item runs on down, and on from label to label', () => {
    const { own, under } = armLines({ boxes: [...tops, ...row([[214, 318], [330, 428]], 52)], parents: [-1, -1, 1, 1], current: -1, vertical: false });
    expect(own).toEqual([0, 1]);
    expect(under[2][0]).toEqual({ x: 193, y: 40 });
    expect(last(under[2])).toEqual({ x: expect.closeTo(214), y: expect.closeTo(68) });
    expect(under[3][0]).toEqual({ x: 318, y: 68 });
  });

  it('near the right edge it goes into the top of the nearest label', () => {
    const { under } = armLines({ boxes: [...tops, ...row([[20, 120], [132, 260]], 52)], parents: [-1, -1, 1, 1], current: -1, vertical: false });
    expect(last(under[3])).toEqual({ x: expect.closeTo(193), y: expect.closeTo(52) });
    expect(under[2][0]).toEqual({ x: 132, y: 68 });
    expect(last(under[2]).x).toBeCloseTo(120);
  });

  it('the current line does not cross it', () => {
    const boxes = [...row([[78, 240]], 8), ...row([[92, 140], [300, 420]], 52)];
    expect(armLines({ boxes: [boxes[0], boxes[2], row([[60, 70]], 52)[0]], parents: [-1, 0, 0], current: 0, vertical: false, page }).join).toEqual([]);
    expect(armLines({ boxes, parents: [-1, 0, 0], current: 2, vertical: false, page }).join).not.toEqual([]);
  });

  it('in a vertical menu it stands a little further in, under its item', () => {
    const boxes = [{ l: 78, r: 198, t: 72, b: 104 }, { l: 100, r: 220, t: 116, b: 148 }, { l: 78, r: 178, t: 160, b: 192 }];
    const { own, under } = armLines({ boxes, parents: [-1, 0, -1], current: -1, vertical: true });
    expect(own).toEqual([0, 2]);
    expect(under[1][0]).toEqual({ x: 79, y: 104 });
    expect(last(under[1])).toEqual({ x: expect.closeTo(100), y: expect.closeTo(132) });
  });
});

describe('vertical lines', () => {
  const boxes = [0, 1, 2].map((i) => ({ l: 0, r: 120, t: 72 + i * 44, b: 104 + i * 44 }));
  const beside: Edges = { l: 232, r: 900, t: 0, b: 1800 };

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
