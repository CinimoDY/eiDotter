'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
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
      <span>{text}</span>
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

const describedBy = (el: HTMLElement) => (el.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
const tipOf = (node: EventTarget | null) => (node instanceof Element ? node.closest<HTMLElement>('[data-tip]') : null);

/** The control a tooltip describes: the element itself, or the one inside it for a control that takes no `data-tip`. */
const CONTROL = 'button, a[href], input, select, textarea, [tabindex]';
const controlOf = (el: HTMLElement) => (el.matches(CONTROL) ? el : el.querySelector<HTMLElement>(CONTROL) ?? el);

interface Shown { el: HTMLElement; text: string; keyHint?: string }

/**
 * The page's tooltips, from one place: any element with `data-tip` (and `data-tip-key` for its key) gets one, on hover
 * after a short delay and at once on keyboard focus, never on touch. Escape, a press, scrolling or leaving takes it
 * away. While shown, the control is described by it. For a control that takes no `data-tip`, put it on an element around
 * the control. Mount the layer once, near the end of the app and outside any element with a `transform`.
 */
export function TooltipLayer({
  delay = 450, gap = 6, side = 'bottom', staysUnderPointer = true, keys = 'each', maxWidth = 24,
}: TooltipLayerProps) {
  const tooltipId = useId();
  const [shown, setShown] = useState<Shown | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const current = useRef<HTMLElement | null>(null);
  /** Escape or a press hides the tooltip of this control until the pointer or focus moves to another. */
  const dismissed = useRef<HTMLElement | null>(null);

  const hide = useCallback(() => {
    window.clearTimeout(timer.current);
    if (current.current) {
      const el = controlOf(current.current);
      const rest = describedBy(el).filter((id) => id !== tooltipId);
      if (rest.length > 0) el.setAttribute('aria-describedby', rest.join(' '));
      else el.removeAttribute('aria-describedby');
    }
    current.current = null;
    setShown(null);
    setPos(null);
  }, [tooltipId]);

  const show = useCallback((el: HTMLElement) => {
    const text = el.dataset.tip;
    if (!text || !el.isConnected) return;
    if (current.current !== el) hide();
    current.current = el;
    const control = controlOf(el);
    if (!describedBy(control).includes(tooltipId)) {
      control.setAttribute('aria-describedby', [...describedBy(control), tooltipId].join(' '));
    }
    setShown({ el, text, keyHint: el.dataset.tipKey || undefined });
  }, [hide, tooltipId]);

  useEffect(() => {
    // Found under the pointer, because a disabled button gets no events of its own.
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const tip = tipRef.current?.firstElementChild;
      const held = staysUnderPointer && tip && current.current
        && onTooltip(e.clientX, e.clientY, tip.getBoundingClientRect(), current.current.getBoundingClientRect());
      const el = held ? current.current : tipOf(document.elementFromPoint(e.clientX, e.clientY));
      // Before the next line: a neighbour the pointer only brushed must not show its tooltip after the way back.
      window.clearTimeout(timer.current);
      if (el !== dismissed.current) dismissed.current = null;
      if (el === current.current) return;
      if (!el) {
        // A tooltip that came with keyboard focus stays while the pointer wanders elsewhere.
        if (!current.current?.contains(document.activeElement)) hide();
        return;
      }
      if (el !== dismissed.current) timer.current = window.setTimeout(() => show(el), delay);
    };
    const focusIn = (e: FocusEvent) => {
      const el = tipOf(e.target);
      if (!el || !(e.target as Element).matches(':focus-visible')) return;
      dismissed.current = null;
      window.clearTimeout(timer.current);
      show(el);
    };
    const focusOut = (e: FocusEvent) => { if (current.current && tipOf(e.target) === current.current) hide(); };
    const dismiss = () => {
      if (current.current) dismissed.current = current.current;
      hide();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && current.current) dismiss(); };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', dismiss, true);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    document.addEventListener('focusin', focusIn);
    document.addEventListener('focusout', focusOut);
    // Capture: the tooltip goes before a dialog or menu takes the Escape for itself.
    window.addEventListener('keydown', key, true);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', dismiss, true);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
      document.removeEventListener('focusin', focusIn);
      document.removeEventListener('focusout', focusOut);
      window.removeEventListener('keydown', key, true);
    };
  }, [show, hide, delay, staysUnderPointer]);

  // Placed once its size is known.
  useLayoutEffect(() => {
    const tip = tipRef.current?.firstElementChild as HTMLElement | null;
    if (!shown || !tip) return;
    if (!shown.el.isConnected) return hide();
    setPos(placeTooltip(
      shown.el.getBoundingClientRect(),
      { width: tip.offsetWidth, height: tip.offsetHeight },
      { width: window.innerWidth, height: window.innerHeight },
      gap, side,
    ));
  }, [shown, hide, gap, side, keys, maxWidth]);

  if (!shown) return null;
  const width = { '--tooltip-max': `${maxWidth}rem` } as React.CSSProperties;
  return (
    <div ref={tipRef}>
      <Tooltip id={tooltipId} text={shown.text} keyHint={shown.keyHint} keys={keys}
        style={pos ? { ...width, ...pos } : { ...width, left: 0, top: 0, visibility: 'hidden' }} />
    </div>
  );
}
