import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from './Separator';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-separator',
  title: 'Layout and organization/Separator',
  component: Separator,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [{ name: 'dos', value: '#000000' }],
    },
    projectMeta: componentRegistry['Separator'],
  },
  tags: ['autodocs'],
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      defaultValue: 'horizontal',
    },
  },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = {
  args: {
    orientation: 'horizontal',
  },
  decorators: [
    (Story) => (
      <div style={{ width: '300px' }}>
        <p style={{ color: 'var(--color-semantic-text-brand)', marginBottom: '8px' }}>Content above</p>
        <Story />
        <p style={{ color: 'var(--color-semantic-text-brand)', marginTop: '8px' }}>Content below</p>
      </div>
    ),
  ],
};

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
  },
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '40px' }}>
        <span style={{ color: 'var(--color-semantic-text-brand)' }}>Left</span>
        <Story />
        <span style={{ color: 'var(--color-semantic-text-brand)' }}>Right</span>
      </div>
    ),
  ],
};
