import { CENTRE, sliceAngles, slicePath } from './slices';

const deg = (d: number) => (d * Math.PI) / 180;
const width = ([from, to]: [number, number]) => ((to - from) * 180) / Math.PI;

describe('the slices of a pressed fan', () => {
  it('three options share a quarter, each slice holding its own option', () => {
    const aims = [-20, -50, -80].map((d) => ({ a: deg(d), far: 200 }));
    const slices = sliceAngles(aims)!;
    slices.forEach((s, i) => {
      expect(width(s)).toBeCloseTo(30);
      expect(aims[i].a).toBeGreaterThanOrEqual(s[0] - 1e-9);
      expect(aims[i].a).toBeLessThanOrEqual(s[1] + 1e-9);
    });
  });

  it('four or five share a half circle; never thinner than 30 degrees; more get none', () => {
    expect(sliceAngles([0, 30, 60, 90].map((d) => ({ a: deg(-d), far: 150 })))!.every((s) => width(s) === 45)).toBe(true);
    expect(sliceAngles([0, 30, 60, 90, 120].map((d) => ({ a: deg(-d), far: 150 })))!.every((s) => width(s) >= 30)).toBe(true);
    expect(sliceAngles(Array.from({ length: 6 }, (_, i) => ({ a: deg(-i * 20), far: 150 })))).toBeNull();
  });

  it('options spread wider than the quarter get wider slices, still one each', () => {
    const aims = [0, -70, -140].map((d) => ({ a: deg(d), far: 150 }));
    const slices = sliceAngles(aims)!;
    slices.forEach((s, i) => expect(aims[i].a).toBeGreaterThanOrEqual(s[0] - 1e-9));
    expect(width(slices[0])).toBeGreaterThan(30);
  });

  it('a slice starts a little way out from the centre, which selects nothing', () => {
    const d = slicePath({ x: 100, y: 100 }, 0, Math.PI / 2, 180);
    const start = d.match(/^M([\d.]+) ([\d.]+)/)!.slice(1).map(Number);
    expect(Math.hypot(start[0] - 100, start[1] - 100)).toBeGreaterThan(CENTRE);
    expect(d).toContain('A180.0 180.0');
  });
});
