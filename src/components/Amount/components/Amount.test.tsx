/**
 * @jest-environment node
 */
import React from 'react';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { renderToStaticMarkup } from 'react-dom/server';
import { Amount, AmountMaskProvider } from './Amount';

const html = (el: React.ReactElement) => renderToStaticMarkup(el);

describe('Amount', () => {
  it('renders the formatted text in a span', () => {
    expect(html(<Amount value={1234.5} currency="EUR" />)).toBe(
      '<span class="eidotter-amount">€1,234.50</span>',
    );
  });

  it('tone="sign" colours negatives and positives, not zero', () => {
    expect(html(<Amount value={-89} tone="sign" />)).toContain('text-dos-text-error');
    expect(html(<Amount value={89} tone="sign" />)).toContain('text-dos-text-success');
    expect(html(<Amount value={0} tone="sign" />)).not.toMatch(/text-dos-text-(error|success)/);
    expect(html(<Amount value={-0.001} currency="EUR" tone="sign" />)).not.toMatch(/text-dos-text-/);
    expect(html(<Amount value={null} tone="sign" />)).not.toMatch(/text-dos-text-/);
  });

  it('tone has no effect with display="magnitude"', () => {
    expect(html(<Amount value={-89} tone="sign" display="magnitude" />)).toBe(
      '<span class="eidotter-amount">89</span>',
    );
  });

  it('forwards span props', () => {
    expect(html(<Amount value={1} id="a" data-x="y" />)).toContain('id="a"');
  });

  describe('masking', () => {
    const value = 987654.32;

    const assertHidden = (markup: string) => {
      expect(markup).toContain('aria-label="Amount hidden"');
      expect(markup).toContain('••••');
      // No digits of the real value anywhere: text, title or data attributes.
      expect(markup).not.toMatch(/[0-9]/);
      expect(markup).not.toContain('text-dos-text-');
    };

    it('masks via the prop', () => {
      assertHidden(html(<Amount value={value} currency="EUR" tone="sign" masked />));
    });

    it('masks via the provider', () => {
      assertHidden(
        html(
          <AmountMaskProvider masked>
            <Amount value={value} currency="EUR" tone="sign" />
          </AmountMaskProvider>,
        ),
      );
    });

    it('a prop of false overrides the provider', () => {
      const markup = html(
        <AmountMaskProvider masked>
          <Amount value={1000} masked={false} />
        </AmountMaskProvider>,
      );
      expect(markup).toContain('1,000');
    });

    it('the accessible name: prop, then provider, then "Amount hidden"', () => {
      expect(html(<Amount value={1} masked />)).toContain('aria-label="Amount hidden"');
      expect(html(<Amount value={1} masked maskedLabel="Betrag verborgen" />)).toContain('aria-label="Betrag verborgen"');
      const viaProvider = html(
        <AmountMaskProvider masked maskedLabel="Betrag verborgen">
          <Amount value={1} />
          <Amount value={2} maskedLabel="Saldo verborgen" />
        </AmountMaskProvider>,
      );
      expect(viaProvider).toContain('aria-label="Betrag verborgen"');
      expect(viaProvider).toContain('aria-label="Saldo verborgen"');
      expect(viaProvider).not.toMatch(/[0-9]/);
    });

    it('uses the same bullets for short and long values', () => {
      expect(html(<Amount value={1} masked />)).toBe(html(<Amount value={1000000} masked />));
    });
  });
});

// The "Tabular column" story once left-aligned the column header (the €
// label) over right-aligned amounts. A numeric column's header aligns with
// its column.
describe('Amount stories: Tabular column header', () => {
  // Read as text: importing the stories module pulls in the registry and
  // Storybook, which is slow and not needed for this check.
  const src = readFileSync(resolve(__dirname, 'Amount.stories.tsx'), 'utf8');

  it('each column header in "Tabular column" is right-aligned, like its amounts', () => {
    const story = src.slice(src.indexOf('export const TabularColumn'));
    const panes = [...story.matchAll(/<Pane title="[^"]*EUR[^"]*"([^>]*)>/g)];
    expect(panes).toHaveLength(2);
    for (const m of panes) expect(m[1]).toContain('align="end"');
    expect(story.match(/justifyItems: 'end'/g)).toHaveLength(2);
  });

  it('Pane renders align="end" as a right-aligned header', () => {
    expect(src).toMatch(/style=\{align === 'end' \? \{ textAlign: 'end' \} : undefined\}/);
  });
});
