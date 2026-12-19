'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { createRest, REST_DELAY } from '../../../utils/rest';
import type { Rest } from '../../../utils/rest';
import { comb, optionAt, STRAND } from '../../YolkNav/components/geometry';
import '../../../styles/keyframes.css';
import './RestingHand.css';

/** One option: something to do (`onSelect`) or a page to open (`href`). */
export interface RestingHandOption {
  label: string;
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

/** What brought the options: the mouse lying still, a right click or the keyboard's menu key, or a finger held down. */
export type RestingHandReason = 'rest' | 'menu' | 'hold';

export interface RestingHandProps {
  /**
   * The options of this surface, or a function that returns them for the place
   * the hand rests on. None: the surface around it is asked, and without one
   * nothing happens (a right click then opens the browser's own menu).
   */
  options: RestingHandOption[] | ((place: RestingHandPlace) => RestingHandOption[]);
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

interface Surface {
  ask: (place: RestingHandPlace) => RestingHandOption[];
  open: (place: RestingHandPlace, options: RestingHandOption[], reason: RestingHandReason) => void;
}
/** Every mounted surface, so one without options can pass the question on to the one around it. */
const surfaces = new WeakMap<Element, Surface>();
/** Events an inner surface has taken. */
const taken = new WeakSet<Event>();
const SURFACE = '[data-resting-hand]';

/** The dot's centre, from the panel's top left corner. */
const CENTRE = 14;
/** The dot stands beside the mouse, not under it: a click still reaches what is there. */
const ASIDE = 20;
const EDGE = 8;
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
function summon(root: Element, place: RestingHandPlace, reason: RestingHandReason): boolean {
  for (let el: Element | null = root; el; el = el.parentElement?.closest(SURFACE) ?? null) {
    const surface = surfaces.get(el);
    const options = surface?.ask(place) ?? [];
    if (options.length) {
      surface!.open(place, options, reason);
      return true;
    }
  }
  return false;
}

type Shown = { place: RestingHandPlace; options: RestingHandOption[]; reason: RestingHandReason };

/**
 * RestingHand: the resting hand gesture. Let the mouse lie still on a surface,
 * and a dot comes with what can be done there, on a comb of arms. A right
 * click, the keyboard's menu key (or Shift+F10) and a held finger open the
 * same options. Links and text fields keep the browser's own menu.
 *
 * Surfaces can be nested: the innermost one with options answers. The options
 * are a shortcut; everything in them needs a visible way elsewhere too.
 */
export const RestingHand: React.FC<RestingHandProps> = ({
  options, label = 'Options', rest = true, delay = REST_DELAY, wink = false, onOpenChange, as = 'div', className, children,
}) => {
  const Tag = as as 'div';
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^\w-]/g, '_');
  const [shown, setShown] = useState<Shown | null>(null);
  const [winkAt, setWinkAt] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<Rest | null>(null);
  const focusBack = useRef<HTMLElement | null>(null);
  const finger = useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null);

  const latest = useRef({ options, onOpenChange, wink });
  useEffect(() => {
    latest.current = { options, onOpenChange, wink };
  });

  useEffect(() => {
    const el = root.current!;
    surfaces.set(el, {
      ask: (place) => (typeof latest.current.options === 'function' ? latest.current.options(place) : latest.current.options),
      open: (place, list, reason) => {
        focusBack.current = document.activeElement as HTMLElement | null;
        setShown({ place, options: list, reason });
        latest.current.onOpenChange?.(true, reason);
      },
    });
    return () => {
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

  const close = useCallback((back: boolean) => {
    if (!shown) return;
    const hadFocus = panel.current?.contains(document.activeElement);
    setShown(null);
    latest.current.onOpenChange?.(false, shown.reason);
    if (back && hadFocus) focusBack.current?.focus({ preventScroll: true });
  }, [shown]);

  // Put the options beside the hand, inside the window, above everything.
  useLayoutEffect(() => {
    const el = panel.current;
    if (!shown || !el) return;
    el.setAttribute('popover', 'manual');
    el.showPopover?.();
    const { x, y } = shown.place;
    const { width, height } = el.getBoundingClientRect();
    const inside = (at: number, size: number, room: number) => Math.max(EDGE, Math.min(at, room - size - EDGE));
    el.style.left = `${inside(x + ASIDE - CENTRE, width, document.documentElement.clientWidth)}px`;
    el.style.top = `${inside(y + ASIDE - CENTRE, height, window.innerHeight)}px`;
    // Options that came by themselves leave the focus where it is.
    if (shown.reason === 'menu') el.querySelector<HTMLElement>('[data-option]')?.focus({ preventScroll: true });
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
      if (!panel.current?.contains(e.target as Node)) close(false);
    });
    on('scroll', () => close(false));
    on('resize', () => close(false));
    on('blur', (e) => {
      if (e.target === window) close(false);
    });
    if (shown.reason === 'rest') {
      on('pointermove', (e) => {
        const r = panel.current!.getBoundingClientRect();
        const near = e.clientX > Math.min(r.left, shown.place.x) - STRAY && e.clientX < Math.max(r.right, shown.place.x) + STRAY
          && e.clientY > Math.min(r.top, shown.place.y) - STRAY && e.clientY < Math.max(r.bottom, shown.place.y) + STRAY;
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
    const all = [...panel.current!.querySelectorAll<HTMLElement>('[data-option]')];
    all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length].focus();
  };

  const n = shown?.options.length ?? 0;
  const colour = (o: RestingHandOption, i: number) => `var(${o.color ?? `--color-semantic-arm-${(i % 4) + 1}`})`;
  return (
    <Tag ref={root} className={cn('eidotter-resting-hand', className)} data-resting-hand="" {...handlers}>
      {children}
      {shown && (
        <div ref={panel} className="eidotter-resting-hand__panel" role="group" aria-label={label} onKeyDown={onPanelKey}>
          <svg className="eidotter-resting-hand__arms" aria-hidden="true" width={optionAt(0).x + CENTRE} height={optionAt(n - 1).y + CENTRE + STRAND}>
            {shown.options.map((o, i) => {
              const at = optionAt(i);
              const id = `${uid}-arm-${i}`;
              return (
                <g key={i}>
                  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={CENTRE} y1={CENTRE} x2={CENTRE + at.x} y2={CENTRE + at.y}>
                    <stop offset="0.2" style={{ stopColor: 'var(--color-semantic-arm-root)' }} />
                    <stop offset="1" style={{ stopColor: colour(o, i) }} />
                  </linearGradient>
                  <path
                    d={`M${comb(i, n, CENTRE, CENTRE).points().map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`}
                    fill="none" stroke={`url(#${id})`} strokeWidth={STRAND} strokeLinecap="round"
                  />
                </g>
              );
            })}
          </svg>
          {/* Wide enough to cover the start of the bundle, however many arms it has. */}
          <span className="eidotter-resting-hand__dot" aria-hidden="true" style={{ left: CENTRE, top: CENTRE, '--resting-hand-dot': `${Math.max(14, n * STRAND + 2)}px` } as React.CSSProperties} />
          <ul className="eidotter-resting-hand__list" style={{ paddingLeft: CENTRE + optionAt(0).x, paddingTop: CENTRE + optionAt(0).y - 22 }}>
            {shown.options.map((o, i) => {
              const props = {
                className: 'eidotter-resting-hand__option',
                'data-option': '',
                style: { '--resting-hand-item': colour(o, i), animationDelay: `${i * 40}ms` } as React.CSSProperties,
                onClick: () => {
                  close(true);
                  o.onSelect?.();
                },
              };
              return (
                <li key={`${o.label}-${i}`}>
                  {o.href && isSafeHref(o.href) ? <a href={o.href} {...props}>{o.label}</a> : <button type="button" {...props}>{o.label}</button>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {winkAt && (
        <span className="eidotter-resting-hand__dot eidotter-resting-hand__dot--wink" aria-hidden="true" style={{ left: winkAt.x + ASIDE, top: winkAt.y + ASIDE }} />
      )}
    </Tag>
  );
};

RestingHand.displayName = 'RestingHand';
