/**
 * Morph states for the Yolk. Each morph is a pure
 * function of one progress value 0…1: same progress, same frame. Nothing here
 * reads the clock; the component maps time to progress, the stories map a
 * range input to it, the tests call it directly, and a later pixel mode can
 * render the same frames.
 *
 * Each morph's `caption` describes its behaviour; `source` says whether its
 * timing is the base set (`base`), only the transition is new (`base-new-timing`)
 * or the whole morph is new (`new`).
 */
import {
  clamp,
  EASE_IN,
  EASE_IN_OUT,
  EASE_OUT,
  lerp,
  openBulge,
  W8,
  yolkRadius,
  YOLK_CENTRE,
  YOLK_COLOURS,
} from '../../../utils/yolkGeometry';
import type { Bump, Pull } from '../../../utils/yolkGeometry';

/** An arm in a frame: leaves the yolk's rim at `angle`, `length` px long when grown, grown to `reach` (0…1). */
export interface ArmFrame {
  angle: number;
  length: number;
  reach: number;
  colour: string;
  /**
   * Half-width at the tip. 0.5 where the arm ends on a tag's 1px border
   * (the arm is exactly as thick as the border where it meets the tag);
   * the default tip weight (3.6) for a free stub.
   */
  tip: number;
}

/** The pulse's drop: an ellipse in the tag's colour, running out to amber at the rim. */
export interface DropFrame {
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Rotation in degrees (the drop lies along its path). */
  rot: number;
  opacity: number;
  colour: string;
}

/** A tag's border (outline only), where an arm or the pulse starts. */
export interface TagFrame {
  x: number;
  y: number;
  w: number;
  h: number;
  colour: string;
}

/** Everything the yolk shows at one moment. Coordinates in the 48 × 48 node box (centre 24, 24); may reach beyond it. */
export interface YolkFrame {
  pulls: Pull[];
  bumps: Bump[];
  wobble: { amp: number; ph: number } | null;
  /** Body swell (`1 + (swell − 1) × 0.45`). */
  bodyScale: number;
  /** Dome swell (`swell`). */
  domeScale: number;
  tint: { colour: string; opacity: number } | null;
  arms: ArmFrame[];
  drops: DropFrame[];
  tags: TagFrame[];
}

export type MorphId =
  | 'rest'
  | 'lean'
  | 'bulge'
  | 'pulse'
  | 'swell'
  | 'grow'
  | 'breathe'
  | 'orbit'
  | 'reach';

export interface MorphParams {
  /** Tag colours for arms, drop and tint (hex, or any CSS colour). Default: cyan. */
  colours?: string[];
  /** How many arms grow (`grow`). Default: the number of colours. */
  armCount?: number;
}

export interface Morph {
  id: MorphId;
  title: string;
  /** `base`: the base behaviour and timing. `base-new-timing`: the base state with a new transition. `new`: a new behaviour. */
  source: 'base' | 'base-new-timing' | 'new';
  caption: string;
  /** Seconds for progress 0 → 1 at normal speed. 0 = a still state. */
  duration: number;
  /** Plays on a loop (the idle states). */
  loop: boolean;
  /** The progress of the still frame (reduced motion, `animated={false}`). */
  still: number;
  /** A fixed view for every frame, so a strip does not jump: [x, y, w, h] in node-box units. */
  viewBox: [number, number, number, number];
  frame: (p: number, params?: MorphParams) => YolkFrame;
}

const R = yolkRadius();
const C = YOLK_CENTRE;
const AMBER = YOLK_COLOURS.body;
export const DEFAULT_TAG = '#55ffff';

/** Pulse and growth dials: pulse 1400 px/s, size 6, swell 1.35, growth 900 px/s. */
export const BASE_TIMING = { pulseSpeed: 1400, pulseSize: 6, swell: 1.35, growSpeed: 900 } as const;
/** Arm springs: open 3.5 Hz / 0.6, close 4.5 Hz / 1, fling 900 px/s, short arms faster 0.5. */
export const SPRING = { freq: 3.5, zeta: 0.6, freqC: 4.5, zetaC: 1, fling: 900, lenExp: 0.5, wobble: 0.5 } as const;
/** First tag's near border from the yolk's centre: R + 34, the Rhizomorph's node gap. */
export const TAG_X = 24 + 30;
/** A Tag `lg` is 32px tall. */
const TAG_H = 32;
/** Length of a free arm stub beyond the rim (long enough for the taper to read as an arm). */
export const STUB = 56;

