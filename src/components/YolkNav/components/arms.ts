/**
 * The arms of a YolkNav. Those that serve are in serve.ts. The others stay: one
 * for each label that stands in line with the yolk.
 * An arm is thrown from the yolk's rim to its label, carries it there and ends
 * as the label's outline. Numbers in, numbers out; engine.ts draws them.
 */
import { armShare, clamp, YOLK_CENTRE as C, yolkRadius } from '../../../utils/yolkGeometry';
import {
  cornerPath, curve, inked, newRope, ropePoints, ropeToComb, separate, springOf, springSpeed, stepRope, strandPoints,
} from '../../../utils/yolkPhysics';
import type { Corner, Feel, Inked, Point, Rope, Spring } from '../../../utils/yolkPhysics';
import { servedShare, servingPoints, servingPull, settleServing, stepServing } from './serve';
import type { ServingArms } from './serve';

/** Arms that serve the labels from underneath, or that stay: on springs, as loose ropes, or as ropes that are pulled straight into a comb. */
export type YolkNavArms = ServingArms | 'springy' | 'loose' | 'comb';
export const isServing = (kind: YolkNavArms): kind is ServingArms => kind === 'letgo' || kind === 'approach' || kind === 'stay';

type Body = Point & { vx: number; vy: number };
const still = ({ x, y }: Point): Body => ({ x, y, vx: 0, vy: 0 });
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const speedOf = (b: Body) => Math.hypot(b.vx, b.vy);

export interface Arm {
  /** Wanted, and there. They differ while it opens or closes. */
  on: boolean;
  live: boolean;
  /** Seconds until it starts. */
  wait: number;
  /** Where it belongs: the middle of the line at its label's top left corner. One that serves: the middle of the label's lower edge, or of its left one in a column. */
  goal: Point;
  tip: Body;
  /** Its two handles, which trail after the tip. */
  near: Body;
  far: Body;
  /** The angle it leaves the yolk at, and how fast that turns. */
  a: number;
  turn: number;
  rope: Rope;
  /** How much of the comb's tooth it has become. */
  comb: number;
  /** For arms that serve (serve.ts): whether the label is in its place, where the arm stands, how long it still holds on, whether it is kept out, and how firmly it holds. */
  placed: boolean;
  phase: 'home' | 'out' | 'holds' | 'back';
  left: number;
  keep: boolean;
  grip: number;
}
export const newArm = (): Arm => ({
  on: false, live: false, wait: 0, goal: { x: C, y: C }, tip: still({ x: C, y: C }), near: still({ x: C, y: C }), far: still({ x: C, y: C }), a: 0, turn: 0, rope: [], comb: 0,
  placed: false, phase: 'home', left: 0, keep: false, grip: 0,
});

/** What the arms share. */
export interface Stance {
  kind: YolkNavArms;
  /** The labels stand in a column, not in a row. */
  down: boolean;
  feel: Feel;
  /** One px of the screen; a yolk is 48 here, whatever its size there. Default 1. */
  pixel?: number;
  /** Seconds an arm that serves holds on. */
  hold?: number;
}

const R = yolkRadius();
/** Px a second an arm is thrown at. */
const FLING = 900;
/** The angles arms may leave at: never above the yolk's own line, where the title is typed, nor back past it. */
const LOW = 0.14;
const HIGH = 1.43;
const SPREAD = Math.PI / 6;
const TURN = 12;

const rim = (a: number): Point => ({ x: C + R * Math.cos(a), y: C + R * Math.sin(a) });
/** Where the comb leaves the yolk. */
const stem = (down: boolean) => rim(down ? Math.PI / 2 : 0);
const toothOf = (arm: Arm, down: boolean, to: Point = arm.goal): Corner => cornerPath(stem(down), to, !down, TURN);
const follow = (b: Body, to: Point, spring: Spring, dt: number) => {
  b.vx = springSpeed(b.x, b.vx, to.x, spring, dt);
  b.vy = springSpeed(b.y, b.vy, to.y, spring, dt);
  b.x += b.vx * dt;
  b.y += b.vy * dt;
};

