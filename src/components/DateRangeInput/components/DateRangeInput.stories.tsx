import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateRangeInput, lastDays, thisMonth } from './DateRangeInput';
import type { DateRange } from './DateRangeInput';

const presets = [
  { label: 'Today', range: () => lastDays(1) },
  { label: 'Last 7 days', range: () => lastDays(7) },
  { label: 'Last 30 days', range: () => lastDays(30) },
  { label: 'This month', range: thisMonth },
];

const meta = {
  id: 'components-daterangeinput',
  title: 'Selection and input/DateRangeInput',
  component: DateRangeInput,
  tags: ['autodocs'],
  decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'From one date to another, typed or chosen in a calendar, with common ranges beside it.\n\n' +
          '**Presets.** The site writes them. `lastDays(7)` and `thisMonth()` cover the usual ones; they are asked each time the calendar opens.\n\n' +
          'Both days belong to the range. The dates are ISO strings (`2026-12-20`). For one date use DateInput.',
      },
    },
  },
  args: { label: 'Period', defaultValue: { from: '2026-12-07', to: '2026-12-18' }, presets },
} satisfies Meta<typeof DateRangeInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithPresets: Story = {};

export const WithoutPresets: Story = { args: { presets: undefined } };

export const Empty: Story = {
  args: { defaultValue: null, description: 'Both days are counted' },
  render: function Period(args) {
    const [range, setRange] = useState<DateRange | null>(null);
    return (
      <>
        <DateRangeInput {...args} value={range} onChange={setRange} />
        <p style={{ marginTop: 16 }}>{range ? `${range.from} to ${range.to}` : 'All days'}</p>
      </>
    );
  },
};

export const WithAnError: Story = { args: { errorMessage: 'Choose at most 10 days' } };
