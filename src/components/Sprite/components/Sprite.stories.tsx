import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sprite, SPRITE_NAMES } from './Sprite';

const meta = {
  id: 'components-sprite',
  title: 'Content/Sprite',
  component: Sprite,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Small pixel drawings in the style of DOS games, 16 by 16 pixels. The theme sets the colours: the true DOS colours in most themes, amber shades only under `pure-amber` and `amber-paper`, four colours under the CGA mode themes, and a dark outline on a light ground. A sprite is an illustration; for a control\'s glyph use `Icon`.',
      },
    },
  },
  args: { name: 'hammer' },
  argTypes: { name: { control: 'select', options: SPRITE_NAMES } },
  tags: ['autodocs'],
} satisfies Meta<typeof Sprite>;

export default meta;
type Story = StoryObj<typeof meta>;

const Sheet: React.FC<{ animated?: boolean }> = ({ animated }) => (
  <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-6 p-0 text-dos-text-primary">
    {SPRITE_NAMES.map((name) => (
      <li key={name} className="flex flex-col items-center gap-2 text-center">
        <Sprite name={name} size={64} animated={animated} />
        {name}
      </li>
    ))}
  </ul>
);

export const Default: Story = {};

/** Every drawing, still. */
export const All: Story = {
  render: () => <Sheet />,
  parameters: { noOverflowAt: [320, 390] },
};

/** Every drawing, moving. They hold still when the reader asks for reduced motion. */
export const Animated: Story = {
  render: () => <Sheet animated />,
};

/** Multiples of 16 keep every pixel the same size. */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-end gap-4">
      {[16, 32, 48, 64, 96].map((size) => (
        <Sprite key={size} name="chest" size={size} />
      ))}
    </div>
  ),
};

/** With a `title` the sprite is an image with a name; without one, screen readers skip it. */
export const OnAnEmptyPage: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-4 p-8 text-center text-dos-text-primary">
      <Sprite name="wanderer" size={96} title="A wanderer with a staff" />
      <p className="m-0">Nothing here. The path ends at this page.</p>
    </div>
  ),
};
