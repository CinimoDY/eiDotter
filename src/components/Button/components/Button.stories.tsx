import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { ForcedButton } from '../../../fixtures/ButtonStates';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-button',
  title: 'Menus and actions/Button',
  component: Button,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    projectMeta: componentRegistry['Button'],
    docs: {
      description: {
        component:
          '**Hover:** no glow, no text glow, no warm-up. Primary and destructive invert (their fill colour ' +
          'becomes the text on the ground) and thicken the border inward by `--eidotter-btn-hover-ring` (3px); ' +
          'secondary, ghost and tertiary keep their colours and thicken the ' +
          'border inward by 2px; link changes colour and gets a 2px underline. 100 ms, ease-out; none under reduced ' +
          'motion. Pressed and focus are unchanged, pressed glow included. **Link mode:** `href` renders an ' +
          'anchor with the same classes, `external` adds a new tab and a visible ↗, `linkComponent` takes a router ' +
          'link; a disabled or unsafe link is a non-focusable span with `aria-disabled`. Without `href` the markup is ' +
          'unchanged from 0.47.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'destructive', 'ghost', 'link'],
      defaultValue: 'primary'
    },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl'],
      defaultValue: 'md'
    },
    type: {
      control: 'select',
      options: ['button', 'submit', 'reset'],
      defaultValue: 'button'
    },
    disabled: { control: 'boolean', defaultValue: false },
    loading: { control: 'boolean', defaultValue: false },
    fullWidth: { control: 'boolean', defaultValue: false },
    iconOnly: { control: 'boolean', defaultValue: false },
    children: { control: 'text', defaultValue: 'Button' },
    href: { control: 'text' },
    external: { control: 'boolean' },
    linkComponent: { control: false },
    onClick: { action: 'clicked' }
  }
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  args: { children: 'Default Button' },
};

// Variants
export const Primary: Story = {
  args: { variant: 'primary', children: 'Primary Button' },
};

export const Secondary: Story = {
  args: { variant: 'secondary', children: 'Secondary Button' },
};

export const Tertiary: Story = {
  args: { variant: 'tertiary', children: 'Tertiary Button' },
};

export const Destructive: Story = {
  args: { variant: 'destructive', children: 'Destructive Button' },
};

export const Ghost: Story = {
  args: { variant: 'ghost', children: 'Ghost Button' },
};

export const Link: Story = {
  args: { variant: 'link', children: 'Link Button' },
};

// Sizes
export const ExtraSmall: Story = {
  args: { size: 'xs', children: 'XS Button' },
};

export const Small: Story = {
  args: { size: 'sm', children: 'SM Button' },
};

export const Medium: Story = {
  args: { size: 'md', children: 'MD Button' },
};

export const Large: Story = {
  args: { size: 'lg', children: 'LG Button' },
};

export const ExtraLarge: Story = {
  args: { size: 'xl', children: 'XL Button' },
};

// States
export const Disabled: Story = {
  args: { disabled: true, children: 'Disabled Button' },
};

export const Loading: Story = {
  args: { loading: true, children: 'Loading Button' },
};

export const FullWidth: Story = {
  args: { fullWidth: true, children: 'Full Width Button' },
  parameters: { layout: 'fullscreen' },
};

export const IconOnly: Story = {
  args: { iconOnly: true, children: 'X', 'aria-label': 'Close' },
};

// Gallery stories
export const AllVariants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="tertiary">Tertiary</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
};

export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
      <Button size="xs">XS</Button>
      <Button size="sm">SM</Button>
      <Button size="md">MD</Button>
      <Button size="lg">LG</Button>
      <Button size="xl">XL</Button>
    </div>
  ),
};

export const AllStates: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button>Normal</Button>
      <Button disabled>Disabled</Button>
      <Button loading>Loading</Button>
    </div>
  ),
};

