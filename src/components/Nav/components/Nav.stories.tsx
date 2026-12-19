import React, { useEffect, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Nav, DesktopNav, MobileNav } from './Nav';

const sampleItems = [
  { label: 'projects', href: '/projects' },
  { label: 'tiny ideas', href: '/blog' },
  { label: 'contact', href: '/contact' },
];

const richer = [
  { label: 'work', href: '/work' },
  { label: 'projects', href: '/projects' },
  { label: 'blog', href: '/blog' },
  { label: 'contact', href: '/contact' },
];

const meta = {
  id: 'components-nav',
  title: 'Navigation and search/Nav',
  component: Nav,
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'dos',
      values: [{ name: 'dos', value: '#000000' }],
    },
    docs: {
      description: {
        component:
          'A flat list of links: a desktop row and, below 768px, a MENU panel with a focus trap and Escape. ' +
          'The current page is a filled, ' +
          'inverted label, as a selected Tag (`activeCue="underline"` keeps the earlier underline where it is ' +
          'wanted); hover inverts the same way, 100ms ease-out, no glow, and not animated under reduced motion; ' +
          '`activeMatch="prefix"` keeps a section marked on its detail pages; an item with `onAction` instead of ' +
          '`href` is a button with the same look (sign-out); items may carry `children` (type only, not ' +
          'rendered: the flat fallback under a nested navigation). Without the new props the markup is unchanged. ' +
          'Under forced colours the fill falls back to the underline.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['retro', 'modern'] },
    activeHref: { control: 'text' },
    activeMatch: { control: 'inline-radio', options: ['exact', 'prefix'] },
    activeCue: { control: 'inline-radio', options: ['fill', 'underline'] },
  },
} satisfies Meta<typeof Nav>;

export default meta;
type Story = StoryObj<typeof Nav>;

// ─── Desktop ───────────────────────────────────────────────────────────────

export const RetroDesktop: Story = {
  name: 'Desktop – Retro',
  render: () => (
    <div style={{ padding: '16px' }}>
      <DesktopNav items={sampleItems} activeHref="/projects" variant="retro" />
    </div>
  ),
};

export const ModernDesktop: Story = {
  name: 'Desktop – Modern',
  render: () => (
    <div style={{ padding: '16px', backgroundColor: '#fff' }}>
      <DesktopNav items={sampleItems} activeHref="/blog" variant="modern" />
    </div>
  ),
  parameters: {
    backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }] },
  },
};

// ─── Mobile: MENU trigger ──────────────────────────────────────────────────

/**
 * Shows the MENU text button in its resting state at mobile width.
 * Click it to open the flyout panel.
 */
export const MobileTrigger: Story = {
  name: 'Mobile – MENU trigger (closed)',
  render: () => (
    <div style={{ padding: '16px' }}>
      <MobileNav items={sampleItems} activeHref="/projects" variant="retro" />
    </div>
  ),
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    docs: {
      description: {
        story:
          'The MENU text button replaces the previous hamburger icon. Click to open the right-side flyout panel.',
      },
    },
  },
};

// ─── Mobile: panel open ────────────────────────────────────────────────────

/**
 * Helper: renders MobileNav and immediately clicks the MENU trigger
 * so the flyout panel is open on load (no `play` dep required).
 */
function MobileNavOpen(props: React.ComponentProps<typeof MobileNav>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const btn = ref.current?.querySelector<HTMLButtonElement>(
      '.eidotter-nav__menu-trigger',
    );
    btn?.click();
  }, []);
  return (
    <div ref={ref}>
      <MobileNav {...props} />
    </div>
  );
}

export const MobilePanelOpen: Story = {
  name: 'Mobile – flyout panel (open)',
  render: () => (
    <MobileNavOpen items={richer} activeHref="/work" variant="retro" />
  ),
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    docs: {
      description: {
        story:
          'The flyout panel slides in from the right. Nav links are right-aligned and uppercase. ' +
          'Clicking any link, the backdrop, the ✕ button, or pressing Escape closes the panel.',
      },
    },
  },
};

export const MobilePanelOpenModern: Story = {
  name: 'Mobile – flyout panel, Modern variant',
  render: () => (
    <MobileNavOpen items={richer} activeHref="/projects" variant="modern" />
  ),
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    backgrounds: { default: 'light', values: [{ name: 'light', value: '#ffffff' }] },
  },
};

// ─── Full (mobile + desktop combined) ──────────────────────────────────────

export const FullNav: Story = {
  name: 'Full Nav (responsive)',
  args: {
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
  },
};

// ─── Current page, prefix matching and action items ─────────────────────────

const deeper = [
  { label: 'work', href: '/work' },
  { label: 'notes', href: '/notes' },
  { label: 'tools', href: '/tools' },
  { label: 'about', href: '/about' },
];

export const CurrentPageCues: Story = {
  name: 'Current page: fill (default) and underline',
  render: () => (
    <div style={{ padding: '16px', display: 'grid', gap: '24px' }}>
      <div>
        <p style={{ margin: '0 0 8px' }}>activeCue="fill" (default)</p>
        <DesktopNav items={deeper} activeHref="/notes" />
      </div>
      <div>
        <p style={{ margin: '0 0 8px' }}>activeCue="underline"</p>
        <DesktopNav items={deeper} activeHref="/notes" activeCue="underline" />
      </div>
      <div style={{ padding: '16px', backgroundColor: '#fff', color: '#000' }}>
        <p style={{ margin: '0 0 8px' }}>modern, fill</p>
        <DesktopNav items={deeper} activeHref="/notes" variant="modern" />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The current page is marked by a fill, not by colour alone, and carries `aria-current="page"`. Hover ' +
          'any link: it inverts the same way. Desktop links are padded inside a negative margin, so the row does ' +
          'not move when the fill moves.',
      },
    },
  },
};

export const PrefixMatch: Story = {
  name: 'activeMatch="prefix" on a detail page',
  render: () => (
    <div style={{ padding: '16px', display: 'grid', gap: '24px' }}>
      <div>
        <p style={{ margin: '0 0 8px' }}>activeHref="/notes/2026-11-30", exact (default): nothing marked</p>
        <DesktopNav items={deeper} activeHref="/notes/2026-11-30" />
      </div>
      <div>
        <p style={{ margin: '0 0 8px' }}>activeHref="/notes/2026-11-30", prefix: notes stays marked</p>
        <DesktopNav items={deeper} activeHref="/notes/2026-11-30" activeMatch="prefix" />
      </div>
    </div>
  ),
};

export const ActionItem: Story = {
  name: 'Action item (sign out)',
  render: () => (
    <div style={{ padding: '16px' }}>
      <DesktopNav
        items={[
          { label: 'patients', href: '/patients' },
          { label: 'sign out', onAction: () => { /* demo */ } },
        ]}
        activeHref="/patients"
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'An item with `onAction` renders a `<button type="button">` with the links\' look: a real control ' +
          'in place of a link to `#`. In the MENU panel the panel closes first, then `onAction` runs.',
      },
    },
  },
};

export const MobilePanelWithAction: Story = {
  name: 'Mobile – panel with fill and an action',
  render: () => (
    <MobileNavOpen
      items={[...deeper, { label: 'sign out', onAction: () => { /* demo */ } }]}
      activeHref="/notes/today"
      activeMatch="prefix"
      variant="retro"
    />
  ),
  parameters: {
    viewport: { defaultViewport: 'phone375' },
  },
};
