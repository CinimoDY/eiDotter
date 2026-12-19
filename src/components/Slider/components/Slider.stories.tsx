import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nProvider } from 'react-aria-components';
import { componentRegistry } from '@/components/registry';
// Story note style (.story-note).
import '../../../fixtures/storyLayout.css';
import { Slider } from './Slider';

const block: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-8, 32px)', maxWidth: '30rem' };
const narrow = (width: number): React.CSSProperties => ({
  display: 'grid',
  gap: 'var(--spacing-8, 32px)',
  width,
  maxWidth: '100%',
  boxSizing: 'border-box',
});

const meta = {
  id: 'components-slider',
  title: 'Selection and input/Slider',
  component: Slider,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['Slider'],
    docs: {
      description: {
        component:
          'One value (a number) or a range (a `[min, max]` pair, two thumbs) on React Aria\'s Slider. Arrow keys ' +
          'move by `step`, Page Up/Down by a larger step, Home and End to the ends; a range keeps min at or below ' +
          'max. Square 24px thumbs on an 8px track: the selected part is a solid brand fill, the rest an outlined ' +
          'empty bar, so the two differ by more than colour. `valueLabel` draws each value under its thumb ' +
          '(default), in a box over it, or not at all; the first and last labels align inwards, and two range ' +
          'labels that would touch merge into one. `showOutput` prints the whole value at the end of the label ' +
          'row. `formatOptions` formats in the app\'s locale (wrap in React Aria\'s `I18nProvider` to set one). ' +
          'Each thumb is a native range input, so `name` submits the value (a range: two values under one name).',
      },
    },
  },
  args: { label: 'Volume', defaultValue: 25 },
} satisfies Meta<typeof Slider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={block}>
      <Slider {...args} />
    </div>
  ),
};

export const Range: Story = {
  name: 'Range: a price filter',
  render: () => (
    <div style={block}>
      <Slider
        label="Price"
        defaultValue={[20, 80]}
        maxValue={200}
        step={5}
        showOutput
        formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        name="price"
      />
    </div>
  ),
};

export const ValueLabels: Story = {
  name: 'Value label: below, above, none',
  render: () => (
    <div style={block}>
      <Slider label="Below (default)" defaultValue={0.25} formatOptions={{ style: 'percent' }} minValue={0} maxValue={1} step={0.01} />
      <Slider label="Above" valueLabel="above" defaultValue={0.25} formatOptions={{ style: 'percent' }} minValue={0} maxValue={1} step={0.01} />
      <Slider label="None, with output" valueLabel="none" showOutput defaultValue={0.25} formatOptions={{ style: 'percent' }} minValue={0} maxValue={1} step={0.01} />
      <Slider label="Range, above" valueLabel="above" defaultValue={[0.2, 0.6]} formatOptions={{ style: 'percent' }} minValue={0} maxValue={1} step={0.01} />
    </div>
  ),
};

export const Ends: Story = {
  name: 'Values at the ends and close together',
  render: () => (
    <div style={block}>
      <p className="story-note">
        Labels at 0% and 100% align inwards and stay inside the box. Two range labels that would touch merge into
        one, centred between the thumbs.
      </p>
      <Slider label="At the minimum" defaultValue={0} />
      <Slider label="At the maximum" defaultValue={100} />
      <Slider label="Full range" defaultValue={[0, 100]} formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
      <Slider label="Close together" defaultValue={[48, 52]} formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
      <Slider label="Close together, above" valueLabel="above" defaultValue={[48, 52]} />
      <Slider label="Pushed together at the end" defaultValue={[100, 100]} />
    </div>
  ),
};

function ControlledSettings() {
  const [brightness, setBrightness] = useState(60);
  const [committed, setCommitted] = useState(60);
  return (
    <div style={block}>
      <Slider
        label="Brightness"
        value={brightness}
        onChange={setBrightness}
        onChangeEnd={setCommitted}
        showOutput
        valueLabel="none"
        description="Saved when you let go."
      />
      <p className="story-note">Saved value: {committed}</p>
    </div>
  );
}

export const Controlled: Story = {
  name: 'Controlled setting with onChangeEnd',
  render: () => <ControlledSettings />,
};

export const WithDescription: Story = {
  name: 'With description',
  render: () => (
    <div style={block}>
      <Slider label="Text size" defaultValue={3} minValue={1} maxValue={5} description="Applies to every page." />
    </div>
  ),
};

export const Error: Story = {
  render: () => (
    <div style={block}>
      <Slider
        label="Price"
        defaultValue={[40, 45]}
        showOutput
        variant="error"
        errorMessage="The range must span at least 10."
        formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
      />
      <Slider label="Volume" defaultValue={95} variant="error" errorMessage="Too loud for this room." />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={block}>
      <Slider label="Volume" defaultValue={40} disabled />
      <Slider label="Price" defaultValue={[20, 80]} disabled showOutput valueLabel="above" />
    </div>
  ),
};

export const German: Story = {
  name: 'German labels and euro (de-DE)',
  render: () => (
    <I18nProvider locale="de-DE">
      <div style={block}>
        <Slider
          label="Preis"
          defaultValue={[20, 80]}
          maxValue={200}
          step={5}
          showOutput
          thumbLabels={['Mindestpreis', 'Höchstpreis']}
          formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
          description="Nur Artikel in diesem Preisbereich."
        />
        <Slider label="Lautstärke" defaultValue={0.25} minValue={0} maxValue={1} step={0.01} formatOptions={{ style: 'percent' }} />
      </div>
    </I18nProvider>
  ),
};

const narrowContent = (
  <>
    <Slider label="Volume" defaultValue={100} />
    <Slider
      label="Price range"
      defaultValue={[0, 200]}
      maxValue={200}
      showOutput
      formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
    />
    <Slider label="Close" defaultValue={[95, 100]} valueLabel="above" formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
  </>
);

export const Narrow390: Story = {
  name: 'Narrow, 390px',
  parameters: { viewport: { defaultViewport: 'phone375' }, noOverflowAt: [320, 390] },
  render: () => <div style={narrow(390)}>{narrowContent}</div>,
};

export const Narrow320: Story = {
  name: 'Narrow, 320px',
  parameters: { viewport: { defaultViewport: 'phone320' }, noOverflowAt: [320, 390] },
  render: () => <div style={narrow(320)}>{narrowContent}</div>,
};
