/**
 * @jest-environment node
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Header } from './Header';
import type { HeaderProps } from './Header';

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
 * The eiDotter 0.47.1 markup of Header, rendered by 0.47.1 itself. The guarantee
 * "no new props = the 0.47.1 markup" is these strings. Exception since 0.48:
 * the logo inside the brand link (the lockup's Logo, the Mark) is the new
 * brand mark; everything outside that svg is still the 0.47.1 markup.
 */
const MARKUP_0_47_1: Array<[string, HeaderProps, string]> = [
  ['default lockup', { brandName: 'SITE.NAME', items, activeHref: '/projects' }, "<header class=\"flex items-center justify-between px-4 py-3 font-dos eidotter-header eidotter-header--retro sticky top-0 z-50 bg-dos-bg-primary\"><a href=\"/\" class=\"no-underline text-dos-text-base font-bold tracking-wide eidotter-header__branding eidotter-header__branding--icon inline-flex items-start gap-3\"><span class=\"eidotter-header__brand-name uppercase tracking-[0.3em]\">SITE.NAME</span><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" width=\"28\" height=\"28\" aria-hidden=\"true\" focusable=\"false\" class=\"eidotter-yolk eidotter-yolk--md eidotter-logo eidotter-logo--glow eidotter-header__brand-icon\" data-state=\"rest\" data-progress=\"0\"><path class=\"eidotter-yolk__body\" d=\"M42.24 24.00L42.26 25.60L42.06 27.18L41.63 28.73L41.01 30.19L40.23 31.57L39.32 32.84L38.32 34.03L37.28 35.14L36.21 36.21L35.10 37.22L33.94 38.20L32.72 39.10L31.41 39.89L30.02 40.54L28.55 40.98L27.03 41.19L25.50 41.16L24.00 40.89L22.56 40.43L21.21 39.83L19.94 39.15L18.74 38.46L17.56 37.80L16.39 37.18L15.17 36.61L13.91 36.03L12.59 35.41L11.25 34.70L9.94 33.85L8.70 32.83L7.61 31.64L6.70 30.30L6.00 28.82L5.51 27.26L5.24 25.64L5.15 24.00L5.22 22.36L5.44 20.73L5.79 19.12L6.29 17.55L6.93 16.04L7.75 14.62L8.75 13.32L9.92 12.19L11.25 11.25L12.70 10.53L14.21 10.02L15.74 9.70L17.25 9.52L18.69 9.41L20.07 9.32L21.39 9.20L22.69 9.03L24.00 8.80L25.35 8.54L26.77 8.31L28.24 8.16L29.76 8.17L31.28 8.39L32.76 8.83L34.15 9.50L35.42 10.39L36.56 11.44L37.56 12.62L38.44 13.89L39.23 15.21L39.94 16.57L40.59 17.96L41.17 19.40L41.66 20.89L42.03 22.42L42.24 24.00Z\" fill=\"#ffb000\"></path><circle cx=\"24\" cy=\"24\" r=\"11.09\" class=\"eidotter-yolk__dome\" fill=\"#de8a00\"></circle><circle cx=\"23.46\" cy=\"23.38\" r=\"9.69\" class=\"eidotter-yolk__dome eidotter-yolk__dome-tone\" fill=\"#ffb400\"></circle><circle cx=\"21.52\" cy=\"21.16\" r=\"4.7\" class=\"eidotter-yolk__dome eidotter-yolk__dome-tone\" fill=\"#ffdc7a\"></circle><circle cx=\"20.01\" cy=\"19.56\" r=\"3.55\" class=\"eidotter-yolk__shine\" fill=\"#ffe2a0\"></circle></svg></a><nav class=\"eidotter-nav eidotter-nav--desktop eidotter-nav--retro\" aria-label=\"Main navigation\"><ul class=\"eidotter-nav__desktop-list\"><li class=\"eidotter-nav__desktop-item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase eidotter-nav__link--active\" aria-current=\"page\">projects</a></li><li class=\"eidotter-nav__desktop-item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__desktop-item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav><div class=\"eidotter-nav eidotter-nav--mobile eidotter-nav--retro\"><button class=\"eidotter-nav__menu-trigger\" aria-label=\"Open menu\" aria-expanded=\"false\" aria-controls=\"eidotter-mobile-nav-panel\">MENU</button><nav id=\"eidotter-mobile-nav-panel\" class=\"eidotter-nav__panel\" aria-label=\"Mobile navigation\" inert=\"\"><div class=\"eidotter-nav__panel-header\"><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-nav__close\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Close menu\" id=\"react-aria-id\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></div><ul class=\"eidotter-nav__list\"><li class=\"eidotter-nav__item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase eidotter-nav__link--active\" aria-current=\"page\">projects</a></li><li class=\"eidotter-nav__item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav></div></header>"],
  [
    'stacked, mark, contained length, end, skip link',
    {
      brandName: 'SITE', brand: 'mark', items, activeHref: '/blog', layout: 'stacked', sticky: false,
      rule: false, contained: '72rem', end: <span>end</span>, skipLinkTarget: '#main',
    },
    "<header class=\"px-4 py-3 font-dos eidotter-header eidotter-header--retro eidotter-header--stacked eidotter-header--contained eidotter-header--no-rule eidotter-header--static\" style=\"--eidotter-header-max:72rem\"><a href=\"#main\" class=\"eidotter-header__skip\">Skip to content</a><div class=\"eidotter-header__inner w-full flex flex-col gap-2\"><div class=\"eidotter-header__main flex w-full items-center justify-between\"><a href=\"/\" class=\"no-underline text-dos-text-base font-bold tracking-wide eidotter-header__branding eidotter-header__branding--icon inline-flex items-start gap-3\"><span class=\"eidotter-header__brand-name uppercase tracking-[0.3em]\">SITE</span><div aria-hidden=\"true\" class=\"eidotter-mark relative inline-block eidotter-mark--breath eidotter-mark--glow eidotter-header__brand-icon\" style=\"width:28px;height:28px\"><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" width=\"100%\" height=\"100%\" aria-hidden=\"true\" focusable=\"false\" class=\"eidotter-yolk eidotter-yolk--md eidotter-mark__logo relative block h-full w-full\" data-state=\"rest\" data-progress=\"0\"><path class=\"eidotter-yolk__body\" d=\"M42.24 24.00L42.26 25.60L42.06 27.18L41.63 28.73L41.01 30.19L40.23 31.57L39.32 32.84L38.32 34.03L37.28 35.14L36.21 36.21L35.10 37.22L33.94 38.20L32.72 39.10L31.41 39.89L30.02 40.54L28.55 40.98L27.03 41.19L25.50 41.16L24.00 40.89L22.56 40.43L21.21 39.83L19.94 39.15L18.74 38.46L17.56 37.80L16.39 37.18L15.17 36.61L13.91 36.03L12.59 35.41L11.25 34.70L9.94 33.85L8.70 32.83L7.61 31.64L6.70 30.30L6.00 28.82L5.51 27.26L5.24 25.64L5.15 24.00L5.22 22.36L5.44 20.73L5.79 19.12L6.29 17.55L6.93 16.04L7.75 14.62L8.75 13.32L9.92 12.19L11.25 11.25L12.70 10.53L14.21 10.02L15.74 9.70L17.25 9.52L18.69 9.41L20.07 9.32L21.39 9.20L22.69 9.03L24.00 8.80L25.35 8.54L26.77 8.31L28.24 8.16L29.76 8.17L31.28 8.39L32.76 8.83L34.15 9.50L35.42 10.39L36.56 11.44L37.56 12.62L38.44 13.89L39.23 15.21L39.94 16.57L40.59 17.96L41.17 19.40L41.66 20.89L42.03 22.42L42.24 24.00Z\" fill=\"#ffb000\"></path><circle cx=\"24\" cy=\"24\" r=\"11.09\" class=\"eidotter-yolk__dome\" fill=\"#de8a00\"></circle><circle cx=\"23.46\" cy=\"23.38\" r=\"9.69\" class=\"eidotter-yolk__dome eidotter-yolk__dome-tone\" fill=\"#ffb400\"></circle><circle cx=\"21.52\" cy=\"21.16\" r=\"4.7\" class=\"eidotter-yolk__dome eidotter-yolk__dome-tone\" fill=\"#ffdc7a\"></circle><circle cx=\"20.01\" cy=\"19.56\" r=\"3.55\" class=\"eidotter-yolk__shine\" fill=\"#ffe2a0\"></circle></svg></div></a><div class=\"eidotter-header__actions flex items-center gap-4\"><div class=\"eidotter-header__end flex items-center\"><span>end</span></div><div class=\"eidotter-nav eidotter-nav--mobile eidotter-nav--retro\"><button class=\"eidotter-nav__menu-trigger\" aria-label=\"Open menu\" aria-expanded=\"false\" aria-controls=\"eidotter-mobile-nav-panel\">MENU</button><nav id=\"eidotter-mobile-nav-panel\" class=\"eidotter-nav__panel\" aria-label=\"Mobile navigation\" inert=\"\"><div class=\"eidotter-nav__panel-header\"><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-nav__close\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Close menu\" id=\"react-aria-id\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></div><ul class=\"eidotter-nav__list\"><li class=\"eidotter-nav__item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase\">projects</a></li><li class=\"eidotter-nav__item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase eidotter-nav__link--active\" aria-current=\"page\">tiny ideas</a></li><li class=\"eidotter-nav__item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav></div></div></div><nav class=\"eidotter-nav eidotter-nav--desktop eidotter-nav--retro eidotter-header__nav-row\" aria-label=\"Main navigation\"><ul class=\"eidotter-nav__desktop-list\"><li class=\"eidotter-nav__desktop-item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase\">projects</a></li><li class=\"eidotter-nav__desktop-item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase eidotter-nav__link--active\" aria-current=\"page\">tiny ideas</a></li><li class=\"eidotter-nav__desktop-item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav></div></header>",
  ],
  ['text brand, no items, modern, contained', { brandName: 'TXT', brand: 'text', items: [], variant: 'modern', contained: true }, "<header class=\"px-4 py-3 font-dos eidotter-header eidotter-header--modern eidotter-header--contained sticky top-0 z-50 bg-dos-bg-primary\"><div class=\"eidotter-header__inner w-full flex items-center justify-between\"><a href=\"/\" class=\"no-underline text-dos-text-base font-bold tracking-wide eidotter-header__branding\">TXT</a></div></header>"],
  [
    'context row',
    {
      brandName: 'CTX', items, activeHref: '/work',
      context: { categories: [{ key: 'w', label: 'work', icon: 'App', href: '/work' }], returnTo: { label: 'back', href: '/' } },
    },
    "<header class=\"flex flex-col gap-2 px-4 py-3 font-dos eidotter-header eidotter-header--retro sticky top-0 z-50 bg-dos-bg-primary\"><div class=\"eidotter-header__main flex w-full items-center justify-between\"><a href=\"/\" class=\"no-underline text-dos-text-base font-bold tracking-wide eidotter-header__branding eidotter-header__branding--icon inline-flex items-start gap-3\"><span class=\"eidotter-header__brand-name uppercase tracking-[0.3em]\">CTX</span><svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 48 48\" width=\"28\" height=\"28\" aria-hidden=\"true\" focusable=\"false\" class=\"eidotter-yolk eidotter-yolk--md eidotter-logo eidotter-logo--glow eidotter-header__brand-icon\" data-state=\"rest\" data-progress=\"0\"><path class=\"eidotter-yolk__body\" d=\"M42.24 24.00L42.26 25.60L42.06 27.18L41.63 28.73L41.01 30.19L40.23 31.57L39.32 32.84L38.32 34.03L37.28 35.14L36.21 36.21L35.10 37.22L33.94 38.20L32.72 39.10L31.41 39.89L30.02 40.54L28.55 40.98L27.03 41.19L25.50 41.16L24.00 40.89L22.56 40.43L21.21 39.83L19.94 39.15L18.74 38.46L17.56 37.80L16.39 37.18L15.17 36.61L13.91 36.03L12.59 35.41L11.25 34.70L9.94 33.85L8.70 32.83L7.61 31.64L6.70 30.30L6.00 28.82L5.51 27.26L5.24 25.64L5.15 24.00L5.22 22.36L5.44 20.73L5.79 19.12L6.29 17.55L6.93 16.04L7.75 14.62L8.75 13.32L9.92 12.19L11.25 11.25L12.70 10.53L14.21 10.02L15.74 9.70L17.25 9.52L18.69 9.41L20.07 9.32L21.39 9.20L22.69 9.03L24.00 8.80L25.35 8.54L26.77 8.31L28.24 8.16L29.76 8.17L31.28 8.39L32.76 8.83L34.15 9.50L35.42 10.39L36.56 11.44L37.56 12.62L38.44 13.89L39.23 15.21L39.94 16.57L40.59 17.96L41.17 19.40L41.66 20.89L42.03 22.42L42.24 24.00Z\" fill=\"#ffb000\"></path><circle cx=\"24\" cy=\"24\" r=\"11.09\" class=\"eidotter-yolk__dome\" fill=\"#de8a00\"></circle><circle cx=\"23.46\" cy=\"23.38\" r=\"9.69\" class=\"eidotter-yolk__dome eidotter-yolk__dome-tone\" fill=\"#ffb400\"></circle><circle cx=\"21.52\" cy=\"21.16\" r=\"4.7\" class=\"eidotter-yolk__dome eidotter-yolk__dome-tone\" fill=\"#ffdc7a\"></circle><circle cx=\"20.01\" cy=\"19.56\" r=\"3.55\" class=\"eidotter-yolk__shine\" fill=\"#ffe2a0\"></circle></svg></a><nav class=\"eidotter-nav eidotter-nav--desktop eidotter-nav--retro\" aria-label=\"Main navigation\"><ul class=\"eidotter-nav__desktop-list\"><li class=\"eidotter-nav__desktop-item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase\">projects</a></li><li class=\"eidotter-nav__desktop-item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__desktop-item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav><div class=\"eidotter-nav eidotter-nav--mobile eidotter-nav--retro\"><button class=\"eidotter-nav__menu-trigger\" aria-label=\"Open menu\" aria-expanded=\"false\" aria-controls=\"eidotter-mobile-nav-panel\">MENU</button><nav id=\"eidotter-mobile-nav-panel\" class=\"eidotter-nav__panel\" aria-label=\"Mobile navigation\" inert=\"\"><div class=\"eidotter-nav__panel-header\"><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-nav__close\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Close menu\" id=\"react-aria-id\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></div><ul class=\"eidotter-nav__list\"><li class=\"eidotter-nav__item\"><a href=\"/projects\" class=\"eidotter-nav__link uppercase\">projects</a></li><li class=\"eidotter-nav__item\"><a href=\"/blog\" class=\"eidotter-nav__link uppercase\">tiny ideas</a></li><li class=\"eidotter-nav__item\"><span class=\"eidotter-nav__link uppercase\">bad</span></li></ul></nav></div></div><div class=\"eidotter-header__context flex w-full flex-wrap items-center gap-x-4 gap-y-2\"><a href=\"/\" class=\"eidotter-header__return inline-flex items-center gap-1 no-underline border border-dos-border-default rounded-dos-base px-2 py-0.5 text-dos-text-base uppercase tracking-wider\"><span aria-hidden=\"true\">\u2190</span><span>back</span></a><nav aria-label=\"Categories\" class=\"eidotter-header__categories-nav\"><ul class=\"eidotter-header__categories m-0 flex list-none flex-wrap items-center gap-2 p-0\"><li data-category-key=\"w\" class=\"eidotter-header__category-item\"><a href=\"/work\" class=\"eidotter-header__category inline-flex no-underline eidotter-header__category--active\" aria-current=\"page\"><span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none uppercase tracking-wider rounded-dos-sm eidotter-badge text-dos-text-base px-2 py-0.5 min-h-6 gap-1 eidotter-badge--default\" data-variant=\"default\"><span class=\"eidotter-badge__content\"><span aria-hidden=\"true\" class=\"me-1 inline-flex\"><span class=\"icon eidotter-header__category-icon\" role=\"img\" aria-label=\"App icon\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M4 2h16v2H4zm0 6h16v2H4zm0 12h16v2H4zM2 4h2v16H2zm18 0h2v16h-2zM5 5h2v2H5zm3 0h2v2H8z\"></path></svg></span></span>work</span></span></a></li></ul></nav></div></header>",
  ],
];

