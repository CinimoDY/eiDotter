/** Draws the open hand: the dot or the mini yolk, its fingers, and the labels on their tips. No React. */
import { clamp, halfWidth, lerp, membranePath, YOLK_BOX } from '../../../utils/yolkGeometry';
import { borrowMini } from '../../../utils/miniYolk';
import { createClock, fingerPath, fingerReach, pointAt, readFeel, settled, sprung, stepSpring, taperPoints } from '../../../utils/yolkPhysics';
import { spread } from './spread';
import type { Box } from './spread';

/** The width of the yolk while its options are out; the plain dot is half of it. */
export const HAND = 28;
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
  still: boolean;
}

export function openHand({ panel, place, still }: HandOptions) {
  const labels = [...panel.querySelectorAll<HTMLElement>('[data-option]')];
  const fingers = [...panel.querySelectorAll<SVGPathElement>('[data-finger]')];
  const gradients = [...panel.querySelectorAll<SVGLinearGradientElement>('linearGradient')];
  const dot = panel.querySelector<HTMLElement>('[data-dot]');
  const yolk = panel.querySelector<SVGSVGElement>('[data-mini]');
  const yolkBody = yolk?.querySelector('[data-body]');
  const { weight, line, spring } = readFeel(panel);
  const height = Math.max(32, ...labels.map((l) => l.offsetHeight));
  const mini = yolk ? borrowMini() : undefined;
  const way = spread({
    x: place.x, y: place.y, widths: labels.map((l) => l.offsetWidth), height, dot: yolk ? HAND : HAND / 2,
    room: { l: EDGE, t: EDGE, r: (document.documentElement.clientWidth || window.innerWidth) - EDGE, b: window.innerHeight - EDGE },
    title: boxesOf(TITLE, place.target), menu: boxesOf(MENU, place.target),
  });
  const from = mini?.take(way.x, way.y) ?? { x: way.x, y: way.y, size: 0 };

  const mid = Math.atan2(way.ends.reduce((s, e) => s + e.y - way.y, 0), way.ends.reduce((s, e) => s + e.x - way.x, 0));
  const k = (weight * HAND) / YOLK_BOX;
  const arms = way.ends.map((e) => {
    // Into the corner that faces the yolk, and on into the border there.
    const to = { x: e.x, y: e.y + Math.sign(Math.round(way.y - e.y)) * (height / 2 - line / 2) };
    const { pts, a } = fingerPath(way, to, mid);
    return { pts, a, len: pts[pts.length - 1].s };
  });
  arms.forEach(({ pts }, i) => {
    const end = pts[pts.length - 1];
    Object.entries({ x1: way.x, y1: way.y, x2: end.x, y2: end.y }).forEach(([name, v]) => gradients[i].setAttribute(name, v.toFixed(1)));
    const l = labels[i];
    l.style.left = `${way.side > 0 ? way.ends[i].x : way.ends[i].x - way.ends[i].w}px`;
    l.style.top = `${way.ends[i].y - l.offsetHeight / 2}px`;
    l.style.transformOrigin = way.side > 0 ? '0 50%' : '100% 50%';
  });

  /** The mini yolk's way to the hand, and how far the fingers are out. */
  const call = sprung(yolk ? 0 : 1, 1);
  const out = sprung(0);
  const at = { ...from };
  function draw() {
    const near = call.v;
    Object.assign(at, { x: lerp(from.x, way.x, near), y: lerp(from.y, way.y, near), size: Math.max(0, lerp(from.size, HAND, near)) });
    const t = clamp(out.v, 0, 1);
    if (yolk) {
      yolk.style.transform = `translate(${at.x - YOLK_BOX / 2}px, ${at.y - YOLK_BOX / 2}px) scale(${at.size / YOLK_BOX})`;
      yolkBody!.setAttribute('d', membranePath({ pulls: arms.map(({ a }) => ({ a, k: 0.8 * clamp(out.v * 2, 0, 1) })) }));
    } else dot!.style.transform = `translate(${way.x}px, ${way.y}px)`;
    arms.forEach(({ pts, len }, i) => {
      const reach = fingerReach(t, i);
      const far = reach * len;
      // The fingers hold on to the yolk while it is still settling.
      const held = pts.map((p) => {
        const q = (1 - p.s / len) ** 2;
        return { x: p.x + (at.x - way.x) * q, y: p.y + (at.y - way.y) * q, s: p.s };
      });
      const shape = far > 1 ? taperPoints(held, far, (s) => Math.max(0.5, k * halfWidth(clamp(s / len, 0, 1), line / 2 / k))) : [];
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
      if (call.v > 0.9) out.to = 1;
      stepSpring(call, spring, dt);
      stepSpring(out, spring, dt);
    });
    const rest = [settled(call), settled(out)].every(Boolean) && out.v === 1;
    draw();
    raf = rest ? 0 : requestAnimationFrame(frame);
  }
  if (still) {
    call.v = 1;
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
    box: { l: Math.min(place.x, way.x, ...xs), r: Math.max(place.x, way.x, ...xs), t: Math.min(place.y, way.y, ...ys), b: Math.max(place.y, way.y, ...ys) },
    /** The options from top to bottom. */
    order: way.ends.map((e, i) => ({ y: e.y, i })).sort((a, b) => a.y - b.y).map(({ i }) => labels[i]),
    close() {
      cancelAnimationFrame(raf);
      mini?.giveBack(at);
    },
  };
}
