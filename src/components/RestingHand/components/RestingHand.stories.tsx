import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '../../Card';
import { LedgerRow } from '../../LedgerRow';
import { RestingHand } from './RestingHand';
import type { RestingHandOption } from './RestingHand';

const meta: Meta<typeof RestingHand> = {
  id: 'components-restinghand',
  title: 'Navigation and search/RestingHand',
  component: RestingHand,
  parameters: {
    docs: {
      description: {
        component:
          'The resting hand gesture: let the mouse lie still on something, and the yolk comes with what can be done there. A right click, the keyboard\'s menu key and a held finger open the same options. ' +
          'Surfaces can be nested; the innermost one with options answers. The options are a shortcut: everything in them needs a visible way elsewhere too. ' +
          'On a surface people read on, set `rest={false}`: a resting mouse would keep opening the options there.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RestingHand>;

const ground: React.CSSProperties = { background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: 24, minHeight: 420, boxSizing: 'border-box' };

function Surfaces() {
  const [said, setSaid] = useState('Nothing chosen yet.');
  const say = (...labels: string[]): RestingHandOption[] => labels.map((label) => ({ label, onSelect: () => setSaid(label) }));
  return (
    <RestingHand wink options={[]} label="Page options">
      <div style={ground}>
        <p style={{ margin: '0 0 8px', maxWidth: '62ch' }}>Let the mouse lie still on a card or a row for a second, or right-click it. Here, beside them, the yolk only winks.</p>
        <p role="status" style={{ margin: '0 0 24px' }}>{said}</p>
        <RestingHand options={say('Open', 'Compare', 'Copy link')} label="Card options" className="max-w-sm">
          <Card title="Principles">
            <p style={{ margin: 0 }}>A card with three options.</p>
          </Card>
        </RestingHand>
        <div style={{ marginTop: 24, maxWidth: 480 }}>
          {['Rent', 'Coffee'].map((row) => (
            <RestingHand key={row} options={say(`Edit ${row}`, `Split ${row}`)} label={`${row} options`}>
              <LedgerRow label={row} value="12.00" onPress={() => setSaid(row)} />
            </RestingHand>
          ))}
        </div>
      </div>
    </RestingHand>
  );
}

/** Each surface has its own options; the page around them has none. */
export const Default: Story = { render: () => <Surfaces /> };

/** One surface whose options depend on the place: the heading, or the text. */
export const ByPlace: Story = {
  render: () => (
    <RestingHand
      options={({ target }) => (target.closest('h2') ? [{ label: 'Copy link to heading' }] : [{ label: 'Quote' }, { label: 'Look up' }])}
    >
      <div style={ground}>
        <h2 style={{ margin: '0 0 12px' }}>A heading</h2>
        <p style={{ margin: 0, maxWidth: '62ch' }}>Text with other options than its heading.</p>
      </div>
    </RestingHand>
  ),
};
