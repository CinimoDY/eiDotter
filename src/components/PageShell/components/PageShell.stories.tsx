import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { PageShell } from './PageShell';
import { PageSection } from './PageSection';
import { Header } from '../../Header';
import { Footer } from '../../Footer';
import { Input } from '../../Input';
import { Button } from '../../Button';
import { Card } from '../../Card';

const meta = {
  id: 'components-pageshell',
  title: 'Layout and organization/PageShell',
  component: PageShell,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '**No width ' +
          'cap by default** (since 0.48; was 1200px. Content may use the full width, text keeps ' +
          'its 80-column measure); `maxWidth` caps the column only on request (`"text"` = 45rem, or any CSS length); ' +
          '`chrome="none"` renders no header or footer and fills the viewport (sign-in, perform, error pages); ' +
          '`chromeWidth="full"` puts header and footer in full-width bands, and a Header there follows the shell\'s ' +
          'gutter and cap without `contained`. Without the new props the markup is unchanged. ' +
          'The "one block" page layout (0.43): one flush-left column (text at an 80-column measure; 0.46) with a ' +
          '`max(16px, safe-area)` gutter and 24px / 64px block padding. Header, intro, sections and ' +
          'footer share the left edge and stack with a 40px gap; no dividers. `PageSection` is one ' +
          'block: an h2 in the display face (accent, no rule) and its content 16px apart. See ' +
          '`Templates/ReviewPage` for the full composition.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    chrome: { control: 'inline-radio', options: ['default', 'none'] },
    chromeWidth: { control: 'inline-radio', options: ['column', 'full'] },
    maxWidth: { control: 'text' },
  },
} satisfies Meta<typeof PageShell>;

export default meta;
type Story = StoryObj<typeof PageShell>;

const items = [
  { label: 'docs', href: '#one' },
  { label: 'components', href: '#two' },
];

export const Default: Story = {
  args: {
    header: <Header brandName="EXAMPLE" items={items} layout="stacked" rule={false} sticky={false} />,
    intro: {
      eyebrow: 'Example · guide',
      title: 'Page title in the display face',
      lead: 'A lead paragraph, at most 68 characters wide, sits under the title. Everything shares one left edge.',
      meta: (
        <>
          <span>Updated: <b>2026-10-24</b></span>
          <span>Owner: <b>Example</b></span>
        </>
      ),
      toc: [
        { href: '#one', label: 'First section' },
        { href: '#two', label: 'Second section' },
      ],
    },
    children: (
      <>
        <PageSection id="one" title="First section">
          <p>Sections stack 40px apart. Inside a section, the heading and its content are 16px apart.</p>
        </PageSection>
        <PageSection id="two" title="Second section">
          <p>No rule under headings and no dividers between sections.</p>
        </PageSection>
      </>
    ),
  },
};

export const NarrowColumn: Story = {
  name: 'maxWidth 720px (opt-in cap)',
  args: {
    ...Default.args,
    maxWidth: '720px',
  },
};

export const Phone: Story = {
  name: 'Phone 375',
  args: Default.args,
  parameters: { viewport: { defaultViewport: 'phone375' } },
};

// ─── maxWidth, chrome and chromeWidth ───────────────────────────────────────

export const TextWidth: Story = {
  name: 'maxWidth "text" (45rem)',
  args: {
    ...Default.args,
    maxWidth: 'text',
  },
};

function SignInPanel() {
  return (
    <div style={{ width: 'min(100%, 24rem)' }}>
      <Card variant="minimal">
        <form
          onSubmit={(e) => e.preventDefault()}
          style={{ display: 'grid', gap: 'var(--spacing-4, 16px)', width: '100%' }}
        >
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--typography-font-family-heading)',
              fontWeight: 400,
              fontSize: 'var(--typography-font-size-display-xs, 1.875rem)',
            }}
          >
            Sign in
          </h1>
          <Input label="Email" type="email" name="email" autoComplete="off" />
          <Input label="Password" type="password" name="password" autoComplete="off" />
          <Button type="submit" variant="primary">Continue</Button>
        </form>
      </Card>
    </div>
  );
}

export const ChromeNone: Story = {
  name: 'chrome="none" – sign-in page',
  render: () => (
    <PageShell chrome="none">
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '100%' }}>
        <SignInPanel />
      </div>
    </PageShell>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'No header or footer; the shell fills the viewport (100dvh) and the page centres its panel in it. ' +
          'On the Docs page the story sits in a short frame; open the Canvas to see it fill the screen.',
      },
    },
  },
};

const menu = [
  { label: 'work', href: '#work' },
  { label: 'notes', href: '#notes' },
  { label: 'tools', href: '#tools' },
  { label: 'about', href: '#about' },
];

const fullIntro = {
  eyebrow: 'Sample page',
  title: 'Page title',
  lead:
    'A lead paragraph held to the 80-column text measure. The row of cards below is a wide block and uses ' +
    'the full width from the same left edge.',
};

function WideBody() {
  return (
    <>
      <p>Body text keeps the 45rem measure; there is no cap on the column.</p>
      <div
        style={{
          display: 'grid',
          gap: 'var(--spacing-4, 16px)',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))',
        }}
      >
        <Card title="One">Sample content.</Card>
        <Card title="Two">Sample content.</Card>
        <Card title="Three">Sample content.</Card>
      </div>
    </>
  );
}

const sampleFooter = (
  <Footer copyright="2026 Sample" links={[{ label: 'Imprint', href: '#imprint' }, { label: 'Privacy', href: '#privacy' }]} />
);

export const FullWidthChrome: Story = {
  name: 'chromeWidth="full" – header and footer bands',
  render: () => (
    <PageShell
      chromeWidth="full"
      header={<Header brandName="SAMPLE" brandHref="#" items={menu} activeHref="#notes" sticky={false} />}
      intro={fullIntro}
      footer={sampleFooter}
    >
      <WideBody />
    </PageShell>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Header and footer leave the column and span the width as bands; the header\'s rule runs edge to edge. ' +
          'Brand, content and footer share the gutter.',
      },
    },
  },
};

export const FullWidthChromeCapped: Story = {
  name: 'chromeWidth="full" with maxWidth 960px – set once',
  render: () => (
    <PageShell
      chromeWidth="full"
      maxWidth="960px"
      header={<Header brandName="SAMPLE" brandHref="#" items={menu} activeHref="#notes" sticky={false} />}
      intro={fullIntro}
      footer={sampleFooter}
    >
      <WideBody />
    </PageShell>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The cap is set once, on PageShell. The header band still spans the width, and the Header\'s nav ' +
          'ends at the column\'s right edge, without `contained`.',
      },
    },
  },
};
