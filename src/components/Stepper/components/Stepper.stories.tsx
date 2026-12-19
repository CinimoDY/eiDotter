import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentRegistry } from '@/components/registry';
import { Stepper } from './Stepper';
import type { StepperStep } from './Stepper';

// Neutral fixture text only: a four-step checkout.
const CHECKOUT: StepperStep[] = [
  { label: 'Cart' },
  { label: 'Shipping' },
  { label: 'Payment' },
  { label: 'Confirmation', shortLabel: 'Confirm' },
];

const WITH_DESCRIPTIONS: StepperStep[] = [
  { label: 'Cart', description: '3 items' },
  { label: 'Shipping', description: 'Address and method' },
  { label: 'Payment', description: 'Card or invoice' },
  { label: 'Confirmation', shortLabel: 'Confirm', description: 'Review and order' },
];

const GERMAN: StepperStep[] = [
  { label: 'Warenkorb' },
  { label: 'Versand' },
  { label: 'Zahlung' },
  { label: 'Bestätigung', shortLabel: 'Bestätigen' },
];

const LONG: StepperStep[] = [
  { label: 'Cart and saved items', shortLabel: 'Cart' },
  { label: 'Shipping address and delivery method', shortLabel: 'Shipping' },
  { label: 'Payment', description: 'Credit card, invoice or bank transfer' },
  { label: 'Confirmation of the order', shortLabel: 'Confirm' },
];

const block: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-8, 32px)', maxWidth: '48rem' };

const meta = {
  id: 'components-stepper',
  title: 'Navigation and search/Stepper',
  component: Stepper,
  tags: ['autodocs'],
  args: { steps: CHECKOUT, current: 1 },
  parameters: {
    projectMeta: componentRegistry['Stepper'],
    docs: {
      description: {
        component:
          'Progress steps for a multi-step flow, such as a checkout. A `group` with an ordered list; each step has a ' +
          '32px square marker (a check when complete, the number otherwise) and a label, joined by a connector. ' +
          'Complete steps are filled, the current step has a solid border and `aria-current="step"`, upcoming steps ' +
          'have a dotted border; the connector is solid after a completed step and dotted towards an upcoming one. ' +
          'Each item reads its status and position before the label ("Completed: Step 1 of 4, Cart"). Below a 480px ' +
          'container width the row keeps only the markers and shows one line under them ("2/4  Shipping", ' +
          '`shortLabel` when given); the labels stay available to screen readers. With `onStepPress`, completed ' +
          'steps are buttons; current and upcoming steps are never interactive.',
      },
    },
  },
} satisfies Meta<typeof Stepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Positions: Story = {
  name: 'All positions',
  render: () => (
    <div style={block}>
      {[0, 1, 2, 3, 4].map((current) => (
        <Stepper key={current} steps={CHECKOUT} current={current} label={`Progress, example ${current + 1}`} />
      ))}
    </div>
  ),
};

export const WithDescriptions: Story = {
  name: 'With descriptions',
  args: { steps: WITH_DESCRIPTIONS, current: 2 },
};

export const Vertical: Story = {
  args: { steps: WITH_DESCRIPTIONS, current: 1, orientation: 'vertical' },
};

function ClickableDemo({ orientation }: { orientation?: 'horizontal' | 'vertical' }) {
  const [current, setCurrent] = useState(3);
  return (
    <div style={{ display: 'grid', gap: 'var(--spacing-4, 16px)' }}>
      <Stepper steps={CHECKOUT} current={current} onStepPress={setCurrent} orientation={orientation} />
      <p className="story-note">
        Completed steps are buttons: press one to go back to it. Current: step {Math.min(current, CHECKOUT.length - 1) + 1}.
      </p>
    </div>
  );
}

export const ClickableCompleted: Story = {
  name: 'Clickable completed steps',
  render: () => (
    <div style={block}>
      <ClickableDemo />
      <ClickableDemo orientation="vertical" />
    </div>
  ),
};

export const German: Story = {
  name: 'German labels',
  args: {
    steps: GERMAN,
    current: 2,
    label: 'Fortschritt',
    labels: {
      complete: 'Erledigt',
      current: 'Aktuell',
      upcoming: 'Ausstehend',
      position: (position: number, total: number) => `Schritt ${position} von ${total}`,
    },
  },
};

export const LongLabels: Story = {
  name: 'Long labels',
  args: { steps: LONG, current: 1 },
};

// Capped at the given width but never wider than the preview, so the story
// itself does not scroll sideways on a phone.
const frame = (width: number): React.CSSProperties => ({
  width: '100%',
  maxWidth: width,
  boxSizing: 'border-box',
  padding: 'var(--spacing-2, 8px)',
  border: '1px dashed var(--color-semantic-border-default)',
});

export const Compact: Story = {
  name: 'Compact (390px and 320px containers)',
  parameters: { noOverflowAt: [320, 390] },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-6, 24px)' }}>
      <p className="story-note">
        Below a 480px container width the row keeps the markers and shows one line: position and the current label.
      </p>
      {[390, 320].map((width) => (
        <div key={width} style={{ display: 'grid', gap: 'var(--spacing-4, 16px)' }}>
          <div style={frame(width)}>
            <Stepper steps={CHECKOUT} current={1} label={`Progress at ${width}px`} />
          </div>
          <div style={frame(width)}>
            <Stepper steps={LONG} current={3} label={`Progress at ${width}px, long labels`} />
          </div>
          <div style={frame(width)}>
            <Stepper steps={CHECKOUT} current={2} onStepPress={() => {}} label={`Progress at ${width}px, clickable`} />
          </div>
        </div>
      ))}
    </div>
  ),
};
