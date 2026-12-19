import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Stat } from './Stat';
import type { StatTrendLabels } from './Stat';
import { Card } from '../../Card';
import { formatAmount } from '../../Amount';
import { componentRegistry } from '@/components/registry';
// Story helper (fixed-width frame); it also loads the note style.
import { Frame } from '../../../fixtures/storyLayout';

const meta = {
  id: 'components-stat',
  title: 'Content/Stat',
  component: Stat,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    projectMeta: componentRegistry['Stat'],
    docs: {
      description: {
        component:
          'With ' +
          '`goodDirection` (`up` default, `down`, `none`) or `trendLabels` set, the arrow shows the real direction ' +
          'of change and the colour role plus a visible word ("better" / "worse") show whether that is good, so the ' +
          'meaning never rests on colour or on the arrow alone. Screen readers hear one phrase, e.g. "up 12%, worse". ' +
          'A caller who passes neither prop gets the 0.47 markup unchanged.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      defaultValue: 'Metric'
    },
    value: {
      control: 'text',
      defaultValue: '42'
    },
    trend: {
      control: 'select',
      options: [undefined, 'up', 'down', 'neutral'],
    },
    trendValue: {
      control: 'text',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      defaultValue: 'md'
    }
  }
} satisfies Meta<typeof Stat>;

export default meta;
type Story = StoryObj<typeof Stat>;

// Default stat
export const Default: Story = {
  args: {
    label: 'Total Tasks',
    value: '24',
  },
};

// With trend up
export const TrendUp: Story = {
  args: {
    label: 'Completed',
    value: '18',
    trend: 'up',
    trendValue: '+12%',
  },
};

// With trend down
export const TrendDown: Story = {
  args: {
    label: 'Overdue',
    value: '3',
    trend: 'down',
    trendValue: '-2',
  },
};

// With neutral trend
export const TrendNeutral: Story = {
  args: {
    label: 'In Progress',
    value: '5',
    trend: 'neutral',
    trendValue: '0%',
  },
};

// Sizes
export const Small: Story = {
  args: {
    label: 'Focus Time',
    value: '2.5h',
    size: 'sm',
  },
};

export const Medium: Story = {
  args: {
    label: 'Focus Time',
    value: '2.5h',
    size: 'md',
  },
};

export const Large: Story = {
  args: {
    label: 'Focus Time',
    value: '2.5h',
    size: 'lg',
  },
};

// All sizes comparison
export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-end' }}>
      <Stat label="Small" value="42" size="sm" />
      <Stat label="Medium" value="42" size="md" />
      <Stat label="Large" value="42" size="lg" />
    </div>
  ),
};

// All trends
export const AllTrends: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '32px' }}>
      <Stat label="Up" value="128" trend="up" trendValue="+15%" />
      <Stat label="Down" value="64" trend="down" trendValue="-8%" />
      <Stat label="Neutral" value="96" trend="neutral" trendValue="0%" />
    </div>
  ),
};

// Real-world examples (dashboard)
export const DashboardExample: Story = {
  render: () => (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '24px',
      padding: '16px',
      border: '1px solid var(--color-semantic-border-default)',
      maxWidth: '400px'
    }}>
      <Stat
        label="Pomodoros Today"
        value="6"
        trend="up"
        trendValue="+2"
      />
      <Stat
        label="Focus Time"
        value="3.5h"
        trend="up"
        trendValue="+45m"
      />
      <Stat
        label="Tasks Done"
        value="12"
        trend="neutral"
        trendValue="same"
      />
      <Stat
        label="Breaks Taken"
        value="5"
        trend="down"
        trendValue="-1"
      />
    </div>
  ),
};

// Numeric values
export const NumericValues: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '32px' }}>
      <Stat label="Count" value={1234} />
      <Stat label="Percentage" value="87%" />
      <Stat label="Currency" value="$1,250" />
      <Stat label="Time" value="04:32" />
    </div>
  ),
};

// Unit, note and target slots (FIXTURE ONLY, illustrative values)
export const WithUnitNoteTarget: Story = {
  args: {
    label: 'Sample reading',
    value: '104',
    unit: 'units',
    note: 'sample note',
    target: 'target 70-140',
  },
};

// ---------------------------------------------------------------------------
// Which direction is good: goodDirection and trendLabels
// ---------------------------------------------------------------------------

// Sample figures: invented, no real data.
const eur = (v: number, signed = false) => formatAmount(v, { currency: 'EUR', signed });
const eurDe = (v: number, signed = false) => formatAmount(v, { currency: 'EUR', locale: 'de', signed });
/** Whole euros, for the narrow two-column check. */
const eur0 = (v: number, de = false) => formatAmount(v, { currency: 'EUR', locale: de ? 'de' : 'en', digits: 0 });

const DE: StatTrendLabels = {
  better: 'besser',
  worse: 'schlechter',
  up: 'gestiegen',
  down: 'gesunken',
  unchanged: 'unverändert',
};

// minmax(0, 1fr): an implicit auto column would size to the content and let
// the nested Stat grids overflow a phone-width frame.
const block: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6, 24px)', maxWidth: '60rem' };
const row3: React.CSSProperties = {
  display: 'grid',
  gap: 'var(--spacing-4, 16px)',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 11rem), 1fr))',
};

