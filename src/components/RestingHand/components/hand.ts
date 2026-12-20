/** Draws the open hand: a ring around the pointer, the fingers that grow out of it, and the labels on their tips. No React. */
import { clamp, halfWidth, membranePath, YOLK_BOX, yolkRadius } from '../../../utils/yolkGeometry';
import { createClock, fingerPath, fingerReach, pointAt, readFeel, settled, sprung, stepSpring, taperPoints } from '../../../utils/yolkPhysics';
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
}

export function openHand({ panel, place, touch, column, still }: HandOptions) {
  const labels = [...panel.querySelectorAll<HTMLElement>('[data-option]')];
  const fingers = [...panel.querySelectorAll<SVGPathElement>('[data-finger]')];
  const gradients = [...panel.querySelectorAll<SVGLinearGradientElement>('linearGradient')];
  const ring = panel.querySelector<SVGGElement>('[data-ring]')!;
  const swell = ring.querySelector('path')!;
  const { weight, line, spring } = readFeel(panel);
  const height = Math.max(32, ...labels.map((l) => l.offsetHeight));
  const box = touch ? FINGER_RING : RING;
  const way = spread({
    x: place.x, y: place.y, widths: labels.map((l) => l.offsetWidth), height, ring: box, column,
    room: { l: EDGE, t: EDGE, r: (document.documentElement.clientWidth || window.innerWidth) - EDGE, b: window.innerHeight - EDGE },
    title: boxesOf(TITLE, place.target), menu: boxesOf(MENU, place.target),
  });

  const mid = Math.atan2(way.ends.reduce((s, e) => s + e.y - way.y, 0), way.ends.reduce((s, e) => s + e.x - way.x, 0));
  const k = (weight * 28) / YOLK_BOX;
  const inner = yolkRadius(box) - BAND * weight;
  const hole = (inner * YOLK_BOX) / box;
  const band = (BAND * weight * YOLK_BOX) / box;
  ring.querySelector('[data-hole]')!.setAttribute('r', String(hole));
  ring.querySelector('[data-band]')!.setAttribute('r', String(hole + band / 2));
  ring.querySelector('[data-band]')!.setAttribute('stroke-width', String(band));
  const arms = way.ends.map((e) => {
    // Into the corner that faces the ring, and on into the border there.
    const to = { x: e.x, y: e.y + Math.sign(Math.round(way.y - e.y)) * (height / 2 - line / 2) };
    const { pts, a } = fingerPath(way, to, mid);
    // It leaves from the band: the place the hand points at stays free.
    const start = inner + BAND * weight;
    return { pts: [pointAt(pts, start), ...pts.filter((p) => p.s > start)], a, start, len: pts[pts.length - 1].s };
  });
  arms.forEach(({ pts }, i) => {
    const end = pts[pts.length - 1];
    Object.entries({ x1: way.x, y1: way.y, x2: end.x, y2: end.y }).forEach(([name, v]) => gradients[i].setAttribute(name, v.toFixed(1)));
    const l = labels[i];
    l.style.left = `${way.side > 0 ? way.ends[i].x : way.ends[i].x - way.ends[i].w}px`;
    l.style.top = `${way.ends[i].y - l.offsetHeight / 2}px`;
    l.style.transformOrigin = way.side > 0 ? '0 50%' : '100% 50%';
  });

  /** How far the ring has formed, and how far the fingers are out. */
  const formed = sprung(0, 1);
  const out = sprung(0);
  function draw() {
    const t = clamp(out.v, 0, 1);
    // The band is even, and over it lies the yolk's own outline around the same hole: it swells towards every finger.
    swell.setAttribute('d', membranePath({ pulls: arms.map(({ a }) => ({ a, k: 0.8 * clamp(out.v * 2, 0, 1) })) }));
    const size = (Math.max(0, formed.v) * box) / YOLK_BOX;
    ring.setAttribute('transform', `translate(${way.x} ${way.y}) scale(${size}) translate(${-YOLK_BOX / 2} ${-YOLK_BOX / 2})`);
    arms.forEach(({ pts, start, len }, i) => {
      const reach = fingerReach(t, i);
      const far = start + reach * (len - start);
      const shape = reach > 0.01 ? taperPoints(pts, far, (s) => Math.max(0.5, k * halfWidth(clamp((s - start) / (len - start), 0, 1), line / 2 / k))) : [];
      fingers[i].setAttribute('d', shape.length ? `M${shape.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}Z` : '');
      // The label rides on the fingertip.
      const v = clamp(reach * 1.6 - 0.6, 0, 1);
      const tip = pointAt(pts, far);
      const end = pts[pts.length - 1];
      labels[i].style.transform = v === 1 && reach === 1 ? '' : `translate(${tip.x - end.x}px, ${tip.y - end.y}px) scale(${v})`;
      labels[i].style.opacity = v === 1 ? '' : String(v);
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

  const xs = way.ends.flatMap((e) => [e.x, e.x + way.side * e.w]);
  const ys = way.ends.flatMap((e) => [e.y - height / 2, e.y + height / 2]);
  return {
    /** The options and the place the hand rests on. */
    box: { l: Math.min(way.x, ...xs), r: Math.max(way.x, ...xs), t: Math.min(way.y, ...ys), b: Math.max(way.y, ...ys) },
    /** The options from top to bottom. */
    order: way.ends.map((e, i) => ({ y: e.y, i })).sort((a, b) => a.y - b.y).map(({ i }) => labels[i]),
    close() {
      cancelAnimationFrame(raf);
    },
  };
}
