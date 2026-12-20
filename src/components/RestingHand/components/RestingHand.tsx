'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { createRest, HAND_EVENT, REST_DELAY } from '../../../utils/rest';
import type { HandAsk, Rest } from '../../../utils/rest';
import { prefersReducedMotion } from '../../../utils/prefersReducedMotion';
import { armColour } from '../../../utils/yolkGeometry';
import { openHand } from './hand';
import '../../../styles/keyframes.css';
import '../../YolkNav/components/MiniYolk.css';
import './RestingHand.css';

/** One option: something to do (`onSelect`) or a page to open (`href`). */
export interface RestingHandOption {
  label: string;
  /**
   * A pixel icon, 24px. With one on every option and labels of a word or two,
   * the fan draws round buttons: the icon in the middle, the label on the rim.
   * Anywhere else it stands before the label. Decorative: the label names the option.
   */
  icon?: React.ReactNode;
  onSelect?: () => void;
  href?: string;
  /** CSS custom property for the option and its arm. Default: the theme's four arm colours in turn. */
  color?: string;
}

/** Where the hand rests. */
export interface RestingHandPlace {
  /** The innermost element under the mouse, or the focused one when the keyboard asked. */
  target: Element;
  /** Viewport px. */
  x: number;
  y: number;
}

/**
 * What brought the options: the mouse lying still, a right click or the
 * keyboard's menu key, a finger held down, or a press on YolkNav's mini yolk.
 */
export type RestingHandReason = 'rest' | 'menu' | 'hold' | 'yolk';

export interface RestingHandProps {
  /**
   * The options of this surface, or a function that returns them for the place
   * the hand rests on. None: the surface around it is asked, and without one
   * nothing happens (a right click then opens the browser's own menu).
   */
  options: RestingHandOption[] | ((place: RestingHandPlace) => RestingHandOption[]);
  /**
   * How the options stand. `'fan'`: like the fingers of a hand, each in its own
   * direction, for two to four short options. `'column'`: one under the other on
   * one edge, easier to read through, for long or similar labels. A fan that
   * finds no room, or has more than five options, becomes a column by itself.
   * With an `icon` on every option the fan has round buttons. Default `'fan'`.
   */
  layout?: 'fan' | 'column';
  /** Name of the group of options, for screen readers. Default 'Options'. */
  label?: string;
  /** `false`: only a right click, the menu key and a held finger open the options. For a surface people read on. Default `true`. */
  rest?: boolean;
  /** How long the mouse lies still before the options come, in ms. Default 900. */
  delay?: number;
  /** Where there are no options, the dot winks once when the time is reached. For building a page, not for visitors. Default `false`. */
  wink?: boolean;
  onOpenChange?: (open: boolean, reason: RestingHandReason) => void;
  /** Element of the surface. Default `'div'`. */
  as?: 'div' | 'span' | 'section' | 'article' | 'li';
  className?: string;
  children?: React.ReactNode;
}

type Closed = HandAsk['closed'];
interface Surface {
  ask: (place: RestingHandPlace) => RestingHandOption[];
  open: (place: RestingHandPlace, options: RestingHandOption[], reason: RestingHandReason, closed?: Closed) => void;
}
/** Every mounted surface, so one without options can pass the question on to the one around it. */
const surfaces = new WeakMap<Element, Surface>();
/** Events an inner surface has taken. */
const taken = new WeakSet<Event>();
const SURFACE = '[data-resting-hand]';

/** The mouse may stray this far from the options before they go. */
const STRAY = 40;
const HOLD = 500;
/** After a press or a key the mouse has to move on this far before its rest counts again. */
const AGAIN = 40;

const isText = (el: Element) => !!el.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
const textSelected = () => {
  const s = window.getSelection?.();
  return !!s && !s.isCollapsed && s.toString().trim() !== '';
};

/** Ask the surface at `root`, then those around it. Returns whether one had options. */
function summon(root: Element, place: RestingHandPlace, reason: RestingHandReason, closed?: Closed): boolean {
  // The yolk of a YolkNav has options of its own.
  if (place.target.closest('.eidotter-yolk-nav__button')) return false;
  for (let el: Element | null = root; el; el = el.parentElement?.closest(SURFACE) ?? null) {
    const surface = surfaces.get(el);
    const options = surface?.ask(place) ?? [];
    if (options.length) {
      surface!.open(place, options, reason, closed);
      return true;
    }
  }
  return false;
}

