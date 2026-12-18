import React, { forwardRef } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { DesktopNav, MobileNav } from '../../Nav';
import { Logo, Mark } from '../../Brand';
import { Yolk } from '../../Yolk';
import type { NavEntry, NavLabels, NavProps } from '../../Nav';
import { HeaderContextRow } from './HeaderContextRow';
import './Header.css';

export interface HeaderCategory {
  /** Stable identifier — emitted as `data-category-key` for DOM measurement (DMNC-1325 arm connectors). */
  key: string;
  label: string;
  /** Icon name; rendered via `<Icon>` only when it matches a known IconName, otherwise label-only. */
  icon: string;
  href: string;
}

export interface HeaderReturnTo {
  label: string;
  href: string;
  /**
   * true → navigate via `window.open(href, 'rizomorf-shell')` to reuse a named
   * tab (cross-site shell). Default: same-tab via linkComponent/anchor.
   */
  reuseTab?: boolean;
}

export interface HeaderContext {
  categories: HeaderCategory[];
  returnTo?: HeaderReturnTo;
}

/** The strings of Header and its built-in Nav; pass any of them in `labels` to translate. */
export interface HeaderLabels extends NavLabels {
  /** Text of the skip link (`skipLinkTarget`). Default 'Skip to content'. */
  skip: string;
  /** Name of the category navigation in the `context` row. Default 'Categories'. */
  categories: string;
}

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  /** Site brand name displayed in the header */
  brandName?: string;
  /** Href for the brand link (default: "/") */
  brandHref?: string;
  /**
   * Navigation items passed through to Nav. An empty array renders no nav and no MENU trigger.
   * Optional, may hold action items (`{ label, onAction }`, rendered as
   * buttons, e.g. sign-out), and ignored when `nav` is passed.
   */
  items?: NavEntry[];
  /**
   * Navigation node rendered in place of the built-in Nav, both the desktop
   * row and the MENU trigger. Inline layout: where the desktop nav
   * sits. Stacked layout: its own row under the brand row, at every width.
   * The node owns its own narrow-screen behaviour; Header adds none.
   */
  nav?: React.ReactNode;
  /**
   * A row under the brand row, at every width, for controls that belong to
   * the chrome (a year, a filter). Wraps instead of clipping, so it
   * suits what does not fit in `end` below desktop width.
   */
  controls?: React.ReactNode;
  /** Currently active href (highlights matching nav link) */
  activeHref?: string;
  /**
   * How `activeHref` matches the items: `'exact'` (default) or
   * `'prefix'`, which keeps a section marked on its detail pages. See Nav.
   */
  activeMatch?: NavProps['activeMatch'];
  /** How the current item is marked: `'fill'` (default) or `'underline'`. See Nav. */
  activeCue?: NavProps['activeCue'];
  /** Visual variant applied to both header and nav */
  variant?: 'retro' | 'modern';
  /**
   * Whether the header sticks to viewport top (default `true`). A sticky
   * header paints an opaque ground so content scrolls under it; a header
   * with `sticky={false}` paints none and shows the page's ground (0.46).
   */
  sticky?: boolean;
  /** Custom link component for framework routing (Next.js Link, React Router Link, etc.) */
  linkComponent?: NavProps['linkComponent'];
  /**
   * Optional cross-site context row rendered below the brand+nav row: a
   * measurable category badge row + an optional "← back" pill. When present and
   * non-empty, the header lays out as two stacked rows and emits the stable
   * measurement classes `.eidotter-header__context` / `.eidotter-header__categories`
   * / `.eidotter-header__category` + `li[data-category-key]` (the Mark
   * arm-connector contract, DMNC-1325). When absent or empty, the rendered DOM
   * is identical to a header without this prop.
   */
  context?: HeaderContext;
  /**
   * How `brandName` is presented when no `children` are passed:
   * - `'lockup'` (default): the eiDotter Logo (28px, glow) + the name in
   *   uppercase, wide-tracked DOS text.
   * - `'mark'`: the morphing `Mark` (28px) + the same name text.
   * - `'text'`: the name as plain text (the pre-0.41 behaviour).
   * - `'yolk'`: the brand mark (28px) alone; the name stays in the link,
   *   visually hidden, as its accessible name.
   * - `'none'`: no brand link at all, for a `nav` node that carries the home
   *   link itself (for example a Rhizomorph, whose node is the brand mark).
   * The icon is decorative (the name is the link's accessible name). Ignored
   * when `children` is provided, or when `brandName` is empty.
   */
  brand?: 'text' | 'lockup' | 'mark' | 'yolk' | 'none';
  /**
   * Narrow-header brand presentation for the icon brands (`brand` 'lockup' or
   * 'mark'); ignored for `'text'`, `children` or an empty `brandName`.
   * - `'none'` (default): the name always shows, wrapping onto more lines when
   *   it does not fit.
   * - `'mark'`: below 480px of header width (a container query on the header)
   *   only the icon shows. The name stays in the DOM, visually hidden, so it
   *   remains the brand link's accessible name.
   */
  brandCollapse?: 'none' | 'mark';
  /**
   * Row arrangement:
   * - `'inline'` (default): brand left, nav (+ `end`) right, one row.
   * - `'stacked'`: brand row on top with `end` and the mobile MENU trigger on
   *   its right; the desktop nav on its own row below, left-aligned on the
   *   brand's edge. Below 768px the nav row is absent (MENU takes over), as
   *   in the inline layout.
   */
  layout?: 'inline' | 'stacked';
  /**
   * Bottom rule. `false` removes the 1px bottom border and the retro glow
   * under it (for pages where the header sits in one block with the content).
   * Default `true`.
   */
  rule?: boolean;
  /**
   * Put the header's content in a flush-left column with a cap, so the brand
   * and the end slot line up with a page column of the same width (e.g.
   * `PageShell`). `true` uses 1200px, or the width a PageShell band passes
   * down (`--eidotter-header-max`; none when the shell has no cap); a string is any CSS length
   * (`'72rem'`, `'960px'`). The header itself (background, sticky) still spans
   * the full width, and its inline padding follows the same
   * `max(16px, safe-area inset)` gutter as PageShell. Default off.
   */
  contained?: boolean | string;
  /**
   * Trailing slot (theme toggle, ⌘K hint, …). Rendered once: after the desktop
   * nav on wide screens, and between the brand and the MENU trigger on mobile
   * (the desktop nav is hidden below 768px, the MENU trigger above it, so DOM
   * order gives both placements without duplicating the node). With
   * `layout="stacked"` it sits on the brand row at every width. Keep end
   * content compact on mobile: when the row is short of room the brand wraps
   * first, then the end slot clips.
   * The slot is `overflow: hidden` at every width, so dropdowns, menus and
   * tooltips opened from `end` must render in a portal (React Aria popovers,
   * e.g. `Select`, already do); an in-flow popover is clipped.
   */
  end?: React.ReactNode;
  /**
   * When set (e.g. `'#main'`), renders a "SKIP TO CONTENT" anchor as the
   * header's first child, visually hidden until keyboard-focused (WCAG 2.4.1).
   * Off by default — sites with their own skip link leave it unset. Unsafe
   * schemes render no anchor.
   */
  skipLinkTarget?: string;
  /** Strings, to translate; missing keys keep the English default. */
  labels?: Partial<HeaderLabels>;
  /** Custom branding content — replaces brandName (and `brand`) when provided */
  children?: React.ReactNode;
  /** Additional CSS class name */
  className?: string;
}