// Phosphor interaction states
export const PhosphorStates: Story = {
  render: () => (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: '24px', padding: '32px',
      background: 'var(--color-semantic-background-primary)', borderRadius: '4px',
    }}>
      <div style={{
        fontFamily: 'var(--typography-font-family-primary, monospace)',
        color: 'var(--color-semantic-text-primary, #b87c1a)',
        fontSize: '12px', marginBottom: '8px',
      }}>
        Hover and click each variant. Hover has no glow; the phosphor glow is the press.
      </div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="primary">Primary</Button>
        <span style={{ fontFamily: 'monospace', color: 'var(--color-semantic-text-muted, #b87c1a)', fontSize: '11px' }}>
          inverts, border +3px inward; press: 3-layer bloom + scanline crawl
        </span>
      </div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="secondary">Secondary</Button>
        <span style={{ fontFamily: 'monospace', color: 'var(--color-semantic-text-muted, #b87c1a)', fontSize: '11px' }}>
          border +2px inward, no fill; press: 2-layer bloom
        </span>
      </div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="tertiary">Tertiary</Button>
        <span style={{ fontFamily: 'monospace', color: 'var(--color-semantic-text-muted, #b87c1a)', fontSize: '11px' }}>
          border shows, +2px inward; press: 1-layer glow
        </span>
      </div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="destructive">Destructive</Button>
        <span style={{ fontFamily: 'monospace', color: 'var(--color-semantic-text-muted, #b87c1a)', fontSize: '11px' }}>
          inverts, border +3px inward; press: red phosphor glow
        </span>
      </div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="ghost">Ghost</Button>
        <span style={{ fontFamily: 'monospace', color: 'var(--color-semantic-text-muted, #b87c1a)', fontSize: '11px' }}>
          border +2px inward, no fill; press: 1-layer bloom
        </span>
      </div>
      <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap' }}>
        <Button variant="link">Link</Button>
        <span style={{ fontFamily: 'monospace', color: 'var(--color-semantic-text-muted, #b87c1a)', fontSize: '11px' }}>
          colour and a 2px underline; press: dims
        </span>
      </div>
    </div>
  ),
  parameters: { layout: 'padded' },
};

export const FormButtons: Story = {
  render: () => (
    <form style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      <Button type="submit" variant="primary">Submit</Button>
      <Button type="reset" variant="secondary">Reset</Button>
      <Button type="button" variant="ghost">Cancel</Button>
    </form>
  ),
};

// Hover and link mode

const hoverVariants = ['primary', 'secondary', 'tertiary', 'destructive', 'ghost', 'link'] as const;

export const HoverStates: Story = {
  name: 'Hover states',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'Every variant at rest, hovered, hovered with keyboard focus, and pressed. The middle three columns are ' +
          'inert copies that show the state without a pointer: they carry the attributes React Aria sets ' +
          '(`data-hovered`, `data-pressed`), so the look comes from Button.css itself; only the focus ring is drawn ' +
          'by the story. The last column holds real Buttons: hover, press and Tab to them.',
      },
    },
  },
  render: () => (
    <div className="story-btn-demo-table">
      <span className="story-btn-demo-table__head" />
      <span className="story-btn-demo-table__head">rest</span>
      <span className="story-btn-demo-table__head">hover</span>
      <span className="story-btn-demo-table__head">hover + focus</span>
      <span className="story-btn-demo-table__head">pressed</span>
      <span className="story-btn-demo-table__head">real</span>
      {hoverVariants.map((v) => (
        <React.Fragment key={v}>
          <span className="story-btn-demo-table__name">{v}</span>
          <ForcedButton state="rest" variant={v}>Save</ForcedButton>
          <ForcedButton state="hover" variant={v}>Save</ForcedButton>
          <ForcedButton state="hover" focused variant={v}>Save</ForcedButton>
          <ForcedButton state="pressed" variant={v}>Save</ForcedButton>
          <Button variant={v}>Save</Button>
        </React.Fragment>
      ))}
    </div>
  ),
};

export const LinkMode: Story = {
  name: 'Link mode, every variant',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        story:
          'Each row: a link Button, its hover (inert copy), and a disabled link (a non-focusable span with ' +
          '`aria-disabled`). Last row: two external links, with a visible ↗ and a hidden "opens in a new tab". ' +
          'Tab through the first column to see focus.',
      },
    },
  },
  render: () => (
    <div className="story-btn-demo-table" style={{ gridTemplateColumns: 'minmax(7rem, 12rem) repeat(3, max-content)' }}>
      <span className="story-btn-demo-table__head" />
      <span className="story-btn-demo-table__head">link</span>
      <span className="story-btn-demo-table__head">hover</span>
      <span className="story-btn-demo-table__head">disabled</span>
      {hoverVariants.map((v) => (
        <React.Fragment key={v}>
          <span className="story-btn-demo-table__name">{v}</span>
          <Button href="#start" variant={v}>Start</Button>
          <ForcedButton state="hover" href="#start" variant={v}>Start</ForcedButton>
          <Button href="#start" variant={v} disabled>Start</Button>
        </React.Fragment>
      ))}
      <span className="story-btn-demo-table__name">external</span>
      <Button href="https://example.com" external variant="secondary">Docs</Button>
      <Button href="https://example.com" external variant="link">Docs</Button>
      <span />
    </div>
  ),
};
