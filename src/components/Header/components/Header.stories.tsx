import React, { useEffect, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Header } from './Header';
import { Switch } from '../../Switch';
import { Select } from '../../Select';
import { Tabs } from '../../Tabs';
// Story helpers: a row of link Tags, and an iframe at a fixed width.
import { TagMenu } from '../../../fixtures/TagMenu';
import { Frame } from '../../../fixtures/storyLayout';

const sampleItems = [
  { label: 'projects', href: '/projects' },
  { label: 'tiny ideas', href: '/blog' },
  { label: 'contact', href: '/contact' },
];

// Context-row fixture (DMNC-1326). `misc` uses an unknown icon name on purpose
// to demonstrate the label-only fallback (no icon, no empty wrapper span).
const contextCategories = [
  { key: 'work',  label: 'work',  icon: 'App',    href: '/work' },
  { key: 'ideas', label: 'ideas', icon: 'Info',   href: '/ideas' },
  { key: 'misc',  label: 'misc',  icon: 'folder', href: '/misc' },
];

const meta = {
  id: 'components-header',
  title: 'Layout and organization/Header',
  component: Header,
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'dos',
      values: [{ name: 'dos', value: '#000000' }],
    },
    docs: {
      description: {
        component: [
          'The top bar: brand on the left, `Nav` built from `items`, an `end` slot on the right, an optional `context` row.',
          '',
          'New, all opt-in:',
          '`nav` (a navigation node in place of the built-in Nav, e.g. a row of link Tags or a nested navigation),',
          '`controls` (a row under the brand row at every width, for chrome controls such as a year or a filter),',
          '`activeMatch="prefix"` (a section stays marked on its detail pages), action items in `items`',
          '(`{ label, onAction }`, rendered as buttons, e.g. sign-out) and `activeCue` (passed to Nav; the current',
          'page is a fill by default). Without them the markup is unchanged; the current page now looks filled (Nav).',
          '',
          '**Recipe: the one wrapper every site needs.** Header cannot read the route itself, so each site writes one',
          'small client component that feeds it the router\'s link and path. Not a prop on purpose.',
          '',
          'Next.js (App Router):',
          '',
          '```tsx',
          "'use client';",
          "import Link from 'next/link';",
          "import { usePathname } from 'next/navigation';",
          "import { Header, type HeaderProps } from 'eidotter';",
          '',
          "export function SiteHeader(props: Omit<HeaderProps, 'linkComponent' | 'activeHref'>) {",
          '  const pathname = usePathname();',
          '  return <Header {...props} linkComponent={Link} activeHref={pathname} activeMatch="prefix" />;',
          '}',
          '```',
          '',
          'react-router:',
          '',
          '```tsx',
          "import { Link, useLocation } from 'react-router-dom';",
          "import { Header, type HeaderProps, type NavLinkProps } from 'eidotter';",
          '',
          'const RouterLink = ({ href, ...rest }: NavLinkProps) => <Link to={href} {...rest} />;',
          '',
          "export function SiteHeader(props: Omit<HeaderProps, 'linkComponent' | 'activeHref'>) {",
          '  const { pathname } = useLocation();',
          '  return <Header {...props} linkComponent={RouterLink} activeHref={pathname} activeMatch="prefix" />;',
          '}',
          '```',
          '',
          'A server layout renders `<SiteHeader … />`; the hook runs in the client component.',
        ].join('\n'),
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['retro', 'modern'],
    },
    sticky: {
      control: 'boolean',
    },
    activeHref: {
      control: 'text',
    },
    brandHref: {
      control: 'text',
    },
    brand: {
      control: 'select',
      options: ['lockup', 'mark', 'text'],
    },
    skipLinkTarget: {
      control: 'text',
    },
  },
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof Header>;

export const Default: Story = {
  name: 'Default – lockup brand',
  args: {
    brandName: 'SITE.NAME',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
  },
  parameters: {
    docs: {
      description: {
        story:
          'The one portfolio header (DMNC-1584): with `brandName` and no `children`, the brand ' +
          'renders as the lockup (decorative Logo + uppercase wide-tracked name). Quiet 1px ' +
          'dim-amber bottom line, all text in the brand amber, uppercase DOS nav labels.',
      },
    },
  },
};

export const MarkBrand: Story = {
  name: 'Brand – Mark',
  args: {
    brandName: 'SITE.NAME',
    brand: 'mark',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
  },
  parameters: {
    docs: {
      description: {
        story: '`brand="mark"` swaps the static Logo for the morphing `Mark` (placeholder for the arms version).',
      },
    },
  },
};

