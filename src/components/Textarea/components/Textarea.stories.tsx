import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentRegistry } from '@/components/registry';
import { Input } from '../../Input';
import { Textarea } from './Textarea';

const stack: React.CSSProperties = { display: 'grid', gap: 'var(--spacing-6, 24px)', width: '28rem', maxWidth: '100%' };

const LONG_URL = 'https://example.com/a/very/long/path/without/any/spaces/that/must/wrap/inside/the/box/and/never/scroll/sideways';

const meta = {
  id: 'components-textarea',
  title: 'Selection and input/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['Textarea'],
    noOverflowAt: [320, 390],
    docs: {
      description: {
        component:
          'The multiline form of Input, on React Aria `TextField` + `TextArea`: Input\'s frame, label, hint, ' +
          'error text, focus ring and disabled look; only the height differs (`rows`, default 4). The box resizes ' +
          'vertically only (`resize="none"` turns the grip off). `maxLength` blocks further input and `showCount` ' +
          'adds a "120/500" counter at the end of the hint row (screen readers hear the limit in the description ' +
          'instead). `autoGrow` grows the box with its content up to `maxRows` (default 12). `labels` translates ' +
          'the counter and the limit. Long words and URLs wrap inside the box.',
      },
    },
  },
  args: {
    label: 'Notes',
  },
  argTypes: {
    resize: { control: 'inline-radio', options: ['vertical', 'none'] },
    variant: { control: 'inline-radio', options: ['default', 'error'] },
  },
  decorators: [
    (Story, ctx) =>
      ctx.parameters.frames ? <Story /> : <div style={stack}><Story /></div>,
  ],
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { description: 'Shown to the customer on the order page.', placeholder: 'Write a note' },
};

export const WithValue: Story = {
  name: 'With value',
  args: {
    defaultValue: 'First line of the note.\nSecond line, a little longer than the first one.\nThird line.',
    description: 'Shown to the customer on the order page.',
  },
};

export const Counter: Story = {
  name: 'Character limit and counter',
  args: {
    label: 'Description',
    defaultValue: 'A short product description.',
    maxLength: 200,
    showCount: true,
    description: 'Plain text, no markup.',
  },
};

export const Required: Story = {
  args: { isRequired: true, description: 'Required.' },
};

export const Error: Story = {
  args: {
    variant: 'error',
    defaultValue: 'Too short',
    description: 'At least 20 characters.',
    errorMessage: 'Write at least 20 characters.',
    maxLength: 200,
    showCount: true,
  },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'This note can no longer be changed.', description: 'Locked after shipping.' },
};

export const ReadOnly: Story = {
  name: 'Read only',
  args: { readOnly: true, defaultValue: 'Read only: select and copy, not edit.' },
};

export const NoResize: Story = {
  name: 'Resize none',
  args: { resize: 'none', rows: 3, description: 'Fixed height, three lines.' },
};

export const Tall: Story = {
  name: 'Six rows',
  args: { rows: 6, placeholder: 'Six lines tall' },
};

export const AutoGrow: Story = {
  name: 'Auto grow (2 to 6 rows)',
  args: {
    autoGrow: true,
    rows: 2,
    maxRows: 6,
    description: 'Grows while you type, scrolls after six lines.',
    defaultValue: 'Type a few lines.',
  },
};

export const LongWords: Story = {
  name: 'Long words and URLs wrap',
  args: {
    label: 'Link',
    defaultValue: `See ${LONG_URL} and Donaudampfschifffahrtsgesellschaftskapitänsmützenhalterung.`,
    description: LONG_URL,
  },
};

export const German: Story = {
  name: 'German labels',
  render: () => (
    <>
      <Textarea
        label="Beschreibung"
        placeholder="Kurze Beschreibung des Artikels"
        description="Nur Text, keine Formatierung."
        maxLength={500}
        showCount
        isRequired
        labels={{ count: (c, m) => `${c}/${m}`, limit: (m) => `Höchstens ${m} Zeichen.` }}
        defaultValue="Größe und Gewicht stehen in den Maßangaben."
      />
      <Textarea
        label="Notizen"
        variant="error"
        errorMessage="Bitte mindestens 20 Zeichen eingeben."
        defaultValue="Zu kurz"
        maxLength={500}
        showCount
        labels={{ limit: (m) => `Höchstens ${m} Zeichen.` }}
      />
    </>
  ),
};

function ControlledDemo() {
  const [text, setText] = useState('Edit me.');
  return (
    <>
      <Textarea label="Notes" value={text} onChange={setText} maxLength={120} showCount />
      <p className="text-dos-text-muted font-dos text-dos-text-base" style={{ margin: 0 }}>
        Lines: {text.split('\n').length}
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
      <Input label="Title" placeholder="Short title" description="One line." />
      <Textarea label="Description" placeholder="Several lines" description="Several lines." />
      <Input label="Title" variant="error" errorMessage="Required." />
      <Textarea label="Description" variant="error" errorMessage="Required." />
      <Input label="Title" disabled value="Locked" readOnly />
      <Textarea label="Description" disabled defaultValue="Locked" />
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
          <Textarea
            label={`Notes (${w}px)`}
            defaultValue={`A link: ${LONG_URL}`}
            description="A description long enough to wrap onto a second line at this width."
            maxLength={500}
            showCount
          />
          <Textarea label="Notes" variant="error" errorMessage="Write at least 20 characters." autoGrow rows={2} />
        </div>
      ))}
    </div>
  ),
};
