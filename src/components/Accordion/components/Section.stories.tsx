import type { Meta, StoryObj } from '@storybook/react-vite';
import { Section } from './Section';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-accordion-section',
  title: 'Layout and organization/Accordion/Section',
  component: Section,
  parameters: {
    layout: 'centered',
    projectMeta: componentRegistry['Accordion'],
  },
  tags: ['autodocs'],
} satisfies Meta<typeof Section>;

export default meta;
type Story = StoryObj<typeof meta>;

const defaultContent = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Eget quam netus consectetur magnis. Lorem est ac duis risus semper. Nunc faucibus turpis ac sollicitudin suscipit imperdiet est, cursus.';

export const Default: Story = {
  args: {
    title: 'Title',
    children: defaultContent,
  },
};

export const Hover: Story = {
  args: {
    title: 'Title',
    children: defaultContent,
    isHovered: true,
  },
};

export const Active: Story = {
  args: {
    title: 'Title',
    children: defaultContent,
    isActive: true,
  },
};

export const Expanded: Story = {
  args: {
    title: 'Title',
    children: defaultContent,
    defaultExpanded: true,
  },
};

export const ExpandedHover: Story = {
  args: {
    title: 'Title',
    children: defaultContent,
    defaultExpanded: true,
    isHovered: true,
  },
};

export const ExpandedActive: Story = {
  args: {
    title: 'Title',
    children: defaultContent,
    defaultExpanded: true,
    isActive: true,
  },
};

/**
 * Regression story for DMNC-928: content far taller than the old 500px
 * max-height cap must be fully visible when expanded — nothing clipped,
 * the section grows to its natural content height.
 */
export const ExpandedTallContent: Story = {
  args: {
    title: 'Tall content (regression: DMNC-928)',
    defaultExpanded: true,
    children: (
      <div>
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i} style={{ marginBottom: 'var(--spacing-4, 16px)' }}>
            Paragraph {i + 1} of 12 — {defaultContent}
          </p>
        ))}
        <button type="button">Reachable control below 500px</button>
      </div>
    ),
  },
};
/**
 * Regression story for DMNC-1867: a long line that truncates inside the open
 * Section must not make the Section wider than its column. Checked at phone
 * widths by the overflow guard.
 */
export const ExpandedLongLine: Story = {
  parameters: { layout: 'padded', noOverflowAt: [320, 390] },
  args: {
    title: 'Long line (regression: DMNC-1867)',
    defaultExpanded: true,
    children: (
      <p style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        Example Track 07 – Extended Rehearsal Version (Take 3, Second Microphone, Room B) – 2026-03-14
      </p>
    ),
  },
};
