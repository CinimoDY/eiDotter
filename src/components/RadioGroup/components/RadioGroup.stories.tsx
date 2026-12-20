import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadioGroup } from './RadioGroup';

const meta = {
  id: 'components-radiogroup',
  title: 'Selection and input/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'One choice out of a few, all of them in sight.\n\n' +
          '**Which one is it?** Two to six options that are worth comparing: RadioGroup. More, or little room: Select. On and off: Switch. Several at once: Checkbox.\n\n' +
          'Tab goes to the chosen option, the arrow keys choose another one.',
      },
    },
  },
  args: {
    label: 'Sound card',
    defaultValue: 'adlib',
    options: [
      { value: 'none', label: 'None' },
      { value: 'speaker', label: 'PC speaker' },
      { value: 'adlib', label: 'AdLib' },
    ],
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescriptions: Story = {
  args: {
    label: 'Who can see it',
    defaultValue: 'me',
    description: 'You can change this later.',
    options: [
      { value: 'me', label: 'Only me' },
      { value: 'link', label: 'Anyone with the link', description: 'Search engines do not find it.' },
      { value: 'all', label: 'Everyone', disabled: true, description: 'Add a title first.' },
    ],
  },
};

export const Horizontal: Story = { args: { orientation: 'horizontal' } };

export const WithAnError: Story = { args: { defaultValue: undefined, errorMessage: 'Choose a sound card', isRequired: true } };
