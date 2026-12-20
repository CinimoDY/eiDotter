/** Draws the open hand: a ring around the pointer, the fingers that grow out of it, and the options on their tips, as labels or as round buttons. No React. */
import { clamp, halfWidth, membranePath, YOLK_BOX, yolkRadius } from '../../../utils/yolkGeometry';
import { createClock, fingerPath, fingerReach, pointAt, readFeel, settled, sprung, stepSpring, taperPoints } from '../../../utils/yolkPhysics';
import { MOST_ROUND, RIM_LABEL, rimPaths, ROUND, roundSpread, stemPath } from './round';
import { CENTRE, sliceAngles, slicePath } from './slices';
import type { Aim } from './slices';
import { spread } from './spread';
import type { Box } from './spread';

/** The box of the ring around a mouse pointer, and around a finger, which covers more. Its radius is 0.42 of that. */
const RING = 32;
const FINGER_RING = 72;
/** How wide the ring's band is. */
const BAND = 2.5;
const EDGE = 8;
/** A site marks its own title with this; eidotter's headers are known. */
const TITLE = '[data-resting-hand-clear], .eidotter-header__branding';
const MENU = 'nav a, nav button, [role="navigation"] a, [role="navigation"] button, .eidotter-yolk-nav__button';

function boxesOf(selector: string, target: Element): Box[] {
  return [...document.querySelectorAll(selector)]
    .filter((e) => !e.contains(target) && e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false)
    .map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight)
    .map((r) => ({ l: r.left, r: r.right, t: r.top, b: r.bottom }));
}

export interface HandOptions {
  panel: HTMLElement;
  place: { target: Element; x: number; y: number };
  /** Opened by a finger on a touch screen. */
  touch: boolean;
  column: boolean;
  still: boolean;
  /** Opened by a press: each option gets a slice to touch, and the centre cancels. */
  sliced?: boolean;
}

interface Drawn {
  /** Angles at which the ring swells towards a finger. */
  pulls: number[];
  /** Finger `i`, out as far as `reach` (0 to 1): its path, the size of its option, and how far that is from its place. */
  finger: (i: number, reach: number) => { d: string; v: number; x: number; y: number };
  box: Box;
  /** The height at which each option stands. */
  ys: number[];
  /** Where each option is from the place, for its slice. Null: a column, which gets none. */
  aims: Aim[] | null;
}

