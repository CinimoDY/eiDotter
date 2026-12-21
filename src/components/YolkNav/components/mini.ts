/**
 * The mini yolk in a YolkNav: it comes out of the yolk when the page is
 * scrolled, goes down the left side of the content as the page is read, stops
 * level with the last line of the text (under it where the margin is too narrow
 * for a finger), and goes back into the yolk at the top.
 * It leans towards a pointer that comes near and grows to meet it; a press on
 * it asks the RestingHand of the text beside it for its options. No React; it
 * asks for frames only while it moves.
 */
import { HAND_EVENT } from '../../../utils/rest';
import type { HandAsk } from '../../../utils/rest';
import { clamp, ease, lerp, membranePath, YOLK_BOX, yolkRadius } from '../../../utils/yolkGeometry';
import { createClock, readFeel, settled, sprung, stepSpring } from '../../../utils/yolkPhysics';

/** Its width, a share of the yolk's. */
const SHARE = 0.3;
/** It is all the way out after this much scrolling. */
const OUT = 160;
/** The least room beside the content, and the least reading, it needs. */
const GUTTER = 16;
const EDGE = 24;
/** Its touch area, as wide as a finger. */
const GRAB = 48;
/** How near a pointer comes before the yolk notices, and how much it grows then. */
const NOTICE = 120;
const GROW = 0.5;
/** How long its nod lasts, as `eidotter-nod`. */
const NOD = 600;
/** The narrowest touch area (WCAG 2.2, 2.5.8). With less room beside the text it stops under the last line. */
const LEAST = 24;
/** A last line inside one of these ends where the control does. */
const CONTROL = 'a, button, [role="button"], [role="link"]';
/** Text inside these is not the page's last line. */
const NOT_TEXT = '[popover], [hidden], [aria-hidden="true"]';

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
  /** Its touch area: a press there asks the text beside it for options. */
  grab?: HTMLElement;
}

/** The last line of text in `main`, in viewport px: its baseline, and where it (or the link or button it is in) starts and ends. */
export function lastLine(main: HTMLElement): { baseline: number; left: number; bottom: number } | null {
  const doc = main.ownerDocument;
  const walk = doc.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue?.trim() && !n.parentElement?.closest(NOT_TEXT) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  let looked = 0;
  for (let n = walk.lastChild(); n && looked < 24; n = walk.previousNode(), looked++) {
    const range = doc.createRange();
    range.selectNodeContents(n);
    const rects = range.getClientRects?.();
    const last = rects?.[rects.length - 1];
    if (!last?.height) continue;
    const size = parseFloat(doc.defaultView!.getComputedStyle(n.parentElement!).fontSize) || 16;
    // The text's box runs down to its descenders, about a fifth of the type size below the baseline.
    const control = n.parentElement!.closest(CONTROL);
    // A line starts where its paragraph does, not where a word in bold or a second link in it does.
    let block = control ?? n.parentElement!;
    const css = (e: Element) => doc.defaultView!.getComputedStyle(e);
    while (!control && block !== main && css(block).display === 'inline') block = block.parentElement!;
    const box = block.getBoundingClientRect();
    return {
      baseline: last.bottom - size * 0.2,
      left: box.left + (control ? 0 : parseFloat(css(block).paddingLeft) || 0),
      bottom: control ? Math.max(last.bottom, box.bottom) : last.bottom,
    };
  }
  return null;
}

