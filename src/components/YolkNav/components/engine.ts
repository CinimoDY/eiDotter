/**
 * Everything in a YolkNav that moves. No React: it is given the nav's elements
 * and changes their attributes, styles and one canvas.
 *
 * Four things move on their own: the yolk's pose, the menu, the title and the
 * hand. Each has a token; a new move takes the token and the old one stops.
 * Every move starts from the current value, so any of them can be interrupted
 * at any time and nothing jumps.
 */
import { armLut, clamp, halfWidth, HOLD, lerp, LUT_N, membranePoints, mixOklab, YOLK_BOX, YOLK_CENTRE as C, yolkRadius } from '../../../utils/yolkGeometry';
import { createRest } from '../../../utils/rest';
import { createClock, createWobble, inked, PHI, readFeel, settled, springOf, sprung, stepSpring, stirWobble } from '../../../utils/yolkPhysics';
import type { Inked, Sprung } from '../../../utils/yolkPhysics';
import { armPoints, arrived, isServing, newArm, offsetOf, pullOf, settleArms, shownOf, stepArms, weightOf } from './arms';
import type { Arm, Stance, YolkNavArms } from './arms';
import { createMini } from './mini';
import { armLines, comb, frameOf, INDENT, lengthOf, line, STRAND } from './geometry';
import { createFrames } from './frames';
import type { ArmLines, Edges, Frame, Pt } from './geometry';
import { CALM, dropAt, hitAt, SWELL, swellAt } from './pulse';
import { CHARACTERS, hurry, letGo, reachFor, staggerOf } from './serve';
import type { YolkNavCharacter, YolkNavValues } from './serve';
import { createShapes } from './shapes';
import type { Shape } from './shapes';
import { copyOfTitle } from './titleCopy';

export type YolkNavOrientation = 'horizontal' | 'vertical';
/**
 * What the yolk's arm becomes around the page. `'corner'`: a frame with the
 * yolk as its corner, the menu and the content inside (round the content only
 * beside a vertical menu). `'content'`: a frame round the content, held by the
 * current label. `'line'`: only the content's top or left edge. `'none'`: the
 * arms end at their labels.
 */
export type YolkNavFrame = 'corner' | 'content' | 'line' | 'none';
/** What the yolk can do on its own. */
export type YolkAct = 'look' | 'sunglasses' | 'sun' | 'walk';

/** Why the menu moved: a press on the yolk, the mouse on the yolk or the title, the page's `setOpen`, or the yolk by itself. */
export type YolkOpenReason = 'press' | 'hover' | 'page' | 'auto';

/** The yolk's pose while a page places it. Everything is 0 (off) to 1 unless noted. */
export interface YolkPose {
  eyes?: number;
  /** Where it looks: -1 (left, up) to 1 (right, down). */
  look?: { x: number; y: number };
  sunglasses?: number;
  sun?: number;
  legs?: number;
  /** The walk's phase in radians; one step of one leg is π. */
  step?: number;
  moonwalk?: number;
  /** Lean, in degrees. */
  turn?: number;
  /** The block with the prompt. */
  prompt?: number;
}

/** Where a page draws the yolk. Its button and the start of the arms stay in the header. */
export interface YolkPlace {
  /** Px from its place in the header. */
  x: number;
  y: number;
  /** Size, 1 = its size in the header. Default 1. */
  scale?: number;
  pose?: YolkPose;
}

/**
 * What happens to the items beside an opened one: they stay as they are, their
 * arms fade, they leave until it is closed, or the opened item's arm gets
 * heavier and theirs thinner.
 */
export type YolkNavNeighbours = 'stay' | 'fade' | 'leave' | 'reinforce';

/** Beside an opened item: how bright a label and its arm are, and how heavy the arm. */
export interface Look { label: number; arm: number; weight: number }
const PLAIN: Look = { label: 1, arm: 1, weight: 1 };

export interface EngineOptions {
  root: HTMLElement;
  orientation: YolkNavOrientation;
  arms: YolkNavArms;
  character: YolkNavCharacter;
  values: Partial<YolkNavValues>;
  /** A press on the yolk leads back, for as long as the menu is open. */
  back: boolean;
  onBack: () => void;
  frame: YolkNavFrame;
  neighbours: YolkNavNeighbours;
  pulse: boolean;
  defaultOpen: boolean;
  animateTitle: boolean;
  reducedMotion: boolean;
  lively: boolean;
  /** The current page, as in the items. `data-current` marks the label it is shown on. */
  current: string | undefined;
  /** The site's landing page: no frame, the menu below the site's name. */
  landing: boolean;
  title: () => HTMLElement | null;
  content: () => HTMLElement | null;
  readingMark: boolean;
  onOpen: (open: boolean, reason: YolkOpenReason) => void;
  /** On a phone, or without motion, there are other options. */
  onMode: (compact: boolean, still: boolean) => void;
  onOrientation: (next: YolkNavOrientation) => void;
}

export type YolkEngine = ReturnType<typeof createEngine>;
/** The engine of a nav's root element, for tests and stories. */
export const engines = new WeakMap<Element, { state: () => ReturnType<YolkEngine['state']> }>();

/** Below this the menu is always vertical and starts closed. YolkNav.css has the same number. */
export const COMPACT = '(max-width: 719px)';

const REST = { block: 0, sx: 1, sy: 1, rot: 0, dx: 0, eye: 0, lx: 0, ly: 0, gl: 0, ray: 0, leg: 0, step: 0, moon: 0, round: 0 };
type Pose = typeof REST;
const HOME = { x: 0, y: 0, k: 1 };
type Placed = Pose & typeof HOME;
const PROMPT = { w: 66, h: 34 };
/** Px the walking yolk moves per radian, so the standing foot stays put. */
const STRIDE = (5.5 * 2) / Math.PI;
const R = yolkRadius();
/** How near the mouse comes to a label before an arm of `approach` answers, px. */
const NEAR = 40;
/** Set once the yolk has typed a title in this browser tab. */
const TYPED = 'eidotter:yolk-typed';
/** Ms between two frames while it only breathes: about 20 a second. Its outline moves less than a pixel a second then, and every frame takes time from the page. */
const BREATH_GAP = 40;

class Stop extends Error {}
const ignore = (e: unknown) => {
  if (!(e instanceof Stop)) throw e;
};
const soft = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Slow at both ends with no hurry in the middle. */
const glide = (t: number) => 0.5 - Math.cos(Math.PI * t) / 2;

const placedPose = ({ x, y, scale = 1, pose = {} }: YolkPlace): Placed => ({
  ...REST, x, y, k: scale,
  eye: pose.eyes ?? 0, lx: pose.look?.x ?? 0, ly: pose.look?.y ?? 0, gl: pose.sunglasses ?? 0, ray: pose.sun ?? 0, round: pose.sun ?? 0,
  leg: pose.legs ?? 0, step: pose.step ?? 0, moon: pose.moonwalk ?? 0, rot: pose.turn ?? 0, block: pose.prompt ?? 0,
});

