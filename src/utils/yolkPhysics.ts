/**
 * How the yolk's parts move and reach: springs in fixed steps, paths that know
 * their length, a tapered arm, and the fingers of the resting hand on a golden
 * spiral. Numbers in, numbers out: no DOM, no state beyond what a caller holds.
 * The body's outline and the colours are in `yolkGeometry.ts`.
 */
import { clamp, lerp, wrap } from './yolkGeometry';

/** What grows, grows by the golden ratio. */
export const PHI = (1 + Math.sqrt(5)) / 2;

// ── motion ──
export interface Spring {
  k: number;
  c: number;
}
/** A spring from how often it swings a second and how much it is damped (1: no overshoot). */
export function springOf(hz: number, damping = 1): Spring {
  const w = 2 * Math.PI * hz;
  return { k: w * w, c: 2 * damping * w };
}
/** The speed after one step of `dt` seconds. Move by it afterwards (x += v * dt): that order keeps a spring stable. */
export const springSpeed = (x: number, v: number, to: number, { k, c }: Spring, dt: number) => v + (k * (to - x) - c * v) * dt;
/** A value on a spring: where it is, how fast it moves and where it is going. */
export interface Sprung {
  v: number;
  s: number;
  to: number;
}
export const sprung = (v: number, to = v): Sprung => ({ v, s: 0, to });
/** Moves a value on by `dt` seconds. */
export function stepSpring(q: Sprung, spring: Spring, dt: number) {
  q.s = springSpeed(q.v, q.s, q.to, spring, dt);
  q.v += q.s * dt;
}
/** Puts it in its place when it is as good as there. Returns whether it is at rest. */
export function settled(q: Sprung, near = 0.003, slow = 0.05): boolean {
  if (Math.abs(q.v - q.to) > near || Math.abs(q.s) > slow) return false;
  q.v = q.to;
  q.s = 0;
  return true;
}

export interface Feel {
  weight: number;
  line: number;
  spring: Spring;
}
/** The yolk's tokens as they are at `el`. */
export function readFeel(el: Element): Feel {
  const css = getComputedStyle(el);
  const token = (name: string, fallback: number, least: number) => {
    const v = parseFloat(css.getPropertyValue(`--effect-web-yolk-${name}`));
    return Number.isFinite(v) ? Math.max(least, v) : fallback;
  };
  return { weight: token('arm-weight', 1, 0.1), line: token('line', 1, 1), spring: springOf(token('spring-speed', 2.6, 0.2), token('spring-damping', 0.7, 0.1)) };
}

/** Fixed steps, so every screen moves alike. `gap`: the longest pause, in seconds, that is caught up with. */
export function createClock(hz = 240, gap = 0.05) {
  const dt = 1 / hz;
  let last = 0;
  let rest = 0;
  return {
    start(now: number) {
      last = now;
      rest = 0;
    },
    run(now: number, step: (dt: number) => void) {
      rest += Math.min((now - last) / 1000, gap);
      last = now;
      for (; rest >= dt; rest -= dt) step(dt);
    },
  };
}

// ── paths: points that know how far along they are (`s`) ──
export interface Along {
  x: number;
  y: number;
  s: number;
}
type Point = Omit<Along, 's'>;

export function measured(pts: Point[]): Along[] {
  let s = 0;
  return pts.map((p, i) => {
    if (i) s += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y);
    return { ...p, s };
  });
}
/** The place `s` px along. */
export function pointAt(pts: Along[], s: number): Along {
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].s < s) continue;
    const a = pts[i - 1];
    const b = pts[i];
    const t = (s - a.s) / (b.s - a.s || 1);
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s };
  }
  return pts[pts.length - 1];
}
/** `n` points of a cubic curve from `a` by way of `b` and `c` to `d`, without `a` itself. */
export const curve = (a: Point, b: Point, c: Point, d: Point, n = 14): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n;
    const u = 1 - t;
    const mix = (p: number, q: number, r: number, s: number) => u * u * u * p + 3 * u * u * t * q + 3 * u * t * t * r + t * t * t * s;
    return { x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) };
  });

/** The outline of an arm as far out as `reach`. `half(s)`: half its width, `s` px along. */
export function taperPoints(pts: Along[], reach: number, half: (s: number) => number): Point[] {
  const left: Point[] = [];
  const right: Point[] = [];
  for (let i = 0; i < pts.length; i++) {
    const cut = i > 0 && pts[i].s > reach;
    const p = cut ? pointAt(pts, reach) : pts[i];
    const a = i ? pts[i - 1] : p;
    const b = i ? p : pts[1];
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / d;
    const ny = (b.x - a.x) / d;
    const h = half(p.s);
    left.push({ x: p.x + nx * h, y: p.y + ny * h });
    right.unshift({ x: p.x - nx * h, y: p.y - ny * h });
    if (cut) break;
  }
  return [...left, ...right];
}

// ── the hand: fingers on a golden spiral ──
export interface FanEnd {
  x: number;
  y: number;
  /** Its place in the order of length, 0 for the shortest. */
  k: number;
}
/**
 * The ends of `n` fingers around (0, 0), up and to the right, the steepest one
 * longest. `turned`: degrees the fan is turned clockwise. `down`: grown the
 * other way up. Null when two labels would touch.
 */
export function goldenFan(n: number, turned = 0, down = false, { shortest = 88, steepest = 80, apart = 31, pitch = 40 } = {}): FanEnd[] | null {
  const ends = Array.from({ length: n }, (_, i) => {
    const a = ((steepest - turned - i * apart) * Math.PI) / 180;
    const k = down ? i : n - 1 - i;
    const far = shortest * PHI ** ((k * apart) / 90);
    return { x: far * Math.cos(a), y: -far * Math.sin(a), k };
  });
  return ends.every((e, i) => e.x > 14 && (!i || e.y - ends[i - 1].y >= pitch)) ? ends : null;
}
/** One finger. They leave close together around the angle `mid`, spread as they grow, and arrive level. `a`: the angle it leaves at. */
export function fingerPath(from: Point, to: Point, mid: number): { pts: Along[]; a: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const a = mid + wrap(Math.atan2(dy, dx) - mid) / PHI;
  const side = Math.sign(dx);
  const d = Math.hypot(dx, dy) / PHI;
  return {
    a,
    pts: measured([from, ...curve(from, { x: from.x + Math.cos(a) * d, y: from.y + Math.sin(a) * d }, { x: to.x - side * 14, y: to.y }, { x: to.x + side, y: to.y }, 24)]),
  };
}
/** How far finger `k` is out when the hand is out by `t`: the shortest starts first, each next one a golden part later. */
export const fingerReach = (t: number, k: number) => clamp(t * 1.3 - 0.3 * (1 - PHI ** -k), 0, 1);
