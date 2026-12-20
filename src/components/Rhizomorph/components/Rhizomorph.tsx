'use client';

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { Tag } from '../../Tag';
import { resolveActiveHref } from '../../Nav';
import type { NavLinkComponent } from '../../Nav';
import { buildArms, chooseDropX, emphasisFor, pulseRoute, polylineLength, ROW_INDENT, strandHalf, widthMul } from './geometry';
import type { Box, Connector, MeasuredLevel, Strand } from './geometry';
import { JUNCTION_REACH, smoothPainter } from './painters';
import { BODY, yolkRadius, W8, YOLK_BOX } from '../../../utils/yolkGeometry';
import { readFeel } from '../../../utils/yolkPhysics';
import './Rhizomorph.css';

/**
 * One menu entry. Shaped like Nav's `NavItem` (a `NavItem[]` can be passed as
 * it is), plus a colour. An entry with `children` is a branch: it opens the
 * next level and has no page of its own (its `href` is ignored); an entry
 * without children is a link.
 */
export interface RhizomorphItem {
  label: string;
  href?: string;
  /**
   * CSS custom property for the tag and its arm, as Tag's `color`
   * (e.g. `'--color-cga-bright-cyan'`). Children inherit it. Default: the
   * brand amber (`--color-semantic-background-brand`).
   */
  color?: string;
  children?: RhizomorphItem[];
}

/** Motion values (open point: to be set by eye). Speeds in px per second. */
export interface RhizomorphMotion {
  /** How fast a line grows. One tip at one speed: what is further from the node arrives later. */
  growSpeed: number;
  /** How fast the pulse runs back from a pressed tag to the node. Without a value: `--effect-web-yolk-pulse-speed` (1400). */
  pulseSpeed: number;
  /** Pulse size (half-height of the drop, px). */
  pulseSize: number;
  /** How much the yolk swells when the pulse arrives (1 = not at all). */
  swell: number;
}

/** Default motion values. */
export const RHIZOMORPH_MOTION_DEFAULTS: RhizomorphMotion = {
  growSpeed: 900,
  pulseSpeed: 1400,
  pulseSize: 6,
  swell: 1.35,
};

export interface RhizomorphProps {
  /** The menu tree. */
  items: RhizomorphItem[];
  /** Current route; the matching link gets `aria-current="page"` and the filled tag. */
  activeHref?: string;
  /** As Nav: `'exact'` (default) or `'prefix'` (a section stays marked on its detail pages). */
  activeMatch?: 'exact' | 'prefix';
  /** As Nav: `'fill'` (default, the selected Tag) or `'underline'` (opt-in). */
  activeCue?: 'fill' | 'underline';
  /** Router link component, the same contract as Nav, Header and Tag. */
  linkComponent?: NavLinkComponent;
  /** Accessible name of the `nav` landmark. Default `'Main navigation'`. */
  label?: string;
  /** When set, the node is a link to this address (the home of the site or tool). Otherwise it is decorative. */
  homeHref?: string;
  /** Accessible name of the node link. Default `'Home'`. */
  homeLabel?: string;
  /**
   * Where the levels below the first row stand. `'rows'` (default): each in
   * its own row under its opened tag. `'beside'`: the second level is a column
   * beside the content, hanging from the node; a third level is a row above the
   * content. Give the page as `children`. Below 720px both are the same.
   */
  layout?: 'rows' | 'beside';
  /**
   * On a phone (under 720px) a level you have chosen from shows only the chosen
   * tag, so the header is the path to the page, like a breadcrumb. Pressing a
   * tag of the path shows its whole level below; pressing it again goes one
   * level up. Default `true`; `false` shows every open level in full.
   */
  narrowPath?: boolean;
  /**
   * Whether the content is visibly joined to its menu item. `'none'`: no
   * line, plain content. `'line'`: the current page's tag runs on to the
   * content, which takes the tag's colour as its border. Needs `children`.
   * Default `'none'`, with `layout="beside"` `'line'`.
   */
  join?: 'none' | 'line';
  /** Open point (a): motion values. Missing keys take `RHIZOMORPH_MOTION_DEFAULTS`. */
  motion?: Partial<RhizomorphMotion>;
  /**
   * Force the still version (no pulse, no growth) regardless of the system
   * setting. The system's `prefers-reduced-motion: reduce` is always honoured.
   */
  reducedMotion?: boolean;
  /**
   * What is open on first render. `'current'` (default): the path to
   * the current page. `'none'`: only the top row; the reader opens the rest.
   */
  initialOpen?: 'current' | 'none';
  /**
   * When a branch that contains the current page is closed, mark it (on
   * by default): Tag's dot in the branch's colour, its arm stays
   * fully lit, and its name says "contains current page". No fill: the fill
   * stays for the open path and the page itself.
   */
  markClosedCurrent?: boolean;
  /**
   * Where the arm leaves the yolk `'fluid'` (default): the
   * body is drawn out into the bundle as one form, as wide as the bundle, and the strands emerge
   * from under it; the pulse runs over it. `'neck'`: the original junction (the body's neck and the
   * strands butted together), kept for comparison.
   */
  junction?: 'fluid' | 'neck';
  /** Content under the menu (the page). Rendered outside the `nav` landmark. */
  children?: React.ReactNode;
  className?: string;
}

