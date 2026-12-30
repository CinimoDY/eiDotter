import { yolkRadius, YOLK_CENTRE as C } from '../../../utils/yolkGeometry';
import { readFeel } from '../../../utils/yolkPhysics';
import { armPoints, arrived, newArm, offsetOf, settleArms, shownOf, stepArms } from './arms';
import type { Arm, Stance } from './arms';
import { CHARACTERS, hurry, letGo, reachFor } from './serve';
import type { YolkNavCharacter } from './serve';

const DT = 1 / 240;
const stance = (down = false, character: YolkNavCharacter = 'quiet'): Stance => {
  const { hold, ...values } = CHARACTERS[character];
  return { kind: 'letgo', down, hold, feel: { ...readFeel(document.createElement('div')), ...values } };
};
const ROW = [140, 280, 400, 520].map((x) => ({ x, y: 42 }));
const COLUMN = [80, 124, 168, 212].map((y) => ({ x: 79, y }));
const make = (goals: { x: number; y: number }[]): Arm[] => goals.map((goal) => ({ ...newArm(), goal, on: true }));
const step = (arms: Arm[], s: Stance, seconds: number) => { for (let t = 0; t < seconds; t += DT) stepArms(arms, s, DT); };
/** Steps until nothing moves; returns the seconds it took. */
const run = (arms: Arm[], s: Stance) => {
  let t = 0;
  while (t < 12 && stepArms(arms, s, DT) > 2) t += DT;
  return t;
};
const phases = (arms: Arm[]) => arms.map((arm) => arm.phase);
const all = <T>(v: T) => [v, v, v, v];

describe.each([['row', ROW, false], ['column', COLUMN, true]] as const)('arms that serve a %s', (_, goals, down) => {
  it.each(['quiet', 'everyday'] as const)('%s: they put the labels in their places, hold on, and draw back', (character) => {
    const arms = make([...goals]);
    const s = stance(down, character);
    while (!arms.every((arm) => arrived(arm, 'letgo'))) stepArms(arms, s, DT);
    expect(arms.some((arm) => arm.live)).toBe(true);
    expect(run(arms, s)).toBeLessThan(CHARACTERS[character].hold + 1.5);
    expect(phases(arms)).toEqual(all('home'));
    // The labels stay where they are.
    expect(arms.map((arm) => shownOf(arm, 'letgo'))).toEqual(all(1));
    expect(arms.map(offsetOf)).toEqual(all({ x: 0, y: 0 }));
  });

  it('fetch them again, and nothing is left', () => {
    const arms = make([...goals]);
    const s = stance(down);
    settleArms(arms, s);
    arms.forEach((arm) => { arm.on = false; });
    stepArms(arms, s, DT);
    // An arm has to get there first.
    expect(arms.map((arm) => shownOf(arm, 'letgo'))).toEqual(all(1));
    expect(run(arms, s)).toBeLessThan(2);
    expect(arms.map((arm) => shownOf(arm, 'letgo'))).toEqual(all(0));
  });

  it('turn round on the way without a jump', () => {
    const arms = make([...goals]);
    const s = stance(down);
    step(arms, s, 0.15);
    for (const on of [false, true]) {
      arms.forEach((arm) => { arm.on = on; });
      const before = arms.map((arm) => ({ ...arm.tip }));
      stepArms(arms, s, DT);
      arms.forEach((arm, i) => expect(Math.hypot(arm.tip.x - before[i].x, arm.tip.y - before[i].y)).toBeLessThan(12));
      step(arms, s, 0.05);
    }
    run(arms, s);
    expect(arms.map((arm) => shownOf(arm, 'letgo'))).toEqual(all(1));
  });
});

it('quiet never swings past the place', () => {
  const arms = make(ROW.slice(3));
  const s = stance();
  let most = 0;
  while (!arms[0].placed) {
    stepArms(arms, s, DT);
    most = Math.max(most, arms[0].tip.x);
  }
  expect(most).toBeLessThanOrEqual(ROW[3].x + 0.5);
});

it('an arm in a row comes from underneath, and none crosses another', () => {
  const arms = make(ROW);
  arms.forEach((arm) => { arm.keep = true; });
  const s = stance();
  settleArms(arms, s);
  expect(phases(arms)).toEqual(all('holds'));
  const lines = arms.map((_, i) => armPoints(arms, i, s, 1));
  // Outside the yolk and before the end, below the labels' lower edge.
  lines.forEach((pts, i) => pts.filter((p) => p.x > C + yolkRadius() + 40 && p.x < ROW[i].x - 2).forEach((p) => expect(p.y).toBeGreaterThan(ROW[i].y)));
  const yAt = (pts: typeof lines[number], x: number) => pts.reduce((a, p) => (Math.abs(p.x - x) < Math.abs(a.x - x) ? p : a)).y;
  [110, 130].forEach((x) => lines.slice(1).forEach((pts, i) => expect(yAt(pts, x)).toBeGreaterThan(yAt(lines[i], x) - 3)));
});

it('one that is asked for reaches out, stays while it is kept, and lets go', () => {
  const arms = make(ROW);
  const s = stance();
  settleArms(arms, s);
  expect(stepArms(arms, s, DT)).toBe(0);
  arms[2].keep = true;
  reachFor(arms[2], 0.6);
  run(arms, s);
  expect(phases(arms)).toEqual(['home', 'home', 'holds', 'home']);
  arms[2].keep = false;
  letGo(arms[2], 0.1);
  expect(run(arms, s)).toBeLessThan(1);
  expect(phases(arms)).toEqual(all('home'));
});

it('in a hurry everything is in its place at once, also what had not set off', () => {
  const arms = make(ROW);
  arms[3].wait = 0.3;
  const s = stance();
  step(arms, s, 0.1);
  expect(arms.map(hurry)).toEqual(all(true));
  expect(arms.map((arm) => shownOf(arm, 'letgo'))).toEqual(all(1));
  expect(arms.map(hurry)).toEqual(all(false));
  run(arms, s);
  expect(phases(arms)).toEqual(all('home'));
});

it('many arms hang no deeper than a few', () => {
  const many = make(Array.from({ length: 12 }, (_, i) => ({ x: 100 + i * 90, y: 42 })));
  many.forEach((arm) => { arm.keep = true; });
  settleArms(many, stance());
  expect(Math.max(...armPoints(many, 11, stance(), 1).map((p) => p.y))).toBeLessThan(42 + 80);
});
