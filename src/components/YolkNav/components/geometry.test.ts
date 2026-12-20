import { armLines, frameOf, lengthOf, line, rowsOf } from './geometry';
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

describe('the frame', () => {
  const boxes = row([[78, 180], [192, 320]], 79);
  const at = { boxes, current: 0, page: { l: 0, r: 900, t: 160, b: 2000 } };
  const bend = (12 * Math.PI) / 2;

  it('starts at the yolk as its corner, with an arm down and one to the side', () => {
    const f = frameOf({ ...at, corner: true, column: null })!;
    expect(f.box).toEqual({ l: 24, t: 24, r: 899, b: 1999 });
    // The middle of the top left bend, which is the last one round.
    expect(f.at).toBeCloseTo(f.length - bend / 2);
    expect(f.roots.map((r) => r.a)).toEqual([Math.PI / 2, 0]);
    expect(f.join).toEqual([]);
  });

  it('the arm to the side is as thin as the line before a control that stands on it', () => {
    const f = frameOf({ ...at, corner: true, column: 'above', end: 140 })!;
    expect(24 + f.roots[1].length).toBeLessThan(140);
  });

  it('round the content, the current label holds it', () => {
    const f = frameOf({ ...at, corner: false, column: null })!;
    expect(f.box).toMatchObject({ l: 24, t: 161 });
    expect(f.join[0]).toEqual({ x: 79, y: 111 });
    expect(last(f.join)).toEqual({ x: expect.closeTo(79), y: expect.closeTo(161) });
    expect(f.at).toBeCloseTo(79 - 24 - 12);
    expect(f.roots).toEqual([]);
  });

  it('beside a column the label leads to its left side, or to the nearest straight part of it', () => {
    const page = { l: 290, r: 900, t: 62, b: 2000 };
    const one = frameOf({ boxes, current: 0, page, corner: false, column: 'beside' })!;
    expect(last(one.join)).toEqual({ x: expect.closeTo(291), y: expect.closeTo(95) });
    expect(one.at).toBeCloseTo(one.length - bend - (95 - 63 - 12));
    const high = frameOf({ boxes: row([[78, 180]], 20), current: 0, page, corner: false, column: 'beside' })!;
    expect(last(high.join).y).toBeCloseTo(75);
  });

  it('without a label to hold it, it hangs from the yolk', () => {
    const f = frameOf({ ...at, current: -1, corner: false, column: 'above' })!;
    expect(f.join).toEqual([]);
    expect(f.roots).toEqual([{ a: Math.PI / 2, length: 149 }]);
  });

  it('is not drawn where it has no room', () => {
    expect(frameOf({ ...at, page: { l: 0, r: 40, t: 0, b: 0 }, corner: true, column: null })).toBeNull();
  });
});

describe('levels below the first', () => {
  it('an item in a level below can open its own', () => {
    const boxes = [...row([[78, 180]], 79), ...row([[100, 160], [172, 260]], 123), ...row([[194, 250]], 167)];
    const { under } = armLines({ boxes, parents: [-1, 0, 0, 2], current: -1, vertical: false });
    expect(under[3][0]).toEqual({ x: 173, y: boxes[2].b });
    expect(last(under[3]).x).toBeCloseTo(194);
  });

  it('the line goes past an item that left, straight to the next', () => {
    const boxes = [...row([[78, 180]], 79), ...row([[100, 160], [172, 260]], 123)];
    const { under } = armLines({ boxes, parents: [-1, 0, 0], gone: [false, true, false], current: -1, vertical: false });
    expect(under[1]).toEqual([]);
    expect(under[2][0]).toEqual({ x: 79, y: boxes[0].b });
    expect(last(under[2]).x).toBeCloseTo(172);
  });
});
