import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { SectionHeading } from '../../SectionHeading';
import { InlineLink } from '../../InlineLink';
import { componentRegistry } from '@/components/registry';
// Story helpers (side-by-side panes, fixed-width frames); they also load the
// pane and note styles.
import { SideBySide, Frame } from '../../../fixtures/storyLayout';
import { Pager } from './Pager';

const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_DE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

// The stepper stops at the "current" month. Fixed here so the stories do not
// change with the calendar.
const CURRENT = { year: 2026, month: 11 }; // December 2026

const block: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-6, 24px)', maxWidth: '40rem' };

/** A month stepper driven by onPress that stops at the current month. */
function MonthStepper({
  start = CURRENT,
  german = false,
  compact = false,
}: {
  start?: { year: number; month: number };
  german?: boolean;
  compact?: boolean;
}) {
  const [ym, setYm] = useState(start);
  const atCurrent = ym.year === CURRENT.year && ym.month === CURRENT.month;
  const step = (d: number) =>
    setYm(({ year, month }) => {
      const m = month + d;
      return { year: year + Math.floor(m / 12), month: ((m % 12) + 12) % 12 };
    });
  const names = german ? MONTHS_DE : MONTHS_EN;
  return (
    <Pager
      compact={compact}
      label={german ? 'Monat' : 'Month'}
      labels={german ? { previous: 'Vormonat', next: 'Nächster Monat' } : { previous: 'Previous month', next: 'Next month' }}
      previous={{ onPress: () => step(-1) }}
      next={atCurrent ? undefined : { onPress: () => step(1) }}
      disabledReason={{
        next: german ? 'Keine Daten für künftige Monate.' : 'No data for future months yet.',
      }}
      position={`${names[ym.month]} ${ym.year}`}
    />
  );
}

const meta = {
  id: 'components-pager',
  title: 'Navigation and search/Pager',
  component: Pager,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['Pager'],
    docs: {
      description: {
        component:
          'Previous / position / next in a `nav` landmark, with optional ' +
          'first and last. Each end is a link (`href`, with `rel="prev"`/`"next"` and `linkComponent`) or a button ' +
          '(`onPress`), independently. An end with no target stays in place as a disabled control: no href, still a ' +
          'tab stop, `aria-disabled`, a dotted border as the non-colour cue, and its `disabledReason` as the ' +
          'description, shown on hover and focus. It keeps its box, so nothing shifts. Text labels by default ' +
          '("Previous", "Next"; `labels` for German); the arrow glyphs are `aria-hidden`. No arrow-key handling. ' +
          '`compact` is the inline month stepper for a header row.',
      },
    },
  },
} satisfies Meta<typeof Pager>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MonthAtCurrent: Story = {
  name: 'Month stepper at the current month',
  render: () => (
    <div style={block}>
      <p className="story-note">
        December 2026 is the current month: Next is disabled, keeps its place, and says why on hover or focus. Step
        back and Next comes alive.
      </p>
      <MonthStepper />
    </div>
  ),
};

export const MiddleOfRange: Story = {
  name: 'Middle of a range',
  render: () => (
    <div style={block}>
      <Pager
        label="Transactions pages"
        previous={{ href: '#/transactions?page=2' }}
        next={{ href: '#/transactions?page=4' }}
        position="Rows 101–150 of 612"
      />
      <Pager
        label="Transactions pages, with first and last"
        showFirstLast
        first={{ href: '#/transactions?page=1' }}
        previous={{ href: '#/transactions?page=2' }}
        next={{ href: '#/transactions?page=4' }}
        last={{ href: '#/transactions?page=13' }}
        position="3 / 13"
      />
      <Pager
        label="Transactions pages, first page"
        showFirstLast
        next={{ href: '#/transactions?page=2' }}
        last={{ href: '#/transactions?page=13' }}
        disabledReason={{ first: 'This is the first page.', previous: 'This is the first page.' }}
        position="1 / 13"
      />
    </div>
  ),
};

export const StepFlow: Story = {
  name: 'Step flow, "Step 2 of 5"',
  render: () => (
    <div style={block}>
      <Pager
        label="Entry steps"
        previous={{ href: '#/entry/income', label: 'Income' }}
        next={{ href: '#/entry/insurance', label: 'Insurance' }}
        position={
          <span>
            Step 2 of 5 · <InlineLink href="#/entry">Overview</InlineLink>
          </span>
        }
      />
      <SideBySide
        firstLabel="Two links"
        firstNote="a plain pair, no position"
        secondLabel="Pager"
        secondNote="with position and a disabled end"
        first={
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <a href="#/entry/income">‹ Income</a>
            <a href="#/entry/insurance">Insurance ›</a>
          </div>
        }
        second={
          <Pager
            label="Entry steps, last"
            previous={{ href: '#/entry/other', label: 'Other' }}
            position="Step 5 of 5"
            disabledReason={{ next: 'Last step. Go to the overview to finish.' }}
          />
        }
      />
    </div>
  ),
};

export const German: Story = {
  name: 'German labels',
  render: () => (
    <div style={block}>
      <MonthStepper german start={{ year: 2026, month: 8 }} />
      <Pager
        label="Seiten"
        showFirstLast
        labels={{ first: 'Erste', previous: 'Zurück', next: 'Weiter', last: 'Letzte' }}
        first={{ href: '#/p/1' }}
        previous={{ href: '#/p/4' }}
        position="Seite 5 von 9"
        disabledReason={{ next: 'Noch nicht freigegeben.', last: 'Noch nicht freigegeben.' }}
      />
    </div>
  ),
};

export const Compact: Story = {
  name: 'Compact, in a header row',
  render: () => (
    <div style={{ ...block, maxWidth: '48rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-3, 12px)' }}>
        <SectionHeading title="Groceries" />
        <MonthStepper compact />
      </div>
      <MonthStepper compact start={{ year: 2026, month: 4 }} />
    </div>
  ),
};

export const Phone375: Story = {
  name: '375px',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-3, 12px)' }}>
      <p className="story-note">Each frame is 375px wide (the preview pads it, so the content is about 245px).</p>
      <div className="story-row" style={{ alignItems: 'start' }}>
        <Frame storyId="components-pager--frame-full" title="Pager at 375px" height={560} />
        <Frame storyId="components-pager--frame-compact" title="Compact Pager at 375px" height={560} />
      </div>
    </div>
  ),
};

export const FrameFull: Story = {
  name: 'Frame: full',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={block}>
      <MonthStepper />
      <Pager
        label="Pages"
        showFirstLast
        first={{ href: '#/p/1' }}
        previous={{ href: '#/p/2' }}
        next={{ href: '#/p/4' }}
        last={{ href: '#/p/13' }}
        position="3 / 13"
      />
      <Pager
        label="Entry steps"
        previous={{ href: '#/entry/income', label: 'Income' }}
        next={{ href: '#/entry/insurance', label: 'Insurance' }}
        position="Step 2 of 5"
      />
    </div>
  ),
};

export const FrameCompact: Story = {
  name: 'Frame: compact',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={block}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--spacing-3, 12px)' }}>
        <SectionHeading title="Groceries" />
        <MonthStepper compact />
      </div>
    </div>
  ),
};
