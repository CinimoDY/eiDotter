import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../../Card';
import { LedgerRow } from '../../LedgerRow';
import { RestingHand } from './RestingHand';
import type { RestingHandOption, RestingHandProps } from './RestingHand';

const meta: Meta<typeof RestingHand> = {
  id: 'components-restinghand',
  title: 'Navigation and search/RestingHand',
  component: RestingHand,
  parameters: {
    docs: {
      description: {
        component:
          'The resting hand gesture: let the mouse lie still on something, and a dot comes with what can be done there, on a comb of arms. ' +
          'A right click, the keyboard\'s menu key (or Shift+F10) and a held finger open the same options.\n\n' +
          '**A shortcut, never the only way.** Everything in the options needs a visible way elsewhere too.\n\n' +
          '**Nested surfaces.** The innermost one with options answers. Where none has any, nothing happens; with `wink`, for building a page, the dot winks once.\n\n' +
          '**Where people read,** set `rest={false}`: a resting mouse would keep opening the options there. The other ways still work.\n\n' +
          '**The browser\'s own menu** stays on links, in text fields and on selected text.\n\n' +
          '**Keyboard.** The menu key moves the focus to the first option, the arrow keys go through them, and Escape closes them and puts the focus back. Options that came by themselves leave the focus where it is.',
      },
    },
  },
  tags: ['autodocs'],
  args: { rest: true, delay: 900, wink: true },
  argTypes: {
    options: { control: false },
    label: { control: false },
    as: { control: false },
    className: { control: false },
    children: { control: false },
    onOpenChange: { control: false },
  },
};
export default meta;
type Story = StoryObj<typeof RestingHand>;

const ground: React.CSSProperties = { background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: 24, minHeight: 420, boxSizing: 'border-box' };

function Surfaces({ rest, delay, wink }: Pick<RestingHandProps, 'rest' | 'delay' | 'wink'>) {
  const [said, setSaid] = useState('Nothing chosen yet.');
  const say = (...labels: string[]): RestingHandOption[] => labels.map((label) => ({ label, onSelect: () => setSaid(label) }));
  return (
    <RestingHand rest={rest} delay={delay} wink={wink} options={[]} label="Page options">
      <div style={ground}>
        <p style={{ margin: '0 0 8px', maxWidth: '62ch' }}>Let the mouse lie still on a card or a row for a second, or right-click it. Here, beside them, the dot only winks.</p>
        <p role="status" style={{ margin: '0 0 24px' }}>{said}</p>
        <RestingHand rest={rest} delay={delay} options={say('Open', 'Compare', 'Copy link')} label="Card options" className="max-w-sm">
          <Card title="Principles">
            <p style={{ margin: 0 }}>A card with three options.</p>
          </Card>
        </RestingHand>
        <div style={{ marginTop: 24, maxWidth: 480 }}>
          {['Rent', 'Coffee'].map((row) => (
            <RestingHand key={row} rest={rest} delay={delay} options={say(`Edit ${row}`, `Split ${row}`)} label={`${row} options`}>
              <LedgerRow label={row} value="12.00" onPress={() => setSaid(row)} />
            </RestingHand>
          ))}
        </div>
      </div>
    </RestingHand>
  );
}

/** Each surface has its own options; the page around them has none. */
export const Default: Story = {
  render: ({ rest, delay, wink }) => <Surfaces rest={rest} delay={delay} wink={wink} />,
  parameters: {
    docs: {
      source: {
        code: `<RestingHand
  label="Card options"
  options={[
    { label: 'Open', href: '/principles' },
    { label: 'Compare', onSelect: compare },
    { label: 'Copy link', onSelect: copyLink },
  ]}
>
  <Card title="Principles">…</Card>
</RestingHand>`,
      },
    },
  },
};

/** One surface whose options depend on the place: the heading, or the text. */
export const ByPlace: Story = {
  render: ({ rest, delay, wink }) => (
    <RestingHand
      rest={rest}
      delay={delay}
      wink={wink}
      options={({ target }) => (target.closest('h2') ? [{ label: 'Copy link to heading' }] : [{ label: 'Quote' }, { label: 'Look up' }])}
    >
      <div style={ground}>
        <h2 style={{ margin: '0 0 12px' }}>A heading</h2>
        <p style={{ margin: 0, maxWidth: '62ch' }}>Text with other options than its heading.</p>
      </div>
    </RestingHand>
  ),
  parameters: {
    docs: {
      source: {
        code: `<RestingHand
  options={({ target }) =>
    target.closest('h2')
      ? [{ label: 'Copy link to heading' }]
      : [{ label: 'Quote' }, { label: 'Look up' }]
  }
>
  <h2>A heading</h2>
  <p>Text with other options than its heading.</p>
</RestingHand>`,
      },
    },
  },
};