export function openHand({ panel, place, touch, column, still, sliced = false }: HandOptions) {
  const labels = [...panel.querySelectorAll<HTMLElement>('[data-option]')];
  const fingers = [...panel.querySelectorAll<SVGPathElement>('[data-finger]')];
  const gradients = [...panel.querySelectorAll<SVGLinearGradientElement>('linearGradient')];
  const ring = panel.querySelector<SVGGElement>('[data-ring]')!;
  const swell = ring.querySelector('path')!;
  const { weight, line, spring } = readFeel(panel);
  const box = touch ? FINGER_RING : RING;
  const room = { l: EDGE, t: EDGE, r: (document.documentElement.clientWidth || window.innerWidth) - EDGE, b: window.innerHeight - EDGE };
  const title = boxesOf(TITLE, place.target);
  const menu = boxesOf(MENU, place.target);

  const inner = yolkRadius(box) - BAND * weight;
  const hole = (inner * YOLK_BOX) / box;
  const band = (BAND * weight * YOLK_BOX) / box;
  ring.querySelector('[data-hole]')!.setAttribute('r', String(hole));
  ring.querySelector('[data-band]')!.setAttribute('r', String(hole + band / 2));
  ring.querySelector('[data-band]')!.setAttribute('stroke-width', String(band));
  // The fingers leave from the band: the place the hand points at stays free.
  const start = inner + BAND * weight;
  const runGradient = (i: number, end: { x: number; y: number }) =>
    Object.entries({ x1: place.x, y1: place.y, x2: end.x, y2: end.y }).forEach(([name, v]) => gradients[i].setAttribute(name, v.toFixed(1)));

  /** Round buttons, where every option has an icon, every label fits a rim, and all of them find a place. */
  function roundHand(): Drawn | null {
    const rims = labels.map((l) => l.querySelector<SVGSVGElement>('[data-rim]'));
    const widths = labels.map((l) => l.querySelector<HTMLElement>('[data-text]')!.offsetWidth);
    if (column || labels.length > MOST_ROUND || rims.some((r) => !r) || widths.some((w) => w > RIM_LABEL)) return null;
    const way = roundSpread({ x: place.x, y: place.y, n: labels.length, room, clear: [...title, ...menu] });
    if (!way) return null;
    panel.dataset.round = '';
    const stems = way.ends.map((e, i) => {
      const a = Math.atan2(e.y - place.y, e.x - place.x);
      const far = Math.hypot(e.x - place.x, e.y - place.y);
      const { ground, letters } = rimPaths(a, widths[i]);
      rims[i]!.querySelector('[data-ground]')!.setAttribute('d', ground);
      rims[i]!.querySelector('[data-letters]')!.setAttribute('d', letters);
      runGradient(i, { x: e.x - Math.cos(a) * ROUND, y: e.y - Math.sin(a) * ROUND });
      fingers[i].setAttribute('stroke-width', String(BAND * weight));
      labels[i].style.left = `${e.x - labels[i].offsetWidth / 2}px`;
      labels[i].style.top = `${e.y - labels[i].offsetHeight / 2}px`;
      return { a, far };
    });
    return {
      pulls: [],
      finger: (i, reach) => {
        const { a, far } = stems[i];
        const v = clamp(1 - (1 - reach) * 1.4, 0, 1);
        const now = start + reach * (far - start);
        // It comes out from under the band as a fingertip and swells into the button.
        const d = reach > 0.01 ? stemPath(place, a, start - (BAND * weight) / 2, now, Math.max(5, v * ROUND)) : '';
        return { d, v, x: Math.cos(a) * (now - far), y: Math.sin(a) * (now - far) };
      },
      box: { l: Math.min(place.x, way.box.l), r: Math.max(place.x, way.box.r), t: Math.min(place.y, way.box.t), b: Math.max(place.y, way.box.b) },
      ys: way.ends.map((e) => e.y),
      aims: stems.map(({ a, far }) => ({ a, far: far + ROUND + 4 })),
    };
  }

  function labelHand(): Drawn {
    const height = Math.max(32, ...labels.map((l) => l.offsetHeight));
    const way = spread({ x: place.x, y: place.y, widths: labels.map((l) => l.offsetWidth), height, ring: box, column, room, title, menu });
    const mid = Math.atan2(way.ends.reduce((s, e) => s + e.y - way.y, 0), way.ends.reduce((s, e) => s + e.x - way.x, 0));
    const k = (weight * 28) / YOLK_BOX;
    const arms = way.ends.map((e) => {
      // Into the corner that faces the ring, and on into the border there.
      const to = { x: e.x, y: e.y + Math.sign(Math.round(way.y - e.y)) * (height / 2 - line / 2) };
      const { pts, a } = fingerPath(way, to, mid);
      return { pts: [pointAt(pts, start), ...pts.filter((p) => p.s > start)], a, len: pts[pts.length - 1].s };
    });
    arms.forEach(({ pts }, i) => {
      runGradient(i, pts[pts.length - 1]);
      const l = labels[i];
      l.style.left = `${way.side > 0 ? way.ends[i].x : way.ends[i].x - way.ends[i].w}px`;
      l.style.top = `${way.ends[i].y - l.offsetHeight / 2}px`;
      l.style.transformOrigin = way.side > 0 ? '0 50%' : '100% 50%';
    });
    const xs = way.ends.flatMap((e) => [e.x, e.x + way.side * e.w]);
    const ys = way.ends.flatMap((e) => [e.y - height / 2, e.y + height / 2]);
    return {
      pulls: arms.map(({ a }) => a),
      finger: (i, reach) => {
        const { pts, len } = arms[i];
        const far = start + reach * (len - start);
        const shape = reach > 0.01 ? taperPoints(pts, far, (s) => Math.max(0.5, k * halfWidth(clamp((s - start) / (len - start), 0, 1), line / 2 / k))) : [];
        const tip = pointAt(pts, far);
        const end = pts[pts.length - 1];
        return {
          d: shape.length ? `M${shape.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z` : '',
          v: clamp(reach * 1.6 - 0.6, 0, 1),
          x: tip.x - end.x,
          y: tip.y - end.y,
        };
      },
      box: { l: Math.min(way.x, ...xs), r: Math.max(way.x, ...xs), t: Math.min(way.y, ...ys), b: Math.max(way.y, ...ys) },
      ys: way.ends.map((e) => e.y),
      // A column stands straight: all its labels start at one x.
      aims: labels.length > 1 && way.ends.every((e) => e.x === way.ends[0].x) ? null : way.ends.map((e) => {
        const corners = [e.x, e.x + way.side * e.w].flatMap((cx) => [e.y - height / 2, e.y + height / 2].map((cy) => Math.hypot(cx - place.x, cy - place.y)));
        return { a: Math.atan2(e.y - place.y, e.x + (way.side * e.w) / 2 - place.x), far: Math.max(...corners) + 4 };
      }),
    };
  }
  const drawn = roundHand() ?? labelHand();

  const slices = panel.querySelector<SVGGElement>('[data-slices]');
  const angles = sliced && drawn.aims ? sliceAngles(drawn.aims) : null;
  if (slices) {
    slices.style.display = angles ? '' : 'none';
    if (angles) {
      slices.querySelectorAll('[data-slice]').forEach((s, i) => s.setAttribute('d', slicePath(place, angles[i][0], angles[i][1], drawn.aims![i].far)));
      const centre = slices.querySelector('[data-centre]')!;
      Object.entries({ cx: place.x, cy: place.y, r: CENTRE }).forEach(([name, v]) => centre.setAttribute(name, String(v)));
    }
  }

  /** How far the ring has formed, and how far the fingers are out. */
  const formed = sprung(0, 1);
  const out = sprung(0);
  function draw() {
    const t = clamp(out.v, 0, 1);
    // The band is even, and over it lies the yolk's own outline around the same hole: it swells towards every finger.
    swell.setAttribute('d', membranePath({ pulls: drawn.pulls.map((a) => ({ a, k: 0.8 * clamp(out.v * 2, 0, 1) })) }));
    const size = (Math.max(0, formed.v) * box) / YOLK_BOX;
    ring.setAttribute('transform', `translate(${place.x} ${place.y}) scale(${size}) translate(${-YOLK_BOX / 2} ${-YOLK_BOX / 2})`);
    labels.forEach((label, i) => {
      const reach = fingerReach(t, i);
      const { d, v, x, y } = drawn.finger(i, reach);
      fingers[i].setAttribute('d', d);
      // The option rides on the fingertip.
      label.style.transform = v === 1 && reach === 1 ? '' : `translate(${x}px, ${y}px) scale(${v})`;
      label.style.opacity = v === 1 ? '' : String(v);
    });
  }

  let raf = 0;
  const clock = createClock();
  function frame(now: number) {
    clock.run(now, (dt) => {
      if (formed.v > 0.6) out.to = 1;
      stepSpring(formed, spring, dt);
      stepSpring(out, spring, dt);
    });
    const rest = [settled(formed), settled(out)].every(Boolean) && out.v === 1;
    draw();
    raf = rest ? 0 : requestAnimationFrame(frame);
  }
  if (still) {
    formed.v = 1;
    out.v = 1;
    draw();
  } else {
    draw();
    clock.start(performance.now());
    raf = requestAnimationFrame(frame);
  }

  return {
    /** The options and the place the hand rests on. */
    box: drawn.box,
    /** The options from top to bottom. */
    order: drawn.ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y).map(({ i }) => labels[i]),
    close() {
      cancelAnimationFrame(raf);
    },
  };
}
