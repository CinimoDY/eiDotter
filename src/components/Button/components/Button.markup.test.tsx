/**
 * @jest-environment node
 */
import React from 'react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import { Button } from './Button';
import type { ButtonProps } from './Button';
import type { NavLinkProps } from '../../Nav';

/** React Aria ids depend on render order; normalised as in the Notification test. */
const html = (el: React.ReactElement) =>
  renderToStaticMarkup(el).replace(/id="react-aria-[^"]*"/g, 'id="ID"');

/*
 * The eiDotter 0.47.1 markup of Button, rendered by 0.47.1 itself. The
 * guarantee "no href = the 0.47.1 markup" is these strings (React Aria ids
 * normalised).
 */
const MARKUP_0_47_1: Array<[string, ButtonProps, string]> = [
  [
    'primary',
    { children: 'Save' },
    "<button data-variant=\"primary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--primary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Save</span></button>",
  ],
  [
    'secondary sm',
    { variant: 'secondary', size: 'sm', children: 'Back' },
    "<button data-variant=\"secondary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-2.5 py-1 min-h-7 gap-1 eidotter-btn--secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Back</span></button>",
  ],
  [
    'tertiary xs',
    { variant: 'tertiary', size: 'xs', children: 'More' },
    "<button data-variant=\"tertiary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-2 py-1 min-h-6 gap-1 eidotter-btn--tertiary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">More</span></button>",
  ],
  [
    'destructive lg',
    { variant: 'destructive', size: 'lg', children: 'Delete' },
    "<button data-variant=\"destructive\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-4 py-2.5 min-h-10 gap-2 eidotter-btn--destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Delete</span></button>",
  ],
  [
    'ghost xl',
    { variant: 'ghost', size: 'xl', children: 'Cancel' },
    "<button data-variant=\"ghost\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-5 py-3 min-h-11 gap-2 eidotter-btn--ghost focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Cancel</span></button>",
  ],
  [
    'link',
    { variant: 'link', children: 'Read more' },
    "<button data-variant=\"link\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--link focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Read more</span></button>",
  ],
  [
    'disabled',
    { disabled: true, children: 'Save' },
    "<button data-variant=\"primary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--primary opacity-50 cursor-not-allowed focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" disabled=\"\" data-react-aria-pressable=\"true\" id=\"ID\" data-disabled=\"true\"><span class=\"inline-flex items-center justify-center\">Save</span></button>",
  ],
  [
    'loading',
    { loading: true, children: 'Saving' },
    "<button data-loading=\"true\" data-variant=\"primary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--primary opacity-50 cursor-wait focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" disabled=\"\" data-react-aria-pressable=\"true\" aria-disabled=\"true\" id=\"ID\" data-disabled=\"true\" data-pending=\"true\"><span class=\"eidotter-btn__loading\" aria-hidden=\"true\">█</span><span class=\"inline-flex items-center justify-center opacity-70\">Saving</span></button>",
  ],
  [
    'fullWidth submit',
    { fullWidth: true, type: 'submit', children: 'Send' },
    "<button data-variant=\"primary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--primary w-full focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"submit\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Send</span></button>",
  ],
  [
    'iconOnly aria-label className',
    { iconOnly: true, 'aria-label': 'Close', className: 'x', children: '×' },
    "<button data-variant=\"primary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--primary aspect-square !px-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus x\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" aria-label=\"Close\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">×</span></button>",
  ],
  [
    'deprecated size',
    { size: 'medium', variant: 'secondary', children: 'Old' },
    "<button data-variant=\"secondary\" class=\"eidotter-btn inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus\" data-rac=\"\" type=\"button\" tabindex=\"0\" data-react-aria-pressable=\"true\" id=\"ID\"><span class=\"inline-flex items-center justify-center\">Old</span></button>",
  ],
];

describe('Button: no href = the 0.47.1 markup', () => {
  for (const [name, props, markup] of MARKUP_0_47_1) {
    it(`0.47.1 markup: ${name}`, () => {
      expect(html(<Button {...props} />)).toBe(markup);
    });
  }
});

