import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { LedgerRow } from './LedgerRow';
import { Badge } from '../../Badge';
import { Amount } from '../../Amount';
import type { NavLinkProps } from '../../Nav';
// Story helper (fixed-width frame); it also loads the note style.
import { Frame } from '../../../fixtures/storyLayout';
import './LedgerRow.demo.css';

const meta = {
  id: 'components-ledgerrow',
  title: 'Content/LedgerRow',
  component: LedgerRow,
  parameters: {
    layout: 'padded',
    backgrounds: {
      default: 'dos',
      values: [{ name: 'dos', value: '#000000' }],
    },
    docs: {
      description: {
        component:
          'A label and note on the left, a ' +
          'right-aligned value, an optional copy button and a `trailing` slot. `href` (with `external` and ' +
          '`linkComponent`) makes the whole row one link; `onPress` makes it one button; neither keeps the static ' +
          'row exactly as in 0.47. Both at once is a type error. The label is the target and its `::after` covers ' +
          'the row, so the copy button and `trailing` stay siblings above it: no button inside a link. An ' +
          'interactive row inverts on hover and focus, shows a focus ring and ends in `›` (`↗` for external). At ' +
          '640px and below, or on a coarse pointer, it is at least 44px tall. In a list that mixes static and ' +
          'interactive rows, give the static rows `reserveCue` so every value lines up.',
      },
    },
  },
  // The props are a union (static | link | press), which the docgen reads as
  // label and value only; the rest are listed here so the table stays whole.
  argTypes: {
    note: { control: 'text', description: 'Optional secondary note under the label.', table: { type: { summary: 'ReactNode' } } },
    copyValue: { control: 'text', description: 'When set, renders a CopyButton that copies this raw string.', table: { type: { summary: 'string' } } },
    trailing: { control: false, description: 'Optional trailing content (badges, links, toggles) right of the value.', table: { type: { summary: 'ReactNode' } } },
    pending: { control: 'boolean', description: 'Dim the row while a mutation is in flight.', table: { type: { summary: 'boolean' } } },
    className: { control: 'text', description: 'Additional CSS class name.', table: { type: { summary: 'string' } } },
    reserveCue: { control: 'boolean', description: 'Static rows only: keep an invisible copy of the link cue so the value lines up with link and press rows in the same list.', table: { type: { summary: 'boolean' } } },
    href: { control: 'text', description: 'Makes the whole row one link. Unsafe hrefs fall back to the static row.', table: { type: { summary: 'string' } } },
    external: { control: 'boolean', description: 'With href: opens in a new tab with rel="noopener noreferrer"; always a plain anchor.', table: { type: { summary: 'boolean' } } },
    linkComponent: { control: false, description: 'With href: a router link for internal hrefs.', table: { type: { summary: 'NavLinkComponent' } } },
    // onPress (one button for the whole row) is left out on purpose: the
    // preview's actions.argTypesRegex would fill it with an action and turn
    // every args story into a press row. See the "Static, link, press" story.
  },
  tags: ['autodocs'],
} satisfies Meta<typeof LedgerRow>;

export default meta;
type Story = StoryObj<typeof LedgerRow>;

export const Default: Story = {
  args: { label: 'Travel expenses', value: '€1.234,56' },
};

export const WithNote: Story = {
  args: { label: 'Office supplies', note: '3 receipts attached', value: '€89,90' },
};

export const WithCopy: Story = {
  args: { label: 'Net total', value: '€12.500,00', copyValue: '12500,00' },
};

export const WithTrailing: Story = {
  args: {
    label: 'Insurance',
    note: 'Verified against bank statement',
    value: '€480,00',
    copyValue: '480,00',
    // Domain chrome (verify state, source tags) composes via `trailing`.
    trailing: <Badge variant="success">DB</Badge>,
  },
};

export const Pending: Story = {
  args: { label: 'Saving…', value: '€0,00', pending: true },
};

// ---------------------------------------------------------------------------
// Link and press modes
// ---------------------------------------------------------------------------

// Invented categories and round numbers only. No real financial data.
const categories = [
  { id: 'groceries', label: 'Groceries', note: '14 bookings', value: '€412.00', copy: '412.00' },
  { id: 'rent', label: 'Rent', note: '1 booking', value: '€950.00', copy: '950.00' },
  { id: 'transport', label: 'Transport', note: '6 bookings', value: '€88.50', copy: '88.50' },
  { id: 'insurance', label: 'Insurance', note: '2 bookings', value: '€120.00', copy: '120.00' },
  { id: 'phone', label: 'Phone and internet', note: '2 bookings', value: '€55.00', copy: '55.00' },
  { id: 'eating-out', label: 'Eating out', note: '5 bookings', value: '€140.00', copy: '140.00' },
  { id: 'health', label: 'Health', note: '1 booking', value: '€30.00', copy: '30.00' },
  { id: 'clothing', label: 'Clothing', note: '2 bookings', value: '€75.00', copy: '75.00' },
  { id: 'books', label: 'Books and media', note: '3 bookings', value: '€42.00', copy: '42.00' },
  { id: 'other', label: 'Other', note: '4 bookings', value: '€60.00', copy: '60.00' },
];

