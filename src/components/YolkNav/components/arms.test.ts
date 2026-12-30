import { YOLK_CENTRE as C } from '../../../utils/yolkGeometry';
import { readFeel } from '../../../utils/yolkPhysics';
import { armPoints, arrived, newArm, offsetOf, settleArms, shownOf, stepArms, weightOf } from './arms';
import type { Arm, Stance, YolkNavArms } from './arms';

const feel = readFeel(document.createElement('div'));
const stance = (kind: YolkNavArms, down = false): Stance => ({ kind, down, feel });
const KINDS: YolkNavArms[] = ['springy', 'loose', 'comb'];
const ROW = [79, 220, 360, 480].map((x) => ({ x, y: 80 }));
const COLUMN = [80, 124, 168, 212].map((y) => ({ x: 79, y }));
const make = (goals: { x: number; y: number }[]): Arm[] => goals.map((goal) => ({ ...newArm(), goal, on: true }));
/** Steps until nothing moves; returns the seconds it took. */
const run = (arms: Arm[], s: Stance, most = 12) => {
  let t = 0;
  while (t < most && stepArms(arms, s, 1 / 240) > 2) t += 1 / 240;
  return t;
};

describe.each(KINDS)('%s arms', (kind) => {
  it.each([['row', ROW, false], ['column', COLUMN, true]] as const)('carry the labels of a %s to their places and come to rest', (_, goals, down) => {
    const arms = make([...goals]);
    const s = stance(kind, down);
    expect(run(arms, s)).toBeLessThan(6);
    arms.forEach((arm, i) => {
      expect(arrived(arm, kind)).toBe(true);
      expect(shownOf(arm, kind)).toBe(1);
      expect(Math.hypot(offsetOf(arm).x, offsetOf(arm).y)).toBeLessThan(0.5);
      const pts = armPoints(arms, i, s, 1);
      const end = pts[pts.length - 1];
      expect([end.x, end.y].map(Math.round)).toEqual([goals[i].x, goals[i].y]);
      // It ends as thick as the line it runs into.
      expect(end.h * 2).toBeCloseTo(feel.line, 0);
      expect(pts[0].h).toBeGreaterThan(end.h);
    });
  });

  it('never rise above the line of the yolk, where the title is typed', () => {
    const arms = make(ROW);
    const s = stance(kind);
    run(arms, s);
    arms.forEach((_, i) => expect(Math.min(...armPoints(arms, i, s, 1).map((p) => p.y))).toBeGreaterThan(C - 8));
  });

  it('go home and are gone', () => {
    const arms = make(ROW);
    const s = stance(kind);
    settleArms(arms, s);
    arms.forEach((arm) => { arm.on = false; });
    expect(run(arms, s)).toBeLessThan(1.5);
    expect(arms.map((arm) => shownOf(arm, kind))).toEqual([0, 0, 0, 0]);
  });

  it('can turn round on the way, without a jump', () => {
    const arms = make(ROW);
    const s = stance(kind);
    for (let i = 0; i < 40; i++) stepArms(arms, s, 1 / 240);
    arms.forEach((arm) => { arm.on = false; });
    const before = arms.map((arm) => ({ ...arm.tip }));
    stepArms(arms, s, 1 / 240);
    arms.forEach((arm, i) => expect(Math.hypot(arm.tip.x - before[i].x, arm.tip.y - before[i].y)).toBeLessThan(12));
    arms.forEach((arm) => { arm.on = true; });
    run(arms, s);
    expect(arms.every((arm) => arrived(arm, kind))).toBe(true);
  });

  it('settled at once, they are where they would have come to rest', () => {
    const s = stance(kind);
    const moved = make(ROW);
    run(moved, s);
    const put = make(ROW);
    settleArms(put, s);
    expect(stepArms(put, s, 1 / 240)).toBeLessThan(3);
    put.forEach((_, i) => {
      const a = armPoints(moved, i, s, 1);
      const b = armPoints(put, i, s, 1);
      a.forEach((p, j) => expect(Math.hypot(p.x - b[j].x, p.y - b[j].y)).toBeLessThan(4));
    });
  });
});

it('an arm waits for its turn', () => {
  const arms = make(ROW.slice(0, 2));
  arms[1].wait = 0.1;
  for (let i = 0; i < 12; i++) stepArms(arms, stance('springy'), 1 / 240);
  expect(arms.map((a) => a.live)).toEqual([true, false]);
  run(arms, stance('springy'));
  expect(arms[1].live).toBe(true);
});

it('works for one arm alone', () => {
  const arms = make(ROW.slice(0, 1));
  KINDS.forEach((kind) => {
    settleArms(arms, stance(kind));
    armPoints(arms, 0, stance(kind), 1).forEach((p) => expect(Number.isFinite(p.x + p.y + p.h)).toBe(true));
  });
});

it('many arms are drawn thinner, so they fit around the yolk', () => {
  expect(weightOf(4, { feel })).toBe(feel.weight);
  expect(weightOf(10, { feel })).toBe(feel.weight / 2);
});
