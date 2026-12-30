'use client';

import React, { forwardRef, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { resolveActiveHref } from '../../Nav';
import type { NavLinkComponent } from '../../Nav';
import { isServing } from './arms';
import type { YolkNavArms } from './arms';
import type { YolkNavCharacter, YolkNavValues } from './serve';
import { createEngine } from './engine';
import type { YolkAct, YolkEngine, YolkNavFrame, YolkNavNeighbours, YolkNavOrientation, YolkOpenReason, YolkPlace } from './engine';
import { YOLK_BOX, YOLK_CENTRE, armToken } from '../../../utils/yolkGeometry';
import { optionAt } from './geometry';
import { MiniYolkArt } from './MiniYolkArt';
import { YolkArt } from './YolkArt';
import '../../../styles/keyframes.css';
import './MiniYolk.css';
import './YolkNav.css';

export type { YolkNavArms } from './arms';
export type { YolkNavCharacter, YolkNavValues } from './serve';
export type { YolkAct, YolkNavFrame, YolkNavNeighbours, YolkNavOrientation, YolkOpenReason, YolkPlace, YolkPose } from './engine';

/** One entry of the menu. A `NavItem` fits. */
export interface YolkNavItem {
  label: string;
  /** The page it opens. Not used on an item with `children`. */
  href?: string;
  /**
   * The level below. The item then is a button that opens and closes it, not a
   * link: give its own page as the first child. One item of a level is open at a
   * time, and the menu starts with the way to the current page open. Up to two
   * levels of children; with two, the vertical menu is the clearer one.
   */
  children?: YolkNavItem[];
  /**
   * CSS custom property for the label and its line, as Tag's and Rhizomorph's
   * `color` (e.g. `'--color-cga-bright-cyan'`). Default: the theme's six arm
   * colours in turn (`--color-semantic-arm-1` to `-6`); in a level below, the colour of the item above.
   * Prefer the arm tokens: they reach 4.5:1 in every theme, filled or not. A raw
   * CGA hue such as `--color-cga-bright-magenta` is pale under `light`, too pale as a fill.
   */
  color?: string;
  /** A line about the page. The landing page shows it beside the label (`site`); other pages do not. */
  description?: string;
  /** For a link that opens elsewhere, as on `<a>`. `_blank` gets `rel="noopener noreferrer"` by default. */
  target?: string;
  rel?: string;
}

/** The site's own name, and where its landing page is. */
export interface YolkNavSite {
  title: string;
  href: string;
}
/** More sections than this are too many for a page that shows them all at once. */
const MOST_SECTIONS = 6;
/** Whether the current page is the landing page: the site's own, of a site with up to six sections. */
export const isLanding = ({ site, items, activeHref }: Pick<YolkNavProps, 'site' | 'items' | 'activeHref'>) =>
  !!site && activeHref === site.href && items.length <= MOST_SECTIONS;

/** An element of the page: a CSS selector (looked up again when the page changes), a ref or a function. */
export type YolkNavTarget = string | React.RefObject<HTMLElement | null> | (() => HTMLElement | null);

/** The strings of YolkNav; pass any of them in `labels` to translate. */
export interface YolkNavLabels {
  /** Name of the yolk, the menu button; shown in its place while a page has the yolk elsewhere. Default 'Menu'. */
  menu: string;
  /** Name of the navigation landmark. Default 'Main navigation'. */
  nav: string;
  /** Added to the name of a closed item that holds the current page. Default 'contains current page'. */
  holdsCurrent: string;
  /** Description of the menu button, for screen readers. */
  help: string;
  /** Name of the group of options. Default 'Yolk options'. */
  options: string;
  /** The options: what each one switches to or does. */
  horizontal: string;
  vertical: string;
  /** @deprecated Not shown: the yolk's options are real options only (Dom, 2026-12-26). Kept so existing `labels` still type-check. */
  sunglasses: string;
  /** @deprecated Not shown; see `sunglasses`. */
  sun: string;
  /** @deprecated Not shown; see `sunglasses`. */
  walk: string;
}

const DEFAULT_LABELS: YolkNavLabels = {
  menu: 'Menu',
  nav: 'Main navigation',
  holdsCurrent: 'contains current page',
  help: 'Press the down arrow for more options.',
  options: 'Yolk options',
  horizontal: 'Horizontal menu',
  vertical: 'Vertical menu',
  sunglasses: 'Sunglasses',
  sun: 'Sun',
  walk: 'Walk',
};

/** What a page can ask of the yolk, through `ref`. */
export interface YolkNavHandle {
  /** Let the yolk do something once. Nothing happens under reduced motion. */
  play: (act: YolkAct) => void;
  /**
   * Draw the yolk somewhere else, for example along a scroll story: call it on
   * every scroll step. The button, its focus ring and the start of the arms
   * stay in the header, and a press on the yolk still opens the menu at once.
   * A press on the yolk takes it home; the next `place` fetches it again.
   * Under reduced motion it stays in the header.
   */
  place: (place: YolkPlace) => void;
  /**
   * Open or close the menu, for example to close it when the yolk leaves the
   * header. While the title comes in or the yolk walks, it follows afterwards.
   */
  setOpen: (open: boolean) => void;
  /** Call it back to its place in the header. */
  comeHome: () => void;
  /** Type the title once more. */
  replayTitle: () => void;
}

export interface YolkNavProps {
  /** The menu, up to three levels. A horizontal menu that does not fit wraps into rows. */
  items: YolkNavItem[];
  /**
   * The site's name, a link above the yolk's line. With up to six items,
   * `site.href` is the landing page: the frame closes, the name moves down and
   * becomes the page's `<h1>`, and the menu hangs below it with each item's
   * `description`. The page has no `<h1>` of its own there (`YolkPage` leaves
   * its out). With more items it is a page like the others.
   */
  site?: YolkNavSite;
  /** Current route; the matching link gets `aria-current="page"` and the filled label, and the frame takes its colour. */
  activeHref?: string;
  /** As Nav: `'exact'` (default) or `'prefix'` (a section stays marked on its detail pages). */
  activeMatch?: 'exact' | 'prefix';
  /** Router link component, the same contract as Nav. Links with a `target` and links to another site are plain `<a>`. */
  linkComponent?: NavLinkComponent;
  /**
   * The page's own `<h1>`. Where a visitor lands, the yolk types it beside
   * itself and an arm pushes it to its place, once per browser tab. When the
   * heading changes, it comes out of the current page's item and moves down to
   * its place; without an open menu it is simply there. Give
   * the heading `data-yolk-title`, so it is hidden from the first paint until
   * then (never without JavaScript, never under the system's reduced motion;
   * with the `reducedMotion` prop, leave the attribute out).
   */
  titleTarget?: YolkNavTarget;
  /** The page's content: a line or a frame goes round it (`frame`), and the mini yolk follows the reading in it (`readingMark`). */
  contentTarget?: YolkNavTarget;
  /** `false`: the title stays where it is. Default `true`. */
  titleAnimation?: boolean;
  /** Which way the menu runs. On a phone (under 720px) it is always vertical. Controlled; use with `onOrientationChange`. */
  orientation?: 'horizontal' | 'vertical';
  /** Which way the menu runs at first. Default `'horizontal'`. */
  defaultOrientation?: 'horizontal' | 'vertical';
  /** The visitor chose the other layout. Store it to keep their choice. */
  onOrientationChange?: (orientation: YolkNavOrientation) => void;
  /**
   * How the arms come and go. The first three serve: the labels stand in one row
   * with `end`, and an arm reaches each from underneath. `'letgo'` (default):
   * they put the labels in their places and draw back; the mouse on the yolk, or
   * the keyboard's focus, brings them out again. `'approach'`: the same, and one
   * also comes to the label the mouse is near. `'stay'`: they stay out.
   *
   * The others are the menu before 0.67: the labels hang below the yolk's line
   * on arms that stay, `'springy'`, `'loose'` (they hang like ropes) or `'comb'`
   * (thrown as ropes, then pulled straight side by side).
   */
  arms?: YolkNavArms;
  /**
   * How much of the yolk's character this menu gets, with arms that serve.
   * `'quiet'` (default): thin arms, no bounce, gone after 0.6 s. `'everyday'`:
   * thicker arms that swing a little and hold on for 1.6 s. `'minimum'`: nothing
   * moves, as under the system's reduced motion. Only the starting point:
   * choose per page.
   */
  character?: YolkNavCharacter;
  /** Single values in place of the character's: `weight`, `hold` (seconds), `speed` (swings a second), `damping`. */
  values?: Partial<YolkNavValues>;
  /**
   * While the menu is open, a press on the yolk leads back instead of closing the
   * menu, and with arms that let go the yolk is an arrow. `label` is the button's name then, so say
   * where it leads ("Back to projects"). On a phone and on the landing page the
   * yolk stays the menu button.
   */
  back?: { label: string; onPress: () => void };
  /**
   * What the yolk's arm becomes around `contentTarget`. `'corner'`: a frame
   * that starts at the yolk, with the menu and the content inside; beside a
   * vertical menu it goes round the content only. `'content'`: always round the
   * content only, held by the current label. `'line'`: just the content's top
   * edge from the current label to the right, or its left edge beside a vertical
   * menu. `'none'` (default here): the arms end at their labels. A frame needs
   * room inside: pad the content by 1.6 yolks on the left and 0.6 on the other
   * sides (`--effect-web-yolk-size`). `YolkPage` does, and starts with `'corner'`.
   */
  frame?: YolkNavFrame;
  /**
   * What happens to the items beside an opened one: `'reinforce'` (default, the
   * opened item's arm gets heavier and theirs thinner), `'fade'` (their arms
   * step back), `'leave'` (they go until it is closed; only for a menu whose
   * other items nobody needs then) or `'stay'`.
   */
  neighbours?: YolkNavNeighbours;
  /**
   * When the current page changes while the menu is open, its label sends a drop
   * of its colour home along its arm. The yolk swells and takes the colour for a
   * moment, and then the frame takes it. Default `true`. With `false`, under
   * reduced motion and on a phone, where the menu closes, the frame changes at once.
   */
  pulse?: boolean;
  /** Whether the menu opens by itself once the title is in place. Default `true`; on a phone it always waits for a press. */
  defaultOpen?: boolean;
  /** The menu started to open or to close: by a press on the yolk, by the mouse on the yolk or the title, by the page's `setOpen`, or by itself. */
  onOpenChange?: (open: boolean, reason: YolkOpenReason) => void;
  /** Something exciting is running on the page: the yolk gets livelier until this is `false` again. */
  lively?: boolean;
  /**
   * A mini yolk comes out of the yolk when the page is scrolled and follows the
   * reading down the left side of `contentTarget`, where there are 16px beside
   * its text (its padding counts), and stops level with its last line, or
   * under it where the text starts less than 26px from the screen's edge. Only on
   * pages that scroll by at least half a window. A press on it opens the
   * options of a `RestingHand` around the text beside it. Default `true`.
   */
  readingMark?: boolean;
  /** Trailing slot, for the page's own controls (search, display). In one row with the labels where the arms serve; a `HeaderButton` or `DisplayMenu` with `labelDisplay="responsive"` becomes an icon there before a label goes into a second row. */
  end?: React.ReactNode;
  /** Force the still version regardless of the system setting, which is always honoured. */
  reducedMotion?: boolean;
  labels?: Partial<YolkNavLabels>;
  className?: string;
}

const find = (t: YolkNavTarget | undefined): HTMLElement | null => {
  if (!t || typeof document === 'undefined') return null;
  if (typeof t === 'string') return document.querySelector<HTMLElement>(t);
  return typeof t === 'function' ? t() : t.current;
};

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
/** A length in the yolk's own 48px box, at the size the yolk has on the page. */
const inYolks = (n: number) => `calc(var(--effect-web-yolk-size, 44px) * ${n / YOLK_BOX})`;
const isElsewhere = (item: YolkNavItem) => !!item.target || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(item.href ?? '');
const isBranch = (item: YolkNavItem) => !!item.children?.length;
const leavesOf = (items: YolkNavItem[]): YolkNavItem[] => items.flatMap((i) => (isBranch(i) ? leavesOf(i.children!) : [i]));
/** The items above `page`, from the top, by their labels: the items around them can change. */
function wayTo(page: YolkNavItem | undefined, items: YolkNavItem[]): string[] {
  const above = items.find((i) => page && isBranch(i) && leavesOf(i.children!).includes(page));
  return above ? [above.label, ...wayTo(page, above.children!)] : [];
}
const startsWith = (way: string[], path: string[]) => path.every((label, i) => way[i] === label);

/**
 * YolkNav: a site's header with one yolk in it, and the yolk is the menu
 * button. Its arms bring the labels to their places beside it and draw back
 * (`arms`); closed, the yolk is three bars. It brings in the page's title, and
 * its arm can run on into the content's edge or a frame around it (`frame`).
 *
 * Keyboard: Enter or Space on the yolk opens and closes the menu, the down
 * arrow opens its options; arrow keys move through them and Escape goes back.
 * In the menu, arrow keys go along its labels, into an item's level and out of
 * it again, and Escape closes one level; Tab reaches everything too.
 * The options also come when the mouse rests on the yolk, and with a right
 * click or a press and hold. The mouse on the yolk or the title brings a
 * closed menu.
 */
export const YolkNav = forwardRef<YolkNavHandle, YolkNavProps>(function YolkNav(
  {
    items,
    site,
    activeHref,
    activeMatch = 'exact',
    linkComponent,
    titleTarget,
    contentTarget,
    titleAnimation = true,
    orientation,
    defaultOrientation = 'horizontal',
    onOrientationChange,
    arms = 'letgo',
    character = 'quiet',
    values,
    back,
    frame = 'none',
    neighbours = 'reinforce',
    pulse = true,
    defaultOpen = true,
    onOpenChange,
    lively = false,
    readingMark = true,
    end,
    reducedMotion = false,
    labels,
    className,
  },
  ref,
) {
  const uid = useId().replace(/[^\w-]/g, '_');
  const text = { ...DEFAULT_LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const engine = useRef<YolkEngine | null>(null);
  const [chosen, setChosen] = useState(defaultOrientation);
  const [open, setOpen] = useState(false);
  const [{ compact }, setMode] = useState({ compact: false, still: false });
  const runs = orientation ?? chosen;
  // Only for the first render; from then on the engine turns the menu, between closing and opening it.
  const landing = isLanding({ site, items, activeHref });
  const [firstRuns] = useState(landing ? 'vertical' : runs);

  const leaves = leavesOf(items);
  const pages = leaves.flatMap(({ label, href }) => (href === undefined ? [] : [{ label, href }]));
  const href = landing ? undefined : resolveActiveHref(pages, activeHref, activeMatch);
  // A page that is in the menu twice is marked once.
  const currentItem = href === undefined ? undefined : leaves.find((i) => i.href === href);
  const current = currentItem?.href;
  const held = wayTo(currentItem, items);
  /** The opened items, from the top. */
  const [way, setWay] = useState(held);
  // A new current page opens the way to it.
  const [shownFor, setShownFor] = useState(current);
  if (shownFor !== current) {
    setShownFor(current);
    setWay(held);
  }

  // Links keep Tab; the arrows are a second way through the menu. A key that leads nowhere stays the page's own.
  const onMenuKey = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const label = '.eidotter-yolk-nav__label';
    const there = [...e.currentTarget.querySelectorAll<HTMLElement>(`:is(a, button)${label}`)]
      .filter((l) => !l.closest('ul[hidden]') && l.style.visibility !== 'hidden');
    const on = there.find((l) => l === e.target);
    if (!on) return;
    const levelOf = (l: Element) => l.closest('ul');
    const above = levelOf(on)?.parentElement?.closest('li')?.querySelector<HTMLElement>(label);
    const opened = on.getAttribute('aria-expanded');
    const down = root.current?.dataset.menu === 'vertical';
    const along = down ? there : there.filter((l) => levelOf(l) === levelOf(on));
    const out = () => {
      if (opened === 'true') on.click();
      else if (e.key === 'Escape') above?.click();
      return opened === 'true' ? on : above;
    };
    const steps: Record<string, () => HTMLElement | null | undefined> = {
      Home: () => along[0],
      End: () => along[along.length - 1],
      Escape: out,
      [down ? 'ArrowDown' : 'ArrowRight']: () => along[along.indexOf(on) + 1],
      [down ? 'ArrowUp' : 'ArrowLeft']: () => along[along.indexOf(on) - 1],
      [down ? 'ArrowRight' : 'ArrowDown']: () => {
        if (opened === 'true') return there.find((l) => levelOf(l) === on.parentElement!.querySelector('ul'));
        if (opened) on.click();
        return opened ? on : null;
      },
      [down ? 'ArrowLeft' : 'ArrowUp']: out,
    };
    const next = steps[e.key]?.();
    if (!next) return;
    e.preventDefault();
    next.focus();
  };

  const heading = useRef<HTMLHeadingElement>(null);
  const latest = useRef({ landing, titleTarget, contentTarget, onOpenChange, onOrientationChange, back });
  useBrowserLayoutEffect(() => {
    latest.current = { landing, titleTarget, contentTarget, onOpenChange, onOrientationChange, back };
  });

  useBrowserLayoutEffect(() => {
    // A new engine starts closed (React can mount the same nav again).
    setOpen(false);
    const made = createEngine({
      root: root.current!,
      orientation: runs,
      arms,
      character,
      values: values ?? {},
      back: !!back,
      onBack: () => latest.current.back?.onPress(),
      frame,
      neighbours,
      pulse,
      defaultOpen,
      animateTitle: titleAnimation,
      reducedMotion,
      lively,
      readingMark,
      current,
      landing,
      title: () => (latest.current.landing ? heading.current : find(latest.current.titleTarget)),
      content: () => find(latest.current.contentTarget),
      onOpen: (next, reason) => {
        setOpen(next);
        latest.current.onOpenChange?.(next, reason);
      },
      onMode: (nextCompact, nextStill) => setMode({ compact: nextCompact, still: nextStill }),
      onOrientation: (next) => {
        setChosen(next);
        latest.current.onOrientationChange?.(next);
      },
    });
    engine.current = made;
    return () => {
      made.destroy();
      engine.current = null;
    };
    // The engine is made once; the effects below tell it what changed.
  }, []);

  useBrowserLayoutEffect(() => engine.current?.update(current, landing));
  // The pressed name is gone: the heading it became takes the focus.
  const wentHome = useRef(false);
  useBrowserLayoutEffect(() => {
    if (landing && wentHome.current && document.activeElement === document.body) heading.current?.focus({ preventScroll: true });
    wentHome.current = false;
  }, [landing]);
  useBrowserLayoutEffect(() => engine.current?.setOrientation(runs), [runs]);
  // By its values: an object written in the markup is a new one every time.
  const { weight, hold, speed, damping } = values ?? {};
  useBrowserLayoutEffect(() => {
    const own = { weight, hold, speed, damping };
    engine.current?.setCharacter(character, Object.fromEntries(Object.entries(own).filter(([, v]) => v !== undefined)));
  }, [character, weight, hold, speed, damping]);
  useBrowserLayoutEffect(() => engine.current?.setArms(arms), [arms]);
  useBrowserLayoutEffect(() => engine.current?.setBack(!!back), [!!back]);
  useBrowserLayoutEffect(() => engine.current?.setFrame(frame), [frame]);
  useBrowserLayoutEffect(() => engine.current?.setNeighbours(neighbours), [neighbours]);
  useBrowserLayoutEffect(() => engine.current?.setPulse(pulse), [pulse]);
  useBrowserLayoutEffect(() => engine.current?.setLively(lively), [lively]);
  useBrowserLayoutEffect(() => engine.current?.setReadingMark(readingMark), [readingMark]);
  useBrowserLayoutEffect(() => engine.current?.setReducedMotion(reducedMotion), [reducedMotion]);

  useImperativeHandle(ref, () => ({
    play: (act) => engine.current?.play(act),
    place: (at) => engine.current?.place(at),
    setOpen: (next) => engine.current?.setOpen(next),
    comeHome: () => engine.current?.comeHome(),
    replayTitle: () => engine.current?.replayTitle(),
  }), []);

  // Options are real options only, no tricks (Dom, 2026-12-26). A phone and the landing page always have the vertical menu, so they have none.
  const oneLayout = compact || landing;
  const options = oneLayout ? [] : [['layout', runs === 'horizontal' ? text.vertical : text.horizontal]];

  const colour = (name: string | undefined) => (name ? ({ '--yolk-nav-item': `var(${name})` } as React.CSSProperties) : undefined);
  const about = ({ description }: YolkNavItem) => landing && description && <span className="eidotter-yolk-nav__about">{description}</span>;
  const renderPage = (item: YolkNavItem, i: number, color: string | undefined) => {
    const isCurrent = item === currentItem;
    const props = { className: 'eidotter-yolk-nav__label', 'aria-current': isCurrent ? ('page' as const) : undefined };
    const Link = linkComponent && !isElsewhere(item) ? linkComponent : null;
    return (
      <li key={`${item.href}-${i}`} className="eidotter-yolk-nav__item" style={colour(color)} data-current={isCurrent ? '' : undefined}>
        {!item.href || !isSafeHref(item.href) ? (
          <span {...props}>{item.label}</span>
        ) : Link ? (
          <Link href={item.href} {...props}>{item.label}</Link>
        ) : (
          <a
            href={item.href}
            target={item.target}
            rel={item.rel ?? (item.target === '_blank' ? 'noopener noreferrer' : undefined)}
            {...props}
          >
            {item.label}
          </a>
        )}
        {about(item)}
      </li>
    );
  };

  const renderItem = (item: YolkNavItem, i: number, color: string | undefined, above: string[] = [], under = `${uid}-sub`): React.ReactNode => {
    if (!isBranch(item)) return renderPage(item, i, color);
    const path = [...above, item.label];
    const isOpen = startsWith(way, path);
    const holds = startsWith(held, path) && !isOpen;
    const id = `${under}-${i}`;
    return (
      <li key={`${item.label}-${i}`} className="eidotter-yolk-nav__item eidotter-yolk-nav__item--branch" style={colour(color)} data-current={holds ? '' : undefined}>
        <button
          type="button"
          className="eidotter-yolk-nav__label"
          data-opened={isOpen ? '' : undefined}
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setWay(isOpen ? above : path)}
        >
          {holds && <span className="eidotter-yolk-nav__mark" aria-hidden="true">■ </span>}
          {item.label}
          {holds && <span className="sr-only">{`, ${text.holdsCurrent}`}</span>}
          <span className="eidotter-yolk-nav__mark" aria-hidden="true">{isOpen ? ' ▾' : ' ▸'}</span>
        </button>
        <ul id={id} className="eidotter-yolk-nav__sub" aria-label={item.label} hidden={!isOpen}>
          {item.children!.map((child, c) => renderItem(child, c, child.color, path, id))}
        </ul>
        {above.length === 0 && about(item)}
      </li>
    );
  };

  const leadsBack = !!back && open && !oneLayout;
  let name: React.ReactNode = null;
  if (site && landing) {
    name = (
      <h1 ref={heading} data-part="site" tabIndex={-1} className="eidotter-yolk-nav__site eidotter-yolk-nav__site--heading" data-yolk-title={titleAnimation && !reducedMotion ? '' : undefined}>
        {site.title}
      </h1>
    );
  } else if (site) {
    const Link = isSafeHref(site.href) ? linkComponent ?? 'a' : 'span';
    name = (
      <span data-part="site" className="eidotter-yolk-nav__site" onClickCapture={() => { wentHome.current = true; }}>
        <Link {...(Link === 'span' ? {} : { href: site.href }) as { href: string }} className="eidotter-yolk-nav__home" aria-current={activeHref === site.href ? 'page' : undefined}>{site.title}</Link>
      </span>
    );
  }

  return (
    <div
      ref={root}
      className={cn('eidotter-yolk-nav', site && 'eidotter-yolk-nav--named', className)}
      data-menu={firstRuns}
      data-landing={landing ? '' : undefined}
      data-frame={frame}
      data-serves={isServing(arms) ? '' : undefined}
      data-wait=""
    >
      <svg data-part="frame" className="eidotter-yolk-nav__frame" aria-hidden="true" focusable="false"><rect /><rect /></svg>
      <canvas data-part="lines" className="eidotter-yolk-nav__lines" aria-hidden="true" />
      <span data-part="edge" className="eidotter-yolk-nav__edge" aria-hidden="true" hidden />
      <MiniYolkArt part="mini" className="eidotter-yolk-nav__mini" />
      <span data-part="grab" className="eidotter-yolk-nav__grab" aria-hidden="true" />
      <button
        type="button"
        data-part="button"
        className="eidotter-yolk-nav__button"
        aria-label={leadsBack ? back.label : text.menu}
        aria-expanded={leadsBack ? undefined : open}
        aria-controls={leadsBack ? undefined : `${uid}-menu`}
        aria-describedby={options.length ? `${uid}-help` : undefined}
      >
        <span className="eidotter-yolk-nav__away" aria-hidden="true">{text.menu}</span>
        <YolkArt id={`${uid}-dome`} />
      </button>
      <span id={`${uid}-help`} hidden>{text.help}</span>
      <div data-part="hand" className="eidotter-yolk-nav__hand" role="group" aria-label={text.options} hidden>
        {options.map(([id, label], i) => (
          <button
            key={i}
            type="button"
            data-option={id}
            className="eidotter-yolk-nav__option"
            style={{
              left: inYolks(YOLK_CENTRE + optionAt(i).x),
              top: inYolks(YOLK_CENTRE + optionAt(i).y),
              '--yolk-nav-item': `var(${armToken(i)})`,
            } as React.CSSProperties}
          >
            {label}
          </button>
        ))}
      </div>
      {name}
      <nav data-part="nav" className="eidotter-yolk-nav__nav" aria-label={text.nav}>
        <ul data-part="list" id={`${uid}-menu`} className="eidotter-yolk-nav__list" onKeyDown={onMenuKey}>
          {items.map((item, i) => renderItem(item, i, item.color ?? armToken(i)))}
        </ul>
      </nav>
      {end != null && <div className="eidotter-yolk-nav__end">{end}</div>}
    </div>
  );
});

YolkNav.displayName = 'YolkNav';
