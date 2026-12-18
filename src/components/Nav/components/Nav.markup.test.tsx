/**
 * @jest-environment node
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Nav, DesktopNav, MobileNav, resolveActiveHref } from './Nav';
import type { NavEntry } from './Nav';

/*
 * Generated ids are not part of the guarantee. The mobile panel's id is generated
 * too (it was fixed until 0.53); the old one is put back only where the trigger
 * and the panel name the same id.
 */
const html = (el: React.ReactElement) =>
  renderToStaticMarkup(el)
    .replace(/(aria-controls=")([^"]+)(".*?<nav id=")\2"/gs, '$1eidotter-mobile-nav-panel$3eidotter-mobile-nav-panel"')
    .replace(/react-aria-_R_\w*_/g, 'react-aria-id');

const items = [
  { label: 'projects', href: '/projects' },
  { label: 'tiny ideas', href: '/blog' },
  { label: 'bad', href: 'javascript:alert(1)' },
];

/*
 * The eiDotter 0.47.1 markup of Nav, rendered by 0.47.1 itself. The
 * guarantee "no new props =
 * the 0.47.1 markup" is these strings. The look of the current page changed
 * (a fill, not an underline: CSS only); the markup did not.
 */
const MARKUP_0_47_1 = {
  navRetro: "<div class=\"eidotter-nav eidotter-nav--mobile eidotter-nav--retro\"><button class=\"eidotter-nav__menu-trigger\" aria-label=\"Open menu\" aria-expanded=\"false\" aria-controls=\"eidotter-mobile-nav-panel\">MENU</button><nav id=\"eidotter-mobile-nav-panel\" class=\"eidotter-nav__panel\" aria-label=\"Mobile navigation\" inert=\"\"><div class=\"eidotter-nav__panel-header\"><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-nav__close\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Close menu\" id=\"react-aria-id\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></div><ul class=\"eidotter-nav__list\"><li class=\"eidotter-nav__item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase eidotter-nav__link--active\" aria-current=\"page\">projects</a></li><li class=\"eidotter-nav__item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav></div><nav class=\"eidotter-nav eidotter-nav--desktop eidotter-nav--retro\" aria-label=\"Main navigation\"><ul class=\"eidotter-nav__desktop-list\"><li class=\"eidotter-nav__desktop-item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase eidotter-nav__link--active\" aria-current=\"page\">projects</a></li><li class=\"eidotter-nav__desktop-item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__desktop-item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav>",
  desktopModern: "<nav class=\"eidotter-nav eidotter-nav--desktop eidotter-nav--modern x\" aria-label=\"Main navigation\"><ul class=\"eidotter-nav__desktop-list\"><li class=\"eidotter-nav__desktop-item\"><a href=\"/projects\" class=\"eidotter-nav__link\">projects</a></li><li class=\"eidotter-nav__desktop-item\"><a href=\"/blog\" class=\"eidotter-nav__link eidotter-nav__link--active\" aria-current=\"page\">tiny ideas</a></li><li class=\"eidotter-nav__desktop-item\"><span class=\"eidotter-nav__link\">bad</span></li></ul></nav>",
  mobileRetro: "<div class=\"eidotter-nav eidotter-nav--mobile eidotter-nav--retro\"><button class=\"eidotter-nav__menu-trigger\" aria-label=\"Open menu\" aria-expanded=\"false\" aria-controls=\"eidotter-mobile-nav-panel\">MENU</button><nav id=\"eidotter-mobile-nav-panel\" class=\"eidotter-nav__panel\" aria-label=\"Mobile navigation\" inert=\"\"><div class=\"eidotter-nav__panel-header\"><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-nav__close\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Close menu\" id=\"react-aria-id\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></div><ul class=\"eidotter-nav__list\"><li class=\"eidotter-nav__item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase\">projects</a></li><li class=\"eidotter-nav__item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav></div>",
};

describe('Nav: 0.47.1 markup unchanged', () => {
  it('Nav, retro, active /projects', () => {
    expect(html(<Nav items={items} activeHref="/projects" />)).toBe(MARKUP_0_47_1.navRetro);
  });
  it('DesktopNav, modern, className', () => {
    expect(html(<DesktopNav items={items} activeHref="/blog" variant="modern" className="x" />)).toBe(
      MARKUP_0_47_1.desktopModern,
    );
  });
  it('MobileNav, exact matching marks nothing on a detail page', () => {
    expect(html(<MobileNav items={items} activeHref="/projects/detail" />)).toBe(MARKUP_0_47_1.mobileRetro);
  });
  it('activeCue="fill" and activeMatch="exact" (the defaults) add nothing', () => {
    expect(html(<Nav items={items} activeHref="/projects" activeCue="fill" activeMatch="exact" />)).toBe(
      MARKUP_0_47_1.navRetro,
    );
  });
  it('children on an item are ignored (type only)', () => {
    const nested = [{ ...items[0], children: [{ label: 'x', href: '/projects/x' }] }, items[1], items[2]];
    expect(html(<Nav items={nested} activeHref="/projects" />)).toBe(MARKUP_0_47_1.navRetro);
  });
});

