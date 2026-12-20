import {
  cornerPath, createClock, createWobble, fingerPath, fingerReach, goldenFan, inked, measured, newRope, PHI, pointAt, readFeel, ropePoints, ropeToComb, separate,
  springOf, springSpeed, stepRope, stirWobble, strandPoints, taperPoints,
} from './yolkPhysics';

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
  it('a wobble is stirred up faster than it calms down', () => {
    const w = createWobble();
    stirWobble(w, 1, 0.1);
    const up = w.amp;
    stirWobble(w, 0, 0.1);
    expect(up).toBeGreaterThan(0.7);
    expect(w.amp).toBeGreaterThan(up * 0.7);
  });
});

describe('the tokens', () => {
  const feel = (css: string) => {
    const el = document.createElement('div');
    el.style.cssText = css;
    document.body.append(el);
    const read = readFeel(el);
    el.remove();
    return read;
  };
  it('have their standard values where none are set, and no value can break the drawing', () => {
    expect(feel('')).toMatchObject({ weight: 1.2, line: 2, speed: 3.5, damping: 0.6, slack: 1.1, flow: 0.5, pulse: 1400 });
    expect(feel('--effect-web-yolk-line: 0px; --effect-web-yolk-slack: 0.2; --effect-web-yolk-flow: 9; --effect-web-yolk-spring-speed: -1; --effect-web-yolk-pulse-speed: 0')).toMatchObject({ line: 1, slack: 1, flow: 1, speed: 0.2, pulse: 100 });
  });
  it('the resting hand keeps its own pace: 2.6 swings a second, damped by 0.7', () => {
    const { k, c } = feel('').spring;
    expect(Math.sqrt(k) / 2 / Math.PI).toBeCloseTo(2.625);
    expect(c / 2 / Math.sqrt(k)).toBeCloseTo(0.7, 1);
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

describe('an arm', () => {
  it('is thick at the yolk and as thick as the line at its tip', () => {
    const pts = inked(Array.from({ length: 101 }, (_, x) => ({ x, y: 0 })), 1);
    expect([pts[0].h, pts[50].h, pts[100].h].map((h) => Math.round(h * 10) / 10)).toEqual([5, 3.2, 1]);
  });
  it('leaves room to its neighbours', () => {
    const out = separate([0.1, 0.1, 0.2], 0.5);
    expect(out[1] - out[0]).toBeGreaterThan(0.49);
    expect(out[2] - out[1]).toBeGreaterThan(0.49);
  });
  it('hangs as a rope between its two ends', () => {
    const from = { x: 0, y: 0 };
    const to = { x: 100, y: 0 };
    const rope = newRope(from, to);
    for (let i = 0; i < 600; i++) stepRope(rope, from, to, 1.1, 1 / 120);
    const pts = ropePoints(rope);
    expect([pts[0].x, pts[pts.length - 1].x]).toEqual([0, 100]);
    expect(pts[16].y).toBeGreaterThan(5);
  });
});

describe('the comb', () => {
  const tooth = cornerPath({ x: 0, y: 0 }, { x: 100, y: 40 }, true, 12);
  it('a tooth starts and ends where it should, and knows its length', () => {
    const down = cornerPath({ x: 0, y: 0 }, { x: 30, y: 100 }, false, 8);
    expect(down.pts[0]).toEqual({ x: 0, y: 0, s: 0 });
    expect(down.pts[down.pts.length - 1]).toMatchObject({ x: 30, y: 100 });
    expect(down.corner).toBeCloseTo(92);
    expect(pointAt(down.pts, 50)).toMatchObject({ x: 0, y: 50 });
  });
  it('every strand ends in its place, beside the others on the way', () => {
    const strands = [0, 1, 2].map((k) => strandPoints(tooth, true, { k, n: 3, tip: 1, weight: 1 }));
    strands.forEach((pts) => expect(pts[pts.length - 1]).toMatchObject({ x: 100, y: 40, h: 1, c: 1 }));
    expect(strands.map((pts) => pts[6].y)).toEqual([expect.closeTo(3.2), expect.closeTo(0), expect.closeTo(-3.2)]);
  });
  it('a rope is pulled straight into its strand', () => {
    const rope = inked(ropePoints(newRope({ x: 0, y: 0 }, { x: 100, y: 40 })), 1);
    const strand = strandPoints(tooth, true, { k: 0, n: 1, tip: 1, weight: 1 });
    expect(ropeToComb(rope, strand, 0)[16].x).toBeCloseTo(rope[16].x);
    const there = ropeToComb(rope, strand, 1);
    expect(there[8].y).toBeCloseTo(0);
    expect(there[there.length - 1]).toMatchObject({ x: expect.closeTo(100), y: expect.closeTo(40) });
  });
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
