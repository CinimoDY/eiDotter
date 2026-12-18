import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stat } from '../../Stat';
import { LedgerRow } from '../../LedgerRow';
import { Button } from '../../Button';
import { componentRegistry } from '@/components/registry';
import { Amount, AmountMaskProvider, useAmountMask } from './Amount';
import { formatAmount, formatAmountMasked } from './formatAmount';
// Story layout (panes, notes); not part of the component.
import '../../../fixtures/storyLayout.css';

// Invented round numbers only. No real financial data.
const values = [1234.5, -89, 0, 1000000];

/** The input number as a row label, with the same true minus sign. */
const inputLabel = (v: number) => formatAmount(v, { grouping: false });

const rowLabel: React.CSSProperties = {
  color: 'var(--color-semantic-text-muted)',
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
};

const stackStyle: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-3, 12px)' };

const textStyle: React.CSSProperties = {
  color: 'var(--color-semantic-text-primary)',
  fontFamily: 'var(--typography-font-family-primary), var(--typography-font-family-fallback)',
};

// Label left, amount right, one line at any width: amounts are read in columns.
const rowStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto',
  alignItems: 'baseline',
  gap: 'var(--spacing-3, 12px)',
  maxWidth: '24rem',
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={rowStyle}>
      <span style={rowLabel}>{label}</span>
      {children}
    </div>
  );
}

/**
 * `align="end"`: the pane holds one numeric column, so its title is that
 * column's header and sits on the same right edge as the amounts (a numeric
 * column's header aligns with its column).
 */
function Pane({ title, align, children }: { title: string; align?: 'end'; children: React.ReactNode }) {
  return (
    <section className="story-pane" aria-label={title}>
      <p className="story-pane__label" data-align={align} style={align === 'end' ? { textAlign: 'end' } : undefined}>
        <b>{title}</b>
      </p>
      <div className="story-pane__body" style={stackStyle}>
        {children}
      </div>
    </section>
  );
}

const meta = {
  id: 'components-amount',
  title: 'Content/Amount',
  component: Amount,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['Amount'],
    docs: {
      description: {
        component:
          'An inline amount in tabular figures that never wraps, ' +
          'plus `formatAmount` for places that take text (Stat `value`, LedgerRow `value`, aria-labels). ' +
          'Negatives use the true minus sign U+2212; unknown values show `--`; zero never gets a sign. ' +
          '`display="magnitude"` drops the sign for pages whose rule is "totals are positive". ' +
          '`tone="sign"` colours negatives with the error text role and positives with the success role; the sign ' +
          'is always in the text, so under pure-amber (amber-mono) it still reads. Masking (one app-level switch, ' +
          '`AmountMaskProvider`) shows a fixed run of bullets and keeps the value out of the DOM. ' +
          '`formatAmount` follows the conventions of `formatValue` (placeholder, minus sign) and adds currency. ' +
          'In a column, amounts align right, and so does the column\'s header (the € or currency label): ' +
          'its right edge sits on the amounts\' right edge (see "Tabular column"). ' +
          'All numbers are invented.',
      },
    },
  },
  args: { value: 1234.5, currency: 'EUR', locale: 'en' },
  argTypes: {
    value: { control: 'number' },
    display: { control: 'inline-radio', options: ['signed', 'magnitude'] },
    tone: { control: 'inline-radio', options: ['none', 'sign'] },
  },
} satisfies Meta<typeof Amount>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Locales: Story = {
  name: 'de-DE and en, EUR',
  render: () => (
    <div className="story-panes">
      <Pane title="de-DE · EUR">
        {values.map((v) => (
          <Row key={v} label={inputLabel(v)}>
            <Amount value={v} currency="EUR" locale="de-DE" />
          </Row>
        ))}
      </Pane>
      <Pane title="en · EUR">
        {values.map((v) => (
          <Row key={v} label={inputLabel(v)}>
            <Amount value={v} currency="EUR" locale="en" />
          </Row>
        ))}
      </Pane>
    </div>
  ),
};

export const SignedVsMagnitude: Story = {
  name: 'Signed vs magnitude',
  render: () => (
    <div className="story-panes">
      <Pane title='display="signed" signed'>
        {values.map((v) => (
          <Row key={v} label={inputLabel(v)}>
            <Amount value={v} currency="EUR" signed />
          </Row>
        ))}
      </Pane>
      <Pane title='display="magnitude"'>
        {values.map((v) => (
          <Row key={v} label={inputLabel(v)}>
            <Amount value={v} currency="EUR" display="magnitude" />
          </Row>
        ))}
      </Pane>
    </div>
  ),
};

