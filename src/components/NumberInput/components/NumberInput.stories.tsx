import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nProvider } from 'react-aria-components';
import { componentRegistry } from '@/components/registry';
import { Input } from '../../Input';
import { NumberInput } from './NumberInput';

const stack: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-6, 24px)', width: '20rem', maxWidth: '100%' };

const meta = {
  id: 'components-numberinput',
  title: 'Selection and input/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['NumberInput'],
    noOverflowAt: [320, 390],
    docs: {
      description: {
        component:
          'A number field with step buttons, on React Aria `NumberField`: the locale formats and parses the value ' +
          '(wrap the app in `I18nProvider` for German: "1.080,50"), `minValue` / `maxValue` / `step` clamp and snap ' +
          'it, and the arrow keys, Page Up/Down, Home/End and the wheel (while focused) step it. Input\'s frame, ' +
          'label, hint and error text. `controls`: `sides` (minus and plus), `stacked` (chevron column) or `none`. ' +
          'The buttons stay out of the Tab order, are disabled at a bound and are 44px wide unless the only pointer ' +
          'is a mouse (then 40px, and the stacked column is 28px). `name` submits the raw number.',
      },
    },
  },
  args: {
    label: 'Quantity',
    defaultValue: 1,
    minValue: 0,
  },
  argTypes: {
    controls: { control: 'inline-radio', options: ['sides', 'stacked', 'none'] },
    align: { control: 'inline-radio', options: ['start', 'end'] },
    variant: { control: 'inline-radio', options: ['default', 'error'] },
  },
  // A 20rem column, except for stories that set their own frames (`parameters.frames`).
  decorators: [
    (Story, ctx) =>
      ctx.parameters.frames ? <Story /> : <div style={stack}><Story /></div>,
  ],
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: 'Up to 10 per order.', maxValue: 10 },
};

export const Stacked: Story = {
  args: { controls: 'stacked', description: 'Up to 10 per order.', maxValue: 10 },
};

export const NoControls: Story = {
  name: 'No controls',
  args: { controls: 'none', description: 'Arrow keys and the wheel still step.' },
};

export const Required: Story = {
  args: { isRequired: true, description: 'Required.' },
};

export const Error: Story = {
  args: {
    variant: 'error',
    defaultValue: 12,
    maxValue: 20,
    description: 'Up to 10 per order.',
    errorMessage: 'Only 10 left in stock.',
  },
};

export const ErrorStacked: Story = {
  name: 'Error, stacked',
  args: {
    controls: 'stacked',
    variant: 'error',
    defaultValue: 12,
    maxValue: 20,
    errorMessage: 'Only 10 left in stock.',
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 2, description: 'Fixed for this item.' },
};

export const AtBounds: Story = {
  name: 'At the bounds',
  render: () => (
    <>
      <NumberInput label="At minimum" defaultValue={1} minValue={1} maxValue={5} />
      <NumberInput label="At maximum" defaultValue={5} minValue={1} maxValue={5} controls="stacked" />
    </>
  ),
};

export const Prices: Story = {
  name: 'Prices (decimals, step 0.5, end-aligned)',
  render: () => (
    <>
      <NumberInput
        label="Price (EUR)"
        defaultValue={1080.5}
        minValue={0}
        step={0.5}
        align="end"
        controls="stacked"
        formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
      />
      <NumberInput
        label="Price"
        defaultValue={24.9}
        minValue={0}
        step={0.1}
        align="end"
        formatOptions={{ style: 'currency', currency: 'EUR' }}
      />
    </>
  ),
};

export const German: Story = {
  name: 'German (de-DE)',
  render: () => (
    <I18nProvider locale="de-DE">
      <NumberInput
        label="Preis (EUR)"
        defaultValue={1080.5}
        minValue={0}
        step={0.5}
        align="end"
        formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
        labels={{ increment: 'Erhöhen', decrement: 'Verringern' }}
        description="Brutto, inklusive Mehrwertsteuer."
      />
      <NumberInput
        label="Menge"
        defaultValue={3}
        minValue={1}
        maxValue={10}
        controls="stacked"
        labels={{ increment: 'Erhöhen', decrement: 'Verringern' }}
        variant="error"
        errorMessage="Nur noch 2 auf Lager."
      />
    </I18nProvider>
  ),
};

function ControlledDemo() {
  const [qty, setQty] = useState(2);
  return (
    <>
      <NumberInput label="Quantity" value={qty} onChange={setQty} minValue={0} maxValue={99} />
      <p className="text-dos-text-muted font-dos text-dos-text-base" style={{ margin: 0 }}>
        Value: {Number.isNaN(qty) ? 'empty' : qty}
      </p>
    </>
  );
}

export const Controlled: Story = {
  render: () => <ControlledDemo />,
};

export const BesideInput: Story = {
  name: 'Beside Input (same frame)',
  render: () => (
    <>
      <Input label="Item name" defaultValue="Notebook" />
      <NumberInput label="Quantity" defaultValue={1} minValue={0} />
      <NumberInput label="Quantity" defaultValue={1} minValue={0} controls="stacked" />
      <NumberInput label="Quantity" defaultValue={1} minValue={0} controls="none" />
    </>
  ),
};

const narrowFrame = (width: number): React.CSSProperties => ({
  width,
  maxWidth: '100%',
  boxSizing: 'border-box',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 'var(--spacing-4, 16px)',
  padding: 'var(--spacing-2, 8px)',
  border: '1px dashed var(--color-semantic-border-default)',
});

export const Narrow: Story = {
  name: 'Narrow (390 and 320)',
  parameters: { frames: true },
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--spacing-6, 24px)' }}>
      {[390, 320].map((w) => (
        <div key={w} style={narrowFrame(w)}>
          <NumberInput label={`Quantity (${w}px)`} defaultValue={1} minValue={0} description="Up to 10 per order." />
          <NumberInput
            label="Price (EUR)"
            defaultValue={1080.5}
            controls="stacked"
            align="end"
            formatOptions={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
          />
        </div>
      ))}
    </div>
  ),
};
