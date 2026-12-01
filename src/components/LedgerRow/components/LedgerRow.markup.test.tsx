/**
 * @jest-environment node
 */
import React from 'react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import type { NavLinkProps } from '../../Nav';
import { Badge } from '../../Badge';
import { LedgerRow } from './LedgerRow';

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

/** Every interactive element opened while another one is still open, as "outer>inner". */
function nestedInteractive(markup: string): string[] {
  const interactive = new Set(['a', 'button']);
  const stack: string[] = [];
  const found: string[] = [];
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)[^>]*?(\/?)>/g)) {
    const [, closing, rawTag, selfClosing] = m;
    const tag = rawTag.toLowerCase();
    if (closing) {
      const i = stack.lastIndexOf(tag);
      if (i >= 0) stack.splice(i);
      continue;
    }
    if (interactive.has(tag)) {
      const open = stack.filter((t) => interactive.has(t));
      if (open.length) found.push(`${open[open.length - 1]}>${tag}`);
    }
    if (!selfClosing && !VOID.has(tag)) stack.push(tag);
  }
  return found;
}

const count = (markup: string, re: RegExp) => (markup.match(re) ?? []).length;

/*
 * The eiDotter 0.47.1 markup of a static LedgerRow, rendered by 0.47.1
 * itself. The guarantee "no new props = the 0.47.1 markup" is these
 * strings. Badge and CopyButton markup is 0.47.1 as well.
 */
const ROW = 'eidotter-ledger-row flex items-center gap-3 py-2 border-b border-dos-border-disabled';
const LEFT = '<div class="flex-1 min-w-0"><div class="font-dos text-dos-text-base text-dos-text-primary">Rent</div>';
const RIGHT = '<div class="flex items-center gap-1 shrink-0"><span class="font-dos text-dos-text-base text-dos-text-accent tabular-nums">';
const MARKUP_0_47_1 = {
  plain: `<div class="${ROW}">${LEFT}</div>${RIGHT}€950.00</span></div></div>`,
  noteAndCopy:
    `<div class="${ROW}">${LEFT}<p class="font-dos text-dos-text-base text-dos-text-muted mt-0.5">1 booking</p></div>` +
    `${RIGHT}€950.00</span><button type="button" title="Copy to clipboard" aria-label="Copy to clipboard" ` +
    'class="eidotter-copy-button font-dos text-dos-text-base px-1 text-dos-link hover:text-dos-link-hover cursor-pointer">[cp]</button></div></div>',
  trailingPendingClass:
    `<div class="${ROW} opacity-50 x">${LEFT}</div>${RIGHT}€950.00</span>` +
    '<span class="inline-flex items-center justify-center font-dos leading-none whitespace-nowrap select-none uppercase tracking-wider rounded-dos-sm eidotter-badge text-dos-text-base px-2.5 py-1 min-h-7 gap-1.5 eidotter-badge--success" data-variant="success"><span class="eidotter-badge__content">DB</span></span></div></div>',
  valueOne: `<div class="${ROW}">${LEFT}</div>${RIGHT}1</span></div></div>`,
};

