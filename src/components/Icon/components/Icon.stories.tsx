import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon, ICON_NAMES } from './Icon';
import { Sprite, SPRITE_NAMES } from '@/components/Sprite';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-icon',
  title: 'Content/Icon',
  component: Icon,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    projectMeta: componentRegistry['Icon'],
  },
  tags: ['autodocs'],
  argTypes: {
    name: {
      control: 'select',
      options: ICON_NAMES,
    },
    size: {
      control: 'select',
      options: ['L', 'S', 'XS'],
    },
    color: {
      control: 'select',
      options: [
        'var(--color-semantic-text-primary)',
        'var(--color-semantic-link-default)',
        'var(--color-semantic-link-hover)',
        'var(--color-semantic-text-disabled)',
      ],
    },
    onClick: { action: 'clicked' },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof Icon>;

export const Default: Story = {
  args: {
    name: 'Info',
    size: 'L',
  },
};

export const IconGrid: Story = {
  render: () => (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
      gap: '8px',
      padding: '16px',
      maxWidth: '800px',
      textAlign: 'center',
    }}>
      {ICON_NAMES.map((name) => (
        <div key={name} style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '4px',
          padding: '12px 4px',
          borderRadius: '2px',
          border: '1px solid var(--color-semantic-border-default)',
        }}>
          <Icon name={name} size="L" />
          <div style={{
            fontSize: '10px',
            fontFamily: 'var(--typography-font-family-primary)',
            lineHeight: 1.2,
            wordBreak: 'break-word' as const,
          }}>
            {name}
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <Icon name="Info" size="XS" />
      <Icon name="Info" size="S" />
      <Icon name="Info" size="L" />
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <Icon name="Info" size="L" />
      <Icon name="Info" size="L" color="var(--color-semantic-link-default)" />
      <Icon name="Info" size="L" color="var(--color-semantic-link-hover)" />
      <Icon name="Info" size="L" color="var(--color-semantic-text-disabled)" />
    </div>
  ),
};

/**
 * Regression story for DMNC-929: Icon must inherit the surrounding text color.
 * On an amber surface with dark text (like the Section header in hover/expanded
 * state), the icon has to render dark — a hardcoded amber would vanish into
 * the fill.
 */
export const InheritsSurfaceColor: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        background: 'var(--color-semantic-background-accent)',
        color: 'var(--color-semantic-text-on-accent)',
        padding: '8px 16px',
        fontFamily: 'var(--typography-font-family-primary)',
      }}
    >
      Dark text on amber fill
      <Icon name="Chevron Down" size="S" />
    </div>
  ),
};

/** One base drawing and its variations. At 16 px they still tell apart. */
export const Variations: Story = {
  render: () => (
    <div className="flex flex-col gap-4 text-dos-text-primary">
      {(['L', 'S', 'XS'] as const).map((size) => (
        <div key={size} className="flex items-center gap-6">
          <Icon name="Microphone" size={size} />
          <Icon name="Microphone Recording" size={size} />
          <Icon name="Microphone Off" size={size} />
        </div>
      ))}
    </div>
  ),
};

const sheet = 'm-0 grid list-none grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-6 p-0';
const cell = 'flex flex-col items-center gap-2 text-center';

/**
 * The whole collection: every icon, then every sprite. Look here before drawing
 * a new one. An icon is a glyph in the colour of the text, for controls and
 * labels; a sprite is a small illustration in the theme's DOS colours.
 */
export const IconsAndSprites: Story = {
  parameters: { layout: 'padded', noOverflowAt: [320, 390] },
  render: () => (
    <div className="flex flex-col gap-6 text-dos-text-primary">
      <h2 className="m-0">Icons</h2>
      <ul className={sheet}>
        {ICON_NAMES.map((name) => (
          <li key={name} className={cell}>
            <span className="flex items-end gap-3">
              <Icon name={name} size="L" decorative />
              <Icon name={name} size="XS" decorative />
            </span>
            {name}
          </li>
        ))}
      </ul>
      <h2 className="m-0">Sprites</h2>
      <ul className={sheet}>
        {SPRITE_NAMES.map((name) => (
          <li key={name} className={cell}>
            <Sprite name={name} size={64} />
            {name}
          </li>
        ))}
      </ul>
    </div>
  ),
};
