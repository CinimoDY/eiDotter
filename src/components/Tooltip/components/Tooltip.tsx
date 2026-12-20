'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { onTooltip, placeTooltip } from './place';
import type { TooltipSide } from './place';
import '../../../styles/keyframes.css';
import './Tooltip.css';

export interface TooltipProps {
  id?: string;
  text: string;
  /** The key that does the same, its parts split by a space: "S", "⌘ X". */
  keyHint?: string;
  /** A box for each part of the key (default), or one for the whole key. */
  keys?: 'one' | 'each';
  style?: React.CSSProperties;
}

/** One tooltip: square, a thin dim border, an opaque surface, the key on the right. Where it sits is the caller's. */
export function Tooltip({ id, text, keyHint, keys = 'each', style }: TooltipProps) {
  const parts = keyHint?.split(' ').filter(Boolean) ?? [];
  const boxes = keys === 'each' ? parts : parts.length ? [parts.join('')] : [];
  return (
    <div id={id} role="tooltip" className="eidotter-tooltip" style={style}>
      <span className="eidotter-tooltip__text">{text}</span>
      {boxes.length > 0 && (
        <span className="eidotter-tooltip__keys" aria-hidden="true">
          {boxes.map((key, i) => <kbd key={i} className="eidotter-tooltip__key">{key}</kbd>)}
        </span>
      )}
    </div>
  );
}

export interface TooltipLayerProps {
  /** How long the pointer rests on a control before its tooltip shows, in ms. Keyboard focus shows it at once. */
  delay?: number;
  /** The space between the control and the tooltip, in px. */
  gap?: number;
  /** The side it shows on. With no room there it takes the other one. */
  side?: TooltipSide;
  /** The tooltip stays while the pointer is on it (WCAG 1.4.13, "hoverable"). */
  staysUnderPointer?: boolean;
  /** A box for each part of a key (default), or one for the whole key. */
  keys?: 'one' | 'each';
  /** The widest a tooltip gets, in rem. */
  maxWidth?: number;
}

/** An empty `data-tip` is none. */
const tipOf = (node: EventTarget | null) =>
  (node instanceof Element ? node.closest<HTMLElement>('[data-tip]:not([data-tip=""])') : null);

const FIELD = 'input:not([type="hidden"]), select, textarea, [role="spinbutton"]';
const CONTROL = `button, a[href], ${FIELD}, [tabindex]`;
/** The control under the mouse: the element with the text, or the one inside it. A field goes before its buttons. */
const controlOf = (el: HTMLElement) => {
  if (el.matches(CONTROL)) return el;
  // Not the hidden native control that React Aria keeps beside its own.
  const inside = (selector: string) =>
    [...el.querySelectorAll<HTMLElement>(selector)].find((control) => !control.closest('[aria-hidden="true"]'));
  return inside(FIELD) ?? inside(CONTROL) ?? el;
};

