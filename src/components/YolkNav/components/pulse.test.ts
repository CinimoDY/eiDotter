import { YOLK_CENTRE as C } from '../../../utils/yolkGeometry';
import { CALM, dropAt, hitAt, pointAlong, swellAt } from './pulse';

/** From the yolk's rim to a label 100px away, round one corner. */
const way = [{ x: C + 20, y: C }, { x: C + 120, y: C }, { x: C + 120, y: C + 60 }];
const edge = { x: C + 120, y: C + 76, half: 16 };
const drop = (t: number) => dropAt(t, 0.2, way, edge, false);

describe('pointAlong', () => {
  it('finds a point and the way the line goes there, and stays on the line', () => {
    expect(pointAlong(way, 50)).toEqual({ x: C + 70, y: C, turn: 0 });
    expect(pointAlong(way, 130)).toEqual({ x: C + 120, y: C + 30, turn: Math.PI / 2 });
    expect(pointAlong(way, 999)).toMatchObject({ x: C + 120, y: C + 60 });
    expect(pointAlong(way, -5)).toMatchObject({ x: C + 20, y: C });
  });
  it('takes a line that stands still for a moment, and one point', () => {
    expect(pointAlong([way[0], way[0], way[1]], 10)).toEqual({ x: C + 30, y: C, turn: 0 });
    expect(pointAlong([way[0]], 10)).toEqual({ ...way[0], turn: 0 });
  });
});

describe('the drop', () => {
  it('comes out of the label\'s border, runs home and melts in the yolk', () => {
    expect(drop(0)).toMatchObject({ x: edge.x, y: edge.y, ry: edge.half });
    expect(drop(0.14)).toMatchObject({ x: C + 120, y: C + 60, alpha: 1 });
    expect(drop(hitAt(0.2))).toMatchObject({ x: C + 20, y: C, alpha: 1 });
    const last = drop(hitAt(0.2) + 0.179)!;
    expect(last.x).toBeCloseTo(C, 0);
    expect(last.alpha).toBeLessThan(0.01);
    expect(drop(hitAt(0.2) + 0.18)).toBeNull();
  });
  it('gets faster and longer on its way', () => {
    const [a, b, c] = [0.15, 0.24, 0.33].map((t) => drop(t)!);
    expect(a.y - b.y).toBeLessThan(b.y - c.y + (b.x - c.x));
    expect(a.rx).toBeLessThan(c.rx);
  });
});

it('the yolk swells and takes the colour as the drop arrives, and is itself again', () => {
  expect(swellAt(0.1, 0.2)).toEqual({ swell: 0, tint: 0 });
  expect(swellAt(hitAt(0.2) + 0.14, 0.2).swell).toBeCloseTo(1, 1);
  expect(swellAt(hitAt(0.2) + CALM, 0.2).swell).toBeCloseTo(0);
  expect(swellAt(hitAt(0.2) + CALM, 0.2).tint).toBeCloseTo(0);
});