describe('Header: 0.47.1 markup unchanged', () => {
  for (const [name, props, markup] of MARKUP_0_47_1) {
    it(name, () => {
      expect(html(<Header {...props} />)).toBe(markup);
    });
  }
  it('empty controls and a null nav change nothing', () => {
    const [, props, markup] = MARKUP_0_47_1[0];
    expect(html(<Header {...props} controls={null} nav={null} />)).toBe(markup);
    expect(html(<Header {...props} controls="" nav={false} />)).toBe(markup);
  });
});

const focusables = (out: string) =>
  [...out.matchAll(/<(a|button)\b[^>]*>/g)].map((m) => {
    const label = /aria-label="([^"]+)"/.exec(m[0])?.[1];
    const href = /href="([^"]+)"/.exec(m[0])?.[1];
    return label ?? href ?? m[1];
  });

describe('Header: landmarks', () => {
  it('is a <header> (banner) holding a named <nav>', () => {
    const out = html(<Header brandName="S" items={items} />);
    expect(out.startsWith('<header ')).toBe(true);
    expect(out).toContain('aria-label="Main navigation"');
  });
  it('with a nav node: that node, no built-in Nav and no MENU trigger', () => {
    const out = html(
      <Header brandName="S" items={items} nav={<nav aria-label="Site"><a href="/x">x</a></nav>} />,
    );
    expect(out).toContain('<div class="eidotter-header__nav-slot"><nav aria-label="Site"><a href="/x">x</a></nav></div>');
    expect(out).not.toContain('eidotter-nav');
    expect(out).not.toContain('MENU');
  });
  it('nav without items is allowed', () => {
    expect(html(<Header brandName="S" nav={<nav aria-label="Site" />} />)).toContain('eidotter-header__nav-slot');
  });
  it('stacked: the nav node is its own row after the brand row', () => {
    const out = html(<Header brandName="S" layout="stacked" nav={<nav aria-label="Site" />} />);
    expect(out).toMatch(/eidotter-header__main[^]*<\/div><div class="eidotter-header__nav-slot eidotter-header__nav-slot--row"><nav aria-label="Site"><\/nav><\/div>/);
  });
});