export function createEngine(o: EngineOptions) {
  const { root } = o;
  const doc = root.ownerDocument;
  const win = doc.defaultView!;
  const part = <T extends Element>(name: string) => root.querySelector(`[data-part="${name}"]`) as T;
  const button = part<HTMLButtonElement>('button');
  const svg = part<SVGSVGElement>('yolk');
  const body = part<SVGPathElement>('body');
  const figure = part<SVGGElement>('figure');
  const face = part<SVGGElement>('face');
  const shineEl = part<SVGCircleElement>('shine');
  const eyes = [...part('eyes').children];
  const dome = part<SVGGElement>('dome');
  const tint = part<SVGCircleElement>('tint');
  const glasses = part<SVGGElement>('glasses');
  const rays = part<SVGGElement>('rays');
  const rayEls = [...rays.children];
  const legs = part<SVGGElement>('legs');
  const legEls = [...legs.children];
  const prompt = part<SVGTextElement>('prompt');
  const nav = part<HTMLElement>('nav');
  const list = part<HTMLElement>('list');
  const handBox = part<HTMLElement>('hand');
  const edgeEl = part<HTMLElement>('edge');
  const frameEl = part<SVGSVGElement>('frame');
  const frameRect = frameEl.firstElementChild as SVGRectElement;
  /** The same outline in the colour that takes the frame over after a pulse. */
  const frameOver = frameEl.lastElementChild as SVGRectElement;
  const canvas = part<HTMLCanvasElement>('lines');
  const ctx = canvas.getContext('2d');

  const motion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = win.matchMedia(COMPACT);
  const off = new AbortController();
  const on = (t: EventTarget, names: string, f: (e: never) => void, more: AddEventListenerOptions = {}) =>
    names.split(' ').forEach((n) => t.addEventListener(n, f as EventListener, { ...more, signal: off.signal }));

  // ── state ──
  let { orientation, lively, readingMark, arms: kind, frame: framing, neighbours, pulse: pulses, current: pageHref, landing } = o;
  /** Index of the marked label, -1 for none. */
  let current = -1;
  let reduced = o.reducedMotion;
  let { character, values, back } = o;
  const serving = () => isServing(kind);
  const still = () => reduced || motion.matches || character === 'minimum';
  const compact = () => narrow.matches;
  const vertical = () => compact() || landing || orientation === 'vertical';
  const p: Pose = { ...REST };
  /** Where a page has put the yolk, on top of its place in the header. */
  const away = { ...HOME };
  let placed: Placed | null = null;
  let calledAt = -Infinity;
  const lag: Partial<Record<keyof Placed, number>> = {};
  let lagLeft = 0;
  /** Where the menu is heading, and where the visitor wants it. They differ while the yolk uses the space. */
  let open = false;
  /** The landing page is its menu, so there it is always open at first. */
  const opens = () => landing || (o.defaultOpen && !compact());
  let wanted = opens();
  let reason: YolkOpenReason = 'auto';
  let started = false;
  let playing = false;
  let switching = false;
  let walking = false;
  /** It is doing something, so it is itself. */
  let acting = false;
  /** The layout asked for last; `orientation` follows once the old menu has closed. */
  let asked = orientation;
  /** A page can place the yolk before it has started. */
  let early: YolkPlace | null = null;
  let onScreen = true;
  let alone = 0;
  /** How much it breathes: 1 at rest, 0 once it has fallen still. */
  let life = 1;

  // ── time ──
  type Channel = 'pose' | 'menu' | 'title' | 'hand' | 'lag' | 'frame';
  const tok: Record<Channel, number> = { pose: 0, menu: 0, title: 0, hand: 0, lag: 0, frame: 0 };
  const nextFrame = createFrames(win);
  let awake = false;
  let running = 0;
  const run = (ch: Channel, mine: number, dur: number, f: (t: number) => void) =>
    new Promise<void>((ok, no) => {
      const len = still() ? 0 : dur;
      const t0 = win.performance.now();
      running++;
      const tick = (now: number) => {
        if (mine !== tok[ch]) {
          running--;
          no(new Stop());
          return;
        }
        const t = len ? clamp((now - t0) / len, 0, 1) : 1;
        f(t);
        if (t < 1) nextFrame(tick);
        else {
          running--;
          ok();
        }
      };
      nextFrame(tick);
      wake();
    });
  /** Waits for something that has no fixed length. */
  const until = (ch: Channel, mine: number, done: () => boolean) =>
    new Promise<void>((ok, no) => {
      running++;
      const tick = () => {
        if (mine === tok[ch] && !done()) {
          nextFrame(tick);
          return;
        }
        running--;
        if (mine === tok[ch]) ok();
        else no(new Stop());
      };
      nextFrame(tick);
      wake();
    });
  const to = (want: Partial<Pose>, dur: number, m: number) => {
    const from = { ...p };
    return run('pose', m, dur, (t) => {
      for (const k of Object.keys(want) as (keyof Pose)[]) p[k] = lerp(from[k], want[k]!, soft(t));
    });
  };
  const wait = (n: number, m: number) => run('pose', m, n, () => {});
  const blink = async (m: number) => {
    await to({ eye: 0.08 }, 90, m);
    await to({ eye: 1 }, 130, m);
  };

  const restLife = () => (still() || !onScreen || (alone >= 3 && !lively) ? 0 : 1);
  let nap = 0;
  /** Draw the next frame, and go on for as long as something moves. */
  function wake() {
    win.clearTimeout(nap);
    nap = 0;
    if (awake || off.signal.aborted) return;
    awake = true;
    nextFrame(tick);
  }
  function tick(now: number) {
    awake = false;
    if (off.signal.aborted) return;
    const want = restLife();
    life = !onScreen || still() ? want : Math.abs(want - life) < 0.01 ? want : life + (want - life) * 0.04;
    swing(now);
    stepBeat(now);
    reshape(now);
    draw(now);
    if (running || beat || easing || swinging || shifting || life !== want) wake();
    else if (life > 0) nap = win.setTimeout(wake, BREATH_GAP);
  }

  // ── the yolk ──
  const shapes = createShapes();
  const shapeClock = createClock();
  let shifting = false;
  const leadsBack = () => back && open && !compact() && !landing;
  /** While an arm is out it is itself: the arms come out of its body. */
  function shapeNow(): Shape {
    const free = serving() && started && !playing && !switching && !walking && !acting && !placed && !hand.open && hand.m === 0 && push.m === 0;
    if (!free || p.block > 0 || own.some((it) => it.arm.live)) return 'yolk';
    if (leadsBack()) return 'back';
    return open || wanted ? 'yolk' : 'bars';
  }
  function reshape(now: number) {
    const next = shapeNow();
    if (next !== shapes.shape()) {
      shapes.become(next);
      root.dataset.shape = next;
      if (!shifting) shapeClock.start(now);
      shifting = true;
    }
    if (!shifting) return;
    if (still()) shapes.settle();
    else shapeClock.run(now, (dt) => shapes.step(dt, feel.damping));
    shifting = !shapes.rests();
  }
  const drawn = new WeakMap<Element, Record<string, string>>();
  /** Sets what has changed since the last frame: each attribute set costs the browser work, even with the same value. */
  function set(e: Element, attrs: Record<string, string | number>) {
    let was = drawn.get(e);
    if (!was) drawn.set(e, (was = {}));
    for (const [k, v] of Object.entries(attrs)) {
      const next = String(v);
      if (was[k] !== next) e.setAttribute(k, (was[k] = next));
    }
  }
  function draw(now: number) {
    const s = now / 1000;
    const quiet = life * (lively ? 1.8 : 1) * (1 - p.block);
    const breath = Math.sin((s * 2 * Math.PI) / (lively ? 2.6 : 4.6)) * 0.014 * quiet;
    const home = !away.x && !away.y;
    root.toggleAttribute('data-away', Math.hypot(away.x, away.y) > 48);
    const pulls = [];
    // The arms leave from the header, so the body only reaches for them there.
    const bumps: { a: number; h: number; sig: number }[] = [];
    if (home) {
      own.forEach((it) => {
        const k = pullOf(it.arm, kind);
        if (k > 0) pulls.push({ a: it.arm.a, k: k * (1 - p.block) });
        // It reaches out a little towards the label you point at.
        if (it.arm.live && it.e > 0) bumps.push({ a: it.arm.a, h: 4 * it.e, sig: 0.45 });
      });
    }
    if (home && frame) frame.roots.forEach(({ a, length }) => pulls.push({ a, k: 0.7 * clamp((rootShare() * length) / 30, 0, 1) * (1 - p.block) }));
    if (push.m > 0 && !push.tag) pulls.push({ a: Math.atan2(push.y - C, push.x - C), k: 0.95 * push.m * (1 - p.block) });
    if (hand.m > 0 && home) pulls.push({ a: Math.PI / 2, k: 0.95 * hand.m });
    const pts = membranePoints({ steps: 180, runny: 0.15 * (1 - p.round), wobble: { amp: 0.32 * quiet + wobble.amp * (1 - p.block), ph: s * (lively ? 1.3 : 0.75) + wobble.ph }, flow: feel.flow, pulls, bumps });
    const cx = C + p.block * (PROMPT.w / 2 - 20);
    const d = pts.map(([x, y]): [number, number] => {
      const a = Math.atan2(y - C, x - C);
      const r = Math.min(PROMPT.w / 2 / Math.max(1e-6, Math.abs(Math.cos(a))), PROMPT.h / 2 / Math.max(1e-6, Math.abs(Math.sin(a))));
      return [lerp(x, cx + r * Math.cos(a), p.block), lerp(y, C + r * Math.sin(a), p.block)];
    });
    set(body, { d: shapes.path(d) });
    const self = shapes.self();
    const hit = beat ? swellAt(beat.t, beat.run) : { swell: 0, tint: 0 };
    const grown = (share: number) => `translate(${C} ${C}) scale(${1 + (SWELL - 1) * share * hit.swell}) translate(${-C} ${-C})`;
    set(body, { transform: grown(0.45) });
    set(dome, { transform: grown(1) });
    set(tint, { opacity: hit.tint });
    if (beat) set(tint, { fill: colourOf(beat.it) });
    svg.style.transform = p.dx || !home || away.k !== 1 ? `translate(${p.dx * unit + away.x}px, ${away.y}px) scale(${away.k})` : '';
    // It stands on the ground: squash and lean turn about its underside.
    const foot = 40;
    const Y = -p.leg * 9 - p.leg * Math.abs(Math.sin(p.step)) * 1.4 * (1 - p.moon);
    set(figure, { transform: `translate(${C} ${Y + foot}) rotate(${p.rot}) scale(${p.sx * (1 - breath * 0.5)} ${p.sy * (1 + breath)}) translate(${-C} ${-foot})` });
    set(face, { opacity: clamp(1 - p.block * 2.2, 0, 1), transform: `translate(${p.lx * 2.6} ${p.ly * 2.2})${self < 1 ? ` translate(${C} ${C}) scale(${self}) translate(${-C} ${-C})` : ''}` });
    set(shineEl, { opacity: 1 - 0.75 * p.eye });
    eyes.forEach((e, i) => set(e, {
      cx: C + (i ? 3.5 : -3.5) + p.lx * 1.5, cy: C - 0.3 + p.ly * 1.3, rx: 1.45, ry: Math.max(0, 2.5 * p.eye), opacity: p.eye > 0.04 ? 1 : 0,
    }));
    set(glasses, { opacity: clamp(p.gl * 3, 0, 1) * (1 - p.block), transform: `translate(${p.lx * 3} ${lerp(-17, 0, p.gl) + p.ly * 2})` });
    rayEls.forEach((l, i) => {
      const a = (i * Math.PI) / 4 + p.ray * 0.2;
      const r0 = R * 1.12;
      const r1 = r0 + p.ray * (i % 2 ? 6 : 9);
      // No ray where an arm leaves.
      const there = [...own.map((it) => ({ a: it.arm.a, k: pullOf(it.arm, kind) })), ...(frame?.roots ?? []).map((r) => ({ a: r.a, k: rootShare() }))];
      const atArm = home ? Math.max(0, ...there.filter((q) => Math.cos(a - q.a) > 0.9).map((q) => q.k)) : 0;
      set(l, { opacity: 1 - atArm, x1: C + Math.cos(a) * r0, y1: Y + C + Math.sin(a) * r0, x2: C + Math.cos(a) * r1, y2: Y + C + Math.sin(a) * r1 });
    });
    set(rays, { opacity: clamp(p.ray * 2, 0, 1) });
    legEls.forEach((l, i) => {
      const ph = p.step + i * Math.PI;
      const hx = C + (i ? 1 : -1) * lerp(4.5, 1.5, p.moon);
      // In the moonwalk a foot moves evenly, so the one on its toe stays exactly where it stands.
      const swing = lerp(Math.sin(ph), (2 / Math.PI) * Math.asin(Math.sin(ph)), p.moon);
      const fx = hx + swing * 5.5 * p.leg;
      // Walking lifts the foot that swings forward. The moonwalk lifts none: one slides back flat, the other is on its toe.
      const fy = 43 - Math.max(0, Math.cos(ph)) * 3.6 * Math.min(1, Math.abs(Math.sin(p.step)) * 3) * (1 - p.moon);
      const heel = clamp(0.5 - Math.cos(ph) * 2.5, 0, 1) * p.moon;
      const ax = fx + 3.4 * (1 - Math.cos(heel));
      const ay = fy - 3.4 * Math.sin(heel);
      set(l, { d: `M${hx} ${Y + 36}L${(hx + ax) / 2 + 2.6 * heel} ${(Y + 36 + ay) / 2}L${ax} ${ay}L${fx + 3.4} ${fy}` });
    });
    set(legs, { opacity: p.leg > 0.15 ? 1 : 0 });
    set(prompt, { x: cx, opacity: clamp((p.block - 0.75) * 4, 0, 1) });
    drawLines();
  }

  // ── the title: the page's own heading, moved by one transform ──
  let h1: HTMLElement | null = null;
  let h1Text = '';
  const T = { x: 0, y: 0, k: 1, c: 1, tint: 0, ink: '' };
  /** The title's text at its place: from the nav's corner, and within the heading's own box. */
  let N = { x: 0, y: 0, w: 1, h: 1, left: 0, right: 0 };
  /** The arm that brings the title: its tip, how far it has reached, and its bend. From the yolk, or from the item `tag`. */
  const push = { m: 0, x: 0, y: 0, bend: 0, tag: null as { x: number; y: number; colour: string } | null };
  /** What is seen of it on the way, above the page's header. */
  let copy: ReturnType<typeof copyOfTitle> | null = null;
  function paintTitle() {
    if (!h1) return;
    const moved = T.x || T.y || T.k !== 1;
    // Its own layer while it moves: Chromium otherwise leaves specks where it has been.
    // It keeps the layer for one more frame, or they stay where it lands.
    const el = h1;
    if (moved || T.c < 1) el.style.willChange = 'transform';
    else if (el.style.willChange) win.requestAnimationFrame(() => { if (!el.style.transform) el.style.willChange = ''; });
    h1.style.transformOrigin = moved ? `${N.left * unit}px 0` : '';
    h1.style.transform = moved ? `translate(${T.x * unit}px, ${T.y * unit}px) scale(${T.k})` : '';
    h1.style.color = push.tag && T.tint > 0 ? `color-mix(in oklab, ${push.tag.colour} ${Math.round(T.tint * 100)}%, ${T.ink})` : '';
    const clip = T.c < 1 ? `inset(-20% ${(N.right + (1 - T.c) * N.w) * unit}px -20% 0)` : '';
    // The site's name on the landing page is in the header already.
    if ((moved || clip) && h1.isConnected && !root.contains(h1)) {
      copy ??= copyOfTitle(root, h1);
      copy.place(T.k, clip);
      h1.style.clipPath = 'inset(0 0 100% 0)';
    } else {
      copy?.remove();
      copy = null;
      h1.style.clipPath = clip;
    }
  }
  function dropTitle() {
    Object.assign(T, { x: 0, y: 0, k: 1, c: 1, tint: 0 });
    push.m = 0;
    paintTitle();
    push.tag = null;
  }
  function measureTitle(el: HTMLElement) {
    const range = doc.createRange();
    range.selectNodeContents(el);
    const t = range.getBoundingClientRect?.() ?? el.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const at = root.getBoundingClientRect();
    N = {
      x: (t.left - at.left) / unit, y: (box.top - at.top) / unit, w: Math.max(1, t.width) / unit, h: box.height / unit,
      left: (t.left - box.left) / unit, right: (box.right - t.right) / unit,
    };
    return t.width > 0 && box.bottom > 0 && box.top < win.innerHeight && at.bottom > 0;
  }
  /** The title goes from where it is to its place on the page, never in one step. */
  function settleTitle() {
    const m = ++tok.title;
    const from = { ...T };
    const arm = push.m;
    run('title', m, 420 + Math.min(500, Math.hypot(from.x, from.y) * 1.4), (t) => {
      const q = glide(t);
      Object.assign(T, { x: from.x * (1 - q), y: from.y * (1 - q), k: lerp(from.k, 1, q), c: lerp(from.c, 1, clamp(t * 2, 0, 1)), tint: from.tint * (1 - q) });
      push.m = arm * (1 - clamp(t * 2.5, 0, 1));
      paintTitle();
    }).catch(ignore);
  }

  // ── the site's name: a link in the header, the heading of the landing page ──
  const siteEl = () => root.querySelector<HTMLElement>('[data-part="site"]');
  /** Where it stood at the last look: its left edge, its middle and its type size. */
  type NameAt = { x: number; y: number; size: number };
  let site: NameAt | null = null;
  /** The same, from just before the landing page came. */
  let nameWas: NameAt | null = null;
  function siteNow() {
    const el = siteEl()!;
    const r = el.getBoundingClientRect();
    const at = root.getBoundingClientRect();
    return { x: (r.left - at.left) / unit, y: ((r.top + r.bottom) / 2 - at.top) / unit, size: parseFloat(win.getComputedStyle(el).fontSize) || 16 };
  }
  /** From the landing page it goes back up into the header. */
  function riseSite(from: NameAt) {
    const el = siteEl();
    if (!el || still()) return;
    const now = siteNow();
    el.animate?.([
      { transformOrigin: '0 50%', transform: `translate(${(from.x - now.x) * unit}px, ${(from.y - now.y) * unit}px) scale(${from.size / now.size})` },
      { transformOrigin: '0 50%', transform: 'none' },
    ], { duration: 520, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' });
  }

  /** The chosen item becomes the title: its text comes out from under the item and grows into the heading, on an arm. */
  function dropFromTag({ box, label, colour }: Tag) {
    if (!h1) return;
    const m = ++tok.title;
    const own = win.getComputedStyle(h1);
    const size = (css: CSSStyleDeclaration) => parseFloat(css.fontSize) || 16;
    const k0 = clamp(size(win.getComputedStyle(label)) / size(own), 0.1, 1);
    const oneLine = ((parseFloat(own.lineHeight) || size(own) * 1.1) * k0) / unit;
    const from = { x: box.l + 12 - N.x, y: (box.t + box.b - oneLine) / 2 - N.y };
    const beside = vertical() && !compact();
    const room = nav.offsetHeight;
    T.ink = own.color;
    push.tag = { x: beside ? box.r : Math.min(box.l + 20, box.r - 8), y: beside ? (box.t + box.b) / 2 : box.b, colour };
    const step = (t: number) => {
      const q = soft(t);
      const late = soft(clamp(t * 1.25 - 0.25, 0, 1));
      // On a phone the closing menu takes the heading's own place up with it.
      const rise = compact() ? (nav.offsetHeight - room) / unit : 0;
      // Away from the other items first: down from a row, across from a column.
      Object.assign(T, {
        x: from.x * (1 - (beside ? q : late)), y: (from.y - rise) * (1 - (beside ? late : q)),
        k: lerp(k0, 1, q), c: lerp(0.35, 1, clamp(t * 3, 0, 1)), tint: 1 - q,
      });
      push.x = N.x + T.x + (beside ? -10 : 16 * T.k);
      push.y = N.y + T.y + (beside ? (oneLine / k0 / 2) * T.k : 0);
      // No arm on a phone: the item it would come from is going away.
      const out = !compact() && (beside ? push.x > box.r + 4 : push.y > box.b + 4);
      push.m = out ? 1 - clamp((t - 0.7) / 0.3, 0, 1) : 0;
      paintTitle();
    };
    step(0);
    run('title', m, 720, step).then(dropTitle).catch(ignore);
  }

  // ── the menu's lines ──
  interface Tag { box: Edges; label: HTMLElement; colour: string }
  /** `arm`: for an item in line with the yolk. `reach`: how far the line to any other item is out. `e`: pointed at (1), or another one is (-1). */
  interface Item {
    li: HTMLElement; label: HTMLElement; parent: number; lut: string[]; arm: Arm; reach: Sprung; hot: boolean; e: number;
    /** Its level is open. `gone`: it made way for an opened neighbour. */
    opened: boolean; gone: boolean;
    look: Look;
  }
  let items: Item[] = [];
  /** The items with an arm of their own. */
  let own: Item[] = [];
  const shareOf = (it: Item) => (own.includes(it) ? shownOf(it.arm, kind) : clamp(it.reach.v, 0, 1));
  /** Whether an item belongs in the menu as it stands. */
  const belongs = (it: Item) => open && !it.gone;
  const contrast = win.matchMedia?.('(prefers-contrast: more)');
  /** 0.85 keeps every label's text readable in every theme; an arm carries no text and can step back further. */
  function lookOf(it: Item): Look {
    const here = items[current];
    const passed = !it.opened && items.some((s) => s.opened && s.parent === it.parent);
    // In one row the page's frame runs behind the labels, and would show through.
    const label = it.hot || contrast?.matches || serving() ? 1 : 0.85;
    if (neighbours === 'fade') return passed ? { label, arm: it.hot ? 1 : 0.35, weight: 1 } : PLAIN;
    if (neighbours !== 'reinforce') return PLAIN;
    // In a level below, the current page is as much a choice as an opened item.
    const chosen = (i: Item) => i.opened || (i === here && i.parent >= 0);
    if (chosen(it)) return { ...PLAIN, weight: 1.4 };
    return passed || (here && here.parent >= 0 && here.parent === it.parent) ? { label, arm: 1, weight: 0.45 } : PLAIN;
  }
  let boxes: Edges[] = [];
  /** The top edge of the menu's own box. */
  let navTop = 0;
  let page: Edges | null = null;
  /** The page's own controls at the end of the header. */
  const endSlot = () => root.querySelector('.eidotter-yolk-nav__end');
  let slotLeft: number | undefined;
  let lines: ArmLines = { own: [], under: [], join: [], edge: null };
  let frame: Frame | null = null;
  /** How much of the frame has grown, from where the arm meets it both ways round. */
  let frameM = 0;
  let frameGoal = 0;
  /** The frame's own arms step back while the current label holds it, and while the yolk is out walking. */
  const rootShare = () => frameM * (frame?.join.length ? 1 - joinM : 1) * clamp(1 - Math.abs(p.dx) / 20, 0, 1);
  /** The join's share of the way along the content's edge. */
  let joinShare = 1;
  let joinM = 0;
  let armPull = 0;
  let easing = false;
  let dirty = true;
  /** How far the yolk had walked when the arms were last drawn: their roots stay with it. */
  let drawnDx = 0;
  let ink = { root: '#ffb000', ground: '#000000', hand: [] as string[] };

  /** Any CSS colour as `#rrggbb`, the way the canvas reads it. */
  const hex = (colour: string, fallback: string) => {
    if (!ctx) return fallback;
    ctx.fillStyle = fallback;
    ctx.fillStyle = colour.trim();
    return /^#[0-9a-f]{6}$/i.test(ctx.fillStyle) ? ctx.fillStyle : fallback;
  };
  /**
   * The yolk's size on the page next to its 48px box. Everything here counts in
   * that box: what is read from the page is divided by `unit`, what is written
   * to it is multiplied. So one token scales all of it.
   */
  let unit = 1;
  const readUnit = () => { unit = button.offsetWidth / YOLK_BOX || 1; };
  readUnit();
  const valuesNow = () => ({ ...CHARACTERS[character], ...values });
  const feelNow = () => {
    const now = readFeel(root);
    // Arms that serve take their values from the character; the tokens are those of the arms that stay.
    const { weight, speed, damping } = valuesNow();
    return { ...now, line: now.line / unit, ...(serving() && { weight, speed, damping }) };
  };
  let feel = feelNow();
  const stance = (): Stance => ({ kind, down: vertical(), feel, pixel: 1 / unit, hold: valuesNow().hold });
  const isActive = (i: number) => i === current;

  /** In one row with the labels, the controls in `end` become icons before a label goes into a second row. */
  function makeRoom() {
    delete root.dataset.tight;
    if (!serving() || vertical()) return;
    const tops = items.filter((it) => it.parent < 0).map((it) => it.label.getBoundingClientRect().top);
    if (tops.some((t) => t - tops[0] > 8)) root.dataset.tight = '';
  }

  /** The window's width at the last look. */
  let windowWidth = win.innerWidth;
  /** Read where everything is and which colours it has. The only place that reads the page's layout. */
  function measure() {
    root.dataset.menu = vertical() ? 'vertical' : 'horizontal';
    readUnit();
    // Where the labels belong, not where an arm has them right now; `trace` puts them back.
    items.forEach((it) => { it.label.style.transform = ''; });
    makeRoom();
    const at = root.getBoundingClientRect();
    const rel = (e: Element): Edges => {
      const r = e.getBoundingClientRect();
      return { l: (r.left - at.left) / unit, r: (r.right - at.left) / unit, t: (r.top - at.top) / unit, b: (r.bottom - at.top) / unit };
    };
    // The labels of an opened item stand under it, a little to the right, while there is room.
    items.forEach((it) => {
      const sub = it.li.querySelector<HTMLElement>('ul');
      if (!sub) return;
      // Its own box: a level inside another starts where that one's padding ends.
      const room = sub.getBoundingClientRect();
      const x = it.label.getBoundingClientRect().left - room.left + INDENT;
      // The browser keeps the limit, also in the moment a window gets narrower.
      sub.style.paddingLeft = vertical() ? '' : `min(${Math.max(0, x)}px, max(0px, 100% - 280px))`;
    });
    boxes = items.map((i) => rel(i.label));
    navTop = rel(nav).t;
    const content = o.content();
    page = content && !landing && !(compact() && framing === 'line') ? rel(content) : null;
    const css = win.getComputedStyle(root);
    feel = feelNow();
    const token = (name: string, fallback: string) => hex(css.getPropertyValue(`--color-semantic-${name}`), fallback);
    ink = { root: token('arm-root', '#ffb000'), ground: token('background-primary', '#000000'), hand: handButtons().map((_, i) => token(`arm-${i + 1}`, '#ffb000')) };
    const colour = (it: Item) => hex(win.getComputedStyle(it.li).color, ink.root);
    items.forEach((it) => {
      it.lut = armLut(items[it.parent] ? colour(items[it.parent]) : ink.root, colour(it), items[it.parent] ? 0.12 : HOLD);
    });
    // The canvas covers the menu, the title and the hand, not the whole page: a long page would be more than a browser can draw.
    const title = h1 ? rel(h1) : null;
    if (siteEl() && T.k === 1) site = siteNow();
    const slot = endSlot();
    slotLeft = slot ? rel(slot).l : undefined;
    const tall = Math.max(200, ...boxes.map((b) => b.b + 40), ...own.map(({ arm }) => (arm.live ? arm.tip.y + 40 : 0)), title ? title.b + 40 : 0, page ? Math.min(page.t, 1500) + 20 : 0);
    const w = Math.round(Math.max(at.width, (page?.r ?? 0) * unit, (title?.r ?? 0) * unit));
    const h = Math.round(Math.min(1600, tall * unit));
    // What lies left of the menu, and a scrollbar: YolkNav.css keeps the drawing inside the window with it.
    root.style.setProperty('--eidotter-yolk-left', `${Math.max(0, Math.round(at.left + win.innerWidth - doc.documentElement.clientWidth))}px`);
    const dpr = Math.min(3, win.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    trace();
    // In a window of another width the menu is simply there: labels swinging over from where they stood would widen a narrow page.
    if (windowWidth !== win.innerWidth) {
      windowWidth = win.innerWidth;
      settleMenu();
      paintMenu();
    }
    mini?.update();
  }
  /** Where an arm holds a label: below it, beside it in a column, or at its corner where the arm becomes its outline. */
  function goalOf({ l, r, t, b }: Edges): Pt {
    if (!serving()) return { x: l + feel.line / 2, y: t + feel.line / 2 };
    return vertical() ? { x: l, y: Math.min((t + b) / 2, t + 22 / unit) } : { x: (l + r) / 2, y: b };
  }
  function trace() {
    const parents = items.map((i) => i.parent);
    const gone = items.map((i) => i.gone);
    // An item that left holds nothing.
    const holder = gone[current] ? -1 : current;
    lines = armLines({ boxes, parents, gone, current: holder, vertical: vertical(), page: framing === 'line' ? page : null, width: feel.line, serving: serving() });
    // On the way to the landing page the frame of before closes first.
    if (landing) frame = frameM > 0 ? frame : null;
    else frame = framing === 'line' || framing === 'none' || !page ? null : frameOf({
      boxes, parents, current: holder, width: feel.line, page, end: slotLeft,
      corner: framing === 'corner' && (!vertical() || compact()), column: compact() ? 'above' : vertical() ? 'beside' : null,
    });
    if (frame && !landing) lines.join = frame.join;
    placeFrame();
    const before = own;
    own = lines.own.map((i) => items[i]);
    own.forEach((it) => {
      const goal = goalOf(boxes[items.indexOf(it)]);
      if (goal.x !== it.arm.goal.x || goal.y !== it.arm.goal.y) swinging = true;
      it.arm.goal = goal;
      // It stood in a wrapped row until now: its arm is simply there.
      if (before.includes(it) || it.reach.v < 0.5) return;
      it.arm.on = belongs(it);
      settleArms([it.arm], stance());
    });
    items.filter((it) => !own.includes(it) && before.includes(it)).forEach((it) => { Object.assign(it.reach, sprung(shownOf(it.arm, kind))); });
    if (still()) settleMenu();
    const { edge, join } = lines;
    const bend = lengthOf(join);
    joinShare = edge ? bend / Math.max(1, bend + Math.min(600, edge.b - edge.t)) : 1;
    edgeEl.hidden = !edge;
    if (edge) {
      // Ten times as wide and scaled down: a plain width would be rounded to whole pixels, and look thicker than the line it continues.
      Object.assign(edgeEl.style, { left: `${(edge.x - feel.line / 2) * unit}px`, top: `${edge.t * unit}px`, height: `${(edge.b - edge.t) * unit}px`, width: `${feel.line * 10 * unit}px` });
    }
    paintMenu();
  }
  function paintLabel({ label, look, gone }: Item, m: number) {
    const opacity = m * look.label;
    label.style.opacity = opacity < 1 ? String(opacity) : '';
    // One that left takes no focus either.
    label.style.visibility = gone && m < 0.01 ? 'hidden' : '';
  }
  /** On a phone the page makes room as far down as the lowest label is just now. */
  function roomNow() {
    const lowest = Math.max(0, ...own.map((it) => {
      const m = shareOf(it);
      const { b } = boxes[items.indexOf(it)];
      return m > 0 ? it.arm.goal.y + offsetOf(it.arm).y + (b - it.arm.goal.y) * m - navTop : 0;
    }));
    return Math.min(lowest * unit, list.offsetHeight);
  }
  function paintMenu() {
    const top = items.filter((i) => i.parent < 0 && !i.gone);
    armPull = top.length ? top.reduce((s, i) => s + shareOf(i), 0) / top.length : 0;
    items.forEach((it) => {
      const m = shareOf(it);
      const { style } = it.label;
      if (!own.includes(it)) {
        paintLabel(it, clamp((m - 0.6) / 0.4, 0, 1));
        style.transform = '';
        return;
      }
      // The label rides on the tip of its arm.
      const { x, y } = offsetOf(it.arm);
      paintLabel(it, m);
      style.transform = m < 1 || Math.hypot(x, y) > 0.05 ? `translate(${(x * unit).toFixed(2)}px, ${(y * unit).toFixed(2)}px) scale(${m.toFixed(3)})` : '';
    });
    nav.style.height = compact() ? `${serving() ? roomNow() : armPull * list.offsetHeight}px` : '';
    dirty = true;
    wake();
  }

  // ── the frame ──
  const colourOf = (it: Item | undefined) => it?.lut[LUT_N - 1] ?? ink.root;
  /** The frame's colour: the current label's, amber where there is none. While a pulse is on its way, still the one before. */
  const tone = () => keeps ?? colourOf(items[current]);
  function placeFrame() {
    frameEl.style.display = frame ? 'block' : 'none';
    if (!frame) return;
    const { box, round } = frame;
    Object.assign(frameEl.style, { width: `${(box.r + feel.line) * unit}px`, height: `${(box.b + feel.line) * unit}px` });
    const at = { x: box.l, y: box.t, width: box.r - box.l, height: box.b - box.t, rx: round, 'stroke-width': feel.line };
    [frameRect, frameOver].forEach((rect) => {
      for (const [k, v] of Object.entries(at)) rect.setAttribute(k, String(v));
      rect.setAttribute('transform', `scale(${unit})`);
    });
    frameRect.style.stroke = tone();
    frameOver.style.stroke = colourOf(items[current]);
    paintFrame();
  }
  function paintFrame() {
    dirty = true;
    if (!frame) return;
    const { length, at } = frame;
    // One dash, with the meeting point in its middle. All round it is a plain outline, with no seam.
    const dash = (rect: SVGRectElement, share: number) => {
      const grown = length * share;
      rect.setAttribute('stroke-dasharray', share < 1 ? `${grown} ${length - grown}` : 'none');
      rect.setAttribute('stroke-dashoffset', String(grown / 2 - at));
      rect.style.visibility = share > 0 ? '' : 'hidden';
    };
    dash(frameRect, frameM);
    dash(frameOver, beat?.taken ?? 0);
  }
  /** Ms the frame takes to grow: 2400px a second each way, but nobody waits for a long page. */
  const growth = () => clamp((frame?.length ?? 0) / 4.8, 300, 900);
  /** The frame grows (1) or goes back into the arm it came from (0). */
  function frameTo(want: number) {
    const goal = landing ? 0 : want;
    if (goal === frameGoal) return;
    frameGoal = goal;
    const m = ++tok.frame;
    const from = frameM;
    const dur = goal ? growth() : 220;
    run('frame', m, dur, (t) => {
      frameM = lerp(from, goal, soft(t));
      paintFrame();
    }).catch(ignore);
  }

  // ── the pulse: pulse.ts has its shape ──
  /** `t`: seconds since the page changed. `taken`: how much of the frame has the new colour. */
  let beat: { it: Item; t: number; run: number; last: number; growing: number; taken: number } | null = null;
  /** The colour the frame keeps until the drop is home. */
  let keeps: string | null = null;
  const landed = () => !!beat && beat.t >= hitAt(beat.run);
  /** The way from the yolk to a label, through the items it opened under. */
  function wayTo(it: Item): Pt[] {
    const at = own.indexOf(it);
    if (at >= 0) return armPoints(own.map((i) => i.arm), at, stance(), 1);
    const above = items[it.parent];
    return [...(above ? wayTo(above) : []), ...lines.under[items.indexOf(it)]];
  }
  /** The current page has changed: its label sends a drop home, where there is something to see. */
  function sendHome() {
    const it = items[current];
    const { hold } = valuesNow();
    const there = it && belongs(it) && shareOf(it) > 0.9 && wanted && !compact();
    const free = !playing && !switching && !hand.open && !away.x && !away.y && Math.abs(p.dx) < 1 && p.block === 0;
    if (!pulses || still() || !onScreen || !there || !free) {
      endBeat();
      // The arm sets the label of the new page all the same.
      if (it && there && !still()) reachTo(it, hold / 2);
      return;
    }
    if (serving()) reachTo(it, hold / 2);
    beat = { it, t: 0, run: Math.max(0.05, (lengthOf(wayTo(it)) * unit) / feel.pulse), last: win.performance.now(), growing: 0, taken: 0 };
    placeFrame();
    wake();
  }
  /** The frame has its colour. Without the transition, or the colour of before would show through once more. */
  function endBeat() {
    const taken = beat?.taken === 1;
    beat = null;
    keeps = null;
    if (taken) frameRect.style.transition = 'none';
    placeFrame();
    if (!taken) return;
    frameRect.getBoundingClientRect();
    frameRect.style.transition = '';
  }
  function stepBeat(now: number) {
    if (!beat) return;
    // A page that takes long to draw holds it up; it does not skip ahead. The drop starts once the arm has the label.
    const waits = serving() && beat.t === 0 && belongs(beat.it) && beat.it.arm.phase !== 'holds';
    const dt = clamp((now - beat.last) / 1000, 0, 0.05);
    beat.last = now;
    if (!waits) beat.t += dt;
    if (landed()) keepOut();
    if (still() || playing || (!landed() && (!items.includes(beat.it) || !belongs(beat.it)))) {
      endBeat();
      return;
    }
    if (!landed()) return;
    // Where the label holds the frame, its line gets there first.
    if (frame && (!frame.join.length || joinM === 1 || !open)) {
      beat.growing = Math.min(1, beat.growing + (dt * 1000) / growth());
      beat.taken = soft(beat.growing);
      paintFrame();
    }
    if (beat.t > hitAt(beat.run) + CALM && (!frame || beat.taken === 1)) endBeat();
  }
  function blob(x: number, y: number, rx: number, ry: number, turn: number, alpha: number, colour: string) {
    if (!ctx) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(rx, ry);
    ctx.globalAlpha = alpha;
    const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    fill.addColorStop(0.55, colour);
    fill.addColorStop(1, ink.root);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }
  function drawBeat() {
    if (!beat) return;
    const colour = colourOf(beat.it);
    const box = boxes[items.indexOf(beat.it)];
    const way = box && shareOf(beat.it) > 0 ? wayTo(beat.it) : [];
    const drop = way.length > 1 ? dropAt(beat.t, beat.run, way, { x: box.l, y: (box.t + box.b) / 2, half: (box.b - box.t) / 2 }, vertical()) : null;
    if (drop) blob(drop.x, drop.y, drop.rx, drop.ry, drop.turn, drop.alpha, colour);
    // It goes on as the two ends of the colour that runs round the frame, and fades where they meet.
    const { taken } = beat;
    if (!frame || taken <= 0 || taken >= 1) return;
    const { at, length } = frame;
    [1, -1].forEach((way) => {
      const q = frameRect.getPointAtLength((at + (way * taken * length) / 2 + length) % length);
      blob(q.x, q.y, C * 0.22, C * 0.22, 0, clamp((1 - taken) / 0.4, 0, 1), colour);
    });
  }

  // ── the arms' movement ──
  const clock = createClock();
  const wobble = createWobble();
  /** Something of the menu still moves. */
  let swinging = false;
  let clocked = false;
  /** A level grows out of its item once that has arrived, one label after the other. */
  function aim(it: Item, i: number) {
    const above = items[it.parent];
    const sibling = above && items.slice(0, i).reverse().find((s) => s.parent === it.parent && !s.gone);
    it.reach.to = belongs(it) && (!above || shareOf(above) === 1) && (!sibling || sibling.reach.v > 0.4) ? 1 : 0;
  }
  function settleMenu() {
    settleArms(own.map((it) => it.arm), stance());
    items.forEach((it) => Object.assign(it.reach, sprung(belongs(it) ? 1 : 0)));
    wobble.amp = 0;
    swinging = false;
  }
  /** Moves the menu on to `now`. */
  function swing(now: number) {
    if (!swinging && wobble.amp < 0.02) {
      clocked = false;
      wobble.amp = 0;
      return;
    }
    if (still()) {
      settleMenu();
      paintMenu();
      return;
    }
    if (!clocked) clock.start(now);
    clocked = true;
    const arms = own.map((it) => it.arm);
    const held = stance();
    const others = items.filter((it) => !own.includes(it));
    const spring = springOf(feel.speed * 1.14);
    clock.run(now, (dt) => {
      const moves = stepArms(arms, held, dt);
      items.forEach((it, i) => {
        if (own.includes(it)) return;
        aim(it, i);
        stepSpring(it.reach, spring, dt);
      });
      stirWobble(wobble, clamp(moves / 600, 0, 1) * 0.5, dt);
      // Every one is asked: `settled` also puts a line that is nearly there in its place.
      swinging = moves > 2 || others.map((it) => settled(it.reach)).includes(false);
    });
    if (!swinging) arms.forEach((arm) => { if (arm.live) Object.assign(arm.tip, arm.goal, { vx: 0, vy: 0 }); });
    paintMenu();
  }

  /** Draw the first `m` of a line, in short strokes of one colour and one width each. */
  function stroke(pts: Pt[], m: number, lut: string[], width: (t: number) => number) {
    const end = (pts.length - 1) * m;
    if (!ctx || end <= 0.05) return;
    const at = (q: number) => {
      const i = Math.min(pts.length - 2, Math.floor(q));
      return { x: lerp(pts[i].x, pts[i + 1].x, q - i), y: lerp(pts[i].y, pts[i + 1].y, q - i) };
    };
    for (let b = 0, next: number; b < lut.length; b = next) {
      const wide = width((b + 0.5) / lut.length);
      // As far as nothing changes it is one stroke: a thin line would look dotted at the seams.
      next = b + 1;
      while (next < lut.length && lut[next] === lut[b] && width((next + 0.5) / lut.length) === wide) next++;
      // Each stroke starts a little inside the one before, so no seam shows.
      const from = Math.max(0, (b / lut.length) * (pts.length - 1) - 0.25);
      const till = Math.min(end, (next / lut.length) * (pts.length - 1));
      if (from >= end) break;
      ctx.beginPath();
      let q = at(from);
      ctx.moveTo(q.x, q.y);
      for (let i = Math.floor(from) + 1; i < till; i++) ctx.lineTo(pts[i].x, pts[i].y);
      q = at(till);
      ctx.lineTo(q.x, q.y);
      ctx.strokeStyle = lut[b];
      ctx.lineWidth = wide;
      ctx.lineCap = till === end ? 'round' : 'butt';
      ctx.stroke();
    }
  }
  /** Draw an arm: each piece as wide as it is there, in the colour it has there. */
  function strokeArm(pts: Inked[], lut: string[]) {
    if (!ctx) return;
    ctx.lineCap = 'round';
    for (let j = 1; j < pts.length; j++) {
      const { x, y, c, h } = pts[j - 1];
      ctx.strokeStyle = lut[Math.min(LUT_N - 1, Math.floor(c * LUT_N))];
      ctx.lineWidth = 2 * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(pts[j].x, pts[j].y);
      ctx.stroke();
    }
  }
  function drawLines() {
    const anyHot = items.some((i) => i.hot);
    easing = false;
    items.forEach((it) => {
      const to = lookOf(it);
      (Object.keys(to) as (keyof Look)[]).forEach((k) => {
        const from = it.look[k];
        if (from === to[k]) return;
        it.look = { ...it.look, [k]: still() || Math.abs(to[k] - from) < 0.01 ? to[k] : from + (to[k] - from) * 0.16 };
        easing = easing || it.look[k] !== to[k];
        dirty = true;
        const m = shareOf(it);
        if (k === 'label') paintLabel(it, own.includes(it) ? m : clamp((m - 0.6) / 0.4, 0, 1));
      });
      const want = it.hot ? 1 : anyHot ? -1 : 0;
      if (want === it.e) return;
      it.e = still() || Math.abs(want - it.e) < 0.01 ? want : it.e + (want - it.e) * 0.16;
      easing = easing || it.e !== want;
      dirty = true;
    });
    const moving = push.m > 0 || hand.m > 0 || !!beat;
    if (!ctx || (!dirty && !moving && p.dx === drawnDx)) return;
    dirty = moving;
    drawnDx = p.dx;
    const dpr = canvas.width / Math.max(1, parseFloat(canvas.style.width) || 1);
    // In the canvas's own pixels: scaled, it would leave a strip with the strokes of before.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * unit, 0, 0, dpr * unit, 0, 0);
    ctx.lineJoin = 'round';
    const now = stance();
    const arms = own.map((it) => it.arm);
    const weight = weightOf(arms.length, now);
    const roots = rootShare();
    const drawRoots = (share: number, colour: string) => frame?.roots.forEach(({ a, length }) => {
      const pts = line(C, C).to(C + Math.cos(a) * length, C + Math.sin(a) * length).points();
      strokeArm(inked(pts, feel.line / 2 / feel.weight).slice(0, Math.ceil(pts.length * share)).map((q) => ({ ...q, h: q.h * feel.weight })), armLut(ink.root, colour, HOLD));
    });
    if (roots > 0) {
      drawRoots(roots, tone());
      if (beat && landed()) drawRoots(Math.min(roots, beat.growing * 4), colourOf(beat.it));
    }
    // The others step back towards the ground; the one you point at, or opened, gets wider and lies on top.
    const height = ({ e, look }: Item) => e + look.arm + look.weight;
    [...items.keys()].sort((a, b) => height(items[a]) - height(items[b])).forEach((i) => {
      const it = items[i];
      const back = 1 - it.look.arm * (1 - 0.6 * Math.max(0, -it.e));
      const lut = back > 0.01 ? it.lut.map((x) => mixOklab(x, ink.ground, back)) : it.lut;
      const more = (1 + 0.6 * Math.max(0, it.e)) * it.look.weight;
      const at = own.indexOf(it);
      if (at < 0) stroke(lines.under[i], shareOf(it), lut, () => Math.max(1 / unit, feel.line * more));
      else if (it.arm.live) strokeArm(armPoints(arms, at, now, weight * more).map((q) => ({ ...q, x: q.x + p.dx * (1 - q.c) })), lut);
      if (!isActive(i) || !lines.join.length) return;
      const tip = lut[lut.length - 1];
      stroke(lines.join, clamp(joinM / joinShare, 0, 1), [tip], () => feel.line);
      edgeEl.style.background = tip;
      edgeEl.style.transform = `scale(0.1, ${joinShare < 1 ? clamp((joinM - joinShare) / (1 - joinShare), 0, 1) : 0})`;
    });
    drawBeat();
    if (push.m > 0) {
      const a = push.tag ?? { x: C, y: C, colour: ink.root };
      const x = push.x - a.x;
      const y = push.y - a.y;
      const pts = push.tag
        ? (vertical() ? line(a.x, a.y).sweep(a.x + x * 0.6, a.y, push.x - x * 0.6, push.y, push.x, push.y)
          : line(a.x, a.y).sweep(a.x, a.y + y * 0.6, push.x, push.y - y * 0.6, push.x, push.y)).points()
        : line(C, C).turn(C + x / 2 + y * push.bend, C + y / 2 - x * push.bend, push.x, push.y).points();
      // From the yolk it draws back to the yolk; from an item it follows the title.
      stroke(push.tag ? pts.reverse() : pts, push.m, [a.colour], push.tag ? () => STRAND : (t) => 2 * halfWidth(t, 2) * feel.weight);
    }
    if (hand.m > 0) {
      ink.hand.forEach((colour, i) => {
        stroke(comb(i, ink.hand.length).points(), hand.m, armLut(ink.root, colour), () => STRAND * feel.weight);
      });
    }
  }

  /** Open or close the menu from wherever it is. `quick` is the answer to a click. */
  async function grow(want: boolean, quick = false) {
    const m = ++tok.menu;
    if (want !== open) o.onOpen(want, reason);
    open = want;
    if (want) {
      root.dataset.open = '';
      measure();
    } else mini?.update(); // the content's drawn edge goes with the menu
    // One after the other: in reading order, and back the other way.
    const gap = want && !quick ? 0.07 : 0.03;
    const setsOff = items.filter((it) => it.arm.on !== belongs(it));
    items.forEach((it, i) => {
      const { arm } = it;
      const to = belongs(it);
      if (arm.on === to) return;
      arm.on = to;
      if (serving()) {
        // The furthest is served first and the nearest fetched first, so none passes over another.
        const nth = setsOff.indexOf(it);
        const late = to ? setsOff.length - 1 - nth : nth;
        arm.wait = (staggerOf(setsOff.length) * late) / (to ? 1 : PHI);
        return;
      }
      // Making way, and coming back beside an opened item, is not a menu opening: all together.
      arm.wait = quick && want && armPull > 0.5 ? 0 : gap * (to ? i : items.length - 1 - i);
    });
    swinging = true;
    keepOut();
    const join = (goal: number, dur: number) => {
      const from = joinM;
      return run('menu', m, dur, (t) => {
        joinM = lerp(from, goal, soft(t));
        dirty = true;
      });
    };
    if (want) {
      await until('menu', m, () => items.every((it) => it.gone || (own.includes(it) ? arrived(it.arm, kind) : it.reach.v > 0.9)));
      // The line to the content comes after the drop.
      if (beat) await until('menu', m, () => !beat || landed());
      await join(1, quick ? 320 : 460);
      if (!playing) frameTo(1);
    } else await Promise.all([join(0, 220), until('menu', m, () => items.every((it) => shareOf(it) < 0.01))]);
    if (want) {
      mini?.update();
      return;
    }
    // A hidden link cannot keep the focus; the yolk is what opens the menu again.
    if (list.contains(doc.activeElement)) button.focus({ preventScroll: true });
    delete root.dataset.open;
    if (!playing) frameTo(1);
  }
  const menuTo = (want: boolean, quick = false) => void grow(want, quick).catch(ignore);

  // ── taking over: whatever runs, the visitor comes first ──
  let timer = 0;
  /** Stop what the yolk is doing. Returns the pose token for what comes next. */
  function takeOver(menu = true) {
    win.clearTimeout(timer);
    placed = null;
    walking = false;
    acting = false;
    const m = ++tok.pose;
    if (playing) {
      playing = false;
      settleTitle();
      frameTo(1);
    }
    if (menu && open !== wanted) menuTo(wanted, true);
    return m;
  }
  /** Back to its place: from a walk it moonwalks, faster when it is called; from where a page put it, it glides. */
  async function home(m: number, rest: Partial<Pose> = {}) {
    if (away.x || away.y || away.k !== 1) {
      const from = { ...away };
      const step = p.step;
      await run('pose', m, clamp(Math.hypot(from.x, from.y) * 1.1, 260, 700), (t) => {
        const q = soft(t);
        away.x = from.x * (1 - q);
        away.y = from.y * (1 - q);
        away.k = lerp(from.k, 1, q);
        p.step = step * (1 - q);
      });
    }
    if (Math.abs(p.dx) > 1) {
      await to({ ...REST, step: p.step, dx: p.dx, leg: 1, moon: 1, eye: 1, lx: 0.9 }, 120, m);
      const from = p.step;
      await run('pose', m, clamp(p.dx * 6, 260, 900), (t) => {
        p.step = from * (1 - glide(t));
        p.dx = p.step * STRIDE;
      });
    }
    await to({ ...REST, ...rest }, 240, m);
  }
  const settle = (m = takeOver()) => void home(m).then(schedule).catch(ignore);

  // ── the title as a prompt ──
  /** `shut`: the menu of a phone closes, and the page moves up with it. Then it goes at twice the pace. */
  async function titleAct(m: number, first: boolean, shut?: Promise<void>) {
    const ms = (time: number) => (shut ? time * 0.5 : time);
    if (first) {
      await to({ ...REST, eye: 1 }, 320, m);
      await to({ lx: 1 }, 420, m);
      await wait(260, m);
      await blink(m);
    } else await home(m);
    await to({ sy: 0.84, sx: 1.1, eye: 0, lx: 0 }, first ? 320 : ms(220), m);
    await to({ block: 1, sx: 1, sy: 1 }, first ? 620 : ms(460), m);
    await wait(ms(160), m);
    // Its place is known once the menu is closed.
    await shut;
    if (m !== tok.pose) throw new Stop();
    // Beside the prompt, smaller, on one centre line with it.
    if (h1) measureTitle(h1);
    const letters = Math.max(1, h1Text.length);
    const n = N;
    const x0 = 86;
    const space = Math.max(root.offsetWidth / unit, page?.r ?? 0, n.x + n.w);
    // The page's own controls at the end of the header stay free.
    const at = root.getBoundingClientRect();
    const slot = endSlot()?.getBoundingClientRect();
    const stop = slot?.width ? (slot.left - at.left) / unit - 12 : Infinity;
    const k0 = clamp(Math.min(space - 84, stop) - x0, n.w * 0.1, n.w * 0.6) / n.w;
    // No room there for a size that can be read: it is typed where it belongs.
    const inPlace = stop < Infinity && x0 + n.w * k0 > stop - 0.5 && n.h * k0 * unit < 16;
    Object.assign(T, inPlace ? { x: 0, y: 0, k: 1, c: 0 } : { x: x0 - n.x, y: C - (n.h * k0) / 2 - n.y, k: k0, c: 0 });
    paintTitle();
    await run('pose', m, first ? 620 : ms(480), (t) => {
      T.c = Math.round(t * letters) / letters;
      paintTitle();
    });
    await wait(first && !inPlace ? 1100 : ms(750), m);
    if (inPlace) {
      await to({ block: 0, eye: 1, ly: 1 }, ms(620), m);
      frameTo(1);
      if (wanted) await grow(true);
      playing = false;
      if (open !== wanted) menuTo(wanted, true);
      return;
    }
    // The prompt becomes the yolk again and reaches for the title.
    Object.assign(push, { x: x0 - 10, y: C, bend: 0 });
    await to({ block: 0, sy: 1.04, sx: 0.98, eye: 1, lx: 1 }, ms(620), m);
    await run('pose', m, ms(460), (t) => {
      push.m = soft(t);
      p.sx = lerp(0.98, 1, t);
      p.sy = lerp(1.04, 1, t);
    });
    // It pushes: the tip swings round the yolk to the title's place and the title rides on it.
    const beside = vertical() && !compact();
    const a0 = { x: -10, y: (n.h * k0) / 2 };
    const a1 = beside ? { x: -12, y: n.h / 2 } : { x: 24, y: -4 };
    const end = { x: n.x + a1.x - C, y: n.y + a1.y - C };
    const r0 = x0 - 10 - C;
    const r1 = Math.hypot(end.x, end.y);
    const th = Math.atan2(end.y, end.x);
    // How far it swings out on the way.
    let swing = 14;
    // How late it stretches: 1 is while it turns, more is turning first.
    let late = 1;
    const tip = (q: number) => {
      const r = lerp(r0, r1, q ** late) + swing * Math.sin(Math.PI * q);
      return { x: C + r * Math.cos(th * q), y: C + r * Math.sin(th * q) };
    };
    let clear = 0;
    const sizeAt = (q: number) => lerp(k0, 1, clamp((q - clear) / (1 - clear), 0, 1));
    if (slot?.width) {
      const below = (slot.bottom - at.top) / unit + 4;
      const isBeside = (q: number) => tip(q).y - lerp(a0.y, a1.y, q) < below;
      const steps = Array.from({ length: 101 }, (_, i) => i / 100);
      const touches = (q: number) => isBeside(q) && tip(q).x - lerp(a0.x, a1.x, q) + n.w * sizeAt(q) > stop + 4;
      // Where it would reach those controls it keeps its size until it is below them, swings out less and then turns before it stretches.
      for (;;) {
        if (x0 + n.w > stop) clear = steps.find((q) => q < 1 && !isBeside(q)) ?? 0;
        if (late >= 8 || !steps.some(touches)) break;
        if (swing > 0) swing -= 2;
        else late += 0.5;
      }
    }
    await run('pose', m, ms(1700), (t) => {
      const q = glide(t);
      Object.assign(push, tip(q));
      push.bend = 0.16 * Math.sin(Math.PI * t) * (beside ? 0.4 : 1);
      T.k = sizeAt(q);
      T.x = push.x - lerp(a0.x, a1.x, q) - n.x;
      T.y = push.y - lerp(a0.y, a1.y, q) - n.y;
      paintTitle();
      p.lx = Math.cos(th * q);
      p.ly = Math.sin(th * q);
    });
    Object.assign(T, { x: 0, y: 0, k: 1, c: 1 });
    paintTitle();
    await wait(ms(140), m);
    frameTo(1);
    const back = run('pose', m, 460, (t) => { push.m = 1 - soft(t); });
    const menu = async () => {
      await wait(260, m);
      await grow(true);
    };
    await Promise.all(wanted ? [back, menu()] : [back]);
    playing = false;
    if (open !== wanted) menuTo(wanted, true);
  }

  /** Whether a title has been typed in this tab. Without storage, every full page load types. */
  const typed = () => {
    try {
      return win.sessionStorage.getItem(TYPED) === '1';
    } catch {
      return false;
    }
  };
  /**
   * A page has arrived: find its title and content, and bring the title in. The
   * yolk types it once, where the visitor lands (and when the page asks with
   * `again`). From then on it comes out of the item that was chosen, except on a
   * phone, where the yolk types it faster.
   */
  async function arrive(first: boolean, again = false) {
    const was = nameWas;
    nameWas = null;
    const next = o.title();
    const it = items[current];
    const tag: Tag | null = !first && it && shareOf(it) > 0.9 && boxes[current] ? { box: boxes[current], label: it.label, colour: it.lut[it.lut.length - 1] } : null;
    if (hand.open) closeHand();
    if (landing) wanted = true;
    else if (compact() && !first) wanted = false;
    win.clearTimeout(timer);
    placed = null;
    walking = false;
    acting = false;
    const m = ++tok.pose;
    ++tok.title;
    dropTitle();
    h1 = next;
    h1Text = next?.textContent ?? '';
    joinM = 0;
    measure();
    const waiting = !!next && win.getComputedStyle(next).visibility === 'hidden';
    const inView = !!next && measureTitle(next);
    // On the first page the title only comes in if it has not been seen yet, so it never vanishes in front of a reader.
    const moves = o.animateTitle && !still() && inView;
    // On a phone the menu closes over the chosen item, so the title is typed there too, in a short version.
    const closes = compact() && !landing && !!tag;
    playing = moves && (again || closes || (first && waiting && !typed()));
    // A title is typed on the yolk's line, so the frame waits for it. Round the content it grows out of the current label.
    if (playing || landing) frameTo(0);
    else if (framing === 'corner') frameTo(1);
    if (playing) {
      T.c = 0;
      try {
        win.sessionStorage.setItem(TYPED, '1');
      } catch {
        // Storage is blocked.
      }
    } else if (moves && landing && was) {
      // The site's name comes down from the header and becomes the heading.
      const k = was.size / site!.size;
      Object.assign(T, { x: was.x - N.x, y: was.y - (N.h * k) / 2 - N.y, k });
      settleTitle();
    } else if (moves && tag) dropFromTag(tag);
    paintTitle();
    if (next) next.dataset.yolkReady = '';
    try {
      if (!playing) {
        if (still()) {
          Object.assign(p, REST);
          Object.assign(away, HOME);
        } else if (tag && moves) {
          // It looks after the title.
          void home(m, { eye: 1, lx: 0.5, ly: 1 }).then(() => wait(700, m)).then(() => to(REST, 320, m)).then(schedule).catch(ignore);
        } else void home(m).then(schedule).catch(ignore);
        await grow(wanted, !first || waiting);
        return;
      }
      const shut = open ? grow(false).catch(ignore) : undefined;
      await titleAct(m, first, closes ? shut : undefined);
      await to(REST, 320, m);
      schedule();
    } catch (e) {
      // Something else took the menu while it opened at the end.
      if (m === tok.pose) {
        playing = false;
        frameTo(1);
      }
      ignore(e);
    }
  }

  // ── things it can do ──
  const ACTS: Record<YolkAct, (m: number) => Promise<void>> = {
    async look(m) {
      await to({ eye: 1 }, 320, m);
      await to({ lx: -1 }, 520, m);
      await wait(420, m);
      await blink(m);
      await to({ lx: 1, ly: 0.4 }, 760, m);
      await wait(520, m);
      await blink(m);
      await to({ lx: 0, ly: 0 }, 480, m);
      await to({ eye: 0 }, 320, m);
    },
    async sunglasses(m) {
      await to({ eye: 1, ly: -0.6 }, 380, m);
      await wait(200, m);
      await to({ gl: 1, ly: 0 }, 620, m);
      await to({ sy: 0.94, sx: 1.04 }, 130, m);
      await to({ sy: 1, sx: 1 }, 240, m);
      await to({ rot: -7 }, 560, m);
      await wait(1500, m);
      await to({ rot: 0 }, 480, m);
      await to({ gl: 0 }, 520, m);
      await blink(m);
      await to({ eye: 0 }, 300, m);
    },
    async sun(m) {
      await to({ sy: 0.9, sx: 1.06 }, 380, m);
      await to({ round: 1, sy: 1.04, sx: 1.04, ray: 1 }, 900, m);
      await to({ eye: 1 }, 260, m);
      await wait(700, m);
      await blink(m);
      await wait(900, m);
      await to({ eye: 0, ray: 0, round: 0, sx: 1, sy: 1 }, 820, m);
    },
    async walk(m) {
      if (open) await grow(false);
      const room = Math.floor((root.offsetWidth / unit - 60) / (STRIDE * Math.PI * 2)) * 2;
      const there = clamp(room, 2, vertical() ? 10 : 16) * Math.PI;
      const go = (a: number, b: number, half: number) =>
        run('pose', m, (Math.abs(b - a) / Math.PI) * half, (t) => {
          const q = t < 0.08 ? (t * t) / 0.16 / 0.92 : t > 0.92 ? 1 - (1 - t) ** 2 / 0.16 / 0.92 : (t - 0.04) / 0.92;
          p.step = lerp(a, b, clamp(q, 0, 1));
          p.dx = p.step * STRIDE;
        });
      await to({ eye: 1, lx: 0.9 }, 420, m);
      await to({ sy: 0.88, sx: 1.06 }, 300, m);
      await to({ leg: 1, sy: 1, sx: 1 }, 520, m);
      await wait(300, m);
      await go(0, there, 300);
      await to({ lx: 0, ly: -0.8 }, 420, m);
      await wait(500, m);
      await blink(m);
      // It keeps facing the way it came and moonwalks back.
      await to({ lx: 0.9, ly: 0, moon: 1, rot: 5 }, 520, m);
      await wait(160, m);
      await go(there, 0, 380);
      await to({ lx: 0, moon: 0, rot: 0 }, 360, m);
      await to({ leg: 0, sy: 0.93, sx: 1.04 }, 460, m);
      await to({ sy: 1, sx: 1, eye: 0 }, 360, m);
      if (open !== wanted) await grow(wanted);
    },
  };
  async function act(name: YolkAct) {
    // Nothing to see when every move is instant.
    if (!started || still()) return;
    const m = takeOver(name !== 'walk');
    walking = name === 'walk';
    acting = true;
    try {
      await home(m);
      await ACTS[name](m);
      walking = false;
      acting = false;
      await to(REST, 260, m);
      schedule();
    } catch (e) {
      ignore(e);
    }
  }

  /** At rest: now and then it opens its eyes. After three times without a visitor it falls still. */
  function schedule() {
    win.clearTimeout(timer);
    if (off.signal.aborted || still() || placed || (alone >= 3 && !lively)) return;
    timer = win.setTimeout(() => {
      if (doc.hidden || !onScreen || playing || switching || hand.open || shapes.shape() !== 'yolk') {
        schedule();
        return;
      }
      alone++;
      const pool: YolkAct[] = lively ? ['sunglasses', 'sun', 'look'] : ['look'];
      void act(pool[alone % pool.length]);
    }, lively ? 1500 + Math.random() * 1500 : 8000 + Math.random() * 3000);
  }

  // ── the arms that serve: who asks for one ──
  /** The mouse or the keyboard is on the yolk: all of them. */
  let wantsAll = false;
  /** The label with the keyboard's focus, and the one the mouse is near. */
  let focused: Item | null = null;
  let near: Item | null = null;
  function reachTo(it: Item, hold: number) {
    if (!serving() || still() || !own.includes(it)) return;
    reachFor(it.arm, hold);
    swinging = true;
    wake();
  }
  /** Arms are kept out for as long as someone asks for them. */
  function keepOut() {
    if (!serving() || !started) return;
    const { hold } = valuesNow();
    const asked = !still() && !hand.open;
    const all = kind === 'stay' || (asked && wantsAll && !leadsBack());
    items.forEach((it) => {
      const keep = belongs(it) && (all || (asked && it === (focused ?? near)) || (it === beat?.it && !landed()));
      if (keep === it.arm.keep) return;
      it.arm.keep = keep;
      if (!still()) {
        if (keep) reachFor(it.arm, hold);
        // One lets go as the next takes hold.
        else letGo(it.arm, focused || near ? 0.15 : hold / 2);
      } else if (own.includes(it)) settleArms(own.map((i) => i.arm), stance());
      swinging = true;
    });
    dirty = true;
    wake();
  }
  /** What is still being brought is in its place now: the visitor comes first. */
  function hurryUp() {
    if (!serving() || !open || playing) return;
    const brought = own.map((it) => hurry(it.arm));
    if (!brought.includes(true)) return;
    swinging = true;
    paintMenu();
  }

  // ── the yolk as a button: a click is the menu, at once. Press and hold for the hand ──
  function toggleMenu() {
    // The menu that just came because the mouse arrived does not close under the same movement's click.
    wanted = !open || win.performance.now() - shownAt < 700;
    calledAt = win.performance.now();
    reason = 'press';
    const m = takeOver();
    reason = 'auto';
    if (hand.open) closeHand();
    const glance = wanted ? { eye: 1, ly: vertical() ? 1 : 0.3, lx: vertical() ? 0.3 : 1 } : { eye: 0 };
    (async () => {
      await home(m, { ...glance, sy: 0.9, sx: 1.06 });
      await to({ sy: 1, sx: 1 }, 160, m);
      await wait(500, m);
      await to(REST, 320, m);
      schedule();
    })().catch(ignore);
  }

  /** When the mouse on the yolk or the title last brought the menu. */
  let shownAt = -Infinity;
  /** The mouse is on the yolk or the title: the menu comes, if it is away. */
  function showMenu() {
    if (!started || open || wanted || playing || switching || placed || hand.open) return;
    wanted = true;
    shownAt = win.performance.now();
    reason = 'hover';
    const m = takeOver();
    reason = 'auto';
    home(m, { eye: 1, lx: vertical() ? 0.3 : 1, ly: vertical() ? 1 : 0.3 }).then(() => wait(500, m)).then(() => to(REST, 320, m)).then(schedule).catch(ignore);
  }

  /** The page opens or closes the menu. While the yolk is using the space, the menu follows when it is done. */
  function setOpen(want: boolean) {
    const busy = !placed && (playing || switching || hand.open || walking || p.leg > 0 || open !== wanted);
    wanted = want;
    if (!started || busy || open === want) return;
    reason = 'page';
    menuTo(want, true);
    reason = 'auto';
  }

  /** `rested`: it came because the mouse lay still, so it goes when the mouse does. */
  const hand = { m: 0, open: false, rested: false };
  const handButtons = () => [...handBox.querySelectorAll<HTMLButtonElement>('button')];
  function openHand(focus = false) {
    if (hand.open && focus) {
      hand.rested = false;
      handButtons()[0]?.focus();
    }
    if (hand.open || !handButtons().length) return;
    const m = takeOver(false);
    hand.open = true;
    hand.rested = false;
    handBox.hidden = false;
    root.dataset.hand = '';
    // Where the options hang among the labels, the menu goes home first and comes back afterwards.
    if (open && !(serving() && !vertical())) menuTo(false);
    keepOut();
    home(m, { eye: 1, lx: 0.3, ly: 1 }).catch(ignore);
    handTo(1);
    if (focus) handButtons()[0]?.focus();
  }
  function handTo(goal: number) {
    const m = ++tok.hand;
    const from = hand.m;
    run('hand', m, goal ? 320 : 180, (t) => {
      hand.m = lerp(from, goal, soft(t));
      handBox.style.opacity = String(clamp((hand.m - 0.5) * 2, 0, 1));
      dirty = true;
    }).then(() => { if (!goal) handBox.hidden = true; }).catch(ignore);
  }
  function closeHand(back = false) {
    if (!hand.open) return;
    hand.open = false;
    delete root.dataset.hand;
    if (back || handBox.contains(doc.activeElement)) button.focus({ preventScroll: true });
    handTo(0);
  }
  function dismissHand(back = false) {
    if (!hand.open) return;
    closeHand(back);
    settle();
  }
  function choose(id: string) {
    closeHand();
    if (id !== 'layout') {
      settle();
      void act(id as YolkAct);
      return;
    }
    settle();
    o.onOrientation(asked === 'horizontal' ? 'vertical' : 'horizontal');
  }

  async function switchTo(next: YolkNavOrientation) {
    if (next === asked) return;
    asked = next;
    if (switching) return;
    if (!started || compact() || landing) {
      orientation = next;
      measure();
      return;
    }
    const m = takeOver(false);
    switching = true;
    home(m, { eye: 1 }).catch(ignore);
    // Whatever happens while the old menu closes, the switch is made.
    await grow(false).catch(ignore);
    if (off.signal.aborted) return;
    // The page moves over to make room; the title keeps its place for a moment and then follows.
    const was = h1?.getBoundingClientRect();
    orientation = asked;
    items.forEach((it) => { it.arm.live = false; it.reach = sprung(0); });
    joinM = 0;
    measure();
    const now = h1?.getBoundingClientRect();
    if (was && now && !still()) {
      T.x += (was.left - now.left) / unit;
      T.y += (was.top - now.top) / unit;
      paintTitle();
      settleTitle();
    }
    switching = false;
    menuTo(wanted, true);
    if (m !== tok.pose) return;
    await wait(700, m).then(() => to(REST, 320, m)).then(schedule).catch(ignore);
  }

  // ── a page places the yolk ──
  function applyPlace() {
    if (!placed) return;
    for (const k of Object.keys(placed) as (keyof Placed)[]) {
      const v = placed[k] + (lag[k] ?? 0) * lagLeft;
      if (k === 'x' || k === 'y' || k === 'k') away[k] = v;
      else p[k] = v;
    }
    wake();
  }
  function place(at: YolkPlace) {
    if (!started) {
      early = at;
      return;
    }
    // Under reduced motion it stays in the header. Just after a press too: the opening menu can scroll the page by itself.
    if (still() || win.performance.now() - calledAt < 900) return;
    const next = placedPose(at);
    if (!placed) {
      // The page may have opened or closed the menu while the title was coming in.
      takeOver(!hand.open && !switching);
      const now: Placed = { ...p, ...away };
      for (const k of Object.keys(next) as (keyof Placed)[]) lag[k] = now[k] - next[k];
      const m = ++tok.lag;
      lagLeft = 1;
      run('lag', m, 420, (t) => {
        lagLeft = 1 - soft(t);
        applyPlace();
      }).catch(ignore);
    }
    placed = next;
    applyPlace();
  }

  // ── listening ──
  let holdTimer = 0;
  let down = false;
  let held = false;
  let over: HTMLButtonElement | null = null;
  const hover = (b: HTMLButtonElement | null) => {
    if (b === over) return;
    over?.removeAttribute('data-over');
    b?.setAttribute('data-over', '');
    over = b;
  };
  /** The mouse lies still on the yolk: its options come, without a press. */
  const rest = createRest(() => {
    if (!started || playing || switching || placed || hand.open) return;
    openHand();
    hand.rested = hand.open;
  });
  let leaving = 0;
  on(win, 'pointerover', (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const at = e.target as Node;
    const onYolk = button.contains(at);
    const inside = onYolk || !!h1?.contains(at);
    // The page can also move under a mouse that lies still; that is no reaching for it.
    const moved = e.clientX !== mouse.x || e.clientY !== mouse.y;
    if (!inside) win.clearTimeout(showTimer);
    else if (!reached && moved) showTimer = win.setTimeout(showMenu, 120);
    reached = inside;
    if (!onYolk) rest.stop();
    if (!hand.rested) return;
    win.clearTimeout(leaving);
    if (!onYolk && !handBox.contains(at)) leaving = win.setTimeout(() => { if (hand.rested) dismissHand(); }, 400);
  });
  on(win, 'pointermove', (e: PointerEvent) => { mouse = { x: e.clientX, y: e.clientY }; }, { passive: true });
  let mouse = { x: -1, y: -1 };
  let showTimer = 0;
  /** The mouse is on the yolk or the title; it brings the menu once, until it has left. */
  let reached = false;
  on(button, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !e.buttons) rest.move(e.clientX, e.clientY);
  });
  const release = () => {
    down = false;
    win.clearTimeout(holdTimer);
    hover(null);
  };
  on(button, 'pointerdown', (e: PointerEvent) => {
    held = false;
    win.clearTimeout(showTimer);
    rest.stop(true);
    if (e.button) return;
    down = true;
    button.setPointerCapture?.(e.pointerId);
    holdTimer = win.setTimeout(() => {
      if (!handButtons().length) return;
      held = true;
      openHand();
    }, 420);
  });
  on(button, 'pointermove', (e: PointerEvent) => {
    if (!held || !hand.open) return;
    const hit = doc.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('button') ?? null;
    hover(hit && handBox.contains(hit) ? hit : null);
  });
  on(button, 'pointerup', () => {
    const id = held ? over?.dataset.option : undefined;
    release();
    if (id) choose(id);
    win.setTimeout(() => { held = false; });
  });
  on(button, 'pointercancel', release);
  on(button, 'click', () => {
    if (held) held = false;
    else if (leadsBack()) o.onBack();
    else toggleMenu();
  });
  on(button, 'contextmenu', (e: MouseEvent) => {
    e.preventDefault();
    win.clearTimeout(holdTimer);
    // A long press on a touch screen also arrives here; its release must not count as a click.
    held = down && handButtons().length > 0;
    openHand(e.button === 0 && !down);
  });
  on(button, 'keydown', (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown') return;
    e.preventDefault();
    openHand(true);
  });
  on(handBox, 'click', (e: MouseEvent) => {
    const id = (e.target as Element).closest<HTMLElement>('button')?.dataset.option;
    if (id) choose(id);
  });
  on(handBox, 'keydown', (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const b = handButtons();
    b[(b.indexOf(doc.activeElement as HTMLButtonElement) + step + b.length) % b.length].focus();
  });
  on(handBox, 'focusout', (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && hand.open && !handBox.contains(next) && next !== button) {
      hand.open = false;
      delete root.dataset.hand;
      handTo(0);
      settle();
    }
  });

  const reachAll = (next: boolean) => {
    if (next === wantsAll) return;
    wantsAll = next;
    keepOut();
  };
  on(button, 'pointerenter', (e: PointerEvent) => { if (e.pointerType === 'mouse') reachAll(true); });
  on(button, 'pointerleave blur', () => reachAll(false));
  on(button, 'focus', () => { if (button.matches(':focus-visible')) reachAll(true); });
  on(win, 'pointermove', (e: PointerEvent) => {
    if (kind !== 'approach' || e.pointerType !== 'mouse' || !open) return;
    const away = ({ label }: Item) => {
      const b = label.getBoundingClientRect();
      return Math.hypot(Math.max(b.left - e.clientX, 0, e.clientX - b.right), Math.max(b.top - e.clientY, 0, e.clientY - b.bottom));
    };
    const [first] = own.filter(belongs).map((it) => ({ it, far: away(it) })).filter(({ far }) => far < NEAR).sort((a, b) => a.far - b.far);
    if ((first?.it ?? null) === near) return;
    near = first?.it ?? null;
    keepOut();
  }, { passive: true });
  on(doc.documentElement, 'pointerleave', () => {
    if (!near) return;
    near = null;
    keepOut();
  });
  on(win, 'wheel keydown', hurryUp, { passive: true });
  /** A label that is pressed in the air counts as pressed, though it jumps to its place. */
  let caught: { label: HTMLElement; x: number; y: number } | null = null;
  on(win, 'pointerdown', (e: PointerEvent) => {
    const it = e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ? undefined : own.find((i) => i.label.contains(e.target as Node));
    caught = it && serving() && !it.arm.placed && belongs(it) ? { label: it.label, x: e.clientX, y: e.clientY } : null;
    if (!button.contains(e.target as Node)) hurryUp();
  }, { capture: true });
  on(win, 'pointerup pointercancel', (e: PointerEvent) => {
    const pressed = caught;
    caught = null;
    // Moved away before letting go: they thought better of it.
    if (!pressed || e.type !== 'pointerup' || Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 10) return;
    if (!pressed.label.contains(doc.elementFromPoint(e.clientX, e.clientY))) pressed.label.click();
  });

  let last = { x: 0, y: 0 };
  on(win, 'pointerdown', (e: PointerEvent) => {
    last = { x: e.clientX, y: e.clientY };
    if (hand.open && !handBox.contains(e.target as Node) && !button.contains(e.target as Node)) dismissHand();
  }, { capture: true });
  // Reaching for the menu brings it, whatever the yolk is doing.
  on(root, 'pointermove', (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || hand.open || switching || placed || open === wanted || e.buttons) return;
    if (button.contains(e.target as Node) || Math.hypot(e.clientX - last.x, e.clientY - last.y) < 40) return;
    settle();
  });
  on(win, 'keydown', (e: KeyboardEvent) => {
    if (e.key === 'Escape' && hand.open) {
      dismissHand(true);
      return;
    }
    if ((e.key === 'Escape' || e.key === 'Tab') && (playing || open !== wanted) && !hand.open && !switching) settle();
  });
  on(win, 'pointerdown keydown scroll', () => {
    const asleep = alone >= 3;
    alone = 0;
    if (asleep) {
      schedule();
      wake();
    }
  }, { passive: true });

  function bind(it: Item) {
    const busy = () => playing || switching || !!placed || still() || hand.open;
    const look = (e: Event) => {
      it.hot = true;
      if (e.type === 'focusin' && it.label.matches(':focus-visible')) {
        focused = it;
        keepOut();
      }
      wake();
      if (busy()) return;
      const b = it.label.getBoundingClientRect();
      const at = root.getBoundingClientRect();
      const a = Math.atan2((b.top + b.bottom) / 2 - at.top - C * unit, (b.left + b.right) / 2 - at.left - C * unit);
      home(takeOver(), { eye: 1, lx: Math.cos(a), ly: Math.sin(a) }).catch(ignore);
    };
    const leave = (e: Event) => {
      it.hot = false;
      if (e.type === 'focusout' && focused === it) {
        focused = null;
        keepOut();
      }
      wake();
      if (busy()) return;
      const m = takeOver();
      wait(350, m).then(() => home(m)).then(schedule).catch(ignore);
    };
    on(it.label, 'pointerenter focusin', look);
    on(it.label, 'pointerleave focusout', leave);
  }

  // ── keeping up with the page ──
  let queued = 0;
  /** The page changed in some way: look for a new title, else only measure again. */
  function refresh() {
    if (queued || !started) return;
    queued = win.requestAnimationFrame(() => {
      queued = 0;
      const next = o.title();
      if (next !== h1 || (next && next.textContent !== h1Text)) void arrive(false);
      else measure();
      watch();
    });
  }
  const sizes = typeof win.ResizeObserver === 'function' ? new win.ResizeObserver(refresh) : null;
  let watched: Element[] = [];
  function watch() {
    const next = [root, list, o.content(), o.title()].filter((e): e is HTMLElement => !!e);
    if (next.length === watched.length && next.every((e, i) => e === watched[i])) return;
    sizes?.disconnect();
    next.forEach((e) => sizes?.observe(e));
    watched = next;
  }
  const seen = typeof win.IntersectionObserver === 'function'
    ? new win.IntersectionObserver((all) => {
      onScreen = all[all.length - 1].isIntersecting;
      wake();
    })
    : null;
  // A theme change repaints the lines.
  const themes = new win.MutationObserver(refresh);
  for (let e: Element | null = root.parentElement; e; e = e.parentElement) {
    if (e.hasAttribute('data-theme') || e === doc.documentElement || e === doc.body) themes.observe(e, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  }
  // In a sticky header the content moves against the menu while the page scrolls.
  on(win, 'scroll', () => {
    if (copy) paintTitle();
    if (!started || !page) return;
    const content = o.content();
    if (content && Math.abs(content.getBoundingClientRect().top - root.getBoundingClientRect().top - page.t * unit) > 0.5) refresh();
  }, { passive: true });
  on(narrow, 'change', () => {
    o.onMode(compact(), still());
    wanted = opens();
    if (hand.open) closeHand();
    if (!started) return;
    settle();
    measure();
  });
  on(motion, 'change', () => {
    o.onMode(compact(), still());
    if (!started) return;
    settle();
    wake();
  });

  /** Labels that have their listeners: those of a closed item stay in the page and come back. */
  const known = new WeakMap<HTMLElement, Item>();
  function makeWay() {
    items.forEach((it) => {
      it.gone = neighbours === 'leave' && !it.opened && items.some((s) => s.opened && s.parent === it.parent);
      // Without motion nothing brings it there later.
      if (still()) it.arm.on = belongs(it);
    });
    dirty = true;
  }
  /** Returns whether the labels are others than before. */
  function setItems() {
    const lis = [...list.querySelectorAll('li')].filter((li) => !li.closest('ul[hidden]'));
    const changed = lis.length !== items.length || lis.some((li, i) => li !== items[i].li || li.firstElementChild !== items[i].label);
    if (changed) {
      const before = items;
      items = lis.map((li) => {
        const label = li.firstElementChild as HTMLElement;
        const parent = lis.indexOf(li.parentElement!.closest('li')!);
        const old = before.find((i) => i.li === li);
        const it = known.get(label);
        if (it) return Object.assign(it, { parent, hot: !!old && it.hot }, old ? {} : { arm: newArm(), reach: sprung(0) });
        const made: Item = { li, label, parent, lut: [], arm: old?.arm ?? newArm(), reach: old?.reach ?? sprung(0), hot: false, e: 0, opened: false, gone: false, look: PLAIN };
        known.set(label, made);
        bind(made);
        return made;
      });
    }
    current = lis.findIndex((li) => li.hasAttribute('data-current'));
    items.forEach((it) => { it.opened = it.label.hasAttribute('data-opened'); });
    makeWay();
    if (started) measure();
    // The controls are there from the first moment, the labels come later.
    else makeRoom();
    return changed;
  }

  let mini: ReturnType<typeof createMini> | null = null;
  async function start() {
    o.onMode(compact(), still());
    const fonts = doc.fonts?.ready;
    // The title is measured in its own typeface, but nobody waits long for a font.
    if (fonts && !still()) await Promise.race([fonts, new Promise((ok) => win.setTimeout(ok, 1200))]);
    if (off.signal.aborted) return;
    started = true;
    delete root.dataset.wait;
    seen?.observe(svg);
    watch();
    mini = createMini({
      el: part('mini'), grab: part<HTMLElement>('grab'), root, button, content: o.content, still, reading: readingMark,
      edge: () => {
        const x = frame?.box.l ?? (open ? lines.edge?.x : undefined);
        return x === undefined ? null : root.getBoundingClientRect().left + x * unit;
      },
    });
    const arrived = arrive(true);
    if (early) place(early);
    early = null;
    await arrived;
  }

  setItems();
  void start();

  const engine = {
    /** The items, the current page or the targets may have changed. */
    update(nextHref: string | undefined, nextLanding: boolean) {
      const turned = nextLanding !== landing;
      const moved = nextHref !== pageHref || turned;
      pageHref = nextHref;
      landing = nextLanding;
      const before = site;
      if (turned) nameWas = landing ? before : null;
      const was = items[current]?.li;
      if (moved && started) keeps = tone();
      const changed = setItems();
      if (!started) return;
      if (turned) endBeat();
      else if (moved) sendHome();
      if (turned && !landing && before) riseSite(before);
      if (moved || items[current]?.li !== was) joinM = 0;
      const next = o.title();
      if (next !== h1 || (next && next.textContent !== h1Text)) void arrive(false);
      else if (moved) {
        if (landing) wanted = true;
        else if (compact()) wanted = false;
        // At the end of the title the menu opens by itself.
        if (!playing && (open !== wanted || open)) menuTo(wanted, true);
      } else if (open && !playing && !switching && (changed || items[current]?.li !== was)) menuTo(true, true);
      watch();
    },
    setOrientation: (next: YolkNavOrientation) => void switchTo(next),
    setArms(next: YolkNavArms) {
      if (next === kind) return;
      kind = next;
      if (!started) return;
      // Others stand elsewhere and hold elsewhere.
      measure();
      keepOut();
      settleArms(own.map((it) => it.arm), stance());
      paintMenu();
    },
    setCharacter(next: YolkNavCharacter, own: Partial<YolkNavValues>) {
      const was = still();
      character = next;
      values = own;
      if (was !== still()) o.onMode(compact(), still());
      if (!started) return;
      if (still() && !was) settle();
      measure();
    },
    setBack(next: boolean) {
      back = next;
      if (started) wake();
    },
    setFrame(next: YolkNavFrame) {
      if (next === framing) return;
      framing = next;
      if (!started) return;
      measure();
      if (!playing) frameTo(1);
    },
    setNeighbours(next: YolkNavNeighbours) {
      if (next === neighbours) return;
      neighbours = next;
      makeWay();
      if (!started) return;
      measure();
      if (open && !playing && !switching) menuTo(true, true);
    },
    setPulse(next: boolean) {
      pulses = next;
    },
    setLively(next: boolean) {
      if (next === lively) return;
      lively = next;
      wake();
      if (!started || placed) return;
      if (!next) settle();
      else if (!playing) {
        alone = 2;
        void act('sunglasses');
      }
    },
    setReducedMotion(next: boolean) {
      if (next === reduced) return;
      reduced = next;
      o.onMode(compact(), still());
      if (started) settle();
    },
    setReadingMark(next: boolean) {
      readingMark = next;
      mini?.update(next);
    },
    play: (name: YolkAct) => void act(name),
    setOpen,
    place,
    comeHome() {
      early = null;
      if (started) settle();
    },
    replayTitle() {
      if (started) void arrive(false, true);
    },
    destroy() {
      off.abort();
      mini?.destroy();
      rest.stop();
      win.clearTimeout(showTimer);
      win.clearTimeout(leaving);
      win.clearTimeout(timer);
      win.clearTimeout(holdTimer);
      win.clearTimeout(nap);
      win.cancelAnimationFrame(queued);
      (Object.keys(tok) as Channel[]).forEach((k) => { tok[k]++; });
      sizes?.disconnect();
      seen?.disconnect();
      themes.disconnect();
      dropTitle();
      // As it was rendered, so a nav that is mounted again (React's strict mode) starts over.
      if (h1) delete h1.dataset.yolkReady;
      items.forEach(({ label }) => Object.assign(label.style, { opacity: '', transform: '', visibility: '' }));
      frameEl.style.display = '';
      delete root.dataset.open;
      delete root.dataset.hand;
      delete root.dataset.away;
      delete root.dataset.shape;
      delete root.dataset.tight;
      root.dataset.wait = '';
      handBox.hidden = true;
    },
    /** For tests. */
    state: () => ({ p, away, T, push, hand, m: items.map(shareOf), joinM, frame, frameM, beat: beat && { t: beat.t, taken: beat.taken, landed: landed() }, tone: tone(), looks: items.map((i) => i.look), open, wanted, playing, switching, started, placed: !!placed, idle: !awake && !nap, resting: !!nap, swinging, kind, orientation, shape: shapes.shape(), arms: items.map(({ arm }) => arm.phase), vertical: vertical() }),
  };
  engines.set(root, engine);
  return engine;
}