const describedBy = (el: HTMLElement) => (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
const describe = (el: HTMLElement, id: string) => el.setAttribute('aria-describedby', [...describedBy(el), id].join(' '));
const undescribe = (el: HTMLElement, id: string) => {
  const rest = describedBy(el).filter((other) => other !== id);
  if (rest.length > 0) el.setAttribute('aria-describedby', rest.join(' '));
  else el.removeAttribute('aria-describedby');
};

/** `el` carries the text, `control` is described by it. They differ where the text is on an element around the control. */
interface Current { el: HTMLElement; control: HTMLElement; by: 'pointer' | 'focus' }
interface Shown { el: HTMLElement; text: string; keyHint?: string }

const read = (el: HTMLElement): Shown => ({ el, text: el.dataset.tip ?? '', keyHint: el.dataset.tipKey || undefined });

/**
 * The page's tooltips, from one place: any element with `data-tip` (and `data-tip-key` for its key) gets one, on hover
 * after a short delay and at once on keyboard focus, never on touch. Escape, a press, scrolling or leaving takes it
 * away; one that came with keyboard focus stays with its control until the focus moves on. While shown, the control is
 * described by it. For a control that takes no `data-tip`, put it on an element around the control. Mount the layer once.
 */
export function TooltipLayer({
  delay = 450, gap = 6, side = 'bottom', staysUnderPointer = true, keys = 'each', maxWidth = 24,
}: TooltipLayerProps) {
  const tooltipId = useId();
  const [shown, setShown] = useState<Shown | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const current = useRef<Current | null>(null);
  /** Escape or a press hides the tooltip of this element until the pointer or focus moves to another. */
  const dismissed = useRef<HTMLElement | null>(null);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    if (current.current) undescribe(current.current.control, tooltipId);
    current.current = null;
    setShown(null);
    setPos(null);
  }, [tooltipId]);

  const show = useCallback((next: Current) => {
    hide();
    current.current = next;
    describe(next.control, tooltipId);
    setShown(read(next.el));
  }, [hide, tooltipId]);

  const place = useCallback(() => {
    const tip = layerRef.current?.firstElementChild as HTMLElement | null;
    if (!current.current || !tip) return;
    const target = current.current.el.getBoundingClientRect();
    const view = { width: window.innerWidth, height: window.innerHeight };
    // A focused control that is scrolled out of the window: nothing to point at until it is back.
    const outside = target.bottom < 0 || target.top > view.height || target.right < 0 || target.left > view.width;
    setPos(outside ? null : placeTooltip(target, { width: tip.offsetWidth, height: tip.offsetHeight }, view, gap, side));
  }, [gap, side]);

  useEffect(() => {
    /** Focus that comes from a press shows nothing: text fields match :focus-visible for it too. */
    let pressed = false;
    /** The tooltip of the focused control. It comes back after one that the pointer opened elsewhere. */
    let focused: Current | null = null;

    const leave = () => {
      window.clearTimeout(timer.current);
      if (current.current?.by !== 'pointer') return;
      hide();
      if (focused?.el.isConnected) show(focused);
    };
    // Found under the pointer, because a disabled button gets no events of its own.
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const { clientX: x, clientY: y } = e;
      const tip = layerRef.current?.firstElementChild;
      const held = staysUnderPointer && tip && current.current
        && onTooltip(x, y, tip.getBoundingClientRect(), current.current.el.getBoundingClientRect());
      const under = () => tipOf(document.elementFromPoint(x, y));
      const el = held ? current.current!.el : under();
      // Before the next lines: a neighbour the pointer only brushed must not show its tooltip after the way back.
      window.clearTimeout(timer.current);
      if (el !== dismissed.current) dismissed.current = null;
      if (el === (current.current?.el ?? null)) return;
      if (!el) return leave();
      // Straight from one control to the next: the first tooltip does not wait for the second.
      if (current.current?.by === 'pointer') hide();
      if (el === dismissed.current) return;
      timer.current = window.setTimeout(() => {
        // The page may have scrolled or changed under a pointer that lies still.
        if (under() === el) show({ el, control: controlOf(el), by: 'pointer' });
      }, delay);
    };
    const pointerOut = (e: PointerEvent) => { if (!e.relatedTarget) leave(); };
    const pointerDown = (e: PointerEvent) => {
      pressed = true;
      focused = null;
      dismissed.current = tipOf(e.target) ?? current.current?.el ?? null;
      hide();
    };
    const keyDown = (e: KeyboardEvent) => {
      pressed = false;
      if (e.key !== 'Escape' || !current.current) return;
      dismissed.current = current.current.el;
      focused = null;
      hide();
    };
    const focusIn = (e: FocusEvent) => {
      const el = tipOf(e.target);
      const control = e.target as HTMLElement;
      if (!el || pressed || !control.matches(':focus-visible')) return;
      dismissed.current = null;
      focused = { el, control, by: 'focus' };
      show(focused);
    };
    const focusOut = (e: FocusEvent) => {
      focused = null;
      if (current.current && tipOf(e.target) === current.current.el) hide();
    };
    const follow = () => {
      if (current.current?.by === 'focus') place();
      else leave();
    };
    // Only what carries the control along: a list that scrolls elsewhere leaves the tooltip alone.
    const scroll = (e: Event) => {
      if (current.current && e.target instanceof Node && e.target.contains(current.current.el)) follow();
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', move, { passive: true }); // an iframe takes the moves, not this
    window.addEventListener('pointerout', pointerOut, { passive: true });
    window.addEventListener('pointerdown', pointerDown, true);
    window.addEventListener('scroll', scroll, true);
    window.addEventListener('resize', follow);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    // Capture: the tooltip goes before a dialog or menu takes the Escape for itself.
    window.addEventListener('keydown', keyDown, true);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', move);
      window.removeEventListener('pointerout', pointerOut);
      window.removeEventListener('pointerdown', pointerDown, true);
      window.removeEventListener('scroll', scroll, true);
      window.removeEventListener('resize', follow);
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', focusOut);
      window.removeEventListener('keydown', keyDown, true);
    };
  }, [show, hide, place, delay, staysUnderPointer]);

  // No control keeps the id of a layer that is gone.
  useEffect(() => () => {
    if (current.current) undescribe(current.current.control, tooltipId);
    current.current = null;
  }, [tooltipId]);

  // While shown: the text may change, as on a toggle, and the control may go.
  const el = shown?.el;
  useEffect(() => {
    if (!el) return;
    const observer = new MutationObserver((changes) => {
      if (!el.isConnected || !el.dataset.tip) hide();
      else if (changes.some((change) => change.type === 'attributes')) setShown(read(el));
    });
    observer.observe(el, { attributes: true, attributeFilter: ['data-tip', 'data-tip-key'] });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [el, hide]);

  // Placed once its size is known.
  useLayoutEffect(place, [shown, place, keys, maxWidth]);

  if (!shown) return null;
  const width = { '--tooltip-max': `${maxWidth}rem` } as React.CSSProperties;
  // At the end of the body, in the theme of its control. The attribute tells React Aria not to hide it behind a dialog.
  return createPortal(
    <div ref={layerRef} data-react-aria-top-layer="true" data-theme={shown.el.closest('[data-theme]')?.getAttribute('data-theme') ?? undefined}>
      <Tooltip
        id={tooltipId}
        text={shown.text}
        keyHint={shown.keyHint}
        keys={keys}
        style={pos ? { ...width, ...pos } : { ...width, left: 0, top: 0, visibility: 'hidden' }}
      />
    </div>,
    document.body,
  );
}
