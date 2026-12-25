'use client';

import React, { forwardRef, useEffect, useId, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';
import { markTree, opticalTier, serialise } from './markTree';
import type { El, OpticalTier } from './markTree';
import { MORPHS, STUB, arcAngle } from './morphs';
import type { MorphId, MorphParams, YolkFrame } from './morphs';
import { W8 } from '../../../utils/yolkGeometry';
import './Yolk.css';

export interface YolkProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'children' | 'title' | 'viewBox'> {
  /**
   * Size of the yolk's box in px (the Rhizomorph's node is 48). Arms and morph
   * stages widen the SVG beyond it. Default 48. Minimum 16: smaller values
   * still render, but the mark is not meant to be used below 16px. The box is
   * also the clear space: keep other content outside it.
   */
  size?: number;
  /** A morph state (see the stories). Default `'rest'`. */
  state?: MorphId;
  /**
   * Accessible name (rendered as `<title>`, `role="img"`). Without it the mark
   * is decorative: `aria-hidden`, no role.
   */
  title?: string;
  /** `'full'` (the yolk's full colouring) or `'mono'` (one colour: stamps, single-colour print). Default `'full'`. */
  variant?: 'full' | 'mono';
  /** The mono colour. Default `currentColor`. */
  monoColour?: string;
  /** Tag colours for arm stubs (hex or any CSS colour). Each arm holds amber, then runs into its colour. */
  arms?: string[];
  /**
   * Animate the state. Default: on, unless the reader asks for reduced
   * motion (`prefers-reduced-motion: reduce`), when the state's still frame is drawn.
   */
  animated?: boolean;
  /** Seek: draw the state at this progress (0…1) and do not animate. */
  progress?: number;
  /** Slow the animation down (for inspection). Default 1, normal speed. */
  speed?: number;
  /** Force an optical size instead of choosing it from `size` (for inspection). */
  optical?: OpticalTier | 'auto';
  /**
   * Ink contour round the body, for light grounds, where the amber body alone
   * falls under 3:1. Default (undefined): drawn automatically under the light
   * themes (`light`, `amber-paper`, `dos-86-light`) in the theme's
   * `text-on-light` ink. `false`: never. A colour: always, in that colour.
   */
  keyline?: string | false;
  /** Where arms leave the yolk: `'fluid'` (default) or `'neck'` (the plain neck, for comparison). */
  junction?: 'fluid' | 'neck';
  /** Hold between loops of a non-looping state, in seconds. Default: no repeat. */
  repeatAfter?: number;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

/**
 * Runs the clock and hands each frame's progress to `draw`. No React state: a
 * state update on every frame keeps normal-priority work waiting, so a page
 * change in a transition (Next.js, React Router) or a lazy page waits for the
 * animation (DMNC-1791).
 */
function useFrames(run: boolean, duration: number, loop: boolean, speed: number, repeatAfter: number | undefined, draw: React.RefObject<(p: number) => void>) {
  useEffect(() => {
    if (!run || duration <= 0 || typeof requestAnimationFrame === 'undefined') return;
    const span = duration / speed;
    const cycle = loop ? span : repeatAfter != null ? span + repeatAfter : Infinity;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = (now - t0) / 1000;
      const inCycle = cycle === Infinity ? t : t % cycle;
      const next = Math.min(1, inCycle / span);
      draw.current(next);
      if (cycle !== Infinity || next < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, duration, loop, speed, repeatAfter, draw]);
}

/** As React escapes text. */
const escText = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

const REACT_NAMES: Record<string, string> = {
  class: 'className',
  'stop-color': 'stopColor',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'fill-rule': 'fillRule',
  'paint-order': 'paintOrder',
};
const toReact = (els: El[]): React.ReactNode[] =>
  els.map((e, i) => {
    const props: Record<string, unknown> = { key: i };
    for (const [k, v] of Object.entries(e.attrs)) props[REACT_NAMES[k] ?? k] = v;
    return React.createElement(e.tag, props, e.children ? toReact(e.children) : undefined);
  });

/** Arm stubs at rest: arms fanned in an arc, grown. */
export function withArms(frame: YolkFrame, colours: string[]): YolkFrame {
  if (!colours.length) return frame;
  const n = colours.length;
  const arms = colours.map((colour, i) => ({ angle: arcAngle(i, n), length: STUB, reach: 1, colour, tip: W8.tip }));
  return { ...frame, arms: [...frame.arms, ...arms], pulls: [...frame.pulls, ...arms.map((a) => ({ a: a.angle, k: 1 }))] };
}

/** The frame a Yolk shows for its props at a progress. Pure. */
export function frameFor(state: MorphId, p: number, arms: string[] | undefined): YolkFrame {
  const m = MORPHS[state];
  const params: MorphParams | undefined = arms?.length ? { colours: arms } : undefined;
  const f = m.frame(p, params);
  return state === 'rest' && arms?.length ? withArms(f, arms) : f;
}

/**
 * Yolk: the yolk as eiDotter's brand mark.
 * Full colouring and shapes, drawn from the same source as the
 * Rhizomorph's node (`src/utils/yolkGeometry.ts`). Inline SVG; three optical sizes; a
 * one-colour variant; arm stubs in tag colours; morph states driven by one
 * progress value.
 */
export const Yolk = forwardRef<SVGSVGElement, YolkProps>(({
  size = 48,
  state = 'rest',
  title,
  variant = 'full',
  monoColour,
  arms,
  animated,
  progress,
  speed = 1,
  optical = 'auto',
  keyline,
  repeatAfter,
  junction,
  className,
  style,
  ...rest
}, ref) => {
  const uid = useId().replace(/[^\w-]/g, '_');
  const reduced = usePrefersReducedMotion();
  const m = MORPHS[state];
  const run = progress == null && (animated ?? !reduced) && m.duration > 0;
  const p = progress ?? m.still;
  const tier = optical === 'auto' ? opticalTier(size) : optical;
  const isRest = state === 'rest';
  const treeAt = (at: number) => markTree({
    frame: frameFor(state, at, arms),
    tier,
    variant,
    idPrefix: `bm${uid}`,
    monoColour,
    keyline: keyline || undefined,
    sizePx: size,
    junction,
    viewBox: isRest ? undefined : m.viewBox,
  });
  const tree = useMemo(() => treeAt(p), [state, p, arms, tier, variant, uid, monoColour, keyline, size, junction]); // eslint-disable-line react-hooks/exhaustive-deps
  const [, , w, h] = tree.viewBox;
  const svg = useRef<SVGSVGElement>(null);
  useImperativeHandle(ref, () => svg.current as SVGSVGElement);
  // While it runs, the frames are written into the SVG directly; React only
  // renders the first (the same markup as a still Yolk at that progress).
  const titleMarkup = title ? `<title>${escText(title)}</title>` : '';
  const draw = useRef<(at: number) => void>(() => {});
  draw.current = (at) => {
    const el = svg.current;
    if (!el) return;
    el.innerHTML = titleMarkup + serialise(treeAt(at).children);
    el.setAttribute('data-progress', String(Math.round(at * 1000) / 1000));
  };
  useFrames(run, m.duration, m.loop, speed, repeatAfter, draw);
  return (
    <svg
      ref={svg}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={tree.viewBox.join(' ')}
      width={(size * w) / 48}
      height={(size * h) / 48}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      className={cn(
        'eidotter-yolk',
        `eidotter-yolk--${tier}`,
        variant === 'mono' && 'eidotter-yolk--mono',
        keyline === false && 'eidotter-yolk--no-keyline',
        typeof keyline === 'string' && keyline && 'eidotter-yolk--keyline',
        className,
      )}
      data-state={state}
      data-progress={Math.round(p * 1000) / 1000}
      style={style}
      {...rest}
      {...(run
        ? { dangerouslySetInnerHTML: { __html: titleMarkup + serialise(tree.children) } }
        : { children: [title ? <title key="t">{title}</title> : null, ...toReact(tree.children)] })}
    />
  );
});

Yolk.displayName = 'Yolk';
