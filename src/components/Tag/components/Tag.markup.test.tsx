/**
 * @jest-environment node
 */
import React from 'react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import { Tag } from './Tag';
import type { TagProps } from './Tag';
import type { NavLinkProps } from '../../Nav';

const noop = () => {};
/** React Aria ids depend on render order; normalised as in the Notification test. */
const html = (el: React.ReactElement) =>
  renderToStaticMarkup(el).replace(/id="react-aria-[^"]*"/g, 'id="ID"');

/*
 * The eiDotter 0.47.1 markup of Tag, rendered by 0.47.1 itself. The guarantee
 * "without href, dot or bare = the 0.47.1 markup" is these strings (React
 * Aria ids normalised).
 */
const MARKUP_0_47_1: Array<[string, TagProps, string]> = [
  [
    'default',
    { children: 'alpha' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default\" data-variant=\"default\"><span class=\"eidotter-tag__content\">alpha</span></span>",
  ],
  [
    'outlined color sm',
    { variant: 'outlined', size: 'sm', color: '--color-cga-bright-green', children: 'rest' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2 py-0.5 min-h-6 gap-1 eidotter-tag eidotter-tag--outlined\" style=\"--tag-color:var(--color-cga-bright-green)\" data-variant=\"outlined\"><span class=\"eidotter-tag__content\">rest</span></span>",
  ],
  [
    'filled color lg',
    { variant: 'filled', size: 'lg', color: '--color-cga-bright-cyan', children: 'area' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-3 py-1.5 min-h-8 gap-1.5 eidotter-tag eidotter-tag--filled\" style=\"--tag-color:var(--color-cga-bright-cyan)\" data-variant=\"filled\"><span class=\"eidotter-tag__content\">area</span></span>",
  ],
  [
    'filled no color',
    { variant: 'filled', children: 'plain' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--filled\" data-variant=\"filled\"><span class=\"eidotter-tag__content\">plain</span></span>",
  ],
  [
    'selected static',
    { selected: true, children: 'chosen' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default eidotter-tag--selected\" data-variant=\"default\"><span class=\"eidotter-tag__content\">chosen</span></span>",
  ],
  [
    'disabled',
    { disabled: true, children: 'off' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default opacity-50 cursor-not-allowed\" aria-disabled=\"true\" data-variant=\"default\"><span class=\"eidotter-tag__content\">off</span></span>",
  ],
  [
    'closeable',
    { closeable: true, onClose: noop, children: 'react' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default\" data-variant=\"default\"><span class=\"eidotter-tag__content\">react</span><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-icon-button--bare eidotter-tag__close\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Remove react\" id=\"ID\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></span>",
  ],
  [
    'className aria-label',
    { className: 'x', 'aria-label': 'Label', children: 'labelled' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default x\" aria-label=\"Label\" data-variant=\"default\"><span class=\"eidotter-tag__content\">labelled</span></span>",
  ],
  [
    'interactive selected',
    { selected: true, onClick: noop, children: 'filter' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default eidotter-tag--selected cursor-pointer\" aria-pressed=\"true\" data-variant=\"default\" role=\"button\" tabindex=\"0\"><span class=\"eidotter-tag__content\">filter</span></span>",
  ],
  [
    'interactive closeable',
    { onClick: noop, closeable: true, onClose: noop, children: 'both' },
    "<span class=\"inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default cursor-pointer\" aria-pressed=\"false\" data-variant=\"default\" role=\"button\" tabindex=\"0\"><span class=\"eidotter-tag__content\">both</span><button class=\"inline-flex items-center justify-center shrink-0 eidotter-icon-button eidotter-icon-button--bare eidotter-tag__close\" data-rac=\"\" type=\"button\" tabindex=\"-1\" data-react-aria-pressable=\"true\" aria-label=\"Remove both\" id=\"ID\"><span class=\"eidotter-icon-button__glyph\" aria-hidden=\"true\"><span class=\"icon\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" width=\"24\" height=\"24\" fill=\"currentColor\" xmlns=\"http://www.w3.org/2000/svg\" class=\"icon__svg\"><path d=\"M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z\"></path></svg></span></span></button></span>",
  ],
];

describe('Tag: without href, dot or bare = the 0.47.1 markup', () => {
  for (const [name, props, markup] of MARKUP_0_47_1) {
    it(`0.47.1 markup: ${name}`, () => {
      expect(html(<Tag {...props} />)).toBe(markup);
    });
  }

  it('an unsafe href renders the plain span, exactly', () => {
    const [, props, markup] = MARKUP_0_47_1[0];
    expect(html(<Tag {...props} href="javascript:alert(1)" />)).toBe(markup);
  });

  it('a disabled link renders the plain disabled span, exactly', () => {
    const [, props, markup] = MARKUP_0_47_1[5];
    expect(html(<Tag {...props} href="/off" />)).toBe(markup);
  });
});

describe('Tag: link mode', () => {
  it('href renders one <a> with the tag classes and no button role', () => {
    const out = html(<Tag href="/notes">notes</Tag>);
    expect(out).toBe(
      '<a href="/notes" class="inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none rounded-dos-sm uppercase tracking-wider text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-tag eidotter-tag--default eidotter-tag--link cursor-pointer" data-variant="default"><span class="eidotter-tag__content">notes</span></a>',
    );
  });

  it('selected link: aria-current="page", the selected class, no aria-pressed', () => {
    const out = html(<Tag href="/notes" selected>notes</Tag>);
    expect(out).toContain('aria-current="page"');
    expect(out).toContain('eidotter-tag--selected');
    expect(out).not.toContain('aria-pressed');
  });

  it('a link drops the close button and ignores onClick', () => {
    const out = html(<Tag href="/x" closeable onClose={noop} onClick={noop}>x</Tag>);
    expect(out).not.toContain('<button');
    expect(out).not.toContain('role="button"');
  });

  it('linkComponent renders the link, colour style included', () => {
    // Forwards unknown props (the inline --tag-color style), as next/link does.
    const RouterLink = ({ href, className, children, ...rest }: NavLinkProps) => (
      <a data-router="" href={href} className={className} {...rest}>{children}</a>
    );
    const out = html(<Tag href="/x" linkComponent={RouterLink} color="--color-cga-yellow">x</Tag>);
    expect(out).toMatch(/^<a data-router="" href="\/x" class="[^"]*eidotter-tag--link[^"]*"/);
    expect(out).toContain('--tag-color:var(--color-cga-yellow)');
  });
});

describe('Tag: dot and bare', () => {
  it('dot: a decorative span before the content', () => {
    expect(html(<Tag dot>focus</Tag>)).toContain(
      '<span class="eidotter-tag__dot" aria-hidden="true"></span><span class="eidotter-tag__content">focus</span>',
    );
  });

  it('bare: no size classes, the bare modifier', () => {
    const out = html(<Tag variant="bare">rest</Tag>);
    expect(out).toContain('eidotter-tag--bare');
    expect(out).not.toMatch(/px-2\.5|min-h-7/);
  });
});

/*
 * The close control's markup is
 * unchanged (the 0.47.1 strings above still hold); these pin the CSS that
 * makes it the tag's right-hand segment, and the hover of a tag that rests
 * as a fill.
 */
describe('Tag.css: close segment and hover of a filled tag', () => {
  const css = readFileSync(resolve(__dirname, 'Tag.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
  const rule = (sel: string) => rules.find((r) => r.sel.split(',').some((s) => s.trim() === sel));

  it('the close control sits inside the tag, flush top, right and bottom, full height', () => {
    const r = rule('.eidotter-tag .eidotter-tag__close.eidotter-icon-button');
    expect(r).toBeDefined();
    for (const decl of ['position: absolute', 'top: 0', 'right: 0', 'bottom: 0', 'margin: 0', 'border: 0', 'height: auto']) {
      expect(r!.body).toContain(decl);
    }
    expect(css).not.toMatch(/margin-block:\s*-/);
    expect(rule('.eidotter-tag:has(> .eidotter-tag__close)')!.body).toContain('position: relative');
  });

  it('the close hit area is at least 24px tall', () => {
    expect(rule('.eidotter-tag .eidotter-tag__close.eidotter-icon-button::after')!.body).toContain('height: max(100%, 24px)');
    expect(css).toMatch(/--eidotter-tag-close-w:\s*24px;/);
  });

  it('a filled or selected interactive tag changes on hover (inverts to the ground)', () => {
    for (const sel of [
      '.eidotter-tag--filled[role="button"]:hover:not([aria-disabled="true"])',
      '.eidotter-tag--selected[role="button"]:hover:not([aria-disabled="true"])',
    ]) {
      const r = rules.find((x) => x.sel.split(',').some((s) => s.trim() === sel) && /background-color/.test(x.body));
      expect([sel, r !== undefined]).toEqual([sel, true]);
      expect(r!.body).toContain('background-color: var(--color-semantic-background-primary)');
    }
  });
});
