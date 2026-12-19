import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-card',
  title: 'Content/Card',
  component: Card,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    projectMeta: componentRegistry['Card'],
    docs: {
      description: {
        component:
          'Link mode: with `href` ' +
          '(and `external` or a router `linkComponent`, as on Nav and Footer) the whole card is one link: one tab ' +
          'stop, the focus ring on the link, the interactive hover border on keyboard focus too, no underline. ' +
          'The children must not contain links or buttons. Without `href` the markup is unchanged.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'elevated', 'bordered', 'glow', 'interactive', 'minimal', 'callout'],
    },
    title: {
      control: 'text',
    },
    children: {
      control: 'text',
    },
    href: {
      control: 'text',
    },
    external: {
      control: 'boolean',
    },
    linkComponent: {
      control: false,
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    title: 'CARD.TXT',
    children: 'This is a DOS-themed card component for displaying content.',
  },
};

export const Elevated: Story = {
  args: {
    variant: 'elevated',
    title: 'ELEVATED.EXE',
    children: 'An elevated card with a drop shadow effect.',
  },
};

export const Bordered: Story = {
  args: {
    variant: 'bordered',
    title: 'BORDERED.SYS',
    children: 'A card with yellow accent border.',
  },
};

export const Glow: Story = {
  args: {
    variant: 'glow',
    title: 'PHOSPHOR.CRT',
    children: 'A card with amber phosphor glow effect.',
  },
};

export const WithFooter: Story = {
  args: {
    title: 'FILE.DAT',
    children: 'Card content goes here.',
    footer: <span>Press any key to continue...</span>,
  },
};

export const NoTitle: Story = {
  args: {
    children: 'A card without a title header.',
  },
};

export const Interactive: Story = {
  args: {
    variant: 'interactive',
    children: 'A theme-aware card with hover state for clickable content.',
  },
};

export const Minimal: Story = {
  args: {
    variant: 'minimal',
    children: 'A simple content container — just border and background.',
  },
};

export const Callout: Story = {
  args: {
    variant: 'callout',
    children: 'A left-accent card for quotes, key insights, and highlighted content.',
  },
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
      <Card title="DEFAULT">Default variant</Card>
      <Card title="ELEVATED" variant="elevated">Elevated variant</Card>
      <Card title="BORDERED" variant="bordered">Bordered variant</Card>
      <Card title="GLOW" variant="glow">Glow variant</Card>
      <Card variant="interactive">Interactive variant</Card>
      <Card variant="minimal">Minimal variant</Card>
      <Card variant="callout">Callout variant</Card>
    </div>
  ),
};

const linkCards = [
  { key: 'one', heading: 'Project one', text: 'Short sample description of about ten words in length.', href: '#one' },
  { key: 'two', heading: 'Project two', text: 'Another sample description, kept to one or two lines.', href: '#two' },
  { key: 'three', heading: 'Project three', text: 'A third sample, this one opens in a new tab.', href: 'https://example.com', external: true },
];

const linkCardHeading: React.CSSProperties = {
  margin: '0 0 var(--spacing-2, 8px)',
  fontFamily: 'var(--typography-font-family-heading)',
  fontWeight: 400,
  fontSize: 'var(--typography-font-size-text-lg, 1.25rem)',
  color: 'var(--color-semantic-text-accent)',
};

export const LinkCards: Story = {
  name: 'Three link cards',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'Each card is one link (`href`; the third has `external`). Tab through them: one tab stop per card, the ' +
          'ring on the link, and the interactive border on focus as on hover. The heading stays an `<h3>` inside ' +
          'the link. `title` is a plain string in the window strip, so the heading lives in the body. The external ' +
          'card carries a hidden "opens in a new tab" and no visible marker.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: 'var(--spacing-4, 16px)',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))',
      }}
    >
      {linkCards.map((c) => (
        <Card key={c.key} variant="interactive" title="Sample" href={c.href} external={c.external}>
          <h3 style={linkCardHeading}>{c.heading}</h3>
          <p style={{ margin: 0 }}>{c.text}</p>
        </Card>
      ))}
    </div>
  ),
};