function EndSlotDemo() {
  const [on, setOn] = React.useState(true);
  return (
    <span className="flex items-center gap-4 font-dos text-dos-text-brand">
      <kbd className="font-dos">⌘K</kbd>
      <button
        type="button"
        aria-pressed={on}
        onClick={() => setOn((v) => !v)}
        className="font-dos uppercase whitespace-nowrap text-dos-text-brand bg-transparent border border-dos-border-brand-dim rounded-dos-sm px-2"
      >
        DOS {on ? 'ON' : 'OFF'}
      </button>
    </span>
  );
}

export const WithEndSlot: Story = {
  name: 'End slot – toggle + ⌘K hint',
  args: {
    brandName: 'SITE.NAME',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    end: <EndSlotDemo />,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`end` renders once: after the desktop nav on wide screens, and between the brand and ' +
          'the MENU trigger on mobile (resize to see both placements).',
      },
    },
  },
};

export const EndSlotGlowAtPhone: Story = {
  name: 'End slot – Switch glow at phone width',
  args: {
    brandName: 'SITE.NAME',
    items: sampleItems,
    variant: 'retro',
    end: <Switch defaultChecked aria-label="Light theme" />,
  },
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    docs: {
      description: {
        story:
          'A checked Switch in `end` at phone width: its 12px phosphor glow and its focus ring ' +
          '(Tab to it) show in full. The slot clips only the inline axis, with a 12px bleed ' +
          '(DMNC-1611); when the row is short of room the brand wraps first, then the slot clips.',
      },
    },
  },
};

function LongEnd() {
  return (
    <span className="flex items-center gap-4 font-dos text-dos-text-brand">
      <Switch defaultChecked aria-label="Light theme" />
    </span>
  );
}

const longNameArgs = {
  brandName: 'DOMINIC KENNEDY',
  items: sampleItems,
  activeHref: '/projects',
  variant: 'retro' as const,
  end: <LongEnd />,
};

export const NarrowWrap320: Story = {
  name: 'Narrow brand – icon drops at 320',
  args: { ...longNameArgs, brandName: 'DMNC.TECH' },
  parameters: {
    viewport: { defaultViewport: 'phone320' },
    noOverflowAt: [320],
    docs: {
      description: {
        story:
          'The brand title never wraps or ellipsizes (0.45). When icon + title + the right-hand ' +
          'group do not fit, the logo icon drops out first and the title keeps the row on one ' +
          'line; then the `end` slot clips. A title wider than the whole row overflows: shorten ' +
          'it, or use `brandCollapse="mark"`.',
      },
    },
  },
};

export const NarrowWrap375: Story = {
  name: 'Narrow brand – two-word title at 375',
  args: longNameArgs,
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    noOverflowAt: [375],
    docs: {
      description: { story: 'A two-word title stays on one line at 375px; the icon makes room.' },
    },
  },
};

export const BrandCollapseMark: Story = {
  name: 'Brand collapse – Mark only below 480',
  args: { ...longNameArgs, brandCollapse: 'mark' },
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    docs: {
      description: {
        story:
          '`brandCollapse="mark"`: below 480px of header width (a container query on the header) ' +
          'only the icon shows. The name is visually hidden, not removed, so it stays the brand ' +
          "link's accessible name. Widen the canvas past 480px to see the name come back.",
      },
    },
  },
};

export const Stacked: Story = {
  name: 'Layout – stacked (nav row under the brand)',
  args: {
    brandName: 'EXAMPLE',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    layout: 'stacked',
    end: <EndSlotDemo />,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`layout="stacked"`: the brand row on top, with `end` (and the MENU trigger below 768px) ' +
          "on its right; the desktop nav on its own row underneath, left-aligned on the brand's edge.",
      },
    },
  },
};

export const ContainedNoRule: Story = {
  name: 'Layout – contained, stacked, no rule',
  render: (args) => (
    <>
      <Header {...args} />
      <div className="font-dos text-dos-text-primary" style={{ maxWidth: 1200, margin: 0, padding: '24px max(16px, env(safe-area-inset-left, 0px))' }}>
        This column is flush left with the PageShell gutter and a 1200px cap: its left edge lines up with the brand.
      </div>
    </>
  ),
  args: {
    brandName: 'EXAMPLE',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    layout: 'stacked',
    contained: true,
    rule: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`contained` puts the header content in a flush-left column capped at 1200px (or any CSS length) with the ' +
          'PageShell gutter, so the brand lines up with the page column while the header band stays ' +
          'full width. `rule={false}` drops the bottom line and its glow.',
      },
    },
  },
};