describe('Header: brand="none"', () => {
  it('renders no brand link; the nav node carries the home link', () => {
    const out = html(
      <Header brandName="S" brand="none" nav={<nav aria-label="Site"><a href="/">S home</a></nav>} />,
    );
    expect(out).not.toContain('eidotter-header__branding');
    expect(focusables(out)).toEqual(['/']);
    expect(out).toContain('<div class="eidotter-header__nav-slot"><nav aria-label="Site"><a href="/">S home</a></nav></div>');
  });
  it('"none" changes only the brand slot', () => {
    const withBrand = html(<Header brandName="S" brand="text" items={items} />);
    const without = html(<Header brandName="S" brand="none" items={items} />);
    const brandLink = /<a href="\/" class="[^"]*eidotter-header__branding[^"]*">S<\/a>/;
    expect(withBrand).toMatch(brandLink);
    expect(without).toBe(withBrand.replace(brandLink, ''));
  });
});

describe('Header: current page', () => {
  it('exact by default: a detail page marks nothing', () => {
    expect(html(<Header brandName="S" items={items} activeHref="/projects/x" />)).not.toContain('aria-current');
  });
  it('activeMatch="prefix" marks the section in the desktop row and the panel', () => {
    const out = html(<Header brandName="S" items={items} activeHref="/projects/x" activeMatch="prefix" />);
    expect(out.match(/<a href="\/projects" class="eidotter-nav__link uppercase eidotter-nav__link--active" aria-current="page">/g)).toHaveLength(2);
  });
  it('activeCue reaches both navs', () => {
    const out = html(<Header brandName="S" items={items} activeHref="/blog" activeCue="underline" />);
    expect(out.match(/eidotter-nav--cue-underline/g)).toHaveLength(2);
  });
});

