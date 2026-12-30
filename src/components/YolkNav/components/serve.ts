/**
 * Arms that serve: each brings a label from underneath, puts it in its place,
 * lets go and draws back into the yolk. A label rides on the tip only while it
 * is carried; once it is placed the page's own layout holds it. Numbers in,
 * numbers out; arms.ts chooses between these and the arms that stay.
 */
import { clamp, YOLK_BOX, YOLK_CENTRE as C } from '../../../utils/yolkGeometry';
import { curve, inked, PHI, springOf, springSpeed } from '../../../utils/yolkPhysics';
import type { Inked, Point } from '../../../utils/yolkPhysics';
import type { Arm, Stance } from './arms';

/** `'letgo'`: they draw back. `'approach'`: they are only there when someone comes near. `'stay'`: they stay out. */
export type ServingArms = 'letgo' | 'approach' | 'stay';

/** How much of the yolk's character a menu gets. */
export type YolkNavCharacter = 'minimum' | 'quiet' | 'everyday';
export interface YolkNavValues {
  /** The arms' thickness. */
  weight: number;
  /** Seconds an arm holds on after it has put a label in its place. */
  hold: number;
  /** Swings a second. */
  speed: number;
  /** From 1 on nothing swings past its place. */
  damping: number;
}
const QUIET: YolkNavValues = { weight: 0.74, hold: 0.6, speed: 2.6, damping: 1 };
export const CHARACTERS: Record<YolkNavCharacter, YolkNavValues> = {
  // Nothing moves, so only the thickness of arms that stay counts.
  minimum: QUIET,
  quiet: QUIET,
  everyday: { weight: 0.82, hold: 1.6, speed: 2.6, damping: 0.72 },
};
/** Seconds between two arms that set off, and between the first and the last of many. */
export const staggerOf = (n: number) => Math.min(0.09, 0.45 / Math.max(1, n - 1));

/** How far below its label the nearest arm hangs, how much further each next one does, and the furthest. */
const HANG = 20;
const LANE = 11;
const DEEPEST = 55;
/** Fetching is the answer to a press, so it goes faster than bringing. */
const FETCH = 1.7;
/** Inside the body, so an arm comes out of it. */
const ROOT = YOLK_BOX * 0.27;
/** A small bulge in the body where a drawn-in arm will come out. */
const BULGE = 0.2;

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
/** The angle arm `i` of `n` leaves at. The one that goes furthest leaves lowest, so none crosses another. */
export function angleOf(i: number, n: number, down: boolean): number {
  const [from, to] = down ? [1.05, 1.85] : [0.5, 1.6];
  return n < 2 ? (from + to) / 2 : from + ((to - from) * i) / (n - 1);
}
const rootOf = (a: number): Point => ({ x: C + Math.cos(a) * ROOT, y: C + Math.sin(a) * ROOT });
/** How far below the tip the arm hangs: less while it is short. */
const hangOf = (i: number, n: number, length: number) => (HANG + Math.min(LANE, DEEPEST / Math.max(1, n - 1)) * i) * clamp(length / 90, 0, 1);

/** Whether the label rides on the tip just now. */
const carries = (arm: Arm) => !arm.placed && arm.phase !== 'home';

/** Where an empty tip heads for: it keeps below the row, or beside the column, until it is there. */
function headFor(arm: Arm, i: number, n: number, root: Point, down: boolean): Point {
  const { tip, goal, phase } = arm;
  const end = phase === 'back' ? root : goal;
  if (down) return Math.abs(tip.y - end.y) > 26 ? { x: Math.min(root.x, goal.x - 18), y: end.y } : end;
  return Math.abs(tip.x - end.x) > 26 ? { x: end.x, y: goal.y + hangOf(i, n, apart(goal, root)) * 0.2 } : end;
}

/** What an arm does next, from what is wanted of it. */
function decide(arm: Arm, hold: number, root: Point) {
  if (arm.on === arm.placed) {
    // On its way with a label that is no longer wanted.
    if (!arm.on && arm.phase === 'out') arm.phase = 'back';
    return;
  }
  if (arm.phase === 'home') Object.assign(arm.tip, root, { vx: 0, vy: 0 });
  arm.phase = 'out';
  arm.left = hold;
}