interface FlatEntry {
  item: RhizomorphItem;
  key: string;
  depth: number;
  colour: string;
  parentKey: string | null;
}

const DEFAULT_COLOUR = '--color-semantic-background-brand';
const BASE = 'var(--rhizomorph-amber)';

const colourVar = (name: string) => `var(${name})`;

function flatten(items: RhizomorphItem[], depth = 1, parentKey: string | null = null, inherited = DEFAULT_COLOUR): FlatEntry[] {
  return items.flatMap((item, i) => {
    const key = `${parentKey ?? ''}/${item.children?.length ? `b${i}:${item.label}` : item.href ?? `i${i}`}`;
    const colour = item.color ?? inherited;
    return [
      { item, key, depth, colour, parentKey },
      ...(item.children?.length ? flatten(item.children, depth + 1, key, colour) : []),
    ];
  });
}

/** Keys of the branches from the top to the entry (excluding the entry). */
function ancestors(flat: FlatEntry[], key: string | null): string[] {
  const out: string[] = [];
  let e = flat.find((f) => f.key === key);
  while (e && e.parentKey) {
    out.unshift(e.parentKey);
    const pk: string = e.parentKey;
    e = flat.find((f) => f.key === pk);
  }
  return out;
}

const sanitize = (s: string) => s.replace(/[^\w-]/g, '_');

/** The control (tag or toggle) of an entry, found by its key on the list entry. */
const controlOf = (root: HTMLElement, key: string): HTMLElement | null => {
  for (const li of root.querySelectorAll<HTMLElement>('li[data-entry-key]')) {
    if (li.dataset.entryKey === key) return li.firstElementChild as HTMLElement | null;
  }
  return null;
};

function NodeArt(props: {
  uid: string;
  pulls: number;
  junction: { half: number; rEnd: number } | null;
  hangs: boolean;
  flow: number;
  bodyRef: React.Ref<SVGPathElement>;
  domeRef: React.Ref<SVGCircleElement>;
  tintRef: React.Ref<SVGCircleElement>;
}) {
  return (
    <svg className="rhizomorph__node-art" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">
      <smoothPainter.Node {...props} />
    </svg>
  );
}

/** Rhizomorph.css has the same number, so the server's HTML is right before the script runs. */
const NARROW = '(max-width: 719px)';

function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia(query);
    setMatches(mq.matches);
    const on = () => setMatches(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, [query]);
  return matches;
}

/**
 * Rhizomorph: the navigation with arms. A node (the egg
 * yolk) at the start of a straight row of tags; a line from the node runs
 * through the row; opening an item grows the next level from the node.
 *
 * Keyboard: Tab and Shift+Tab move through the node link and every tag in
 * reading order (row by row); Enter or Space opens or closes a branch; a link
 * follows on Enter. Escape closes the deepest open level and puts focus back
 * on its tag. No arrow keys.
 */