export const WithSkipLink: Story = {
  name: 'Skip link',
  render: (args) => (
    <>
      <Header {...args} />
      <main id="main" className="p-4 font-dos text-dos-text-primary">
        Press Tab: the SKIP TO CONTENT pill appears top-left and jumps here.
      </main>
    </>
  ),
  args: {
    brandName: 'SITE.NAME',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    skipLinkTarget: '#main',
  },
  parameters: {
    docs: {
      description: {
        story:
          '`skipLinkTarget` renders a visually-hidden-until-focused "SKIP TO CONTENT" anchor as ' +
          "the header's first child (WCAG 2.4.1). Off by default.",
      },
    },
  },
};

export const RetroHeader: Story = {
  args: {
    brandName: 'DMNC.TECH',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
  },
};

export const ModernHeader: Story = {
  args: {
    brandName: 'Dominic Kennedy',
    items: sampleItems,
    activeHref: '/blog',
    variant: 'modern',
  },
  parameters: {
    backgrounds: {
      default: 'light',
      values: [{ name: 'light', value: '#ffffff' }],
    },
  },
};

export const CustomBranding: Story = {
  args: {
    items: [
      { label: 'components', href: '/components' },
      { label: 'storybook', href: '/storybook' },
      { label: 'github', href: '/github' },
    ],
    activeHref: '/components',
    variant: 'retro',
    children: (
      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span aria-hidden="true">&#x1F95A;</span>
        <span>eiDotter</span>
      </span>
    ),
  },
};

export const MobileHeader: Story = {
  name: 'Mobile – MENU trigger (closed)',
  args: {
    brandName: 'RIZOMORF',
    items: [
      { label: 'work', href: '/work' },
      { label: 'projects', href: '/projects' },
      { label: 'blog', href: '/blog' },
      { label: 'contact', href: '/contact' },
    ],
    activeHref: '/work',
    variant: 'retro',
  },
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    docs: {
      description: {
        story: 'At mobile width the desktop nav is hidden and the MENU text trigger appears. Click MENU to open the flyout.',
      },
    },
  },
};

function HeaderWithPanelOpen(props: React.ComponentProps<typeof Header>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const btn = ref.current?.querySelector<HTMLButtonElement>(
      '.eidotter-nav__menu-trigger',
    );
    btn?.click();
  }, []);
  return (
    <div ref={ref}>
      <Header {...props} />
    </div>
  );
}

export const MobileMenuOpen: Story = {
  name: 'Mobile – flyout panel (open)',
  render: () => (
    <HeaderWithPanelOpen
      brandName="RIZOMORF"
      items={[
        { label: 'work', href: '/work' },
        { label: 'projects', href: '/projects' },
        { label: 'blog', href: '/blog' },
        { label: 'contact', href: '/contact' },
      ]}
      activeHref="/work"
      variant="retro"
    />
  ),
  parameters: {
    viewport: { defaultViewport: 'phone375' },
    docs: {
      description: {
        story:
          'The right-side flyout panel with right-aligned uppercase nav items and pixel-art X close button. ' +
          'Backdrop, ✕ button, nav link clicks, and Escape all close the panel.',
      },
    },
  },
};

export const FullHeader: Story = {
  args: {
    brandName: 'SITE.NAME',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    sticky: true,
  },
};

export const ContextNone: Story = {
  name: 'Context – none (back-compat)',
  args: {
    brandName: 'DMNC.TECH',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    context: undefined,
  },
  parameters: {
    docs: {
      description: {
        story: 'Without `context` the DOM is identical to previous versions — a single brand+nav row.',
      },
    },
  },
};

export const ContextCategories: Story = {
  name: 'Context – category badge row',
  args: {
    brandName: 'DMNC.TECH',
    items: sampleItems,
    activeHref: '/projects',
    variant: 'retro',
    context: { categories: contextCategories },
  },
  parameters: {
    docs: {
      description: {
        story:
          'A measurable second row of category badges. Each `<li>` carries a stable ' +
          '`data-category-key` and each link the `eidotter-header__category` class — the ' +
          'measurement contract the Mark arm-connector (DMNC-1325) anchors off. The ' +
          '`misc` category uses an unknown icon name and falls back to label-only.',
      },
    },
  },
};

export const ContextReturnToSameTab: Story = {
  name: 'Context – returnTo pill (same tab)',
  args: {
    brandName: 'DMNC.TECH',
    items: sampleItems,
    activeHref: '/work',
    variant: 'retro',
    context: {
      categories: contextCategories,
      returnTo: { label: 'Back to Rizomorf', href: 'https://rizomorf.dmnc.online' },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'The "← back" pill navigates in the same tab via `linkComponent` (or a plain anchor). ' +
          'The active category (`activeHref`) gets an underline + `aria-current="page"`.',
      },
    },
  },
};

