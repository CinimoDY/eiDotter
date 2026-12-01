/**
 * @jest-environment node
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Card } from './Card';
import type { CardProps } from './Card';
import type { NavLinkProps } from '../../Nav';

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

/*
 * The eiDotter 0.47.1 markup of Card, rendered by 0.47.1 itself. The guarantee
 * "no href = the 0.47.1 markup" is these strings.
 */
const MARKUP_0_47_1: Array<[CardProps, string]> = [
  [
    { children: 'Body text' },
    "<div class=\"eidotter-window font-dos text-dos-text-brand eidotter-card eidotter-card--default\" data-active=\"true\"><div class=\"eidotter-window__body\">Body text</div></div>",
  ],
  [
    { title: 'CARD.TXT', variant: 'elevated', footer: <span>Press any key</span>, children: 'Body text' },
    "<div class=\"eidotter-window font-dos text-dos-text-brand eidotter-card eidotter-card--elevated\" data-active=\"true\"><div class=\"eidotter-window__strip\"><div class=\"eidotter-window__lead\"><span class=\"eidotter-window__marker\" aria-hidden=\"true\">▸</span><span class=\"eidotter-window__title\">CARD.TXT</span></div></div><div class=\"eidotter-window__body\">Body text</div><div class=\"eidotter-window__footer\"><span>Press any key</span></div></div>",
  ],
  [
    { title: 'PHOSPHOR.CRT', variant: 'glow', className: 'x', children: 'Glow' },
    "<div class=\"eidotter-window font-dos text-dos-text-brand eidotter-card eidotter-card--glow x\" data-active=\"true\"><div class=\"eidotter-window__strip\"><div class=\"eidotter-window__lead\"><span class=\"eidotter-window__marker\" aria-hidden=\"true\">▸</span><span class=\"eidotter-window__title\">PHOSPHOR.CRT</span></div></div><div class=\"eidotter-window__body\">Glow</div></div>",
  ],
  [
    { variant: 'interactive', children: 'Interactive' },
    "<div class=\"eidotter-window font-dos text-dos-text-brand eidotter-card eidotter-card--interactive\" data-active=\"true\"><div class=\"eidotter-window__body\">Interactive</div></div>",
  ],
  [
    { variant: 'callout', children: <p>Quote</p> },
    "<div class=\"eidotter-window font-dos text-dos-text-brand eidotter-card eidotter-card--callout\" data-active=\"true\"><div class=\"eidotter-window__body\"><p>Quote</p></div></div>",
  ],
];

describe('Card: no href = the 0.47.1 markup', () => {
  for (const [props, markup] of MARKUP_0_47_1) {
    it(`0.47.1 markup: ${props.variant ?? 'default'} ${props.title ?? ''}`, () => {
      expect(html(<Card {...props} />)).toBe(markup);
    });
  }

  it('an unsafe href renders the plain card, exactly', () => {
    const [props, markup] = MARKUP_0_47_1[1];
    expect(html(<Card {...props} href="javascript:alert(1)" />)).toBe(markup);
  });

  it('external without href changes nothing', () => {
    const [props, markup] = MARKUP_0_47_1[3];
    expect(html(<Card {...props} external />)).toBe(markup);
  });
});

describe('Card: link mode', () => {
  it('href wraps the 0.47.1 card in one link', () => {
    const [props, markup] = MARKUP_0_47_1[3];
    expect(html(<Card {...props} href="/projects/one" />)).toBe(
      `<a href="/projects/one" class="eidotter-card__link">${markup}</a>`,
    );
  });

  it('one link only, and no button', () => {
    const out = html(<Card variant="interactive" href="/x"><h3>Heading</h3><p>Text</p></Card>);
    expect(out.match(/<a /g)).toHaveLength(1);
    expect(out).not.toContain('<button');
    expect(out).toContain('<h3>Heading</h3>');
  });

  it('external: new tab, noopener, a hidden "opens in a new tab"', () => {
    const out = html(<Card href="https://example.com" external linkComponent={() => null}>Docs</Card>);
    expect(out).toMatch(/^<a href="https:\/\/example.com" class="eidotter-card__link" target="_blank" rel="noopener noreferrer">/);
    expect(out).toContain('<span class="sr-only"> (opens in a new tab)</span>');
  });

  it('linkComponent renders the internal link', () => {
    const RouterLink = ({ href, className, children }: NavLinkProps) => (
      <a data-router="" href={href} className={className}>{children}</a>
    );
    const out = html(<Card href="/x" linkComponent={RouterLink}>Body</Card>);
    expect(out).toMatch(/^<a data-router="" href="\/x" class="eidotter-card__link">/);
    expect(out).not.toContain('opens in a new tab');
  });
});