describe('Button: link mode', () => {
  it('href renders one anchor with the button classes, no button', () => {
    const out = html(<Button href="/start" variant="secondary">Start</Button>);
    expect(out).toBe(
      '<a href="/start" class="eidotter-btn eidotter-btn--anchor inline-flex items-center justify-center relative border-2 border-solid font-dos leading-none whitespace-nowrap select-none outline-none cursor-pointer transition-all duration-100 ease-linear text-dos-text-base px-3 py-2 min-h-8 gap-1.5 eidotter-btn--secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-dos-border-focus" data-variant="secondary"><span class="inline-flex items-center justify-center">Start</span></a>',
    );
  });

  it('external: new tab, noopener, a visible ↗ and a hidden "opens in a new tab"', () => {
    const out = html(<Button href="https://example.com" external variant="link">Docs</Button>);
    expect(out).toMatch(/^<a href="https:\/\/example.com" class="[^"]*eidotter-btn--link[^"]*" data-variant="link" target="_blank" rel="noopener noreferrer">/);
    expect(out).toContain('<span class="eidotter-btn__external" aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span>');
  });

  it('disabled and unsafe links are a non-focusable span with aria-disabled', () => {
    for (const out of [
      html(<Button href="/x" disabled>Start</Button>),
      html(<Button href="javascript:alert(1)">Start</Button>),
    ]) {
      expect(out).toMatch(/^<span class="[^"]*opacity-50 cursor-not-allowed[^"]*" aria-disabled="true" data-variant="primary">/);
      expect(out).not.toContain('href=');
      expect(out).not.toContain('tabindex');
    }
  });

  it('linkComponent renders the internal link', () => {
    const RouterLink = ({ href, className, children }: NavLinkProps) => (
      <a data-router="" href={href} className={className}>{children}</a>
    );
    expect(html(<Button href="/x" linkComponent={RouterLink}>Go</Button>)).toMatch(/^<a data-router="" href="\/x" class="eidotter-btn eidotter-btn--anchor /);
  });
});

describe('Button: id and ARIA attributes', () => {
  const shared = { id: 'save', 'aria-labelledby': 'a save', 'aria-describedby': 'hint' } as const;
  const inMarkup = ['id="save"', 'aria-labelledby="a save"', 'aria-describedby="hint"'];

  it('reach the button, with the state of a toggle or a disclosure', () => {
    const out = renderToStaticMarkup(
      <Button {...shared} aria-pressed={false} aria-expanded aria-controls="panel" aria-haspopup="menu">Save</Button>,
    );
    for (const attribute of [...inMarkup, 'aria-pressed="false"', 'aria-expanded="true"', 'aria-controls="panel"', 'aria-haspopup="menu"']) {
      expect(out).toContain(attribute);
    }
  });

  it.each([
    ['a link', {}],
    ['an external link', { external: true }],
    ['a disabled link', { disabled: true }],
    ['a router link', { linkComponent: 'a' as unknown as React.ComponentType<NavLinkProps> }],
  ])('reach %s', (_name, props) => {
    const out = renderToStaticMarkup(<Button href="/x" {...shared} {...props} aria-current="page">Save</Button>);
    for (const attribute of [...inMarkup, 'aria-current="page"']) expect(out).toContain(attribute);
  });
});

/*
 * The hover, checked in the style sheet: no glow, no
 * text glow and no warm-up in any hover rule; the primary's extra border in
 * one custom property.
 */
describe('Button.css: hover', () => {
  const css = readFileSync(resolve(__dirname, 'Button.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
  const hoverOnly = rules.filter((r) => /:hover|\[data-hovered\]/.test(r.sel) && !/:active|\[data-pressed\]/.test(r.sel));

  it('finds a hover rule for each of the six variants', () => {
    for (const v of ['primary', 'secondary', 'tertiary', 'destructive', 'ghost', 'link']) {
      expect(hoverOnly.some((r) => r.sel.includes(`eidotter-btn--${v}:`))).toBe(true);
    }
  });

  it('no hover rule has a glow, a text glow or an animation', () => {
    for (const r of hoverOnly) {
      const shadow = r.body.match(/box-shadow:\s*([^;]+)/)?.[1] ?? 'none';
      expect([r.sel, shadow === 'none' || /^inset 0 0 0 /.test(shadow)]).toEqual([r.sel, true]);
      expect([r.sel, r.body.match(/text-shadow:\s*([^;]+)/)?.[1] ?? 'none']).toEqual([r.sel, 'none']);
      expect([r.sel, r.body.match(/animation:\s*([^;]+)/)?.[1] ?? 'none']).toEqual([r.sel, 'none']);
    }
  });

  it('the primary\'s extra border is one custom property, 3px', () => {
    expect(css.match(/--eidotter-btn-hover-ring:\s*([^;]+);/g)).toEqual(['--eidotter-btn-hover-ring: 3px;']);
  });

  // Pressing a hovered primary must not fade the background over 600ms while
  // the label colour switches at once (the label would vanish for ~300ms):
  // the filled variants' fill and label share one duration in every state.
  it('filled variants: background and label colour share one duration in rest, hover and pressed', () => {
    for (const v of ['primary', 'destructive']) {
      for (const state of [':not([data-pressed])', '[data-pressed]']) {
        const rule = rules.find((r) => r.sel.split(',').some((s) => s.trim() === `.eidotter-btn.eidotter-btn--${v}${state}`));
        expect([`${v}${state}`, rule !== undefined]).toEqual([`${v}${state}`, true]);
        const t = rule!.body.match(/transition:\s*([^;]+)/)![1];
        expect(t).toMatch(/background-color var\(--eidotter-btn-invert-duration\) ease-out/);
        expect(t).toMatch(/(^|,\s*)color var\(--eidotter-btn-invert-duration\) ease-out/);
      }
    }
    expect(css).toMatch(/--eidotter-btn-invert-duration:\s*0ms;/);
  });
});
