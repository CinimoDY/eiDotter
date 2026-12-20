/**
 * How the yolk's parts move and reach: springs in fixed steps, paths that know
 * their length, the arms (springy, as a rope, in a comb), and the fingers of the
 * resting hand on a golden spiral. Numbers in, numbers out: no DOM, no state beyond what a caller holds.
 * The body's outline and the colours are in `yolkGeometry.ts`.
 */
import { BODY, clamp, ease, halfWidth, lerp, W8, wrap } from './yolkGeometry';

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
  /** The arms' spring: swings a second and damping. */
  speed: number;
  damping: number;
  slack: number;
  flow: number;
  /** Px a second the pulse runs at. */
  pulse: number;
  /** What is not an arm (the resting hand, the mini yolk) moves a little slower and calmer. */
  spring: Spring;
}
/** The yolk's tokens as they are at `el`. */
export function readFeel(el: Element): Feel {
  const css = getComputedStyle(el);
  const token = (name: string, fallback: number, least: number, most = Infinity) => {
    const v = parseFloat(css.getPropertyValue(`--effect-web-yolk-${name}`));
    return Number.isFinite(v) ? clamp(v, least, most) : fallback;
  };
  const speed = token('spring-speed', 3.5, 0.2, 20);
  const damping = token('spring-damping', 0.6, 0.1, 4);
  return {
    weight: token('arm-weight', 1.2, 0.1),
    line: token('line', 2, 1),
    speed,
    damping,
    slack: token('slack', 1.1, 1, 2),
    flow: token('flow', BODY.flow, 0, 1),
    pulse: token('pulse-speed', 1400, 100),
    spring: springOf(speed * 0.75, damping * 1.17),
  };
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

/** The body's wobble: movement stirs it up fast, then it calms down slowly. `stir`: 0 to 1. */
export interface Wobble {
  amp: number;
  ph: number;
}
export const createWobble = (): Wobble => ({ amp: 0, ph: 0 });
export function stirWobble(w: Wobble, stir: number, dt: number) {
  w.amp += (stir - w.amp) * (1 - Math.exp(-dt * (stir > w.amp ? 14 : 2.5)));
  w.ph += dt * 9;
}

// ── paths: points that know how far along they are (`s`) ──
export interface Along {
  x: number;
  y: number;
  s: number;
}
export type Point = Omit<Along, 's'>;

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

/** A tooth of the comb: along one axis, round a corner and out to the side. */
export interface Corner {
  pts: Along[];
  length: number;
  /** How far along the corner starts. */
  corner: number;
}
/** `across`: first left or right, then up or down; otherwise the other way about. `turn`: the corner's radius at most. */
export function cornerPath(from: Point, to: Point, across: boolean, turn: number): Corner {
  const [ou, ov, eu, ev] = across ? [from.x, from.y, to.x, to.y] : [from.y, from.x, to.y, to.x];
  const su = Math.sign(eu - ou) || 1;
  const sv = Math.sign(ev - ov) || 1;
  const r = clamp(Math.min((eu - ou) * su, (ev - ov) * sv), 0, turn);
  const xy = (u: number, v: number): Point => (across ? { x: u, y: v } : { x: v, y: u });
  const pts = [xy(ou, ov)];
  const line = (ua: number, va: number, ub: number, vb: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(ub - ua, vb - va) / 5));
    for (let j = 1; j <= n; j++) pts.push(xy(lerp(ua, ub, j / n), lerp(va, vb, j / n)));
  };
  line(ou, ov, eu - su * r, ov);
  const at = pts.length - 1;
  for (let j = 1; j <= 6; j++) {
    const a = ((j / 6) * Math.PI) / 2;
    pts.push(xy(eu - su * r + su * r * Math.sin(a), ov + sv * r * (1 - Math.cos(a))));
  }
  line(eu, ov + sv * r, eu, ev);
  const known = measured(pts);
  return { pts: known, length: Math.max(known[known.length - 1].s, 1), corner: known[at].s };
}

// ── arms: points with half a width `h` and a place in the colour table `c` (0 amber, 1 the arm's own colour) ──
export interface Inked extends Point {
  c: number;
  h: number;
}
/** Thick at the yolk, thinner on the way, and at the tip as thick as the line it runs into. */
export const inked = (pts: Point[], tip: number): Inked[] =>
  pts.map((q, j) => {
    const t = Math.min(1, (j + 0.5) / (pts.length - 1));
    return { ...q, c: t, h: halfWidth(t, tip) };
  });
/** Turns arms that leave too close together apart, until there are `gap` radians between neighbours. */
export function separate(want: number[], gap: number): number[] {
  if (want.length < 2) return want;
  const mean = Math.atan2(want.reduce((s, a) => s + Math.sin(a), 0), want.reduce((s, a) => s + Math.cos(a), 0));
  const order = want.map((a, i) => ({ a: wrap(a - mean), i })).sort((p, q) => p.a - q.a);
  for (let k = 0; k < 12; k++) {
    for (let j = 0; j < order.length - 1; j++) {
      const short = gap - (order[j + 1].a - order[j].a);
      if (short <= 0) continue;
      order[j].a -= short / 2;
      order[j + 1].a += short / 2;
    }
  }
  const out = [...want];
  order.forEach(({ a, i }) => { out[i] = a + mean; });
  return out;
}