const variantClasses: Record<NonNullable<HeaderProps['variant']>, string> = {
  retro: 'eidotter-header--retro',
  modern: 'eidotter-header--modern',
};

export const Header = forwardRef<HTMLElement, HeaderProps>(({
  brandName,
  brandHref = '/',
  items = [],
  nav,
  controls,
  activeHref,
  activeMatch,
  activeCue,
  variant = 'retro',
  sticky = true,
  linkComponent,
  context,
  brand = 'lockup',
  brandCollapse = 'none',
  layout = 'inline',
  rule = true,
  contained = false,
  end,
  skipLinkTarget,
  labels,
  children,
  className,
  style,
  ...rest
}, ref) => {
  const LinkTag = (linkComponent as React.ElementType | undefined) ?? 'a';
  // The brand link is structural — an unsafe brandHref falls back to '/' rather
  // than unmounting the branding anchor.
  const safeBrandHref = isSafeHref(brandHref) ? brandHref : '/';

  // An empty context (no categories, no returnTo) is treated as absent so the
  // rendered DOM stays byte-identical to a header without the prop.
  const hasContext = !!context && (context.categories.length > 0 || !!context.returnTo);

  const safeSkipTarget = skipLinkTarget && isSafeHref(skipLinkTarget) ? skipLinkTarget : undefined;

  // children always win; the icon variants only apply to a non-empty brandName.
  const noBrand = brand === 'none';
  const iconBrand = !children && !!brandName && brand !== 'text' && !noBrand;
  // Mark-only collapse needs an icon to collapse to.
  const collapseToMark = iconBrand && brandCollapse === 'mark';
  const stacked = layout === 'stacked';
  // contained: true → CSS default width; a non-blank string → that CSS length.
  const containedWidth = typeof contained === 'string' ? contained.trim() : '';
  const isContained = contained === true || containedWidth !== '';

  // Name before icon in the DOM: the link lays them out row-reverse (icon on
  // the left) and wraps, so on a row too narrow for both it is the icon that
  // moves to the clipped second line and the name stays (CSS, 0.45).
  const brandContent = children || (iconBrand ? (
    <>
      <span className={cn('eidotter-header__brand-name uppercase tracking-[0.3em]', brand === 'yolk' && 'sr-only')}>{brandName}</span>
      {brand === 'yolk'
        ? <Yolk size={28} className="eidotter-header__brand-icon" />
        : brand === 'mark'
        ? <Mark size={28} label="" className="eidotter-header__brand-icon" />
        : <Logo size={28} glow title="" className="eidotter-header__brand-icon" />}
    </>
  ) : brandName);

  // `end` is rendered once: DesktopNav is hidden <768px and the MENU trigger
  // ≥768px, so this DOM order gives "nav · end" on desktop and "end · MENU" on
  // mobile. The right-hand group wrapper only exists when `end` is passed, so
  // headers without it keep their previous DOM.
  const hasEnd = end != null && end !== false && end !== '';
  // No items → no nav at all: no empty <nav> landmark on desktop and no MENU
  // trigger opening an empty panel on mobile (DMNC-1611).
  // A `nav` node replaces the built-in Nav entirely.
  const hasNavSlot = nav != null && nav !== false;
  const hasItems = !hasNavSlot && Array.isArray(items) && items.length > 0;
  const hasControls = controls != null && controls !== false && controls !== '';
  const ActionsGroup = hasEnd ? 'div' : React.Fragment;
  const actionsProps = hasEnd ? { className: 'eidotter-header__actions flex items-center gap-4' } : {};

  const navSlot = hasNavSlot ? (
    <div className={cn('eidotter-header__nav-slot', stacked && 'eidotter-header__nav-slot--row')}>{nav}</div>
  ) : null;

  const desktopNav = hasItems ? (
    <DesktopNav
      items={items}
      activeHref={activeHref}
      activeMatch={activeMatch}
      activeCue={activeCue}
      variant={variant}
      linkComponent={linkComponent}
      labels={labels}
      className={stacked ? 'eidotter-header__nav-row' : undefined}
    />
  ) : null;

  const main = (
    <>
      {/* brand="none": the slot holds null, so the tree positions (and the
          useId values in the markup) of everything after it are unchanged. */}
      {noBrand ? null : <LinkTag
        href={safeBrandHref}
        className={cn(
          'no-underline text-dos-text-base font-bold tracking-wide',
          'eidotter-header__branding',
          iconBrand && 'eidotter-header__branding--icon inline-flex items-start gap-3',
        )}
      >
        {brandContent}
      </LinkTag>}

      <ActionsGroup {...actionsProps}>
        {/* Stacked: the desktop nav moves to its own row below the brand row. */}
        {/* One child slot for the built-in nav and the nav node (only one
            exists), so React's useId paths, and the ids in the markup, stay
            as in 0.47.1. */}
        {!stacked && (desktopNav ?? navSlot)}
        {hasEnd && <div className="eidotter-header__end flex items-center">{end}</div>}
        {hasItems && (
          <MobileNav
            items={items}
            activeHref={activeHref}
            activeMatch={activeMatch}
            activeCue={activeCue}
            variant={variant}
            linkComponent={linkComponent}
            labels={labels}
          />
        )}
      </ActionsGroup>
    </>
  );

  const contextRow = hasContext ? (
    <HeaderContextRow
      context={context!}
      linkComponent={linkComponent}
      activeHref={activeHref}
      categoriesLabel={labels?.categories}
    />
  ) : false;

  const skipLink = safeSkipTarget ? (
    <a href={safeSkipTarget} className="eidotter-header__skip">
      {labels?.skip ?? 'Skip to content'}
    </a>
  ) : null;

  // Column layout whenever there is more than one row (context row, stacked nav
  // row). The single-row inline header keeps its pre-0.42 DOM: no wrappers.
  const columnLayout = hasContext || stacked || hasControls;
  const layoutClasses = columnLayout
    ? 'flex flex-col gap-2'
    : 'flex items-center justify-between';

  const rows = columnLayout ? (
    <>
      <div className="eidotter-header__main flex w-full items-center justify-between">
        {main}
      </div>
      {stacked && (desktopNav ?? navSlot)}
      {/* Controls share the context row's child slot, so without controls
          the tree (and the useId values) is the 0.47.1 one. */}
      {hasControls ? (
        <>
          <div className="eidotter-header__controls">{controls}</div>
          {contextRow}
        </>
      ) : contextRow}
    </>
  ) : (
    main
  );

  const mergedStyle = containedWidth
    ? { ...style, '--eidotter-header-max': containedWidth } as React.CSSProperties
    : style;

  return (
    <header
      ref={ref}
      className={cn(
        // contained: the header is only the full-width band (padding, bg,
        // sticky); the layout moves to the centred inner column.
        isContained ? 'px-4 py-3 font-dos' : cn(layoutClasses, 'px-4 py-3 font-dos'),
        'eidotter-header',
        variantClasses[variant],
        stacked && 'eidotter-header--stacked',
        isContained && 'eidotter-header--contained',
        !rule && 'eidotter-header--no-rule',
        collapseToMark && 'eidotter-header--collapse-mark',
        sticky ? 'sticky top-0 z-50 bg-dos-bg-primary' : 'eidotter-header--static',
        className,
      )}
      style={mergedStyle}
      {...rest}
    >
      {skipLink}
      {isContained ? (
        <div className={cn('eidotter-header__inner w-full', layoutClasses)}>{rows}</div>
      ) : (
        rows
      )}
    </header>
  );
});

Header.displayName = 'Header';
