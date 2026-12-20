import { createClock, fingerPath, fingerReach, goldenFan, measured, PHI, pointAt, springOf, springSpeed, taperPoints } from './yolkPhysics';

describe('motion', () => {
  const swing = (damping: number) => {
    const spring = springOf(3, damping);
    let x = 0;
    let v = 0;
    let most = 0;
    for (let i = 0; i < 480; i++) {
      v = springSpeed(x, v, 1, spring, 1 / 240);
      x += v / 240;
      most = Math.max(most, x);
    }
    return { x, most };
  };
  it('a spring arrives, and only overshoots when it is damped lightly', () => {
    expect(swing(1).x).toBeCloseTo(1, 4);
    expect(swing(1).most).toBeLessThan(1.0001);
    expect(swing(0.7).x).toBeCloseTo(1, 4);
    expect(swing(0.7).most).toBeGreaterThan(1.03);
  });
  it('makes the same steps on a fast and a slow screen', () => {
    const steps = (fps: number) => {
      const clock = createClock(240, 0.1);
      let n = 0;
      clock.start(0);
      for (let i = 1; i <= fps; i++) clock.run((i * 1000) / fps, () => { n++; });
      return n;
    };
    expect(Math.abs(steps(60) - steps(144))).toBeLessThanOrEqual(1);
  });
  it('does not catch up with a long pause', () => {
    const clock = createClock(100, 0.05);
    let n = 0;
    clock.start(0);
    clock.run(60000, () => { n++; });
    expect(n).toBeLessThanOrEqual(5);
  });
});

it('an arm is thick at the yolk, thin further out, and ends at its reach', () => {
  const line = measured([0, 20, 40, 60].map((x) => ({ x, y: 0 })));
  expect(pointAt(line, 50)).toEqual({ x: 50, y: 0, s: 50 });
  const out = taperPoints(line, 50, (s) => 1 + 4 * Math.max(0, 1 - s / 40));
  expect(Math.abs(out[0].y)).toBeCloseTo(5);
  expect(Math.max(...out.map((p) => p.x))).toBeCloseTo(50);
  expect(Math.abs(out.find((p) => p.x === 50)!.y)).toBeCloseTo(1);
});

describe('the hand', () => {
  it('each finger is longer than the last by the same golden part', () => {
    const far = goldenFan(3)!.sort((a, b) => a.k - b.k).map((e) => Math.hypot(e.x, e.y));
    expect(far[0]).toBeCloseTo(88);
    expect(far[1] / far[0]).toBeCloseTo(PHI ** (31 / 90));
    expect(far[2] / far[1]).toBeCloseTo(PHI ** (31 / 90));
  });
  it('gives no fan when labels would touch', () => expect(goldenFan(3, 62)).toBeNull());
  it('a finger starts at the yolk and arrives level at its label', () => {
    const { pts } = fingerPath({ x: 0, y: 0 }, { x: 80, y: -60 }, -0.6);
    expect(pts[0]).toEqual({ x: 0, y: 0, s: 0 });
    expect(pts[pts.length - 1]).toMatchObject({ x: 81, y: -60 });
  });
  it('the shortest finger is ahead, and all arrive', () => {
    expect(fingerReach(0.5, 0)).toBeGreaterThan(fingerReach(0.5, 1));
    expect([0, 1, 2].map((k) => fingerReach(1, k))).toEqual([1, 1, 1]);
  });
});