export function createMini({ el, root, button, content, edge, still, reading, grab }: MiniOptions) {
  const win = root.ownerDocument.defaultView!;
  const doc = root.ownerDocument;
  const page = doc.documentElement;
  const body = el.querySelector('[data-body]')!;
  const off = new AbortController();
  const clock = createClock();
  const x = sprung(0);
  const y = sprung(0);
  const size = sprung(0);
  /** How near the pointer is, 0 to 1. */
  const near = sprung(0);
  let spring = readFeel(root).spring;
  let raf = 0;
  let pointer: { x: number; y: number } | null = null;
  let drawnBody = '';
  /** Where the content's text starts: the touch area never reaches past it. */
  let textLeft = Infinity;
  /** The last line's baseline and end while the yolk belongs under it, else null. */
  let over: ReturnType<typeof lastLine> = null;
  /** The event that last sent the hand away, so the press that did it does not open it again. */
  let shutBy: Event | null = null;
  let shutting = false;
  let nodding = 0;

  const centre = () => {
    const r = button.getBoundingClientRect();
    return { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, bottom: r.bottom, mini: (r.right - r.left) * SHARE };
  };
  /** Where it belongs now. Size 0: in the yolk. */
  function wanted() {
    const yolk = centre();
    over = null;
    const inYolk = { x: yolk.x, y: yolk.y, size: 0 };
    const main = reading && !root.hasAttribute('data-away') ? content() : null;
    const way = page.scrollHeight - win.innerHeight;
    const line = edge();
    if (!main || way < win.innerHeight / 2) return inYolk;
    // Where the text starts: a page can have its margin inside the content, as padding.
    const box = main.getBoundingClientRect();
    const left = box.left + (parseFloat(win.getComputedStyle(main).paddingLeft) || 0);
    textLeft = left;
    if (line === null && left < GUTTER) return inYolk;
    const out = ease(clamp(win.scrollY / OUT, 0, 1));
    if (!out) return inYolk;
    const top = Math.max(EDGE, yolk.bottom + yolk.mini);
    // It stops with its foot on the baseline of the last line, where that is in sight.
    const foot = (yolk.mini * yolkRadius()) / YOLK_BOX;
    const last = lastLine(main);
    if (left - 2 < LEAST && last && last.bottom > top && last.bottom + GRAB <= Math.min(win.innerHeight, box.bottom)) {
      // Too little room beside the text for a finger: under the last line, once there is room for it in sight.
      over = last;
      return {
        x: lerp(yolk.x, Math.max(left, last.left) + yolk.mini / 2, out),
        y: lerp(yolk.y, last.bottom + GRAB / 2, out),
        size: yolk.mini * out,
      };
    }
    const end = Math.max(top, Math.min(win.innerHeight - EDGE, (last?.baseline ?? Infinity) - foot));
    return {
      x: lerp(yolk.x, line ?? left - Math.min(yolk.mini, left / 2), out),
      y: lerp(yolk.y, lerp(top, end, clamp(win.scrollY / way, 0, 1)), out),
      size: yolk.mini * out,
    };
  }
  function draw() {
    const seen = size.v > 0.5;
    el.style.display = seen ? 'block' : 'none';
    if (grab) grab.style.display = seen && reading ? 'block' : 'none';
    if (!seen) return;
    if (grab) {
      // A finger wide, but never over the text, where a link may start, nor off the screen.
      // Close to the text it reaches out on the free side, up to LEAST where the
      // screen's edge leaves room. Under the last line there is no text to spare.
      const under = over && y.v - GRAB / 2 >= over.bottom - 1;
      const to = under ? x.v + GRAB / 2 : Math.min(x.v + GRAB / 2, textLeft - 2);
      const from = Math.max(0, Math.min(x.v - GRAB / 2, to - LEAST));
      grab.style.width = `${to - from}px`;
      grab.style.transform = `translate(${from}px, ${y.v - GRAB / 2}px)`;
    }
    // It leans towards a pointer that comes near.
    const lean = near.v > 0.01 && pointer ? [{ a: Math.atan2(pointer.y - y.v, pointer.x - x.v), k: 0.45 * near.v }] : [];
    const d = membranePath({ pulls: lean });
    if (d !== drawnBody) body.setAttribute('d', (drawnBody = d));
    // Longer along its way, as much narrower across it.
    const speed = Math.hypot(x.s, y.s);
    const k = 1 + Math.min(1, speed / 1600) * 0.25;
    const turn = speed > 20 ? (Math.atan2(y.s, x.s) * 180) / Math.PI : 0;
    const s = (size.v * (1 + GROW * near.v)) / YOLK_BOX;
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
    near.to = to.size && pointer ? clamp(1 - (Math.hypot(pointer.x - x.v, pointer.y - y.v) - GRAB / 2) / NOTICE, 0, 1) : 0;
  }
  function frame(now: number) {
    raf = 0;
    aim();
    if (still()) {
      for (const q of [x, y, size, near]) Object.assign(q, sprung(q.to));
    } else clock.run(now, (dt) => [x, y, size, near].forEach((q) => stepSpring(q, spring, dt)));
    const rest = [x, y, size].map((q) => settled(q, 0.1, 2)).every(Boolean) && settled(near, 0.01, 0.1);
    draw();
    if (!rest) raf = win.requestAnimationFrame(frame);
  }
  function wake() {
    if (raf || off.signal.aborted) return;
    clock.start(win.performance.now());
    raf = win.requestAnimationFrame(frame);
  }

  /** A small nod: the hand went without a choice, or there was nothing to choose. */
  function nod() {
    if (still()) return;
    win.clearTimeout(nodding);
    el.removeAttribute('data-nod');
    void el.getBoundingClientRect();
    el.setAttribute('data-nod', '');
    nodding = win.setTimeout(() => el.removeAttribute('data-nod'), NOD);
  }
  /** The text beside it: the first element along its line that has a RestingHand around it, else the content. */
  function beside() {
    const main = content();
    if (!main) return null;
    const r = main.getBoundingClientRect();
    let first: Element | null = null;
    // From under the last line it asks that line.
    const line = over ? over.baseline - 2 : y.v;
    for (let at = r.left + 2; at < r.right; at += 16) {
      const el = doc.elementFromPoint?.(at, line);
      if (!el || !main.contains(el)) continue;
      first ??= el;
      if (el.closest('[data-resting-hand]')) return el;
    }
    return first ?? main;
  }

  body.setAttribute('d', (drawnBody = membranePath()));
  win.addEventListener('scroll', wake, { passive: true, signal: off.signal });
  win.addEventListener('resize', wake, { signal: off.signal });
  win.addEventListener('pointermove', (e) => {
    const was = pointer;
    pointer = e.pointerType === 'touch' ? null : { x: e.clientX, y: e.clientY };
    const close = (p: typeof pointer) => !!p && Math.hypot(p.x - x.v, p.y - y.v) < GRAB / 2 + NOTICE;
    if (size.v > 0.5 && (close(pointer) || close(was))) wake();
  }, { passive: true, signal: off.signal });
  grab?.addEventListener('pointerdown', (e) => {
    shutting = e === shutBy;
  }, { signal: off.signal });
  grab?.addEventListener('click', () => {
    if (shutting) {
      shutting = false;
      return;
    }
    const at = beside();
    const closed: HandAsk['closed'] = ({ chosen, by }) => {
      shutBy = by ?? null;
      if (!chosen) nod();
    };
    const ask = new CustomEvent<HandAsk>(HAND_EVENT, { bubbles: true, cancelable: true, detail: { x: x.v, y: y.v, closed } });
    at?.dispatchEvent(ask);
    if (!ask.defaultPrevented) nod();
  }, { signal: off.signal });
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
      win.clearTimeout(nodding);
      el.style.display = '';
      if (grab) Object.assign(grab.style, { display: '', width: '', transform: '' });
    },
  };
}
