import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ActionMenu } from './ActionMenu';
import type { ActionMenuEntry } from './ActionMenu';
import { Card } from '../../Card';
import { RestingHand } from '../../RestingHand';

const nothing = () => {};
const items: ActionMenuEntry[] = [
  { label: 'Open', onSelect: nothing, keyHint: '↵' },
  { label: 'Rename', onSelect: nothing, keyHint: 'F2' },
  { label: 'Move to', items: [{ label: 'Drafts', onSelect: nothing }, { label: 'Archive', onSelect: nothing }] },
  { label: 'Share', onSelect: nothing, disabled: true },
  'separator',
  { label: 'Delete', onSelect: nothing, destructive: true },
];

const meta = {
  id: 'components-actionmenu',
  title: 'Menus and actions/ActionMenu',
  component: ActionMenu,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'A button that opens a list of actions: three dots at the end of a row, or "Export ▾" in a toolbar.\n\n' +
          '**Which list is it?** Actions: ActionMenu. Choosing a value in a form: Select. Switches in a header: DisplayMenu. Pages of a site: YolkNav or Nav.\n\n' +
          '**One list, two ways in.** The options of a RestingHand are valid items, so a surface can offer the same list to a resting mouse and behind a visible button.\n\n' +
          'An item can have a key beside it (`keyHint`, shown only), an `icon`, a menu of its own (`items`), or be on or off (`checked`). Put the item that takes something away last, after a separator.',
      },
    },
  },
  args: { label: 'Actions for cover.png', items, iconVariant: 'outline' },
} satisfies Meta<typeof ActionMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreeDots: Story = {};

export const WithText: Story = {
  args: { label: 'Export', children: 'Export', items: [{ label: 'As a picture', onSelect: nothing }, { label: 'As text', onSelect: nothing }] },
};

/** Items that are on or off keep the menu open. */
export const OnAndOff: Story = {
  render: function View() {
    const [on, setOn] = useState({ grid: true, names: false });
    return (
      <ActionMenu
        label="View"
        items={[
          { label: 'Grid', checked: on.grid, onSelect: () => setOn({ ...on, grid: !on.grid }) },
          { label: 'Names', checked: on.names, onSelect: () => setOn({ ...on, names: !on.names }) },
          'separator',
          { label: 'Reset the view', onSelect: () => setOn({ grid: true, names: false }) },
        ]}
      >
        View
      </ActionMenu>
    );
  },
};

const shared = [{ label: 'Open', onSelect: nothing }, { label: 'Rename', onSelect: nothing }, { label: 'Copy', onSelect: nothing }];

/** Let the mouse lie still on the card, or press the three dots: the same list. */
export const SameListAsRestingHand: Story = {
  render: () => (
    <RestingHand options={shared} label="Actions for the card">
      <Card title="cover.png">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <span>Picture, 2.1 MB</span>
          <ActionMenu label="Actions for the card" items={shared} />
        </div>
      </Card>
    </RestingHand>
  ),
};
