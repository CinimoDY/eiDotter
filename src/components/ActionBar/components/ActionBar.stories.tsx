import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActionBar } from './ActionBar';
import { Input } from '../../Input';
import { Switch } from '../../Switch';

const meta = {
  id: 'components-actionbar',
  title: 'Menus and actions/ActionBar',
  component: ActionBar,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'A bar that appears when something waits for a decision: rows are selected, or a form has changes. It sticks to the lower edge of the area that scrolls, says what waits and offers up to three buttons.\n\n' +
          '**Keep it mounted** and switch `open`, so a screen reader hears the text when it comes. Focus that was in the bar when it closes goes back to where it came from.\n\n' +
          '**Not for a message.** Something that happened is a Notification; something that is wrong is an Alert.',
      },
    },
  },
  args: { open: true, children: '2 selected', actions: [] },
} satisfies Meta<typeof ActionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Selection: Story = {
  args: {
    children: '2 selected',
    actions: [
      { label: 'Clear', onPress: () => {} },
      { label: 'Move', onPress: () => {} },
      { label: 'Delete', onPress: () => {}, variant: 'destructive' },
    ],
  },
};

/** Change the name or the switch: the bar comes, and Reset or Save takes it away. */
export const UnsavedChanges: Story = {
  render: function Form() {
    const [saved, setSaved] = useState({ name: 'Home', loud: false });
    const [now, setNow] = useState(saved);
    const changed = now.name !== saved.name || now.loud !== saved.loud;
    return (
      <div style={{ display: 'grid', gap: 24, maxWidth: 480, minHeight: 220, alignContent: 'start' }}>
        <Input label="Name" value={now.name} onChange={(e) => setNow({ ...now, name: e.target.value })} />
        <Switch label="Sound" checked={now.loud} onChange={(loud) => setNow({ ...now, loud })} />
        <ActionBar
          open={changed}
          actions={[
            { label: 'Reset', onPress: () => setNow(saved) },
            { label: 'Save', onPress: () => setSaved(now), variant: 'primary' },
          ]}
        >
          Unsaved changes
        </ActionBar>
      </div>
    );
  },
};