const base = (): YolkFrame => ({
  pulls: [],
  bumps: [],
  wobble: null,
  bodyScale: 1,
  domeScale: 1,
  tint: null,
  arms: [],
  drops: [],
  tags: [],
});

const colourOf = (params: MorphParams | undefined, i = 0) => {
  const c = params?.colours?.length ? params.colours : [DEFAULT_TAG];
  return c[i % c.length];
};

/** An arm's pull on the body: strength = reach / 30. */
const pullFor = (angle: number, reachPx: number): Pull => ({ a: angle, k: clamp(reachPx / 30, 0, 1) });

/** The trunk to the first tag, as the Rhizomorph draws its row (one arm at 0°, from the rim to the tag's border). */
const trunk = (reach: number, colour: string): ArmFrame => ({ angle: 0, length: TAG_X - R, reach, colour, tip: 0.5 });
const tagAt = (colour: string): TagFrame => ({ x: C + TAG_X, y: C - TAG_H / 2, w: 44, h: TAG_H, colour });

/** Three keyframes 1 → k → 1 under an overall ease-out (as a Web Animations swell). */
function swellCurve(t: number, dur: number, k: number): number {
  if (t <= 0 || t >= dur) return 1;
  const w = EASE_OUT(t / dur);
  return w < 0.5 ? lerp(1, k, w * 2) : lerp(k, 1, (w - 0.5) * 2);
}

// ── the pulse ───────────────────────
const RUN = TAG_X;
const FORM = 0.14;
const TRAVEL = Math.max(0.05, RUN / BASE_TIMING.pulseSpeed);
const MELT = 0.18;
const D = FORM + TRAVEL + MELT;
/** When the drop reaches the yolk (`(form + travel) * 1000 - 30` ms). */
const HIT = FORM + TRAVEL - 0.03;
const SWELL_DUR = 0.34;
const TINT_DUR = 0.46;
const PULSE_END = HIT + TINT_DUR;

/** The drop at time t (s) since the press: sliver, drop, stretch, melt. */
function dropAt(t: number, colour: string): DropFrame | null {
  if (t < 0 || t >= D) return null;
  const rx = BASE_TIMING.pulseSize * 1.8;
  const ry = BASE_TIMING.pulseSize;
  const k1 = FORM / D;
  const k2 = (FORM + TRAVEL) / D;
  const u = t / D;
  let tx: number, sx: number, sy: number, op: number;
  if (u < k1) {
    const e = EASE_OUT(u / k1);
    tx = 0;
    sx = lerp(1.5 / rx, 1, e);
    sy = lerp(TAG_H / 2 / ry, 1, e);
    op = 1;
  } else if (u < k2) {
    const e = EASE_IN((u - k1) / (k2 - k1));
    tx = lerp(0, -RUN, e);
    sx = lerp(1, 1.45, e);
    sy = lerp(1, 0.85, e);
    op = 1;
  } else {
    const e = EASE_OUT((u - k2) / (1 - k2));
    tx = -RUN;
    sx = lerp(1.45, 2.4, e);
    sy = lerp(0.85, 2.4, e);
    op = lerp(1, 0, e);
  }
  return { x: C + RUN + tx, y: C, rx: rx * sx, ry: ry * sy, rot: 0, opacity: op, colour };
}

function arrival(f: YolkFrame, t: number, colour: string) {
  f.domeScale = swellCurve(t, SWELL_DUR, BASE_TIMING.swell);
  f.bodyScale = swellCurve(t, SWELL_DUR, 1 + (BASE_TIMING.swell - 1) * 0.45);
  if (t > 0 && t < TINT_DUR) {
    const w = EASE_OUT(t / TINT_DUR);
    const o = w < 0.5 ? lerp(0, 0.85, w * 2) : lerp(0.85, 0, (w - 0.5) * 2);
    f.tint = { colour, opacity: o };
  }
}

// ── springs, simulated at a fixed step ──
const STEP = 1 / 120;

interface ArmSim {
  /** Growth 0…1 over time, per arm. */
  g: number[][];
  /** The body's wobble amplitude and phase over time. */
  amp: number[];
  ph: number[];
}