const list: React.CSSProperties = { maxWidth: '36rem' };

/** Stands in for a router link (Next.js Link and the like). */
const DemoRouterLink = ({ href, className, children }: NavLinkProps) => (
  <a href={href} className={className} data-router-link="">
    {children}
  </a>
);

function PressDemo() {
  const [count, setCount] = useState(0);
  return (
    <LedgerRow
      onPress={() => setCount((n) => n + 1)}
      label="Press mode"
      note={`onPress, one button. Pressed ${count} times.`}
      value="€30.00"
    />
  );
}

export const Modes: Story = {
  name: 'Static, link, press',
  render: () => (
    <div style={list}>
      <LedgerRow label="Static" note="Neither href nor onPress: the static row" value="€412.00" reserveCue />
      <LedgerRow href="#/categories/rent" label="Link mode" note="href, a real <a>" value="€950.00" />
      <LedgerRow
        href="#/categories/transport"
        linkComponent={DemoRouterLink}
        label="Router link"
        note="href + linkComponent"
        value="€88.50"
      />
      <LedgerRow href="https://example.com" external label="External link" note="Opens in a new tab" value="€120.00" />
      <PressDemo />
    </div>
  ),
};

export const TenRows: Story = {
  name: 'Ten rows with copy buttons',
  render: () => (
    <div style={list}>
      {categories.map((c, i) =>
        i % 3 === 2 ? (
          <LedgerRow
            key={c.id}
            label={c.label}
            note={`${c.note} · static`}
            value={c.value}
            copyValue={c.copy}
            reserveCue
          />
        ) : (
          <LedgerRow
            key={c.id}
            href={`#/categories/${c.id}`}
            label={c.label}
            note={c.note}
            value={c.value}
            copyValue={c.copy}
            trailing={i === 0 ? <Badge variant="success">DB</Badge> : undefined}
          />
        ),
      )}
    </div>
  ),
};

export const KeyboardFocus: Story = {
  name: 'Keyboard focus shown',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-6, 24px)' }}>
      <p className="story-note">
        The middle row shows the focus look (forced for the screenshot). Tab through the list below it to see the
        real ring: one stop per row, then the row&apos;s copy button.
      </p>
      <div style={list}>
        <LedgerRow href="#/categories/groceries" label="Groceries" note="14 bookings" value="€412.00" />
        <div className="story-ledger-row-demo--focus">
          <LedgerRow href="#/categories/rent" label="Rent" note="1 booking" value="€950.00" copyValue="950.00" />
        </div>
        <LedgerRow href="#/categories/transport" label="Transport" note="6 bookings" value="€88.50" />
      </div>
      <div style={list}>
        {categories.slice(0, 3).map((c) => (
          <LedgerRow
            key={c.id}
            href={`#/categories/${c.id}`}
            label={c.label}
            note={c.note}
            value={c.value}
            copyValue={c.copy}
          />
        ))}
      </div>
    </div>
  ),
};

export const WithAmount: Story = {
  name: 'With Amount as the value',
  render: () => (
    <div style={list}>
      <LedgerRow
        href="#/categories/groceries"
        label="Groceries"
        note="Spend this month"
        value={<Amount value={-412} currency="EUR" tone="sign" />}
      />
      <LedgerRow
        href="#/categories/salary"
        label="Salary"
        note="Income this month"
        value={<Amount value={3200} currency="EUR" signed tone="sign" />}
      />
      <LedgerRow
        href="#/categories/transport"
        label="Transport"
        note="Magnitude, the page states the sign"
        value={<Amount value={-88.5} currency="EUR" display="magnitude" />}
        copyValue="88.50"
      />
    </div>
  ),
};

export const Phone375: Story = {
  name: '375px',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-3, 12px)' }}>
      <p className="story-note">
        The frame is 375px wide (the preview pads it). Link rows are at least 44px tall, and so is every copy button.
      </p>
      <Frame storyId="components-ledgerrow--frame-phone" title="LedgerRow at 375px" />
    </div>
  ),
};

export const FramePhone: Story = {
  name: 'Frame: phone',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div>
      {categories.slice(0, 6).map((c) => (
        <LedgerRow
          key={c.id}
          href={`#/categories/${c.id}`}
          label={c.label}
          note={c.note}
          value={c.value}
          copyValue={c.copy}
        />
      ))}
    </div>
  ),
};