export const Rhizomorph: React.FC<RhizomorphProps> = ({
  items,
  activeHref,
  activeMatch = 'exact',
  activeCue = 'fill',
  linkComponent,
  label = 'Main navigation',
  homeHref,
  homeLabel = 'Home',
  layout = 'rows',
  narrowPath = true,
  join = layout === 'beside' ? 'line' : 'none',
  motion,
  reducedMotion,
  initialOpen = 'current',
  markClosedCurrent = true,
  junction = 'fluid',
  children,
  className,
}) => {
  const uid = sanitize(`rz${useId()}`);
  const flat = useMemo(() => flatten(items), [items]);
  const leaves = useMemo(
    () => flat.filter((f) => !f.item.children?.length && f.item.href).map((f) => ({ label: f.item.label, href: f.item.href! })),
    [flat],
  );
  const markedHref = resolveActiveHref(leaves, activeHref, activeMatch);
  const currentKey = useMemo(
    () => flat.find((f) => !f.item.children?.length && f.item.href != null && f.item.href === markedHref)?.key ?? null,
    [flat, markedHref],
  );
  const current = currentKey == null ? null : flat.find((f) => f.key === currentKey) ?? null;

  const [openPath, setOpenPath] = useState<string[]>(() => (initialOpen === 'none' ? [] : ancestors(flat, currentKey)));
  /** Branches that hold the current page (its ancestors). */
  const currentPath = useMemo(() => ancestors(flat, currentKey), [flat, currentKey]);
  const marked = (key: string) => markClosedCurrent && currentPath.includes(key) && !openPath.includes(key);
  /** The reader asked for the whole level that holds the current page (`narrowPath`). */
  const [levelAsked, setLevelAsked] = useState(false);
  // A new current page (client-side navigation) opens the path to it.
  const lastCurrent = useRef(currentKey);
  useEffect(() => {
    if (lastCurrent.current === currentKey) return;
    lastCurrent.current = currentKey;
    setOpenPath(ancestors(flat, currentKey));
    setLevelAsked(false);
  }, [currentKey, flat]);

  const narrow = useMedia(NARROW);
  const onlyPath = narrow && narrowPath;
  const systemReduced = useMedia('(prefers-reduced-motion: reduce)');
  const still = reducedMotion || systemReduced;
  /** The yolk's tokens as they were at the last measure, and how large the node is drawn. */
  const [feel, setFeel] = useState({ weight: 1.2, line: 2, flow: BODY.flow as number, pulse: RHIZOMORPH_MOTION_DEFAULTS.pulseSpeed, scale: 1 });
  const m = { ...RHIZOMORPH_MOTION_DEFAULTS, pulseSpeed: feel.pulse, ...motion };

  // The levels shown: the top row, then the children of each open branch.
  const levels = useMemo(() => {
    const out: { depth: number; parent: FlatEntry | null; entries: FlatEntry[] }[] = [
      { depth: 1, parent: null, entries: flat.filter((f) => f.depth === 1) },
    ];
    openPath.forEach((key, i) => {
      const parent = flat.find((f) => f.key === key);
      if (!parent || parent.depth !== i + 1) return;
      out.push({ depth: i + 2, parent, entries: flat.filter((f) => f.parentKey === key) });
    });
    return out;
  }, [flat, openPath]);

  /**
   * The tag a level is reduced to where only the path shows: its open branch, or
   * the current page until the reader asks for its level. Never a page of the
   * first row: nothing would lead back to the others.
   */
  const chosenIn = (lv: (typeof levels)[number] | undefined): string | null => {
    if (!narrowPath || !lv) return null;
    const open = lv.entries.find((e) => openPath.includes(e.key));
    if (open) return open.key;
    return lv.depth > 1 && !levelAsked ? lv.entries.find((e) => e.key === currentKey)?.key ?? null : null;
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const nodeRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  /** Above the nav: the pulse's drop runs over the junction and the yolk (fluid junction only). */
  const overRef = useRef<SVGSVGElement>(null);
  const bodyRef = useRef<SVGPathElement>(null);
  const domeRef = useRef<SVGCircleElement>(null);
  const tintRef = useRef<SVGCircleElement>(null);
  const [arms, setArms] = useState<{ strands: Strand[]; connectors: Connector[] }>({ strands: [], connectors: [] });
  /** The hovered or focused item its strand comes forward, the others fade back. */
  const [hovered, setHovered] = useState<string | null>(null);
  const [indents, setIndents] = useState<Record<number, number>>({});
  const measured = useRef<{ node: Box; levels: MeasuredLevel[] } | null>(null);
  /** Set when a press opened a branch: what to animate after the next measure. */
  const pending = useRef<{ key: string; depth: number; at?: number; wait?: number; fill?: string } | null>(null);

  const onPath = useCallback((key: string) => openPath.includes(key) || key === currentKey, [openPath, currentKey]);

  const measure = useCallback(() => {
    const root = rootRef.current;
    const node = nodeRef.current;
    if (!root || !node) return;
    const rr = root.getBoundingClientRect();
    // Measured in the component's own px, also when an ancestor scales it (a zoomed view).
    const k0 = root.offsetWidth > 0 && rr.width > 0 ? rr.width / root.offsetWidth : 1;
    const k = Math.abs(k0 - 1) < 0.02 ? 1 : k0;
    const box = (el: Element): Box => {
      const r = el.getBoundingClientRect();
      return { l: (r.left - rr.left) / k, t: (r.top - rr.top) / k, r: (r.right - rr.left) / k, b: (r.bottom - rr.top) / k };
    };
    // Each nested row starts just beyond where the line leaves its opened
    // item, so the line can drop from that item and turn once into the row.
    // Capped so at least 120px of the row stay usable (narrow screens).
    const hangOf = (depth: number): MeasuredLevel['hang'] => {
      if (onlyPath) return 'node';
      if (layout === 'beside' && !narrow && depth <= 3) return depth === 2 ? 'node' : 'side';
      return 'tag';
    };
    const { weight, line, flow, pulse } = readFeel(root);
    const nextIndents: Record<number, number> = {};
    levels.forEach((l) => {
      if (!l.parent || hangOf(l.depth) !== 'tag') return;
      const parentEl = controlOf(root, l.parent.key);
      const ul = root.querySelector<HTMLElement>(`ul[data-depth="${l.depth}"]`);
      const parentUl = parentEl?.closest('ul');
      if (!parentEl || !ul || !parentUl) return;
      const pb = box(parentEl);
      const siblings = [...parentUl.querySelectorAll<HTMLElement>(':scope > li > :first-child')]
        .filter((el) => el !== parentEl)
        .map(box);
      const dropX = chooseDropX(pb, siblings, box(ul).t + 1, line / 2);
      const want = dropX == null ? 0 : dropX + ROW_INDENT - box(ul).l;
      const capped = Math.round(Math.max(0, Math.min(want, ul.clientWidth - 120)));
      // If the row cannot start beyond the drop, no line can reach it: a plain row at the column start.
      nextIndents[l.depth] = dropX != null && box(ul).l + capped > dropX + 1 ? capped : 0;
    });
    setIndents((prev) => (JSON.stringify(prev) === JSON.stringify(nextIndents) ? prev : nextIndents));
    const lv: MeasuredLevel[] = levels.map((l) => ({
      depth: l.depth,
      parentKey: l.parent?.key,
      colour: l.parent ? colourVar(l.parent.colour) : BASE,
      hang: l.parent ? hangOf(l.depth) : undefined,
      items: l.entries
        .map((e) => {
          const el = controlOf(root, e.key);
          return el ? { key: e.key, box: box(el), colour: colourVar(e.colour), onPath: onPath(e.key) } : null;
        })
        .filter((x): x is NonNullable<typeof x> => !!x && x.box.r > x.box.l),
    }));
    const nodeBox = box(node);
    const now = { weight, line, flow, pulse, scale: (nodeBox.r - nodeBox.l) / YOLK_BOX || 1 };
    setFeel((prev) => (JSON.stringify(prev) === JSON.stringify(now) ? prev : now));
    measured.current = { node: nodeBox, levels: lv };
    const joinTarget =
      join === 'line' && contentRef.current && currentKey ? { itemKey: currentKey, content: box(contentRef.current) } : null;
    const next = buildArms({ node: nodeBox, levels: lv, base: BASE, border: line, line, weight, join: joinTarget });
    setArms((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [levels, onPath, join, currentKey, layout, narrow, onlyPath]);

  useLayoutEffect(() => {
    measure();
  }, [measure, indents]);

  // Re-measure when anything that carries a line changes size: the component,
  // any tag (fonts load, a theme swaps the face), or the content.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === 'undefined') return;
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => measure());
    });
    ro.observe(root);
    root.querySelectorAll('li[data-entry-key] > :first-child, .rhizomorph__content').forEach((el) => ro.observe(el));
    document.fonts?.ready.then(() => measure()).catch(() => {});
    // Tags pop in with a scale animation (Tag's own); boxes measured during it
    // are too small, and a transform fires no resize. Measure again after it.
    const onAnimEnd = () => measure();
    root.addEventListener('animationend', onAnimEnd);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      root.removeEventListener('animationend', onAnimEnd);
    };
  }, [measure]);

  // Motion after a press: the press becomes a drop that forms out of the tag's
  // border, runs to the yolk and melts in; the yolk swells and takes the
  // colour for a moment; then what is new grows at one speed along the line,
  // led by a tip in the tag's colour. The growth is anchored to the press on
  // the document timeline, so lines that appear a measure later (the new
  // row's indent is set from the first measure) still grow on time.
  const growth = useRef<{
    depth: number;
    at: number;
    wait: number;
    minD: number | null;
    fill: string;
    tip: boolean;
    done: WeakSet<Element>;
  } | null>(null);
  useLayoutEffect(() => {
    const svg = svgRef.current;
    const meas = measured.current;
    const p = pending.current;
    pending.current = null;
    if (still || !svg || !meas || typeof svg.animate !== 'function') return;
    const ns = 'http://www.w3.org/2000/svg';
    const now = (document.timeline?.currentTime as number | null) ?? performance.now();

    if (p) {
      const entry = flat.find((f) => f.key === p.key);
      const colour = entry ? colourVar(entry.colour) : BASE;
      // The pulse's fill (line 297): the tag's colour, running out to amber at the rim.
      const fillId = `${uid}-pulsefill`;
      svg.querySelector(`#${fillId}`)?.remove();
      const grad = document.createElementNS(ns, 'radialGradient');
      grad.setAttribute('id', fillId);
      [['0', colour], ['0.55', colour], ['1', BASE]].forEach(([o, c]) => {
        const st = document.createElementNS(ns, 'stop');
        st.setAttribute('offset', o);
        st.style.stopColor = c;
        grad.appendChild(st);
      });
      svg.appendChild(grad);
      let wait = 0;
      const route = pulseRoute(meas.node, meas.levels, p.key);
      const item = meas.levels.flatMap((l) => l.items).find((i) => i.key === p.key);
      if (route && item) {
        const run = polylineLength(route);
        const th = item.box.b - item.box.t;
        const form = 0.14;
        const travel = Math.max(0.05, run / m.pulseSpeed);
        const melt = 0.18;
        const D = form + travel + melt;
        wait = form + travel + 0.06;
        const rx = m.pulseSize * 1.8;
        const ry = m.pulseSize;
        const dot = document.createElementNS(ns, 'ellipse');
        dot.setAttribute('class', 'rhizomorph__pulse');
        dot.setAttribute('cx', String(route[0][0]));
        dot.setAttribute('cy', String(route[0][1]));
        dot.setAttribute('rx', String(rx));
        dot.setAttribute('ry', String(ry));
        dot.setAttribute('fill', `url(#${fillId})`);
        dot.style.transformBox = 'fill-box';
        dot.style.transformOrigin = 'center';
        (junction === 'fluid' && overRef.current ? overRef.current : svg).appendChild(dot);
        const anim = dot.animate(
          [
            // a sliver the height of the tag's border
            { offset: 0, transform: `translateX(0px) scale(${(1.5 / rx).toFixed(3)},${(th / 2 / ry).toFixed(3)})`, opacity: 1, easing: 'ease-out' },
            // gathered into a drop
            { offset: form / D, transform: 'translateX(0px) scale(1,1)', opacity: 1, easing: 'ease-in' },
            // stretched by its own speed
            { offset: (form + travel) / D, transform: `translateX(${-run}px) scale(1.45,0.85)`, opacity: 1, easing: 'ease-out' },
            // melted into the body
            { offset: 1, transform: `translateX(${-run}px) scale(2.4,2.4)`, opacity: 0 },
          ],
          { duration: D * 1000, fill: 'forwards' },
        );
        anim.onfinish = () => dot.remove();
        anim.oncancel = () => dot.remove();
        const hit = (form + travel) * 1000 - 30;
        const swell = (el: SVGElement | null, k: number) =>
          el?.animate([{ transform: 'scale(1)' }, { transform: `scale(${k})` }, { transform: 'scale(1)' }], {
            duration: 340,
            delay: hit,
            easing: 'ease-out',
          });
        swell(domeRef.current, m.swell);
        swell(bodyRef.current, 1 + (m.swell - 1) * 0.45);
        if (tintRef.current) {
          tintRef.current.style.fill = colour;
          tintRef.current.animate([{ opacity: 0 }, { opacity: 0.85 }, { opacity: 0 }], { duration: 460, delay: hit, easing: 'ease-out' });
        }
      }
      growth.current = { depth: p.depth, at: now, wait, minD: null, fill: fillId, tip: false, done: new WeakSet() };
    }

    const gr = growth.current;
    if (!gr) return;
    if (now - gr.at > 4000) {
      growth.current = null;
      return;
    }
    // What is new grows; what was there stays (line 313). Each short stroke of
    // a strand appears when the growing tip reaches it.
    const fresh = [...svg.querySelectorAll<SVGGElement>('.rhizomorph__strand')].filter((g) => Number(g.dataset.level) > gr.depth);
    if (fresh.length === 0) return;
    if (gr.minD == null) gr.minD = Math.min(...fresh.map((g) => Number(g.dataset.dist) || 0));
    const minD = gr.minD;
    fresh.forEach((g) => {
      const dist = Number(g.dataset.dist) || 0;
      g.querySelectorAll<SVGLineElement>('line').forEach((ln) => {
        if (gr.done.has(ln)) return;
        gr.done.add(ln);
        const s = Number(ln.dataset.s) || 0;
        const len = Number(ln.dataset.len) || 1;
        const a = ln.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: Math.max(1, (len / m.growSpeed) * 1000),
          delay: (gr.wait + Math.max(0, dist + s - minD) / m.growSpeed) * 1000,
          easing: 'linear',
          fill: 'backwards',
        });
        a.startTime = gr.at;
      });
    });
    // And on through: the drop leaves as the growing tip of the first new line, fading back to amber (line 320).
    if (!gr.tip && gr.wait) {
      gr.tip = true;
      const lead = fresh.reduce((x, y) => (Number(y.dataset.dist) < Number(x.dataset.dist) ? y : x));
      const lines = [...lead.querySelectorAll<SVGLineElement>('line')];
      if (lines.length) {
        const pts = lines.map((ln) => [Number(ln.getAttribute('x1')), Number(ln.getAttribute('y1'))]);
        const lastLn = lines[lines.length - 1];
        pts.push([Number(lastLn.getAttribute('x2')), Number(lastLn.getAttribute('y2'))]);
        const lenTotal = lines.reduce((acc, ln) => acc + (Number(ln.dataset.len) || 0), 0);
        const n = 14;
        const tip = document.createElementNS(ns, 'circle');
        tip.setAttribute('class', 'rhizomorph__pulse');
        tip.setAttribute('cx', String(pts[0][0]));
        tip.setAttribute('cy', String(pts[0][1]));
        tip.setAttribute('r', String(m.pulseSize * 0.9));
        tip.setAttribute('fill', `url(#${gr.fill})`);
        svg.appendChild(tip);
        const kf: Keyframe[] = [];
        for (let i = 0; i <= n; i++) {
          const q = pts[Math.min(pts.length - 1, Math.round((i / n) * (pts.length - 1)))];
          kf.push({
            transform: `translate(${(q[0] - pts[0][0]).toFixed(1)}px,${(q[1] - pts[0][1]).toFixed(1)}px)`,
            opacity: i === 0 ? 0 : i < n * 0.6 ? 1 : Math.max(0, 1 - (i - n * 0.6) / (n * 0.4)),
          });
        }
        const delayMs = (gr.wait + Math.max(0, Number(lead.dataset.dist) - minD) / m.growSpeed) * 1000;
        const ta = tip.animate(kf, { duration: Math.max(120, (lenTotal / m.growSpeed) * 1000), delay: delayMs, fill: 'both' });
        ta.startTime = gr.at;
        ta.onfinish = () => tip.remove();
        ta.oncancel = () => tip.remove();
      }
    }
  }, [arms]); // eslint-disable-line react-hooks/exhaustive-deps

  /** An open branch of which only the path shows now, not its whole level. */
  const isReduced = (entry: FlatEntry) => onlyPath && chosenIn(levels[entry.depth]) !== null;

  const toggle = (entry: FlatEntry) => {
    const d = entry.depth;
    const open = openPath[d - 1] === entry.key;
    setLevelAsked(true);
    if (open && !isReduced(entry)) {
      setOpenPath(openPath.slice(0, d - 1));
      return;
    }
    pending.current = { key: entry.key, depth: d };
    setOpenPath([...openPath.slice(0, d - 1), entry.key]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || openPath.length === 0) return;
    e.preventDefault();
    const last = openPath[openPath.length - 1];
    setOpenPath(openPath.slice(0, -1));
    if (rootRef.current) controlOf(rootRef.current, last)?.focus();
  };

  const LinkTag = linkComponent;
  const listId = (key: string) => `${uid}-l${sanitize(key)}`;

  const renderEntry = (e: FlatEntry, offPath: boolean) => {
    const isBranch = !!e.item.children?.length;
    const entryClass = cn('rhizomorph__entry', offPath && 'rhizomorph__entry--off-path');
    const style = { '--rz-c': colourVar(e.colour) } as React.CSSProperties;
    if (isBranch) {
      const open = openPath[e.depth - 1] === e.key;
      const expanded = open && !isReduced(e);
      return (
        <li
          key={e.key}
          className={entryClass}
          style={style}
          data-entry-key={e.key}
          onPointerEnter={() => setHovered(e.key)}
          onPointerLeave={() => setHovered((h) => (h === e.key ? null : h))}
          onFocus={() => setHovered(e.key)}
          onBlur={() => setHovered((h) => (h === e.key ? null : h))}
        >
          <button
            type="button"
            className={cn(
              'inline-flex items-center justify-center font-dos leading-none select-none rounded-dos-sm uppercase tracking-wider',
              'text-dos-text-base px-3 py-1.5 min-h-8 gap-1.5',
              'eidotter-tag eidotter-tag--outlined rhizomorph__item rhizomorph__toggle',
              open && 'rhizomorph__item--open',
              marked(e.key) && 'rhizomorph__item--holds-current',
            )}
            style={{ '--tag-color': colourVar(e.colour) } as React.CSSProperties}
            aria-expanded={expanded}
            aria-controls={open ? listId(e.key) : undefined}
            onClick={() => toggle(e)}
          >
            {marked(e.key) && <span className="eidotter-tag__dot" aria-hidden="true" />}
            <span className="eidotter-tag__content">
              {e.item.label}
              {marked(e.key) && <span className="sr-only">, contains current page</span>}
            </span>
            <span className="rhizomorph__chevron" aria-hidden="true">
              {expanded ? '▾' : '▸'}
            </span>
          </button>
        </li>
      );
    }
    const isCurrent = e.key === currentKey;
    const href = e.item.href;
    return (
      <li
          key={e.key}
          className={entryClass}
          style={style}
          data-entry-key={e.key}
          onPointerEnter={() => setHovered(e.key)}
          onPointerLeave={() => setHovered((h) => (h === e.key ? null : h))}
          onFocus={() => setHovered(e.key)}
          onBlur={() => setHovered((h) => (h === e.key ? null : h))}
        >
        {href && isSafeHref(href) ? (
          <Tag
            href={href}
            linkComponent={LinkTag}
            variant="outlined"
            size="lg"
            color={e.colour}
            selected={isCurrent}
            className="rhizomorph__item"
          >
            {e.item.label}
          </Tag>
        ) : (
          <Tag variant="outlined" size="lg" color={e.colour} className="rhizomorph__item rhizomorph__item--plain">
            {e.item.label}
          </Tag>
        )}
      </li>
    );
  };

  // One pull on the body per arm that leaves the node (the body's membrane).
  const pulls = arms.strands.filter((a) => a.level === 1).length;
  /** A strand's emphasis: per level: hover wins, else the opened or current item is forward. */
  const emphOf = (a: Strand) => {
    const lv = levels.find((l) => l.depth === a.level);
    const inLevel = (k: string | null) => (k && lv?.entries.some((e) => e.key === k) ? k : null);
    const selected = lv?.entries.find((e) => onPath(e.key))?.key ?? null;
    // Level 1: hover wins, else the selected item is forward. Nested: a sibling of an
    // opened branch is passed over and drawn at 0.35.
    // A closed branch that holds the current page keeps its arm fully lit (markClosedCurrent).
    const lit = marked(a.itemKey);
    const raw =
      a.level === 1
        ? emphasisFor(a.itemKey, inLevel(hovered), selected)
        : lv?.entries.some((e) => e.key !== a.itemKey && openPath.includes(e.key))
          ? -0.65
          : 0;
    return lit ? Math.max(0, raw) : raw;
  };
  // The fluid junction is as wide as the bundle it feeds: the outer lanes plus the widest strand.
  const top = arms.strands.filter((a) => a.level === 1);
  const widest = top.reduce((m, a) => Math.max(m, widthMul(emphOf(a))), 1);
  const neck =
    junction === 'fluid' && top.length > 0
      ? {
          // In the node's own units: it is drawn in a 48px box, whatever its size.
          half: (top.length === 1 ? W8.mid * feel.weight * widest : (top.length - 1 + widest) * strandHalf(top.length, feel.weight)) / feel.scale,
          rEnd: yolkRadius() + JUNCTION_REACH,
        }
      : null;
  const joined = join === 'line' && !!children && !!current;
  // A spine starts at the node only if a level below stands on a line of its own.
  const hangs = arms.strands.some((a) => a.level > 1 && a.dist === 0);
  const nodeArt = <NodeArt uid={uid} pulls={pulls} junction={neck} hangs={hangs} flow={feel.flow} bodyRef={bodyRef} domeRef={domeRef} tintRef={tintRef} />;

  return (
    <div
      ref={rootRef}
      className={cn(
        'rhizomorph',
        activeCue === 'underline' && 'rhizomorph--cue-underline',
        still && 'rhizomorph--still',
        junction === 'fluid' && 'rhizomorph--fluid',
        narrowPath && 'rhizomorph--path',
        layout === 'beside' && 'rhizomorph--beside',
        layout === 'beside' && levels.length > 1 && 'rhizomorph--column',
        className,
      )}
      style={layout === 'beside' ? ({ '--rz-rows': `${'auto '.repeat(Math.max(1, levels.length - 1))}1fr` } as React.CSSProperties) : undefined}
    >
      <svg ref={svgRef} className="rhizomorph__lines" aria-hidden="true" focusable="false">
        {arms.strands.map((a) => (
          <smoothPainter.Strand key={a.id} strand={a} emph={emphOf(a)} />
        ))}
        {arms.connectors.map((c) => (
          <smoothPainter.Connector key={c.id} connector={c} />
        ))}
      </svg>
      <nav className="rhizomorph__nav" aria-label={label} onKeyDown={onKeyDown}>
        {homeHref && isSafeHref(homeHref) ? (
          LinkTag ? (
            <span ref={nodeRef} className="rhizomorph__node-slot">
              <LinkTag href={homeHref} className="rhizomorph__node rhizomorph__node--link">
                {nodeArt}
                <span className="sr-only">{homeLabel}</span>
              </LinkTag>
            </span>
          ) : (
            <span ref={nodeRef} className="rhizomorph__node-slot">
              <a href={homeHref} className="rhizomorph__node rhizomorph__node--link">
                {nodeArt}
                <span className="sr-only">{homeLabel}</span>
              </a>
            </span>
          )
        ) : (
          <span ref={nodeRef} className="rhizomorph__node-slot" aria-hidden="true">
            <span className="rhizomorph__node">
              {nodeArt}
            </span>
          </span>
        )}
        <div className="rhizomorph__levels">
          {levels.map((lv) => {
            const chosen = chosenIn(lv);
            return (
              <ul
                key={lv.parent?.key ?? 'top'}
                id={lv.parent ? listId(lv.parent.key) : undefined}
                className={cn(
                  'rhizomorph__level',
                  `rhizomorph__level--${lv.depth === 1 ? 'top' : 'nested'}`,
                  chosen !== null && 'rhizomorph__level--chosen',
                )}
                aria-label={lv.parent ? lv.parent.item.label : undefined}
                style={lv.depth > 1 ? ({ paddingLeft: indents[lv.depth] || undefined, '--rz-row': lv.depth - 1 } as React.CSSProperties) : undefined}
                data-depth={lv.depth}
              >
                {lv.entries.map((e) => renderEntry(e, chosen !== null && e.key !== chosen))}
              </ul>
            );
          })}
        </div>
      </nav>
      {junction === 'fluid' && <svg ref={overRef} className="rhizomorph__over" aria-hidden="true" focusable="false" />}
      {children != null && (
        <div
          ref={contentRef}
          className={cn('rhizomorph__content', joined && 'rhizomorph__content--joined')}
          style={joined ? ({ '--rz-join': colourVar(current!.colour) } as React.CSSProperties) : undefined}
        >
          {children}
        </div>
      )}
    </div>
  );

};