/** Moves the arms on by `dt` seconds. Returns how much moves: below about 2 px a second they are at rest. */
export function stepServing(arms: Arm[], { down, feel, hold = QUIET.hold }: Stance, dt: number): number {
  const n = arms.length;
  let moves = 0;
  arms.forEach((arm, i) => {
    arm.a = angleOf(i, n, down);
    const root = rootOf(arm.a);
    if (arm.wait > 0) {
      arm.wait -= dt;
      moves = Math.max(moves, 9);
    } else decide(arm, hold, root);
    arm.live = arm.phase !== 'home';
    if (!arm.live) return;
    const { tip } = arm;
    const back = arm.phase === 'back';
    const goal = carries(arm) ? (back ? root : arm.goal) : headFor(arm, i, n, root, down);
    const pace = clamp(Math.sqrt(220 / Math.max(60, apart(arm.goal, root))), 0.7, 1.4);
    const spring = springOf(feel.speed * pace * (!arm.on ? FETCH : back ? 1.2 : 1), carries(arm) && !back ? feel.damping : Math.max(0.9, feel.damping));
    tip.vx = springSpeed(tip.x, tip.vx, goal.x, spring, dt);
    tip.vy = springSpeed(tip.y, tip.vy, goal.y, spring, dt);
    tip.x += tip.vx * dt;
    tip.y += tip.vy * dt;
    const near = apart(tip, back ? root : arm.goal);
    const speed = Math.hypot(tip.vx, tip.vy);
    const grips = carries(arm) || (!back && near < 4) ? 1 : 0;
    arm.grip += (grips - arm.grip) * Math.min(1, dt * 14);
    if (Math.abs(grips - arm.grip) < 0.01) arm.grip = grips;
    if (arm.phase === 'out' && arm.placed && !arm.on && near < 6) {
      // It has hold of the label it came to fetch.
      arm.placed = false;
      arm.phase = 'back';
    } else if (arm.phase === 'out' && near < 1.5 && speed < 30) {
      arm.placed = true;
      arm.phase = 'holds';
    } else if (arm.phase === 'holds' && !arm.keep) {
      arm.left -= dt;
      if (arm.left <= 0) arm.phase = 'back';
    } else if (back && near < 4) arm.phase = 'home';
    arm.live = arm.phase !== 'home';
    const rests = arm.phase === 'holds' && arm.keep && arm.grip === grips;
    moves = Math.max(moves, speed, rests ? 0 : 9);
  });
  return moves;
}

/** Every label in its place, or in the yolk. Only the arms that are kept out are there. */
export function settleServing(arms: Arm[], { down }: Stance) {
  arms.forEach((arm, i) => {
    const phase = arm.on && arm.keep ? 'holds' : 'home';
    Object.assign(arm, { wait: 0, left: 0, placed: arm.on, phase, live: phase === 'holds', grip: 1, a: angleOf(i, arms.length, down), tip: { ...arm.goal, vx: 0, vy: 0 } });
  });
}

/** Reach for a label that is in its place already, and hold it for `hold` seconds. */
export function reachFor(arm: Arm, hold: number) {
  if (!arm.on || !arm.placed) return;
  arm.left = hold;
  if (arm.phase === 'holds') return;
  if (arm.phase === 'home') Object.assign(arm.tip, rootOf(arm.a), { vx: 0, vy: 0 });
  arm.phase = 'out';
}
/** Let go of it in `hold` seconds. */
export function letGo(arm: Arm, hold: number) {
  if (!arm.placed || !arm.on) return;
  arm.left = hold;
  if (arm.phase === 'out') arm.phase = 'back';
}
/** The visitor wants to get on: what is being brought is in its place now. Returns whether there was anything. */
export function hurry(arm: Arm): boolean {
  if (!arm.on || arm.placed) return false;
  Object.assign(arm, { placed: true, wait: 0, phase: arm.phase === 'home' ? 'home' : 'back' });
  return true;
}

/** How much of a label shows, 0 to 1: it grows out of the yolk. */
export const servedShare = (arm: Arm) => (arm.placed ? 1 : carries(arm) ? clamp(apart(arm.tip, rootOf(arm.a)) / 80, 0, 1) : 0);
/** How hard an arm pulls on the yolk's body, 0 to 1. */
export const servingPull = (arm: Arm) => {
  const out = arm.live ? clamp(apart(arm.tip, rootOf(arm.a)) / 30, 0, 1) : 0;
  return Math.max(out, arm.placed ? BULGE : 0);
};

/** The arm's points, each with half its width. */
export function servingPoints(arms: Arm[], i: number, { down, feel, pixel = 1 }: Stance, weight: number): Inked[] {
  const { a, tip, grip } = arms[i];
  const root = rootOf(a);
  const length = apart(root, tip);
  const hang = hangOf(i, arms.length, length);
  const [b, c]: [Point, Point] = down
    ? [{ x: root.x, y: tip.y - (tip.y - root.y) / PHI ** 3 }, { x: Math.min(root.x, tip.x - 12), y: tip.y }]
    : [{ x: root.x + 6, y: tip.y + hang }, { x: tip.x, y: tip.y + hang }];
  // To a second row: first straight down beside the first, then under it.
  const knee = { x: root.x, y: tip.y - 14 };
  const run = !down && knee.y - root.y > 40
    ? [...curve(root, { x: root.x, y: root.y + 14 }, { x: knee.x, y: knee.y - 14 }, knee, 20), ...curve(knee, { x: knee.x, y: tip.y + hang }, c, tip, 40)]
    : curve(root, b, c, tip, 40);
  // Where it holds on it spreads a little, as a sucker does.
  return inked([root, ...run], feel.line / 2 / weight).map((p) => ({ ...p, h: Math.max(pixel / 2, p.h * weight) + grip * weight * 5 * Math.exp(-apart(p, tip) / 3) }));
}
