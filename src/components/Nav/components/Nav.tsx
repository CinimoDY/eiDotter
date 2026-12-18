'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { IconButton } from '../../IconButton/components/IconButton';
import './Nav.css';

export interface NavItem {
  /** Display label */
  label: string;
  /** URL/path for the link */
  href: string;
  /**
   * Sub-items. Type only: Nav renders one level and ignores them, so a site
   * manifest and a nested navigation can share one item
   * type with Nav as the flat fallback.
   */
  children?: NavItem[];
}

/**
 * An item that runs a function instead of opening a page (sign-out).
 * Rendered as a `<button>` with the same look as the links.
 */
export interface NavActionItem {
  /** Display label */
  label: string;
  /** Called when the item is pressed. In the mobile panel the panel closes first. */
  onAction: () => void;
  href?: undefined;
  children?: undefined;
}

/** One entry of `items`: a link or an action. */
export type NavEntry = NavItem | NavActionItem;

const isAction = (item: NavEntry): item is NavActionItem =>
  typeof (item as NavActionItem).onAction === 'function';

/**
 * Which item the current page marks. `exact` compares `activeHref`
 * with each `href`. `prefix` also marks a section on its detail pages
 * (`/projects/x` marks `/projects`); only the longest matching item is
 * marked, query and hash are ignored, and `/` matches only itself.
 */