/**
 * Simulate arms growing (and optionally pulled back) with a
 * trunk-and-branch spring: the tip advances along its path and cannot
 * overshoot it. `phases` give the target (1 open, 0 closed) from a time on.
 */
function simulate(lengths: number[], launch: number[], seconds: number, phases: Array<{ at: number; target: 0 | 1 }>): ArmSim {
  const n = lengths.length;
  const g = lengths.map(() => 0);
  const gv = lengths.map(() => 0);
  const live = lengths.map(() => false);
  const out: ArmSim = { g: lengths.map(() => [] as number[]), amp: [], ph: [] };
  let amp = 0;
  let ph = 0;
  const steps = Math.ceil(seconds / STEP);
  for (let s = 0; s <= steps; s++) {
    const time = s * STEP;
    const phase = [...phases].reverse().find((p) => time >= p.at) ?? phases[0];
    const closing = phase.target === 0;
    let energy = 0;
    for (let i = 0; i < n; i++) {
      const full = lengths[i];
      const f = (closing ? SPRING.freqC : SPRING.freq) * clamp(Math.pow(160 / Math.max(full, 20), SPRING.lenExp), 0.6, 1.8);
      const k = Math.pow(2 * Math.PI * f, 2);
      const c = 2 * (closing ? SPRING.zetaC : SPRING.zeta) * Math.sqrt(k);
      if (!live[i]) {
        if (time >= launch[i] && !closing) {
          live[i] = true;
          g[i] = 0;
          gv[i] = SPRING.fling / Math.max(full, 1);
        }
      } else {
        gv[i] += (-k * (g[i] - phase.target) - c * gv[i]) * STEP;
        g[i] += gv[i] * STEP;
        if (g[i] > 1) {
          g[i] = 1;
          gv[i] = Math.min(gv[i], 0);
        }
        if (g[i] < 0) {
          g[i] = 0;
          gv[i] = Math.max(gv[i], 0);
        }
        energy += Math.abs(gv[i] * full);
      }
      out.g[i].push(g[i]);
    }
    // The body's wobble: stirred by whatever moves, then it dies away.
    const wt = clamp(energy / 600, 0, 1) * SPRING.wobble;
    amp += (wt - amp) * Math.min(1, STEP * (wt > amp ? 12 : 2.2));
    ph += STEP * 10;
    out.amp.push(amp);
    out.ph.push(ph);
  }
  return out;
}

const sims = new Map<string, ArmSim>();
function simFor(key: string, make: () => ArmSim): ArmSim {
  let s = sims.get(key);
  if (!s) {
    s = make();
    sims.set(key, s);
  }
  return s;
}
const sample = (arr: number[], t: number) => arr[clamp(Math.round(t / STEP), 0, arr.length - 1)];

/** Arc layout: arms fan from 6° to 84°, one arm at 45°. */
export const arcAngle = (i: number, n: number) => ((6 + 78 * (n === 1 ? 0.5 : i / (n - 1))) * Math.PI) / 180;

const GROW_SECONDS = 0.8;
const REACH_PERIOD = 2.8;
const ORBIT_PERIOD = 2.4;
const BREATHE_PERIOD = 4.3;

const stageRow: [number, number, number, number] = [0, -4, TAG_X + 24 + 44 + 4, 56];
const stageArc: [number, number, number, number] = [0, 0, 24 + R + STUB + 10, 24 + R + STUB + 10];