describe('Nav: landmarks and current page', () => {
  it('desktop and mobile navs carry accessible names', () => {
    const out = html(<Nav items={items} activeHref="/projects" />);
    expect(out).toContain('<nav class="eidotter-nav eidotter-nav--desktop eidotter-nav--retro" aria-label="Main navigation">');
    expect(out).toContain('aria-label="Mobile navigation"');
  });
  it('exactly one link per list is aria-current="page"', () => {
    const out = html(<DesktopNav items={items} activeHref="/blog" />);
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
    expect(out).toContain('<a href="/blog" class="eidotter-nav__link uppercase eidotter-nav__link--active" aria-current="page">');
  });
  it('activeCue="underline" only adds a root class', () => {
    const out = html(<DesktopNav items={items} activeHref="/blog" activeCue="underline" />);
    expect(out).toContain('class="eidotter-nav eidotter-nav--desktop eidotter-nav--retro eidotter-nav--cue-underline"');
    expect(out).toContain('aria-current="page"');
  });
});

describe('Nav: activeMatch="prefix"', () => {
  const sections = [
    { label: 'home', href: '/' },
    { label: 'projects', href: '/projects' },
    { label: 'project x', href: '/projects/x' },
    { label: 'notes', href: '#notes' },
  ];
  it('marks the section on its detail page', () => {
    expect(resolveActiveHref(sections, '/projects/y', 'prefix')).toBe('/projects');
    const out = html(<DesktopNav items={sections} activeHref="/projects/y" activeMatch="prefix" />);
    expect(out).toContain('<a href="/projects" class="eidotter-nav__link uppercase eidotter-nav__link--active" aria-current="page">');
  });
  it('marks only the longest match', () => {
    expect(resolveActiveHref(sections, '/projects/x/z', 'prefix')).toBe('/projects/x');
    const out = html(<DesktopNav items={sections} activeHref="/projects/x/z" activeMatch="prefix" />);
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
  });
  it('ignores query and hash, and does not match a longer sibling', () => {
    expect(resolveActiveHref(sections, '/projects?tab=1', 'prefix')).toBe('/projects');
    expect(resolveActiveHref(sections, '/projectsarchive', 'prefix')).toBeUndefined();
  });
  it('"/" matches only itself; an exact match wins', () => {
    expect(resolveActiveHref(sections, '/about', 'prefix')).toBeUndefined();
    expect(resolveActiveHref(sections, '/', 'prefix')).toBe('/');
    expect(resolveActiveHref(sections, '#notes', 'prefix')).toBe('#notes');
  });
  it('exact is the default', () => {
    expect(resolveActiveHref(sections, '/projects/y')).toBe('/projects/y');
  });
});

describe('Nav: action items', () => {
  const withAction = (onAction: () => void): NavEntry[] => [
    { label: 'records', href: '/records' },
    { label: 'sign out', onAction },
  ];

  it('renders a button with the link look, never aria-current', () => {
    const out = html(<DesktopNav items={withAction(() => {})} activeHref="/records" />);
    expect(out).toContain('<li class="eidotter-nav__desktop-item"><button type="button" class="eidotter-nav__link eidotter-nav__action uppercase">sign out</button></li>');
    expect(out.match(/aria-current/g)).toHaveLength(1);
  });

  it('pressing it calls onAction', () => {
    const onAction = jest.fn();
    // DesktopNav has no hooks, so calling it returns its element tree.
    const tree = (DesktopNav as (p: object) => React.ReactElement)({ items: withAction(onAction) });
    const find = (node: unknown): React.ReactElement | undefined => {
      if (!node || typeof node !== 'object') return undefined;
      if (Array.isArray(node)) return node.map(find).find(Boolean);
      const el = node as React.ReactElement<{ children?: unknown; type?: string }>;
      if (el.type === 'button') return el;
      return find(el.props?.children);
    };
    const button = find(tree) as React.ReactElement<{ onClick: () => void }>;
    button.props.onClick();
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('the mobile panel lists it too', () => {
    const out = html(<MobileNav items={withAction(() => {})} />);
    expect(out).toContain('<li class="eidotter-nav__item"><button type="button" class="eidotter-nav__link eidotter-nav__action uppercase">sign out</button></li>');
  });
});

describe('Nav: keyboard order', () => {
  const focusables = (out: string) =>
    [...out.matchAll(/<(a|button)\b[^>]*>/g)].map((m) => {
      const label = /aria-label="([^"]+)"/.exec(m[0])?.[1];
      const href = /href="([^"]+)"/.exec(m[0])?.[1];
      return label ?? href ?? m[1];
    });

  it('desktop: the items, in their order; unsafe hrefs are not focusable', () => {
    expect(focusables(html(<DesktopNav items={items} />))).toEqual(['/projects', '/blog']);
  });

  it('mobile: MENU trigger, then (in the panel) close, then the items', () => {
    expect(focusables(html(<MobileNav items={[...items, { label: 'out', onAction: () => {} }]} />))).toEqual([
      'Open menu',
      'Close menu',
      '/projects',
      '/blog',
      'button',
    ]);
  });

  it('the closed panel is inert, so it is out of the tab order', () => {
    expect(html(<MobileNav items={items} />)).toContain('aria-label="Mobile navigation" inert=""');
  });
});