/** The angles the arms want to leave at: towards their labels, apart from each other. */
function angles(arms: Arm[], { kind, down }: Stance): number[] {
  if (kind === 'comb') return arms.map(() => (down ? Math.PI / 2 : 0));
  const gap = Math.min(SPREAD, (HIGH - LOW) / Math.max(1, arms.length - 1));
  const want = separate(arms.map((arm) => {
    const p = arm.live && apart(arm.tip, { x: C, y: C }) > R * 1.6 ? arm.tip : arm.goal;
    return Math.atan2(p.y - C, p.x - C);
  }), gap);
  const up = Math.max(0, LOW - Math.min(...want));
  const back = Math.max(0, Math.max(...want) + up - HIGH);
  return want.map((a) => clamp(a + up - back, LOW, HIGH));
}

/**
 * Where an arm's two handles belong. Between the yolk's line and the labels
 * every arm has its own lane, the nearest label's closest to them, so none
 * crosses another; and the far handle never goes past the yolk's line.
 */
function handles(arm: Arm, i: number, n: number, { down, feel }: Stance): [Point, Point] {
  const root = rim(arm.a);
  const h = apart(arm.tip, root) * 0.35;
  const off = down ? arm.tip.x - C : arm.tip.y - C;
  const back = Math.min(h, Math.max(0, off + (down ? 0 : feel.line)));
  const lane = C + (0.15 + (0.6 * (n - 1 - i)) / Math.max(1, n - 1)) * (down ? arm.goal.x - C : arm.goal.y - C);
  const x = root.x + Math.cos(arm.a) * h;
  const y = root.y + Math.sin(arm.a) * h;
  return down
    ? [{ x: Math.min(x, lane), y }, { x: arm.tip.x - back, y: arm.tip.y }]
    : [{ x, y: Math.min(y, lane) }, { x: arm.tip.x, y: arm.tip.y - back }];
}

/** A loose arm hangs, but in a row no deeper than fits above the labels. */
const slackOf = (arm: Arm, { down, feel }: Stance) => {
  if (down) return feel.slack;
  const length = Math.max(1, apart(arm.goal, rim(arm.a)));
  return Math.min(feel.slack, 1 + (8 / 3) * (((arm.goal.y - C) * 0.35) / length) ** 2);
};

/** Moves the arms on by `dt` seconds. Returns how much moves: below about 2 px a second they are at rest. */
export function stepArms(arms: Arm[], stance: Stance, dt: number): number {
  const { kind, feel } = stance;
  if (isServing(kind)) return stepServing(arms, stance, dt);
  const want = angles(arms, stance);
  let moves = 0;
  arms.forEach((arm, i) => {
    if (!arm.live && !arm.on) return;
    if (arm.wait > 0) {
      arm.wait -= dt;
      moves = Math.max(moves, 9);
      if (!arm.live) return;
    }
    const leaving = !arm.on && arm.wait <= 0;
    if (!arm.live) {
      const root = rim(want[i]);
      const length = Math.max(1, apart(arm.goal, root));
      Object.assign(arm, {
        live: true, a: want[i], turn: 0, comb: 0, near: still(root), far: still(root), rope: newRope(root, root),
        tip: { ...root, vx: ((arm.goal.x - root.x) / length) * FLING, vy: ((arm.goal.y - root.y) / length) * FLING },
      });
    }
    arm.turn = springSpeed(arm.a, arm.turn, want[i], springOf(feel.speed * 0.8, 0.9), dt);
    arm.a += arm.turn * dt;
    const root = rim(arm.a);
    // A short arm swings faster, as a short pendulum does.
    const pace = clamp(Math.sqrt(160 / Math.max(20, apart(arm.goal, root))), 0.6, 1.8);
    follow(arm.tip, leaving ? root : arm.goal, leaving ? springOf(feel.speed * 1.3 * pace, 1) : springOf(feel.speed * pace, feel.damping), dt);
    const [near, far] = handles(arm, i, arms.length, stance);
    const bend = springOf(feel.speed * 0.55, 0.45);
    follow(arm.near, near, bend, dt);
    follow(arm.far, far, bend, dt);
    let own = speedOf(arm.tip) + speedOf(arm.near) + speedOf(arm.far) + Math.abs(arm.turn) * R;
    if (kind === 'loose' || (kind === 'comb' && (leaving || arm.comb < 1))) own += stepRope(arm.rope, root, arm.tip, slackOf(arm, stance), dt);
    if (kind === 'comb') {
      const there = apart(arm.tip, arm.goal) < 8 && speedOf(arm.tip) < 120;
      const goal = !leaving && (there || arm.comb > 0.5) ? 1 : 0;
      arm.comb += (goal - arm.comb) * Math.min(1, dt * 7);
      if (Math.abs(goal - arm.comb) < 0.001) arm.comb = goal;
      else own += 9;
    }
    moves = Math.max(moves, own);
    if (leaving && apart(arm.tip, { x: C, y: C }) < R + 3 && speedOf(arm.tip) < 60) arm.live = false;
    if (leaving) moves = Math.max(moves, 9);
  });
  return moves;
}

