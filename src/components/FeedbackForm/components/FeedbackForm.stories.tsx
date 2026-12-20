import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentRegistry } from '@/components/registry';
import { Footer } from '../../Footer';
import { FeedbackError, FeedbackForm } from './FeedbackForm';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const meta = {
  id: 'components-feedbackform',
  title: 'Selection and input/FeedbackForm',
  component: FeedbackForm,
  tags: ['autodocs'],
  parameters: {
    projectMeta: componentRegistry['FeedbackForm'],
    noOverflowAt: [320, 390],
    docs: {
      description: {
        component:
          'One quiet line that opens a small form: a message, its kind and an optional mail address. Put it at the ' +
          'end of a page, for example as children of `Footer`. It sends nothing by itself: `onSend` gets the entry, ' +
          'the site adds its project, page and version, and the promise resolves to a reference. If it rejects, or ' +
          'no answer comes within `timeout`, the form says so and keeps the text. Throw a `FeedbackError` to pick a ' +
          'text from `labels.errors`.\n\n`website` is a field people cannot see and `elapsed` the time since opening; ' +
          'both help the receiving side to refuse programs.',
      },
    },
  },
  args: {
    onSend: async () => {
      await wait(600);
      return 'F-7KM2QX';
    },
  },
} satisfies Meta<typeof FeedbackForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

/** Sending fails: the form says so and keeps the text. */
export const SendingFails: Story = {
  args: {
    defaultOpen: true,
    onSend: async () => {
      await wait(600);
      throw new FeedbackError('too-often');
    },
  },
};

export const InAFooter: Story = {
  render: (args) => (
    <Footer copyright="2026 Example">
      <FeedbackForm {...args} />
    </Footer>
  ),
};