export const MORPHS: Record<MorphId, Morph> = {
  rest: {
    id: 'rest',
    title: 'Resting',
    source: 'base',
    caption:
      'The yolk at rest: the blob body (radius R × 0.78, runny 0.15), the firm yolk with its two-circle gradient and the shine. No arm, so no pull.',
    duration: 0,
    loop: false,
    still: 0,
    viewBox: [0, 0, 48, 48],
    frame: () => base(),
  },
  lean: {
    id: 'lean',
    title: 'Leaning toward a line',
    source: 'base',
    caption:
      'A line grows out of the yolk to the first tag at 900 px/s; the body leans into it, the pull growing with the line\'s reach (reach / 30). The line holds amber, then runs into the tag\'s colour (OKLab).',
    duration: (TAG_X - R) / BASE_TIMING.growSpeed,
    loop: false,
    still: 1,
    viewBox: stageRow,
    frame: (p, params) => {
      const f = base();
      const colour = colourOf(params);
      f.arms.push(trunk(p, colour));
      f.pulls.push(pullFor(0, p * (TAG_X - R)));
      f.tags.push(tagAt(colour));
      return f;
    },
  },
  bulge: {
    id: 'bulge',
    title: 'Bulging when a level opens',
    source: 'base-new-timing',
    caption:
      'The body bulges down when a section opens (R × 0.35 at 90°), on top of the lean into the trunk. The bulge is eased in over the swell time (340 ms, ease-out).',
    duration: SWELL_DUR,
    loop: false,
    still: 1,
    viewBox: stageRow,
    frame: (p, params) => {
      const f = base();
      const colour = colourOf(params);
      f.arms.push(trunk(1, colour));
      f.pulls.push(pullFor(0, TAG_X - R));
      f.bumps.push(openBulge(R, EASE_OUT(clamp(p, 0, 1))));
      f.tags.push(tagAt(colour));
      return f;
    },
  },
  pulse: {
    id: 'pulse',
    title: 'The pulse arriving',
    source: 'base',
    caption:
      'Press a tag: a sliver the height of its border gathers into a drop (140 ms), runs to the yolk at 1400 px/s stretched by its speed, and melts in (180 ms) while the yolk swells (dome 1.35, body 1.16, 340 ms) and takes the tag\'s colour for a moment (0.85, 460 ms).',
    duration: PULSE_END,
    loop: false,
    still: (HIT + SWELL_DUR / 2) / PULSE_END,
    viewBox: stageRow,
    frame: (p, params) => {
      const f = base();
      const colour = colourOf(params);
      const t = p * PULSE_END;
      f.arms.push(trunk(1, colour));
      f.pulls.push(pullFor(0, TAG_X - R));
      f.tags.push(tagAt(colour));
      const d = dropAt(t, colour);
      if (d) f.drops.push(d);
      arrival(f, t - HIT, colour);
      return f;
    },
  },
  swell: {
    id: 'swell',
    title: 'Swell and tint',
    source: 'base',
    caption:
      'The arrival alone: the dome swells to 1.35 and the body to 1.16 over 340 ms; the tint (R × 0.62) rises to 0.85 and fades over 460 ms, both ease-out, both scaled about their own centre.',
    duration: TINT_DUR,
    loop: false,
    still: SWELL_DUR / 2 / TINT_DUR,
    viewBox: [-4, -4, 56, 56],
    frame: (p, params) => {
      const f = base();
      arrival(f, p * TINT_DUR, colourOf(params));
      return f;
    },
  },
  grow: {
    id: 'grow',
    title: 'Growing arms',
    source: 'base',
    caption:
      'Arms leave the yolk one after another (45 ms apart) and grow along their path on a spring (3.5 Hz, damping 0.6, short arms faster). Each pulls the body into a neck as it grows (reach / 30) and stirs a wobble that dies away. Each holds amber for 35% of its length, then runs into its tag\'s colour (OKLab). Angles from the arc layout (6° to 84°).',
    duration: GROW_SECONDS,
    loop: false,
    still: 1,
    viewBox: stageArc,
    frame: (p, params) => {
      const f = base();
      const n = params?.armCount ?? params?.colours?.length ?? 1;
      const sim = simFor(`grow-${n}`, () =>
        simulate(
          Array.from({ length: n }, () => STUB),
          Array.from({ length: n }, (_, i) => i * 0.045),
          GROW_SECONDS,
          [{ at: 0, target: 1 }],
        ),
      );
      const t = p * GROW_SECONDS;
      for (let i = 0; i < n; i++) {
        const g = p >= 1 ? 1 : sample(sim.g[i], t);
        const a = arcAngle(i, n);
        f.arms.push({ angle: a, length: STUB, reach: g, colour: colourOf(params, i), tip: W8.tip });
        f.pulls.push(pullFor(a, g * STUB));
      }
      const amp = p >= 1 ? 0 : sample(sim.amp, t);
      if (amp > 0.002) f.wobble = { amp, ph: sample(sim.ph, t) };
      return f;
    },
  },
  breathe: {
    id: 'breathe',
    title: 'Idle: breathing',
    source: 'new',
    caption:
      'A loading loop: the swell, slowed and small. Dome to 1.06, body to 1.027 (the 0.45 body-to-dome ratio), one breath every 4.3 s (the period of the current Mark\'s breath), eased in and out.',
    duration: BREATHE_PERIOD,
    loop: true,
    still: 0,
    viewBox: [-2, -2, 52, 52],
    frame: (p) => {
      const f = base();
      const w = EASE_IN_OUT(p < 0.5 ? p * 2 : (1 - p) * 2);
      f.domeScale = 1 + 0.06 * w;
      f.bodyScale = 1 + 0.06 * 0.45 * w;
      return f;
    },
  },
  orbit: {
    id: 'orbit',
    title: 'Idle: the pulse circling in',
    source: 'new',
    caption:
      'A loading loop: the pulse\'s drop forms out of nothing as a sliver, circles the yolk once while it spirals in, lying along its path and stretched by its speed, then melts in with the swell and tint. 2.4 s a round.',
    duration: ORBIT_PERIOD,
    loop: true,
    still: 0.3,
    viewBox: [-14, -14, 76, 76],
    frame: (p, params) => {
      const f = base();
      const colour = colourOf(params);
      const t = p * ORBIT_PERIOD;
      const form = FORM;
      const travel = 1.1;
      const rx = BASE_TIMING.pulseSize * 1.8;
      const ry = BASE_TIMING.pulseSize;
      const r0 = R + 14;
      const start = -Math.PI / 2;
      if (t < form + travel + MELT) {
        let rho: number, ang: number, sx: number, sy: number, op: number;
        if (t < form) {
          const e = EASE_OUT(t / form);
          rho = r0;
          ang = start;
          sx = lerp(1.5 / rx, 1, e);
          sy = lerp(0.2, 1, e);
          op = 1;
        } else if (t < form + travel) {
          const e = EASE_IN((t - form) / travel);
          rho = lerp(r0, 0, e);
          ang = start + e * Math.PI * 2;
          sx = lerp(1, 1.45, e);
          sy = lerp(1, 0.85, e);
          op = 1;
        } else {
          const e = EASE_OUT((t - form - travel) / MELT);
          rho = 0;
          ang = start + Math.PI * 2;
          sx = lerp(1.45, 2.4, e);
          sy = lerp(0.85, 2.4, e);
          op = lerp(1, 0, e);
        }
        f.drops.push({
          x: C + rho * Math.cos(ang),
          y: C + rho * Math.sin(ang),
          rx: rx * sx,
          ry: ry * sy,
          rot: ((ang + Math.PI / 2) * 180) / Math.PI,
          opacity: op,
          colour,
        });
      }
      arrival(f, t - (form + travel - 0.03), colour);
      return f;
    },
  },
  reach: {
    id: 'reach',
    title: 'Idle: an arm reaching out and back',
    source: 'new',
    caption:
      'A loading loop: one arm is flung out on the open spring (3.5 Hz, 0.6) and pulled back on its close spring (4.5 Hz, critically damped, so nothing bounces inside the yolk), pulling the body after it. 2.8 s a round.',
    duration: REACH_PERIOD,
    loop: true,
    still: 0.4,
    viewBox: stageArc,
    frame: (p, params) => {
      const f = base();
      const sim = simFor('reach', () =>
        simulate([STUB], [0], REACH_PERIOD, [
          { at: 0, target: 1 },
          { at: 1.4, target: 0 },
        ]),
      );
      const t = p * REACH_PERIOD;
      const g = sample(sim.g[0], t);
      const a = arcAngle(0, 1);
      f.arms.push({ angle: a, length: STUB, reach: g, colour: colourOf(params), tip: W8.tip });
      f.pulls.push(pullFor(a, g * STUB));
      const amp = sample(sim.amp, t);
      if (amp > 0.002) f.wobble = { amp, ph: sample(sim.ph, t) };
      return f;
    },
  },
};

export const MORPH_IDS = Object.keys(MORPHS) as MorphId[];

/** The still frame of a morph (reduced motion). */
export const stillFrame = (id: MorphId, params?: MorphParams) => MORPHS[id].frame(MORPHS[id].still, params);

/** The frames of a strip: `n` evenly spaced progress values from 0 to 1. */
export const stripProgress = (n = 8) => Array.from({ length: n }, (_, i) => (n === 1 ? 0 : i / (n - 1)));

export { AMBER as YOLK_AMBER };
