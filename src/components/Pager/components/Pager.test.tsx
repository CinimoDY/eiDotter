/**
 * @jest-environment node
 */
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { NavLinkProps } from '../../Nav';
import { Pager } from './Pager';

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

/** The opening tag of the end with the given modifier, e.g. "next". */
const endTag = (markup: string, name: string) =>
  markup.match(new RegExp(`<[a-z]+[^>]*class="[^"]*eidotter-pager__end--${name}\\b[^"]*"[^>]*>`))?.[0] ?? '';

describe('Pager', () => {
  it('a disabled end renders no href, aria-disabled, stays focusable', () => {
    const m = html(<Pager previous={{ href: '/p/1' }} position="2 / 2" />);
    const next = endTag(m, 'next');
    expect(next).not.toBe('');
    expect(next).not.toContain('href=');
    expect(next).toContain('aria-disabled="true"');
    expect(next).toContain('tabindex="0"');
    expect(next).toContain('role="link"');
    expect(next).toContain('eidotter-pager__end--disabled');
  });

  it('a disabled end borrows button semantics when the other end is a press', () => {
    const m = html(<Pager previous={{ onPress: () => {} }} />);
    const next = endTag(m, 'next');
    expect(next).toMatch(/^<button/);
    expect(next).toContain('aria-disabled="true"');
    expect(next).not.toContain(' disabled=""');
  });

  it('the disabled reason is the accessible description', () => {
    const m = html(<Pager previous={{ href: '/p/1' }} disabledReason={{ next: 'No future months.' }} />);
    const id = endTag(m, 'next').match(/aria-describedby="([^"]+)"/)?.[1];
    expect(id).toBeTruthy();
    expect(m).toContain(`id="${id}" class="eidotter-pager__reason">No future months.</span>`);
  });

  it('no description without a reason', () => {
    expect(endTag(html(<Pager />), 'next')).not.toContain('aria-describedby');
  });

  it('enabled ends are links with rel or buttons', () => {
    const m = html(<Pager previous={{ href: '/p/1' }} next={{ onPress: () => {} }} />);
    expect(endTag(m, 'previous')).toMatch(/^<a /);
    expect(endTag(m, 'previous')).toContain('href="/p/1"');
    expect(endTag(m, 'previous')).toContain('rel="prev"');
    expect(endTag(m, 'next')).toMatch(/^<button/);
    expect(endTag(m, 'next')).not.toContain('aria-disabled');
  });

  it('an unsafe href renders a disabled end', () => {
    // eslint-disable-next-line no-script-url
    const m = html(<Pager next={{ href: 'javascript:alert(1)' }} />);
    expect(m).not.toContain('javascript:');
    expect(endTag(m, 'next')).toContain('aria-disabled="true"');
  });

  it('passes the href through a linkComponent', () => {
    const RouterLink = ({ href, className, children }: NavLinkProps) => (
      <a href={href} className={className} data-router="yes">
        {children}
      </a>
    );
    const m = html(<Pager linkComponent={RouterLink} next={{ href: '/p/3' }} />);
    expect(endTag(m, 'next')).toContain('data-router="yes"');
    expect(endTag(m, 'next')).toContain('href="/p/3"');
  });

  it('default text labels, glyphs hidden', () => {
    const m = html(<Pager previous={{ href: '/a' }} next={{ href: '/b' }} />);
    expect(m).toContain('<span class="eidotter-pager__text">Previous</span>');
    expect(m).toContain('<span class="eidotter-pager__text">Next</span>');
    expect(m).toContain('<span class="eidotter-pager__glyph" aria-hidden="true">‹</span>');
    expect(m).toContain('<span class="eidotter-pager__glyph" aria-hidden="true">›</span>');
    expect(m).not.toContain('First');
  });

  it('labels override the defaults; an end label overrides both', () => {
    const m = html(
      <Pager
        labels={{ previous: 'Zurück', next: 'Weiter' }}
        previous={{ href: '/a' }}
        next={{ href: '/b', label: 'Versicherung' }}
      />,
    );
    expect(m).toContain('>Zurück</span>');
    expect(m).toContain('>Versicherung</span>');
    expect(m).not.toContain('Weiter');
  });

  it('first and last only with showFirstLast', () => {
    const m = html(<Pager showFirstLast first={{ href: '/1' }} />);
    expect(m).toContain('>First</span>');
    expect(m).toContain('>Last</span>');
    expect(endTag(m, 'last')).toContain('aria-disabled="true"');
  });

  it('the nav landmark has a label, defaulting to "Pagination"', () => {
    expect(html(<Pager />)).toMatch(/^<nav aria-label="Pagination" class="eidotter-pager">/);
    expect(html(<Pager label="Monat" compact />)).toMatch(
      /^<nav aria-label="Monat" class="eidotter-pager eidotter-pager--compact">/,
    );
  });

  it('the layout-stable classes are on the end in both states', () => {
    const enabled = html(<Pager next={{ href: '/b' }} />);
    const disabled = html(<Pager />);
    for (const m of [enabled, disabled]) {
      const tag = endTag(m, 'next');
      expect(tag).toContain('eidotter-pager__end ');
      expect(m).toMatch(/<span class="eidotter-pager__slot"><[a-z]+[^>]*eidotter-pager__end--next/);
    }
  });

  it('the position is a polite live region', () => {
    expect(html(<Pager position="March 2026" />)).toContain(
      '<div class="eidotter-pager__position" aria-live="polite">March 2026</div>',
    );
  });
});

// Type-level check (run by the temporary tsconfig, not by vitest).
// @ts-expect-error an end cannot be both a link and a press.
export const bothOnOneEnd = <Pager next={{ href: '/b', onPress: () => {} }} />;