describe('Header: controls row and action items', () => {
  it('controls: a row after the brand row, column layout', () => {
    const out = html(<Header brandName="S" items={items} controls={<span>year</span>} />);
    expect(out).toContain('flex flex-col gap-2');
    expect(out).toMatch(/eidotter-header__main[^]*<div class="eidotter-header__controls"><span>year<\/span><\/div><\/header>$/);
  });
  it('an action item is a button in both navs', () => {
    const out = html(<Header brandName="S" items={[...items, { label: 'sign out', onAction: () => {} }]} />);
    expect(out.match(/<button type="button" class="eidotter-nav__link eidotter-nav__action uppercase">sign out<\/button>/g)).toHaveLength(2);
  });
});

describe('Header: keyboard order', () => {
  it('skip link, brand, desktop links, end, MENU trigger, then the (inert) panel', () => {
    const out = html(
      <Header brandName="S" brandHref="/" items={items.slice(0, 2)} end={<button type="button">theme</button>} skipLinkTarget="#main" />,
    );
    expect(focusables(out)).toEqual([
      '#main', '/', '/projects', '/blog', 'button', 'Open menu', 'Close menu', '/projects', '/blog',
    ]);
  });
  it('controls come after the brand row', () => {
    const out = html(<Header brandName="S" brandHref="/" items={items.slice(0, 1)} controls={<button type="button">2026</button>} />);
    expect(focusables(out)).toEqual(['/', '/projects', 'Open menu', 'Close menu', '/projects', 'button']);
  });
});

describe('Header: brand="yolk"', () => {
  it('shows the brand mark alone; the name stays the link\'s accessible name, visually hidden', () => {
    const out = html(<Header brandName="SITE" brand="yolk" items={items} />);
    const link = out.match(/<a href="\/" class="[^"]*eidotter-header__branding[^"]*">([\s\S]*?)<\/a>/)![1];
    expect(link).toContain('class="eidotter-header__brand-name uppercase tracking-[0.3em] sr-only">SITE</span>');
    expect(link).toContain('class="eidotter-yolk');
    expect(link).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(link).not.toContain('eidotter-logo');
  });
  it('leaves the default (lockup) with the Logo and the visible name', () => {
    const out = html(<Header brandName="SITE" items={items} />);
    expect(out).toContain('eidotter-logo');
    expect(out).toContain('class="eidotter-header__brand-name uppercase tracking-[0.3em]">SITE</span>');
  });
});
