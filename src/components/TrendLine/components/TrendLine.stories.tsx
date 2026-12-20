import type { Meta, StoryObj } from '@storybook/react-vite';
import { TrendLine } from './TrendLine';
import { FIXTURE_NOTICE, fixtureTrend, fixtureTrendBand } from '../../../fixtures/health';

const meta = {
  id: 'components-trendline',
  title: 'Data and time/TrendLine',
  component: TrendLine,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          `${FIXTURE_NOTICE}.\n\n` +
          'One value over days, as a line, with a range to compare it with.\n\n' +
          '**The site supplies the range and its name.** eiDotter ships no medical numbers. A value outside the range has a hollow mark and the read-out says it in words, so colour is never the only sign.\n\n' +
          '**Missing days** are dashed, never filled in. The arrow keys stop at them too and say that there is no value.\n\n' +
          'For a few values and a goal use SeriesBars.',
      },
    },
  },
  args: { label: 'Sample value', points: fixtureTrend, band: fixtureTrendBand, unit: 'units' },
} satisfies Meta<typeof TrendLine>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Move along the line, or focus it and use the arrow keys. */
export const WithARange: Story = {};

export const WithoutARange: Story = { args: { band: undefined, provenance: 'estimated' } };

export const InGerman: Story = {
  args: {
    label: 'Beispielwert',
    locale: 'de',
    unit: 'Einheiten',
    band: { ...fixtureTrendBand, label: 'Beispielbereich' },
    labels: { within: 'im Bereich', above: 'über dem Bereich', below: 'unter dem Bereich', noValue: 'kein Wert' },
  },
};

export const OneValue: Story = { args: { points: fixtureTrend.slice(0, 1) } };

export const Empty: Story = { args: { points: [] } };