export const Combinations: Story = {
  parameters: { layout: 'padded' },
  name: 'Four combinations and neutral',
  render: () => (
    <div style={block}>
      <p className="story-note">
        Arrow = what happened. Colour and word = whether that is good. The last two: a neutral trend, and a
        quantity with no good direction (`goodDirection="none"`), which gets no success or error colour and no
        verdict word.
      </p>
      <div style={row3}>
        <Stat label="Income, good up" value={eur(3100)} trend="up" trendValue="+4%" goodDirection="up" />
        <Stat label="Income, good up" value={eur(2860)} trend="down" trendValue="−4%" goodDirection="up" />
        <Stat label="Spend, good down" value={eur(1240)} trend="up" trendValue="+12%" goodDirection="down" />
        <Stat label="Spend, good down" value={eur(980)} trend="down" trendValue="−9%" goodDirection="down" />
        <Stat label="Saldo, neutral trend" value={eur(1860)} trend="neutral" trendValue="±0%" goodDirection="up" />
        <Stat label="Transactions, none" value="214" trend="up" trendValue="+18" goodDirection="none" />
      </div>
    </div>
  ),
};

function DashboardRow({ german = false }: { german?: boolean }) {
  const f = german ? eurDe : eur;
  const labels = german ? DE : undefined;
  return (
    <div style={row3}>
      <Card variant="elevated">
        <Stat
          label={german ? 'Ausgaben' : 'Spend'}
          value={f(1240)}
          trend="up"
          trendValue={f(132.5, true)}
          note={german ? 'ggü. November' : 'vs November'}
          goodDirection="down"
          trendLabels={labels}
        />
      </Card>
      <Card variant="elevated">
        <Stat
          label={german ? 'Einnahmen' : 'Income'}
          value={f(3100)}
          trend="down"
          trendValue={f(-120, true)}
          note={german ? 'ggü. November' : 'vs November'}
          goodDirection="up"
          trendLabels={labels}
        />
      </Card>
      <Card variant="elevated">
        <Stat
          label={german ? 'Saldo' : 'Balance'}
          value={f(1860)}
          trend="down"
          trendValue={f(-252.5, true)}
          note={german ? 'ggü. November' : 'vs November'}
          goodDirection="up"
          trendLabels={labels}
        />
      </Card>
    </div>
  );
}

export const Dashboard: Story = {
  parameters: { layout: 'padded' },
  name: 'Dashboard row of three',
  render: () => (
    <div style={block}>
      <p className="story-note">
        A budget overview: spend, income, balance for December, each against November, money through
        `formatAmount`. Spend rising and income falling both read "worse", in words, under any theme.
      </p>
      <DashboardRow />
    </div>
  ),
};

export const German: Story = {
  parameters: { layout: 'padded' },
  name: 'German labels',
  render: () => (
    <div style={block}>
      <p className="story-note">
        `trendLabels` for German: besser / schlechter, spoken as e.g. "gestiegen 132,50 €, schlechter".
      </p>
      <DashboardRow german />
      <div style={row3}>
        <Stat label="Ladezeit, Mittel" value="168" unit="ms" trend="up" trendValue="+12" goodDirection="down" trendLabels={DE} />
        <Stat label="Verfügbarkeit" value="71" unit="%" trend="up" trendValue="+5 %" goodDirection="up" trendLabels={DE} />
        <Stat label="Einträge" value="42" trend="neutral" trendValue="±0" goodDirection="none" trendLabels={DE} />
      </div>
    </div>
  ),
};

export const AmberOnly: Story = {
  parameters: { layout: 'padded' },
  name: 'Amber-only theme',
  globals: { theme: 'pure-amber' },
  render: () => (
    <div style={block}>
      <p className="story-note">
        This story opens in the toolbar theme "pure-amber" (listed as "amber-mono" too). There success and error
        are both amber, so colour carries nothing: the word still tells good news from bad.
      </p>
      <div style={row3}>
        <Stat label="Spend" value={eur(1240)} trend="up" trendValue="+12%" goodDirection="down" />
        <Stat label="Income" value={eur(3100)} trend="up" trendValue="+4%" goodDirection="up" />
      </div>
    </div>
  ),
};

export const Phone375: Story = {
  parameters: { layout: 'padded' },
  name: '375px',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-3, 12px)' }}>
      <p className="story-note">Each frame is 375px wide (the preview pads it, so the content is about 245px).</p>
      <div className="story-row" style={{ alignItems: 'start' }}>
        <Frame storyId="components-stat--frame-phone" title="Stat at 375px" height={900} />
        <Frame storyId="components-stat--frame-phone-de" title="Stat at 375px, German" height={900} />
      </div>
    </div>
  ),
};

function PhoneContent({ german = false }: { german?: boolean }) {
  const f = german ? eurDe : eur;
  const labels = german ? DE : undefined;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-4, 16px)' }}>
      <DashboardRow german={german} />
      <p className="story-note">{german ? 'Zwei Spalten:' : 'Two columns:'}</p>
      <div style={{ display: 'grid', gap: 'var(--spacing-3, 12px)', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
        <Stat label={german ? 'Ausgaben' : 'Spend'} value={eur0(1240, german)} size="sm" trend="up" trendValue={f(132.5, true)} goodDirection="down" trendLabels={labels} />
        <Stat label={german ? 'Einnahmen' : 'Income'} value={eur0(3100, german)} size="sm" trend="down" trendValue="−4%" goodDirection="up" trendLabels={labels} />
      </div>
    </div>
  );
}

export const FramePhone: Story = {
  parameters: { layout: 'padded' },
  name: 'Frame: phone',
  tags: ['!dev', '!autodocs'],
  render: () => <PhoneContent />,
};

export const FramePhoneDe: Story = {
  parameters: { layout: 'padded' },
  name: 'Frame: phone, German',
  tags: ['!dev', '!autodocs'],
  render: () => <PhoneContent german />,
};