export const ContextReturnToReuseTab: Story = {
  name: 'Context – returnTo pill (reuse named tab)',
  args: {
    brandName: 'DMNC.TECH',
    items: sampleItems,
    activeHref: '/work',
    variant: 'retro',
    context: {
      categories: contextCategories,
      returnTo: { label: 'Back to Rizomorf', href: 'https://rizomorf.dmnc.online', reuseTab: true },
    },
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `reuseTab: true` the pill is a real `<a>` (bypassing `linkComponent`) whose click ' +
          'calls `window.open(href, "rizomorf-shell")` to reuse a named tab. A popup blocker ' +
          '(null return) falls back to normal same-tab navigation; Cmd/Ctrl/Shift/middle-clicks ' +
          'keep their native behavior. Cross-origin tab focus is intentionally not attempted.',
      },
    },
  },
};

// ─── Nav slot, controls row, prefix matching, action items ──────────────────

const menuItems = [
  { label: 'work', href: '#work' },
  { label: 'notes', href: '#notes' },
  { label: 'tools', href: '#tools' },
  { label: 'about', href: '#about' },
];

const toolItems = [
  { label: 'overview', href: '#overview' },
  { label: 'entries', href: '#entries' },
  { label: 'reports', href: '#reports' },
];

const years = [
  { value: '2024', label: '2024' },
  { value: '2025', label: '2025' },
  { value: '2026', label: '2026' },
];

const views = [
  { id: 'month', label: 'Month' },
  { id: 'quarter', label: 'Quarter' },
  { id: 'year', label: 'Year' },
];

function ToolControlsRow() {
  return (
    <>
      <div style={{ width: '9rem' }}>
        <Select aria-label="Year" options={years} defaultValue="2026" size="sm" />
      </div>
      <Tabs aria-label="Period" tabs={views} variant="pills" size="sm" defaultActiveTab="quarter" />
    </>
  );
}

export const NavSlot: Story = {
  name: 'nav slot – link Tags in place of Nav',
  render: () => (
    <Header
      brandName="SAMPLE"
      brandHref="#"
      sticky={false}
      nav={<TagMenu items={menuItems} activeHref="#notes" />}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`nav` renders in place of the built-in Nav, desktop row and MENU trigger both; `items` is ignored. ' +
          'Here a row of link Tags, the current one selected (filled). The node owns its narrow-screen ' +
          'behaviour: Header gives it no MENU fallback, so below desktop width the Tags wrap beside the brand.',
      },
    },
  },
};

export const NavSlotStacked: Story = {
  name: 'nav slot – stacked, its own row',
  render: () => (
    <Header
      brandName="SAMPLE"
      brandHref="#"
      sticky={false}
      layout="stacked"
      nav={<TagMenu items={menuItems} activeHref="#notes" />}
    />
  ),
  parameters: {
    docs: {
      description: {
        story: 'With `layout="stacked"` the nav node gets its own row under the brand, at every width, and wraps.',
      },
    },
  },
};

const toolHeader = (
  <Header
    brandName="TOOL"
    brandHref="#"
    items={toolItems}
    activeHref="#entries"
    sticky={false}
    controls={<ToolControlsRow />}
  />
);

export const ControlsRow: Story = {
  name: 'controls row – a tool header',
  render: () => toolHeader,
  parameters: {
    docs: {
      description: {
        story:
          '`controls` is a row under the brand row at every width, for controls that belong to the chrome ' +
          '(here a year Select and period Tabs). It wraps instead of clipping, unlike `end`.',
      },
    },
  },
};

export const ControlsRow375: Story = {
  name: 'controls row – 375px frame',
  tags: ['!autodocs'],
  render: () => (
    <div style={{ padding: '16px' }}>
      <Frame storyId="components-header--frame-controls-row" title="Tool header at 375px" height={360} />
    </div>
  ),
};

export const FrameControlsRow: Story = {
  name: 'Frame: controls row',
  tags: ['!dev', '!autodocs'],
  render: () => toolHeader,
};

export const PrefixAndAction: Story = {
  name: 'Prefix match and a sign-out action',
  render: () => (
    <Header
      brandName="PORTAL"
      brandHref="#"
      sticky={false}
      items={[
        { label: 'patients', href: '/patients' },
        { label: 'reports', href: '/reports' },
        { label: 'sign out', onAction: () => { /* demo */ } },
      ]}
      activeHref="/patients/1234"
      activeMatch="prefix"
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          'On `/patients/1234` with `activeMatch="prefix"`, "patients" stays the current page. "sign out" is an ' +
          'action item: a `<button>` with the links\' look, in the desktop row and in the MENU panel.',
      },
    },
  },
};