describe('LedgerRow', () => {
  it('static mode renders exactly the 0.47.1 markup', () => {
    expect(html(<LedgerRow label="Rent" value="€950.00" />)).toBe(MARKUP_0_47_1.plain);
    expect(html(<LedgerRow label="Rent" note="1 booking" value="€950.00" copyValue="950.00" />)).toBe(
      MARKUP_0_47_1.noteAndCopy,
    );
    expect(
      html(
        <LedgerRow
          label="Rent"
          value="€950.00"
          trailing={<Badge variant="success">DB</Badge>}
          pending
          className="x"
        />,
      ),
    ).toBe(MARKUP_0_47_1.trailingPendingClass);
    // reserveCue={false} is the same as leaving it out.
    expect(html(<LedgerRow label="Rent" value="€950.00" reserveCue={false} />)).toBe(MARKUP_0_47_1.plain);
  });

  it('link mode renders one <a> with the href, no button', () => {
    const m = html(<LedgerRow href="/categories/rent" label="Rent" value="€950.00" />);
    expect(count(m, /<a\b/g)).toBe(1);
    expect(m).toContain('href="/categories/rent"');
    expect(m).not.toContain('<button');
    expect(m).toContain('eidotter-ledger-row__target');
  });

  it('press mode renders one <button>, no <a>', () => {
    const m = html(<LedgerRow onPress={() => {}} label="Rent" value="€950.00" />);
    expect(count(m, /<button\b/g)).toBe(1);
    expect(m).not.toMatch(/<a\b/);
    expect(m).toContain('type="button"');
  });

  it('passes the href through a linkComponent', () => {
    const RouterLink = ({ href, className, children }: NavLinkProps) => (
      <a href={href} className={className} data-router="yes">
        {children}
      </a>
    );
    const m = html(<LedgerRow href="/categories/rent" linkComponent={RouterLink} label="Rent" value="1" />);
    expect(m).toContain('data-router="yes"');
    expect(m).toContain('href="/categories/rent"');
  });

  it('external links open in a new tab safely and end in ↗', () => {
    const m = html(<LedgerRow href="https://example.com" external label="Bank" value="1" />);
    expect(m).toContain('target="_blank"');
    expect(m).toContain('rel="noopener noreferrer"');
    expect(m).toContain('(opens in a new tab)');
    expect(m).toContain('↗');
  });

  it('an unsafe href falls back to the static row', () => {
    // eslint-disable-next-line no-script-url
    const m = html(<LedgerRow href="javascript:alert(1)" label="Rent" value="1" />);
    expect(m).toBe(MARKUP_0_47_1.valueOne);
  });

  it('nests no button in a link and no link in a button, with a copy button and trailing', () => {
    const trailing = (
      <>
        <a href="/doc">doc</a>
        <button type="button">toggle</button>
      </>
    );
    const link = html(
      <LedgerRow href="/categories/rent" label="Rent" value="1" copyValue="1" trailing={trailing} />,
    );
    const press = html(
      <LedgerRow onPress={() => {}} label="Rent" value="1" copyValue="1" trailing={trailing} />,
    );
    expect(count(link, /<a\b/g)).toBe(2);
    expect(count(link, /<button\b/g)).toBe(2);
    expect(count(press, /<button\b/g)).toBe(3);
    expect(nestedInteractive(link)).toEqual([]);
    expect(nestedInteractive(press)).toEqual([]);
    // The checker does find nesting when it is there.
    expect(nestedInteractive('<a href="#"><span><button>x</button></span></a>')).toEqual(['a>button']);
  });

  it('interactive rows carry the cue, hidden from screen readers, and describe note and value', () => {
    const m = html(<LedgerRow href="/x" label="Rent" note="1 booking" value="€950.00" />);
    expect(m).toMatch(/<span class="eidotter-ledger-row__cue" aria-hidden="true">›<\/span>/);
    const describedBy = m.match(/aria-describedby="([^"]+)"/)?.[1].split(' ') ?? [];
    expect(describedBy).toHaveLength(2);
    for (const id of describedBy) expect(m).toContain(`id="${id}"`);
  });

  it('static rows carry no cue and no interactive class', () => {
    const m = html(<LedgerRow label="Rent" value="1" />);
    expect(m).not.toContain('eidotter-ledger-row--');
    expect(m).not.toContain('eidotter-ledger-row__');
    expect(m).not.toContain('›');
  });

  it('reserveCue: a static row keeps an invisible, hidden cue at the end and stays static', () => {
    const m = html(<LedgerRow label="Rent" value="€950.00" copyValue="950.00" reserveCue />);
    expect(m).toMatch(/^<div class="eidotter-ledger-row [^"]*eidotter-ledger-row--reserve-cue[^"]*">/);
    expect(m).toMatch(
      /\[cp\]<\/button><span class="eidotter-ledger-row__cue eidotter-ledger-row__cue--reserved" aria-hidden="true">›<\/span><\/div><\/div>$/,
    );
    expect(m).not.toContain('eidotter-ledger-row--interactive');
    expect(m).not.toMatch(/<a\b/);
    expect(count(m, /<button\b/g)).toBe(1);
  });

  it('reserveCue does nothing on an interactive row', () => {
    expect(html(<LedgerRow href="/x" label="Rent" value="1" reserveCue />)).toBe(
      html(<LedgerRow href="/x" label="Rent" value="1" />),
    );
  });
});

// Type-level checks (run by the type checker, not at runtime).
// @ts-expect-error href and onPress together is a type error.
export const bothModes = <LedgerRow href="/x" onPress={() => {}} label="a" value="b" />;
// @ts-expect-error external without href is a type error.
export const externalWithoutHref = <LedgerRow external label="a" value="b" />;

// The row keeps its inverted hover while the pointer is on the copy button:
// hover is the row's own :hover, and the copy button under the pointer
// inverts against the row.
describe('LedgerRow.css: hover holds over the copy button', () => {
  const css = readFileSync(resolve(__dirname, 'LedgerRow.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));

  it('the fill rule matches the row on :hover, not only its target', () => {
    const fill = rules.find((r) => /background-color:\s*var\(--eidotter-ledger-row-fill\)/.test(r.body));
    expect(fill).toBeDefined();
    expect(fill!.sel.split(',').map((s) => s.trim())).toContain('.eidotter-ledger-row--interactive:hover');
    expect(css).not.toMatch(/__target:hover/);
  });

  it('the hovered copy button on a hovered row takes the row ink as fill and the row fill as text', () => {
    const r = rules.find((x) => x.sel === '.eidotter-ledger-row--interactive:hover .eidotter-copy-button:hover');
    expect(r).toBeDefined();
    expect(r!.body).toContain('background-color: var(--color-semantic-text-on-brand)');
    expect(r!.body).toMatch(/color: var\(--eidotter-ledger-row-fill/);
  });
});