type Shown = { place: RestingHandPlace; options: RestingHandOption[]; reason: RestingHandReason; closed?: Closed };

/**
 * RestingHand: the resting hand gesture. Let the mouse lie still on a surface:
 * a ring forms around the pointer, and what can be done there grows out of it
 * like fingers, up and to the right. A
 * right click, the keyboard's menu key (or Shift+F10) and a held finger open
 * the same options. Links and text fields keep the browser's own menu.
 *
 * A press on YolkNav's mini yolk opens the options of the text beside it, out
 * of the yolk. Opened by a held finger or the mini yolk, each option in the fan
 * has a slice to touch, from a little way out from the middle to beyond its
 * button: up to three share a quarter, four or five a half circle. The circle
 * in the middle cancels, as a press beside the options does.
 *
 * The first option is the nearest one: put the likeliest there. The fan turns
 * or slides near an edge and stays clear of navigation and the site title;
 * mark a title of your own with `data-resting-hand-clear`. `layout="column"`
 * puts the options one under the other instead.
 *
 * Surfaces can be nested: the innermost one with options answers. The options
 * are a shortcut; everything in them needs a visible way elsewhere too.
 */
export const RestingHand: React.FC<RestingHandProps> = ({
  options, layout = 'fan', label = 'Options', rest = true, delay = REST_DELAY, wink = false, onOpenChange, as = 'div', className, children,
}) => {
  const Tag = as as 'div';
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hand = useRef<ReturnType<typeof openHand> | null>(null);
  const uid = useId().replace(/[^\w-]/g, '_');
  const [shown, setShown] = useState<Shown | null>(null);
  const [winkAt, setWinkAt] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<Rest | null>(null);
  const focusBack = useRef<HTMLElement | null>(null);
  const finger = useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null);

  const latest = useRef({ options, layout, onOpenChange, wink });
  useEffect(() => {
    latest.current = { options, layout, onOpenChange, wink };
  });

  useEffect(() => {
    const el = root.current!;
    surfaces.set(el, {
      ask: (place) => (typeof latest.current.options === 'function' ? latest.current.options(place) : latest.current.options),
      open: (place, list, reason, closed) => {
        focusBack.current = document.activeElement as HTMLElement | null;
        setShown({ place, options: list, reason, closed });
        latest.current.onOpenChange?.(true, reason);
      },
    });
    // Asked from elsewhere, such as YolkNav's mini yolk.
    const asked = (e: Event) => {
      const { x, y, closed } = (e as CustomEvent<HandAsk>).detail;
      if (taken.has(e) || !(e.target instanceof Element)) return;
      taken.add(e);
      if (summon(el, { target: e.target, x, y }, 'yolk', closed)) e.preventDefault();
    };
    el.addEventListener(HAND_EVENT, asked);
    return () => {
      el.removeEventListener(HAND_EVENT, asked);
      surfaces.delete(el);
      window.clearTimeout(finger.current?.timer);
    };
  }, []);

  const over = useRef<Element | null>(null);
  useEffect(() => {
    if (!rest) return;
    const made = createRest((x, y) => {
      const target = over.current;
      if (!target?.isConnected || isText(target) || textSelected()) return;
      if (!summon(root.current!, { target, x, y }, 'rest') && latest.current.wink) setWinkAt({ x, y });
    }, delay, AGAIN);
    timer.current = made;
    return () => {
      made.stop();
      timer.current = null;
    };
  }, [rest, delay]);

  const close = useCallback((back: boolean, chosen = false, by?: Event) => {
    if (!shown) return;
    const hadFocus = panel.current?.contains(document.activeElement);
    setShown(null);
    latest.current.onOpenChange?.(false, shown.reason);
    shown.closed?.({ chosen, by });
    if (back && hadFocus) focusBack.current?.focus({ preventScroll: true });
  }, [shown]);

  // Put the options beside the hand, inside the window, above everything, and let them grow.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!shown || !el) return;
    el.setAttribute('popover', 'manual');
    el.showPopover?.();
    // A press opens a hand with room for a finger, a slice to touch for each option and a centre that cancels.
    const pressed = shown.reason === 'hold' || shown.reason === 'yolk';
    const made = openHand({ panel: el, place: shown.place, touch: pressed, sliced: pressed, column: latest.current.layout === 'column', still: prefersReducedMotion() });
    hand.current = made;
    // Options that came by themselves leave the focus where it is.
    if (shown.reason === 'menu') el.querySelector<HTMLElement>('[data-option]')?.focus({ preventScroll: true });
    return () => made.close();
  }, [shown]);

  useEffect(() => {
    if (!shown) return;
    let leaving = 0;
    const off = new AbortController();
    const on = <K extends keyof WindowEventMap>(name: K, f: (e: WindowEventMap[K]) => void) =>
      window.addEventListener(name, f, { capture: true, signal: off.signal });
    on('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close(true);
    });
    on('pointerdown', (e) => {
      if (!panel.current?.contains(e.target as Node)) close(false, false, e);
    });
    on('scroll', () => close(false));
    on('resize', () => close(false));
    on('blur', (e) => {
      if (e.target === window) close(false);
    });
    if (shown.reason === 'rest') {
      on('pointermove', (e) => {
        const { l, r, t, b } = hand.current!.box;
        const near = e.clientX > l - STRAY && e.clientX < r + STRAY && e.clientY > t - STRAY && e.clientY < b + STRAY;
        if (near) {
          window.clearTimeout(leaving);
          leaving = 0;
        } else if (!leaving) leaving = window.setTimeout(() => close(false), 300);
      });
    }
    return () => {
      off.abort();
      window.clearTimeout(leaving);
    };
  }, [shown, close]);

  useEffect(() => {
    if (!winkAt) return;
    const t = window.setTimeout(() => setWinkAt(null), 900);
    return () => window.clearTimeout(t);
  }, [winkAt]);

  const inPanel = (e: React.SyntheticEvent) => !!panel.current?.contains(e.target as Node);
  const dropFinger = () => {
    window.clearTimeout(finger.current?.timer);
    if (!finger.current?.held) finger.current = null;
  };
  /** True for the innermost surface, and only once per event. */
  const mine = (e: React.SyntheticEvent) => {
    if (taken.has(e.nativeEvent)) return false;
    taken.add(e.nativeEvent);
    return true;
  };

  const handlers: React.HTMLAttributes<HTMLDivElement> = {
    onPointerMove: (e) => {
      if (finger.current && Math.hypot(e.clientX - finger.current.x, e.clientY - finger.current.y) > 10) dropFinger();
      if (!mine(e) || inPanel(e) || shown || e.pointerType !== 'mouse' || e.buttons) {
        timer.current?.stop();
        return;
      }
      over.current = e.target as Element;
      timer.current?.move(e.clientX, e.clientY);
    },
    onPointerLeave: () => timer.current?.stop(),
    onWheel: () => timer.current?.stop(),
    onKeyDown: (e) => {
      timer.current?.stop(true);
      // The menu key, and Shift+F10 also where the system sends no menu event for it (macOS).
      if ((e.key !== 'ContextMenu' && !(e.shiftKey && e.key === 'F10')) || !mine(e) || inPanel(e)) return;
      const target = e.target as Element;
      if (isText(target)) return;
      const r = target.getBoundingClientRect();
      if (summon(root.current!, { target, x: r.left + Math.min(24, r.width / 2), y: r.bottom - 8 }, 'menu')) e.preventDefault();
    },
    onPointerDown: (e) => {
      // Whoever presses knows what they want: no options by themselves until the mouse has left.
      timer.current?.stop(true);
      if (!mine(e) || inPanel(e) || e.pointerType !== 'touch' || isText(e.target as Element)) return;
      const place = { target: e.target as Element, x: e.clientX, y: e.clientY };
      finger.current = {
        x: place.x, y: place.y, held: false,
        timer: window.setTimeout(() => {
          if (finger.current && summon(root.current!, place, 'hold')) finger.current.held = true;
        }, HOLD),
      };
    },
    onPointerUp: dropFinger,
    onPointerCancel: dropFinger,
    onClickCapture: (e) => {
      // The end of a hold is not a press.
      if (!finger.current?.held) return;
      finger.current = null;
      if (inPanel(e)) return;
      e.preventDefault();
      e.stopPropagation();
    },
    onContextMenu: (e) => {
      if (!mine(e) || inPanel(e)) return;
      timer.current?.stop(true);
      const target = e.target as Element;
      if (finger.current) {
        // Touch screens send this for a held finger: the hold answers it.
        if (finger.current.held) e.preventDefault();
        return;
      }
      if (isText(target) || textSelected()) return;
      // A link keeps the browser's menu, with "open in new tab" and "copy link".
      if (target.closest('a[href]')) return;
      if (summon(root.current!, { target, x: e.clientX, y: e.clientY }, 'menu')) e.preventDefault();
    },
  };

  const onPanelKey = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (e.key === 'Tab') close(true);
    if (!step) return;
    e.preventDefault();
    const all = hand.current!.order;
    all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length].focus();
  };

  const colour = (o: RestingHandOption, i: number) => `var(${o.color ?? `--color-semantic-arm-${(i % 4) + 1}`})`;
  const choose = (o: RestingHandOption) => {
    close(true, true);
    o.onSelect?.();
  };
  /** The option the pointer is about to choose: its button lights up and its arm thickens. */
  const near = (i: number, on: boolean) => {
    for (const sel of ['[data-option]', '[data-finger]']) panel.current?.querySelectorAll(sel)[i]?.toggleAttribute('data-near', on);
  };
  return (
    <Tag ref={root} className={cn('eidotter-resting-hand', className)} data-resting-hand="" {...handlers}>
      {children}
      {shown && (
        <div ref={panel} className="eidotter-resting-hand__panel" role="group" aria-label={label} onKeyDown={onPanelKey}>
          <svg className="eidotter-resting-hand__arms" aria-hidden="true">
            {shown.options.map((o, i) => (
              <g key={i}>
                <linearGradient id={`${uid}-arm-${i}`} gradientUnits="userSpaceOnUse">
                  {[0, 0.35, 0.5, 0.7, 0.85, 1].map((t) => (
                    <stop key={t} offset={t} style={{ stopColor: armColour(t, 'var(--color-semantic-arm-root)', colour(o, i)) }} />
                  ))}
                </linearGradient>
                <path data-finger="" fill={`url(#${uid}-arm-${i})`} stroke={`url(#${uid}-arm-${i})`} />
              </g>
            ))}
            <g className="eidotter-resting-hand__ring" data-ring="">
              <mask id={`${uid}-hole`} maskUnits="userSpaceOnUse" x="-24" y="-24" width="96" height="96">
                <rect x="-24" y="-24" width="96" height="96" fill="white" />
                <circle data-hole="" cx="24" cy="24" fill="black" />
              </mask>
              <circle data-band="" cx="24" cy="24" fill="none" />
              <path mask={`url(#${uid}-hole)`} />
            </g>
            <g className="eidotter-resting-hand__slices" data-slices="" style={{ display: 'none' }}>
              {shown.options.map((o, i) => (
                <path
                  key={i}
                  data-slice=""
                  onPointerEnter={() => near(i, true)}
                  onPointerLeave={() => near(i, false)}
                  onClick={() => (o.href && isSafeHref(o.href) ? panel.current?.querySelectorAll<HTMLElement>('[data-option]')[i]?.click() : choose(o))}
                />
              ))}
              <circle data-centre="" onClick={(e) => close(true, false, e.nativeEvent)} />
            </g>
          </svg>
          <ul className="eidotter-resting-hand__list">
            {shown.options.map((o, i) => {
              const props = {
                className: 'eidotter-resting-hand__option',
                'data-option': '',
                style: { '--resting-hand-item': colour(o, i) } as React.CSSProperties,
                onPointerEnter: () => near(i, true),
                onPointerLeave: () => near(i, false),
                onClick: () => choose(o),
              };
              const content = (
                <>
                  {o.icon && <span className="eidotter-resting-hand__icon" aria-hidden="true">{o.icon}</span>}
                  <span className="eidotter-resting-hand__text" data-text="">{o.label}</span>
                  {o.icon && (
                    <svg className="eidotter-resting-hand__rim" data-rim="" aria-hidden="true">
                      <path data-ground="" />
                      <path data-letters="" id={`${uid}-rim-${i}`} />
                      <text textAnchor="middle"><textPath href={`#${uid}-rim-${i}`} startOffset="50%">{o.label}</textPath></text>
                    </svg>
                  )}
                </>
              );
              return (
                <li key={`${o.label}-${i}`}>
                  {o.href && isSafeHref(o.href) ? <a href={o.href} {...props}>{content}</a> : <button type="button" {...props}>{content}</button>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {winkAt && (
        <span className="eidotter-resting-hand__dot eidotter-resting-hand__dot--wink" aria-hidden="true" style={{ left: winkAt.x, top: winkAt.y }} />
      )}
    </Tag>
  );
};

RestingHand.displayName = 'RestingHand';