/** A loose arm: points that hang between the yolk and the tip. `px`, `py`: where each was a step ago. */
export type Rope = (Point & { px: number; py: number })[];
const ROPE = 12;
export const newRope = (from: Point, to: Point): Rope =>
  Array.from({ length: ROPE }, (_, j) => {
    const x = lerp(from.x, to.x, j / (ROPE - 1));
    const y = lerp(from.y, to.y, j / (ROPE - 1));
    return { x, y, px: x, py: y };
  });
/** Moves a rope on by `dt` seconds. `slack`: its length next to the straight way. Returns how much it moves. */
export function stepRope(rope: Rope, from: Point, to: Point, slack: number, dt: number): number {
  const rest = (slack * Math.max(Math.hypot(to.x - from.x, to.y - from.y), 1)) / (ROPE - 1);
  const keep = 0.985 ** (dt * 120);
  let moves = 0;
  for (const q of rope.slice(1, -1)) {
    const vx = (q.x - q.px) * keep;
    const vy = (q.y - q.py) * keep;
    q.px = q.x;
    q.py = q.y;
    q.x += vx;
    q.y += vy + 500 * dt * dt;
    moves += (Math.hypot(vx, vy) / dt) * 0.2;
  }
  for (let turn = 0; turn < 6; turn++) {
    Object.assign(rope[0], { x: from.x, y: from.y });
    Object.assign(rope[ROPE - 1], { x: to.x, y: to.y });
    for (let j = 0; j < ROPE - 1; j++) {
      const p = rope[j];
      const q = rope[j + 1];
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const far = Math.hypot(dx, dy) || 1e-6;
      const f = (far - rest) / far / 2;
      if (j > 0) {
        p.x += dx * f;
        p.y += dy * f;
      }
      if (j + 1 < ROPE - 1) {
        q.x -= dx * f;
        q.y -= dy * f;
      }
    }
  }
  return moves;
}
/** A smooth line through a rope's points. */
export function ropePoints(rope: Rope): Point[] {
  const last = rope.length - 1;
  const through = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const out: Point[] = [];
  for (let j = 0; j < last; j++) {
    const [p, q, r, s] = [rope[Math.max(j - 1, 0)], rope[j], rope[j + 1], rope[Math.min(j + 2, last)]];
    for (const t of [0, 1 / 3, 2 / 3]) out.push({ x: through(p.x, q.x, r.x, s.x, t), y: through(p.y, q.y, r.y, s.y, t) });
  }
  return [...out, { x: rope[last].x, y: rope[last].y }];
}

/** Half a strand's width in a comb. */
const STRAND = W8.mid / 2;
/**
 * One strand of a comb, along its tooth. The strands lie side by side like
 * fibres in a stem, the first to leave on the side it leaves from, so none
 * crosses another. `k` of `n`: its place, 0 is the first to leave.
 */
export function strandPoints(tooth: Corner, across: boolean, { k, n, tip, weight }: { k: number; n: number; tip: number; weight: number }): Inked[] {
  const start = tooth.pts[0];
  const end = tooth.pts[tooth.pts.length - 1];
  const side = Math.sign(across ? end.y - start.y : end.x - start.x) || 1;
  const lane = side * ((n - 1) / 2 - k) * 2 * STRAND * weight;
  return tooth.pts.map((p) => {
    const past = p.s - tooth.corner;
    // Out of the yolk they fan into their lanes; through the corner each folds back in.
    const f = ease(clamp(p.s / 16, 0, 1)) * (1 - ease(clamp(past / 18, 0, 1)));
    return {
      x: p.x + (across ? 0 : lane * f),
      y: p.y + (across ? lane * f : 0),
      c: p.s / tooth.length,
      h: past <= 0 ? STRAND : lerp(STRAND, tip, ease(past / Math.max(tooth.length - tooth.corner, 1))),
    };
  });
}
/** A rope that is pulled straight into its place in the comb: `m` from 0, all rope, to 1. */
export function ropeToComb(rope: Inked[], strand: Inked[], m: number): Inked[] {
  const e = ease(clamp(m, 0, 1));
  const along = measured(strand);
  const length = along[along.length - 1].s;
  return rope.map((q, j) => {
    const s = (j / (rope.length - 1)) * length;
    let i = 1;
    while (i < along.length - 1 && along[i].s < s) i++;
    const t = clamp((s - along[i - 1].s) / (along[i].s - along[i - 1].s || 1), 0, 1);
    const at = (key: 'x' | 'y' | 'c' | 'h') => lerp(q[key], lerp(strand[i - 1][key], strand[i][key], t), e);
    return { x: at('x'), y: at('y'), c: at('c'), h: at('h') };
  });
}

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
