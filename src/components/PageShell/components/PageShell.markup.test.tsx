/**
 * @jest-environment node
 */
import React from 'react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import { PageShell } from './PageShell';
import type { PageShellProps } from './PageShell';

const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const css = readFileSync(resolve(__dirname, 'PageShell.css'), 'utf8');

/*
 * The eiDotter 0.47.1 markup of PageShell, rendered by 0.47.1 itself. The
 * guarantee
 * "no new props = the 0.47.1 markup" is these strings. What changed for
 * them is CSS only: the column has no 1200px cap any more.
 */
const MARKUP_0_47_1: Array<[string, PageShellProps, string]> = [
  [
    'header, intro, footer',
    {
      header: <span>H</span>,
      intro: { eyebrow: 'E', title: 'T', lead: 'L', meta: <b>m</b>, toc: [{ href: '#a', label: 'A' }] },
      footer: <span>F</span>,
      children: <p>body</p>,
    },
    "<div class=\"eidotter-page-shell\"><div class=\"eidotter-page-shell__column\"><div class=\"eidotter-page-shell__header\"><span>H</span></div><main class=\"eidotter-page-shell__content\"><header class=\"eidotter-page-shell__intro\"><div class=\"eidotter-page-shell__eyebrow\">E</div><h1 class=\"eidotter-page-shell__title\">T</h1><p class=\"eidotter-page-shell__lead\">L</p><div class=\"eidotter-page-shell__meta\"><b>m</b></div><nav class=\"eidotter-page-shell__toc\" aria-label=\"On this page\"><ul class=\"eidotter-page-shell__toc-list\"><li><a class=\"eidotter-page-shell__toc-link\" href=\"#a\">A</a></li></ul></nav></header><p>body</p></main><div class=\"eidotter-page-shell__footer\"><span>F</span></div></div></div>",
  ],
  [
    'maxWidth, contentAs div, contentId, className, style',
    { maxWidth: '720px', contentAs: 'div', contentId: 'content', className: 'c', style: { color: 'red' }, children: <p>x</p> },
    "<div class=\"eidotter-page-shell c\" style=\"color:red;--eidotter-page-shell-max:720px\"><div class=\"eidotter-page-shell__column\"><div id=\"content\" tabindex=\"-1\" class=\"eidotter-page-shell__content\"><p>x</p></div></div></div>",
  ],
  ['empty', {}, "<div class=\"eidotter-page-shell\"><div class=\"eidotter-page-shell__column\"><main class=\"eidotter-page-shell__content\"></main></div></div>"],
];

describe('PageShell: 0.47.1 markup unchanged', () => {
  for (const [name, props, markup] of MARKUP_0_47_1) {
    it(name, () => {
      expect(html(<PageShell {...props} />)).toBe(markup);
    });
  }
  it('chrome="default" and chromeWidth="column" (the defaults) add nothing', () => {
    const [, props, markup] = MARKUP_0_47_1[0];
    expect(html(<PageShell {...props} chrome="default" chromeWidth="column" />)).toBe(markup);
  });
});

