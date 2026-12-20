import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../Button';
import { IconButton } from '../../IconButton';
import { Tooltip, TooltipLayer } from './Tooltip';
import type { TooltipLayerProps } from './Tooltip';

const meta = {
  id: 'components-tooltip',
  title: 'Menus and actions/Tooltip',
  component: TooltipLayer,
  subcomponents: { Tooltip },
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    noOverflowAt: [320],
    docs: {
      // The layer listens to its whole page, so every story gets a page of its own.
      story: { inline: false, height: '260px' },
      description: {
        component:
          'A short text about a control, with the key that does the same. Mount `TooltipLayer` once; then any element with `data-tip`, and `data-tip-key` for its key, has a tooltip.\n\n' +
          '**When it shows.** After a short delay under the mouse, at once on keyboard focus, never on touch. Escape, a press, scrolling or leaving takes it away. It stays while the pointer is on it, and one that came with keyboard focus stays until the focus moves on.\n\n' +
          '**An addition, never the only place.** Touch shows no tooltip, so a control needs its name and anything a person must know elsewhere too. `IconButton` keeps its `label`.\n\n' +
          '**Keys.** Write the parts with a space between them, `data-tip-key="⌘ ⇧ S"`. Screen readers hear the text, not the key: list the keys of your app somewhere else too.\n\n' +
          '**A disabled button** shows its tooltip under the mouse: a good place to say why it is disabled.\n\n' +
          '**A control that takes no `data-tip`** gets it on an element around it; the control inside is the one described.',
      },
    },
  },
  args: { delay: 450, gap: 6, side: 'bottom', staysUnderPointer: true, keys: 'each', maxWidth: 24 },
  argTypes: {
    delay: { control: { type: 'range', min: 0, max: 1500, step: 50 } },
    gap: { control: { type: 'range', min: 0, max: 24, step: 1 } },
    side: { control: 'inline-radio', options: ['bottom', 'top'] },
    keys: { control: 'inline-radio', options: ['each', 'one'] },
    maxWidth: { control: { type: 'range', min: 8, max: 40, step: 1 } },
  },
} satisfies Meta<typeof TooltipLayer>;

export default meta;
type Story = StoryObj<typeof meta>;

const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' };

const Toolbar = () => (
  <div style={row} role="toolbar" aria-label="Edit">
    <IconButton icon="Chevron Left" label="Back" data-tip="Back to the page before" data-tip-key="⌥ ←" />
    <IconButton icon="Chevron Right" label="Forward" data-tip="On to the next page" data-tip-key="⌥ →" />
    <IconButton icon="Fullscreen" label="Full screen" data-tip="Fill the screen" data-tip-key="F" />
    <Button data-tip="Keep a copy of this page" data-tip-key="⌘ ⇧ S">Save</Button>
    <Button disabled data-tip="Select something first" data-tip-key="⌫">Delete</Button>
    <Button data-tip="Sends the page to everyone in the group. They see your changes at once, and each of them can answer beside the line.">Share</Button>
    <Button>No tooltip</Button>
  </div>
);

/** Hover, or press Tab. Delete is disabled and still says why. Share has a long text. */
export const InAToolbar: Story = {
  render: (args: TooltipLayerProps) => (
    <div style={{ padding: '96px 24px' }}><Toolbar /><TooltipLayer {...args} /></div>
  ),
};

/** Near an edge it moves inwards, and changes its side where there is no room. */
export const AtTheEdges: Story = {
  render: (args: TooltipLayerProps) => (
    <div>
      {(['left', 'right'] as const).flatMap((x) => (['top', 'bottom'] as const).map((y) => (
        <div key={x + y} style={{ position: 'fixed', [x]: 8, [y]: 8 }}>
          <Button data-tip={`A tooltip for the ${y} ${x} corner of the window`} data-tip-key="⌘ K">{`${y} ${x}`}</Button>
        </div>
      )))}
      <TooltipLayer {...args} />
    </div>
  ),
};

/** Only the look, always visible, for comparing themes. */
export const Look: Story = {
  render: ({ keys, maxWidth }: TooltipLayerProps) => {
    const style = { position: 'static', width: 'fit-content', '--tooltip-max': `${maxWidth}rem` } as React.CSSProperties;
    return (
      <div style={{ display: 'grid', gap: 24, padding: 24 }}>
        <Tooltip text="Without a key" keys={keys} style={style} />
        <Tooltip text="Fill the screen" keyHint="F" keys={keys} style={style} />
        <Tooltip text="Keep a copy of this page" keyHint="⌘ ⇧ S" keys={keys} style={style} />
        <Tooltip text="annual-report-with-a-very-long-file-name-that-has-no-spaces-at-all.pdf" keyHint="F" keys={keys} style={style} />
        <Tooltip text="A long text wraps at the widest a tooltip may get, and its key stays on the right of the first line." keyHint="⌘ K" keys={keys} style={style} />
      </div>
    );
  },
};
