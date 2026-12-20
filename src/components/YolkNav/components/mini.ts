/**
 * The mini yolk in a YolkNav: it comes out of the yolk when the page is
 * scrolled, goes down the left side of the content as the page is read, and
 * back into the yolk at the top. A RestingHand can borrow it. No React; it asks
 * for frames only while it moves.
 */
import { clamp, ease, lerp, membranePath, YOLK_BOX } from '../../../utils/yolkGeometry';
import { createClock, readFeel, settled, sprung, stepSpring } from '../../../utils/yolkPhysics';
import { miniLenders } from '../../../utils/miniYolk';
import type { MiniLender, MiniPlace } from '../../../utils/miniYolk';

/** Its width, a share of the yolk's. */
const SHARE = 0.3;
const SIZE = YOLK_BOX * SHARE;
/** It is all the way out after this much scrolling. */
const OUT = 160;
/** The least room beside the content, and the least reading, it needs. */
const GUTTER = 16;
const EDGE = 24;

export interface MiniOptions {
  el: SVGSVGElement;
  root: HTMLElement;
  button: HTMLElement;
  content: () => HTMLElement | null;
  /** The content's drawn left edge in viewport px, where there is one. */
  edge: () => number | null;
  still: () => boolean;
  /** Whether it follows the reading. */
  reading: boolean;
}

export function createMini({ el, root, button, content, edge, still, reading }: MiniOptions) {
  const win = root.ownerDocument.defaultView!;
  const page = root.ownerDocument.documentElement;
  const body = el.querySelector('[data-body]')!;
  const off = new AbortController();
  const clock = createClock();
  const x = sprung(0);
  const y = sprung(0);
  const size = sprung(0);
  let lent = false;
  let spring = readFeel(root).spring;
  let raf = 0;

  const centre = () => {
    const r = button.getBoundingClientRect();
    return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, seen: r.bottom > 0 && r.top < win.innerHeight && r.width > 0, bottom: r.bottom };
  };
  /** Where it belongs now. Size 0: in the yolk. */
  function wanted(): MiniPlace {
    const yolk = centre();
    const inYolk = { x: yolk.x, y: yolk.y, size: 0 };
    const main = reading && !root.hasAttribute('data-away') ? content() : null;
    const way = page.scrollHeight - win.innerHeight;
    const line = edge();
    if (!main || way < win.innerHeight / 2) return inYolk;
    // Where the text starts: a page can have its margin inside the content, as padding.
    const left = main.getBoundingClientRect().left + (parseFloat(win.getComputedStyle(main).paddingLeft) || 0);
    if (line === null && left < GUTTER) return inYolk;
    const out = ease(clamp(win.scrollY / OUT, 0, 1));
    if (!out) return inYolk;
    const top = Math.max(EDGE, yolk.bottom + SIZE);
    return {
      x: lerp(yolk.x, line ?? left - Math.min(SIZE, left / 2), out),
      y: lerp(yolk.y, lerp(top, win.innerHeight - EDGE, clamp(win.scrollY / way, 0, 1)), out),
      size: SIZE * out,
    };
  }
  function draw() {
    const seen = !lent && size.v > 0.5;
    el.style.display = seen ? 'block' : 'none';
    if (!seen) return;
    // Longer along its way, as much narrower across it.
    const speed = Math.hypot(x.s, y.s);
    const k = 1 + Math.min(1, speed / 1600) * 0.25;
    const turn = speed > 20 ? (Math.atan2(y.s, x.s) * 180) / Math.PI : 0;
    const s = size.v / YOLK_BOX;
    el.style.transform = `translate(${x.v - YOLK_BOX / 2}px, ${y.v - YOLK_BOX / 2}px) rotate(${turn}deg) scale(${s * k}, ${s / k}) rotate(${-turn}deg)`;
  }
  function aim() {
    const to = wanted();
    // Out of the yolk it starts where the yolk is now, not where the yolk was.
    if (size.v < 0.5 && !to.size) {
      x.v = to.x;
      y.v = to.y;
    }
    x.to = to.x;
    y.to = to.y;
    size.to = to.size;
  }
  function frame(now: number) {
    raf = 0;
    if (lent) return;
    aim();
    if (still()) {
      for (const q of [x, y, size]) Object.assign(q, sprung(q.to));
    } else clock.run(now, (dt) => [x, y, size].forEach((q) => stepSpring(q, spring, dt)));
    const rest = [x, y, size].map((q) => settled(q, 0.1, 2)).every(Boolean);
    draw();
    if (!rest) raf = win.requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || lent || off.signal.aborted) return;
    clock.start(win.performance.now());
    raf = win.requestAnimationFrame(frame);
  }

  const lender: MiniLender = {
    seen: () => size.v > 1 || centre().seen,
    take(atX, atY) {
      const yolk = centre();
      lent = true;
      win.cancelAnimationFrame(raf);
      raf = 0;
      draw();
      if (size.v > 1) return { x: x.v, y: y.v, size: size.v };
      return yolk.seen && !root.hasAttribute('data-away') ? { x: yolk.x, y: yolk.y, size: SIZE } : { x: atX, y: atY, size: 0 };
    },
    giveBack(from) {
      lent = false;
      Object.assign(x, sprung(from.x));
      Object.assign(y, sprung(from.y));
      Object.assign(size, sprung(from.size));
      // With the yolk out of sight and nothing to follow it goes where it is.
      const to = wanted();
      if (still() || (!to.size && !centre().seen)) size.v = to.size;
      // At once: the hand's yolk goes in this frame.
      draw();
      wake();
    },
  };

  body.setAttribute('d', membranePath());
  miniLenders.add(lender);
  win.addEventListener('scroll', wake, { passive: true, signal: off.signal });
  win.addEventListener('resize', wake, { signal: off.signal });
  wake();
  return {
    /** The page or a setting has changed. */
    update(next = reading) {
      reading = next;
      spring = readFeel(root).spring;
      wake();
    },
    destroy() {
      off.abort();
      win.cancelAnimationFrame(raf);
      miniLenders.delete(lender);
      el.style.display = '';
    },
  };
}