describe('PageShell: no width cap by default', () => {
  it('sets no max width inline without maxWidth', () => {
    const out = html(<PageShell><p>x</p></PageShell>);
    expect(out).not.toContain('style=');
    expect(out).not.toContain('--eidotter-page-shell-max');
  });
  it('the column falls back to none, and no 1200px is left in the CSS', () => {
    expect(css).toMatch(/\.eidotter-page-shell__column \{[^}]*max-width: var\(--eidotter-page-shell-max, none\);/);
    // Declarations only: the comments still tell the history.
    expect(css.replace(/\/\*[^]*?\*\//g, '')).not.toMatch(/1200px/);
  });
  it('maxWidth="text" is the 45rem measure; a length passes through', () => {
    expect(html(<PageShell maxWidth="text" />)).toContain('style="--eidotter-page-shell-max:45rem"');
    expect(html(<PageShell maxWidth=" 60rem " />)).toContain('style="--eidotter-page-shell-max:60rem"');
  });
});

describe('PageShell: landmarks', () => {
  it('content is the main landmark by default, a div on request', () => {
    expect(html(<PageShell><p>x</p></PageShell>)).toContain('<main class="eidotter-page-shell__content"><p>x</p></main>');
    expect(html(<PageShell contentAs="div"><p>x</p></PageShell>)).not.toContain('<main');
  });
  it('the intro title is the h1 and the TOC a named nav', () => {
    const out = html(<PageShell intro={{ title: 'T', toc: [{ href: '#a', label: 'A' }] }} />);
    expect(out).toContain('<h1 class="eidotter-page-shell__title">T</h1>');
    expect(out).toContain('<nav class="eidotter-page-shell__toc" aria-label="On this page">');
  });
  it('a Header in the header slot stays a banner before main', () => {
    const out = html(<PageShell chromeWidth="full" header={<header>H</header>}><p>x</p></PageShell>);
    expect(out.indexOf('<header>H</header>')).toBeLessThan(out.indexOf('<main'));
  });
});

describe('PageShell: chrome="none"', () => {
  it('renders no header or footer, keeps main', () => {
    const out = html(<PageShell chrome="none" header={<span>H</span>} footer={<span>F</span>}><p>x</p></PageShell>);
    expect(out).toBe(
      '<div class="eidotter-page-shell eidotter-page-shell--bare"><div class="eidotter-page-shell__column">' +
        '<main class="eidotter-page-shell__content"><p>x</p></main></div></div>',
    );
  });
});

describe('PageShell: chromeWidth="full"', () => {
  const page = (props: Partial<PageShellProps> = {}) =>
    html(<PageShell chromeWidth="full" header={<span>H</span>} footer={<span>F</span>} {...props}><p>x</p></PageShell>);

  it('header band, shell, footer band, in that order', () => {
    expect(page()).toBe(
      '<div class="eidotter-page-shell-frame">' +
        '<div class="eidotter-page-shell__band eidotter-page-shell__band--header" style="--eidotter-header-max:none"><span>H</span></div>' +
        '<div class="eidotter-page-shell eidotter-page-shell--banded"><div class="eidotter-page-shell__column">' +
        '<main class="eidotter-page-shell__content"><p>x</p></main></div></div>' +
        '<div class="eidotter-page-shell__band eidotter-page-shell__band--footer"><span>F</span></div></div>',
    );
  });
  it('hands a cap to the header band once', () => {
    const out = page({ maxWidth: '960px' });
    expect(out).toContain(
      '<div class="eidotter-page-shell__band eidotter-page-shell__band--header eidotter-page-shell__band--capped" ' +
        'style="--eidotter-header-max:960px;--eidotter-page-shell-max:960px">',
    );
    expect(out).toContain('<div class="eidotter-page-shell eidotter-page-shell--banded" style="--eidotter-page-shell-max:960px">');
  });
});

describe('PageShell: keyboard order', () => {
  const order = (out: string) => [...out.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const header = <a href="#brand">brand</a>;
  const footer = <a href="#imprint">imprint</a>;
  const intro = { title: 'T', toc: [{ href: '#one', label: 'One' }] };

  it('column: header, intro TOC, content, footer', () => {
    expect(order(html(<PageShell header={header} intro={intro} footer={footer}><a href="#body">b</a></PageShell>))).toEqual([
      '#brand', '#one', '#body', '#imprint',
    ]);
  });
  it('full-width bands keep the same order', () => {
    expect(
      order(html(<PageShell chromeWidth="full" header={header} intro={intro} footer={footer}><a href="#body">b</a></PageShell>)),
    ).toEqual(['#brand', '#one', '#body', '#imprint']);
  });
  it('contentId makes the content a skip-link target', () => {
    expect(html(<PageShell contentId="content" />)).toContain('<main id="content" tabindex="-1" class="eidotter-page-shell__content">');
  });
});