/** Puts the arms straight where they would come to rest. */
export function settleArms(arms: Arm[], stance: Stance) {
  if (isServing(stance.kind)) {
    settleServing(arms, stance);
    return;
  }
  arms.forEach((arm) => Object.assign(arm, { wait: 0, live: arm.on, placed: false, phase: 'home', tip: still(arm.goal) }));
  const want = angles(arms, stance);
  arms.forEach((arm, i) => {
    const root = rim(want[i]);
    Object.assign(arm, { a: want[i], turn: 0, comb: 1 });
    const [near, far] = handles(arm, i, arms.length, stance);
    Object.assign(arm, { near: still(near), far: still(far), rope: newRope(root, arm.goal) });
    if (stance.kind === 'loose' && arm.on) for (let n = 0; n < 480; n++) stepRope(arm.rope, root, arm.tip, slackOf(arm, stance), 1 / 120);
  });
}

/** How far an arm is out, 0 to 1: its label grows with the first 70 px of it. */
export function shownOf(arm: Arm, kind: YolkNavArms): number {
  if (isServing(kind)) return servedShare(arm);
  if (!arm.live) return 0;
  const root = rim(arm.a);
  return clamp(apart(arm.tip, root) / clamp(apart(arm.goal, root) * 0.8, 1, 70), 0, 1);
}
/** How hard an arm pulls on the yolk's body, 0 to 1. */
export const pullOf = (arm: Arm, kind: YolkNavArms) => (isServing(kind) ? servingPull(arm) : arm.live ? clamp(apart(arm.tip, rim(arm.a)) / 30, 0, 1) : 0);
/** How far a label is from its place: it rides on the tip. */
export const offsetOf = ({ tip, goal, placed }: Arm): Point => (placed ? { x: 0, y: 0 } : { x: tip.x - goal.x, y: tip.y - goal.y });
/** Whether an arm has brought its label, though it may still swing. */
export const arrived = (arm: Arm, kind: YolkNavArms) => (isServing(kind) ? arm.placed : arm.live && apart(arm.tip, arm.goal) < 12);

/** The arms' weight: many of them share the room around the yolk. */
export const weightOf = (n: number, { feel }: Pick<Stance, 'feel'>) => feel.weight * armShare(n);

/** An arm's points, each with half its width. `weight`: from `weightOf`, more for the arm that is pointed at. */
export function armPoints(arms: Arm[], i: number, stance: Stance, weight: number): Inked[] {
  const { kind, down, feel, pixel = 1 } = stance;
  if (isServing(kind)) return servingPoints(arms, i, stance, weight);
  const arm = arms[i];
  const root = rim(arm.a);
  const tip = feel.line / 2;
  const thick = (pts: Inked[]) => pts.map((p) => ({ ...p, h: Math.max(pixel / 2, p.h * weight) }));
  if (kind === 'springy') return thick(inked([root, ...curve(root, arm.near, arm.far, arm.tip, 34)], tip / weight));
  const rope = inked(ropePoints(arm.rope), tip / weight);
  if (kind === 'loose') return thick(rope);
  const strand = strandPoints(toothOf(arm, down, arm.tip), !down, { k: i, n: arms.length, tip: tip / weight, weight });
  return thick(arm.comb === 1 ? strand : ropeToComb(rope, strand, arm.comb));
}