export function resolveActiveHref(
  items: NavEntry[],
  activeHref: string | undefined,
  match: 'exact' | 'prefix' = 'exact',
): string | undefined {
  if (activeHref == null || match === 'exact') return activeHref;
  if (items.some((item) => !isAction(item) && item.href === activeHref)) return activeHref;
  const path = activeHref.split(/[?#]/, 1)[0];
  let best: string | undefined;
  for (const item of items) {
    if (isAction(item)) continue;
    const href = item.href;
    if (!href || href === '/' || href.startsWith('#')) continue;
    const base = href.endsWith('/') ? href : `${href}/`;
    if ((path === href || path.startsWith(base)) && (!best || href.length > best.length)) {
      best = href;
    }
  }
  return best;
}

/** Props eidotter passes to a custom link component. */
export interface NavLinkProps {
  href: string;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  'aria-current'?: 'page';
}

/**
 * A router link component for `linkComponent`: any component that accepts
 * {@link NavLinkProps}. Its own props may be wider (Next.js `Link` takes
 * `href: string | UrlObject`). Function and class components match
 * `ComponentType`; `forwardRef`/`memo` components such as `next/link` match
 * `ExoticComponent`, which has no `propTypes` member, so the `propTypes`
 * comparison that rejected `next/link` under @types/react 18 does not apply
 * (DMNC-1612). Works with @types/react 18 and 19, no wrapper needed.
 */
export type NavLinkComponent =
  | React.ComponentType<NavLinkProps>
  | React.ExoticComponent<NavLinkProps>;

/** The strings of Nav; pass any of them in `labels` to translate. */
export interface NavLabels {
  /** Name of the desktop navigation landmark. Default 'Main navigation'. */
  main: string;
  /** Name of the mobile navigation panel. Default 'Mobile navigation'. */
  mobile: string;
  /** Visible text of the mobile trigger. Default 'MENU'. */
  menu: string;
  /** Name of the mobile trigger while the panel is closed. Default 'Open menu'. */
  open: string;
  /** Name of the trigger while the panel is open, and of the close button. Default 'Close menu'. */
  close: string;
}

const DEFAULT_LABELS: NavLabels = {
  main: 'Main navigation',
  mobile: 'Mobile navigation',
  menu: 'MENU',
  open: 'Open menu',
  close: 'Close menu',
};

export interface NavProps {
  /** Navigation items: links (`href`) or actions (`onAction`). */
  items: NavEntry[];
  /** Currently active href (consumer passes current route) */
  activeHref?: string;
  /**
   * How `activeHref` is matched. `'exact'` (default, as before) or
   * `'prefix'`, which keeps a section marked on its detail pages.
   */
  activeMatch?: 'exact' | 'prefix';
  /**
   * How the current page's item is marked. `'fill'` (default): a filled,
   * inverted label, as a selected Tag. `'underline'`: the underline used up
   * to 0.47, for the cases where it is wanted. Both pair with
   * `aria-current="page"`. Under forced colours the fill falls back to the
   * underline.
   */
  activeCue?: 'fill' | 'underline';
  /** Visual variant */
  variant?: 'retro' | 'modern';
  /**
   * Custom link component (e.g. Next.js `Link`, passed directly).
   * If not provided, uses regular anchor tags.
   */
  linkComponent?: NavLinkComponent;
  /** Additional CSS class name */
  className?: string;
  /** Strings, to translate; missing keys keep the English default. */
  labels?: Partial<NavLabels>;
}

const variantClasses: Record<string, string> = {
  retro:  'eidotter-nav--retro',
  modern: 'eidotter-nav--modern',
};

/** Root class for the active cue: none for the default fill, so the earlier markup is unchanged. */
const cueClass = (cue: NavProps['activeCue']) =>
  cue === 'underline' ? 'eidotter-nav--cue-underline' : undefined;

/**
 * One list entry's control: a link, a plain span for an unsafe href, or
 * a button for an action item. A plain function, not a component, so the
 * rendered tree (and React Aria's ids) stays the same as before action items.
 */
function renderEntry(
  item: NavEntry,
  {
    LinkTag,
    variant,
    markedHref,
    onNavigate,
  }: {
    LinkTag: NavLinkComponent | 'a';
    variant: NonNullable<NavProps['variant']>;
    markedHref: string | undefined;
    onNavigate?: () => void;
  },
) {
  if (isAction(item)) {
    return (
      <button
        type="button"
        className={cn('eidotter-nav__link eidotter-nav__action', variant === 'retro' && 'uppercase')}
        onClick={() => {
          onNavigate?.();
          item.onAction();
        }}
      >
        {item.label}
      </button>
    );
  }
  // Unsafe hrefs (javascript, data, vbscript, …) render the label as a
  // plain span instead of an anchor.
  const safeHref = isSafeHref(item.href) ? item.href : undefined;
  const isActive = markedHref === item.href;
  // Retro labels render uppercase DOS, like the MENU trigger (DMNC-1584).
  const linkClassName = cn(
    'eidotter-nav__link',
    variant === 'retro' && 'uppercase',
    isActive && 'eidotter-nav__link--active',
  );
  return safeHref ? (
    <LinkTag
      href={safeHref}
      className={linkClassName}
      aria-current={isActive ? 'page' : undefined}
      onClick={onNavigate}
    >
      {item.label}
    </LinkTag>
  ) : (
    <span className={linkClassName}>{item.label}</span>
  );
}

const entryKey = (item: NavEntry) => (isAction(item) ? `action:${item.label}` : item.href);

export const DesktopNav: React.FC<NavProps> = ({
  items,
  activeHref,
  activeMatch = 'exact',
  activeCue = 'fill',
  variant = 'retro',
  linkComponent,
  className,
  labels,
}) => {
  const LinkTag = linkComponent || 'a';
  const markedHref = resolveActiveHref(items, activeHref, activeMatch);

  return (
    <nav
      className={cn(
        'eidotter-nav eidotter-nav--desktop',
        variantClasses[variant],
        cueClass(activeCue),
        className,
      )}
      aria-label={labels?.main ?? DEFAULT_LABELS.main}
    >
      <ul className="eidotter-nav__desktop-list">
        {items.map((item) => (
          <li key={entryKey(item)} className="eidotter-nav__desktop-item">
            {renderEntry(item, { LinkTag, variant, markedHref })}
          </li>
        ))}
      </ul>
    </nav>
  );
};

export const MobileNav: React.FC<NavProps> = ({
  items,
  activeHref,
  activeMatch = 'exact',
  activeCue = 'fill',
  variant = 'retro',
  linkComponent,
  className,
  labels,
}) => {
  const text = { ...DEFAULT_LABELS, ...labels };
  const [isOpen, setIsOpen] = useState(false);
  const LinkTag = linkComponent || 'a';
  const markedHref = resolveActiveHref(items, activeHref, activeMatch);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  // Only restore focus to the trigger on an open→close transition, never on the
  // initial closed mount.
  const wasOpenRef = useRef(false);

  const toggle = useCallback(() => setIsOpen(prev => !prev), []);
  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  // Focus management: move focus into the panel on open, restore it to the
  // MENU trigger on close. The panel is always in the DOM (slide transition),
  // so `inert` (below) keeps it out of the tab order / a11y tree while closed.
  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  // Focus trap — cycle Tab/Shift+Tab within the open panel.
  const handlePanelKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab' || !isOpen) return;
    const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    if (!focusables || focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className={cn(
      'eidotter-nav eidotter-nav--mobile',
      variantClasses[variant],
      cueClass(activeCue),
      className,
    )}>
      <button
        ref={triggerRef}
        onClick={toggle}
        className="eidotter-nav__menu-trigger"
        aria-label={isOpen ? text.close : text.open}
        aria-expanded={isOpen}
        aria-controls="eidotter-mobile-nav-panel"
      >
        {text.menu}
      </button>

      {isOpen && (
        <div
          className="eidotter-nav__overlay"
          onClick={close}
          aria-hidden="true"
        />
      )}

      <nav
        ref={panelRef}
        id="eidotter-mobile-nav-panel"
        className={cn(
          'eidotter-nav__panel',
          isOpen && 'eidotter-nav__panel--open',
        )}
        aria-label={text.mobile}
        inert={!isOpen}
        onKeyDown={handlePanelKeyDown}
      >
        <div className="eidotter-nav__panel-header">
          {/* eidotter-nav__close has no eidotter CSS; it is kept as a stable
              consumer hook for targeting the panel close control. */}
          <IconButton
            ref={closeButtonRef}
            icon="Close"
            label={text.close}
            className="eidotter-nav__close"
            onPress={close}
          />
        </div>

        <ul className="eidotter-nav__list">
          {items.map((item) => (
            <li key={entryKey(item)} className="eidotter-nav__item">
              {renderEntry(item, { LinkTag, variant, markedHref, onNavigate: close })}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export const Nav: React.FC<NavProps> = (props) => {
  return (
    <>
      <MobileNav {...props} />
      <DesktopNav {...props} />
    </>
  );
};