export const ToneSign: Story = {
  name: 'tone="sign"',
  render: () => (
    <div style={{ ...stackStyle, ...textStyle }}>
      <Row label="negative">
        <Amount value={-89} currency="EUR" tone="sign" />
      </Row>
      <Row label="zero">
        <Amount value={0} currency="EUR" tone="sign" signed />
      </Row>
      <Row label="positive">
        <Amount value={1234.5} currency="EUR" tone="sign" signed />
      </Row>
      <Row label="magnitude">
        <Amount value={-89} currency="EUR" tone="sign" display="magnitude" />
      </Row>
      <p className="story-note">
        The last row has tone="sign" with display="magnitude": no colour, because the sign is gone and colour must
        not carry meaning alone. Switch the theme to pure-amber to see both tones fall back to amber while the
        signs still read.
      </p>
    </div>
  ),
};

export const Unknown: Story = {
  name: 'Unknown value',
  render: () => (
    <div style={{ ...stackStyle, ...textStyle }}>
      <Row label="null">
        <Amount value={null} currency="EUR" />
      </Row>
      <Row label="undefined">
        <Amount value={undefined} currency="EUR" />
      </Row>
      <Row label="NaN">
        <Amount value={NaN} currency="EUR" tone="sign" />
      </Row>
    </div>
  ),
};

function MaskStatus() {
  const masked = useAmountMask();
  return <span style={rowLabel}>provider: {masked ? 'masked' : 'shown'}</span>;
}

function MaskedDemo() {
  const [masked, setMasked] = useState(true);
  return (
    <div style={{ ...stackStyle, gap: 'var(--spacing-6, 24px)', ...textStyle }}>
      <Pane title="via the masked prop">
        <Row label="short value">
          <Amount value={10} currency="EUR" masked />
        </Row>
        <Row label="long value">
          <Amount value={1000000} currency="EUR" masked />
        </Row>
      </Pane>
      <Pane title="via AmountMaskProvider">
        <div className="story-row">
          <Button variant="secondary" size="sm" onPress={() => setMasked((m) => !m)}>
            {masked ? 'Show amounts' : 'Hide amounts'}
          </Button>
        </div>
        <AmountMaskProvider masked={masked}>
          <MaskStatus />
          {values.map((v) => (
            <Row key={v} label={masked ? 'row' : inputLabel(v)}>
              <Amount value={v} currency="EUR" tone="sign" signed />
            </Row>
          ))}
          <Row label="opts out">
            <Amount value={-89} currency="EUR" masked={false} />
          </Row>
        </AmountMaskProvider>
      </Pane>
      <p className="story-note">
        Masked amounts are a fixed {formatAmountMasked().length} bullets whatever the value, with
        aria-label="Amount hidden" (set it with `maskedLabel` on the Amount or once on the provider) and no title or data attribute. The last row sets masked=false, which overrides the provider.
      </p>
    </div>
  );
}

export const Masked: Story = {
  name: 'Masked (prop and provider)',
  render: () => <MaskedDemo />,
};

export const InStatAndLedgerRow: Story = {
  name: 'String form in Stat and LedgerRow',
  render: () => (
    <div style={{ ...stackStyle, gap: 'var(--spacing-6, 24px)' }}>
      <div className="story-grid-3">
        <Stat label="Balance" value={formatAmount(1234.5, { currency: 'EUR', locale: 'de-DE' })} />
        <Stat label="Spent" value={formatAmount(-89, { currency: 'EUR', locale: 'de-DE', display: 'magnitude' })} />
        <Stat label="Hidden" value={formatAmountMasked()} />
      </div>
      <div style={{ maxWidth: '36rem' }}>
        <LedgerRow label="Opening" value={formatAmount(1000000, { currency: 'EUR', locale: 'de-DE' })} />
        <LedgerRow
          label="Out"
          note="signed, U+2212"
          value={formatAmount(-89, { currency: 'EUR', locale: 'de-DE' })}
          copyValue={(-89).toFixed(2)}
        />
        <LedgerRow label="In" value={formatAmount(1234.5, { currency: 'EUR', locale: 'de-DE', signed: true })} />
        <LedgerRow label="Unknown" value={formatAmount(null, { currency: 'EUR' })} />
        <LedgerRow label="Node, not string" value={<Amount value={-89} currency="EUR" locale="de-DE" tone="sign" />} />
      </div>
    </div>
  ),
};

const column = [1234.5, -89, 0, 1000000, 10, -1000];

export const TabularColumn: Story = {
  name: 'Tabular column',
  render: () => (
    <div className="story-panes">
      <Pane title="en · EUR, right-aligned" align="end">
        <div style={{ display: 'grid', justifyItems: 'end', ...textStyle }}>
          {column.map((v) => (
            <Amount key={v} value={v} currency="EUR" signed />
          ))}
        </div>
      </Pane>
      <Pane title="de-DE · EUR, right-aligned" align="end">
        <div style={{ display: 'grid', justifyItems: 'end', ...textStyle }}>
          {column.map((v) => (
            <Amount key={v} value={v} currency="EUR" locale="de-DE" signed />
          ))}
        </div>
      </Pane>
    </div>
  ),
};
