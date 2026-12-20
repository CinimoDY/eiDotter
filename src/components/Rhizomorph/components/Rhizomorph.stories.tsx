import React, { createContext, useContext, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rhizomorph, RHIZOMORPH_MOTION_DEFAULTS } from './Rhizomorph';
import type { RhizomorphItem, RhizomorphProps, RhizomorphMotion } from './Rhizomorph';
import type { NavLinkComponent } from '../../Nav';
import { Header } from '../../Header';
import { PageShell } from '../../PageShell';
import { Footer } from '../../Footer';
import { Frame } from '../../../fixtures/storyLayout';

// ─── Sample trees (made-up entries) ──────────────────

const CYAN = '--color-cga-bright-cyan';
const GREEN = '--color-cga-bright-green';
const MAGENTA = '--color-cga-bright-magenta';
const YELLOW = '--color-cga-yellow';
const GRAY = '--color-cga-light-gray';

const tree: RhizomorphItem[] = [
  {
    label: 'Work',
    children: [
      { label: 'Projects', href: '/work/projects' },
      { label: 'CV', href: '/work/cv' },
      { label: 'Contact', href: '/work/contact' },
    ],
  },
  {
    label: 'Blog',
    color: CYAN,
    children: [
      { label: '2026', href: '/blog/2026' },
      { label: '2025', href: '/blog/2025' },
      { label: 'Tags', href: '/blog/tags' },
    ],
  },
  { label: 'Life', href: '/life', color: GREEN },
  { label: 'Voice', href: '/voice', color: MAGENTA },
];

const deepTree: RhizomorphItem[] = [
  {
    label: 'Work',
    children: [
      {
        label: 'Projects',
        children: [
          { label: 'Design system', href: '/work/projects/design-system' },
          { label: 'Timeline', href: '/work/projects/timeline' },
          {
            label: 'Thesis',
            children: [
              { label: 'Chapters', href: '/work/projects/thesis/chapters' },
              { label: 'Sources', href: '/work/projects/thesis/sources' },
            ],
          },
        ],
      },
      { label: 'CV', href: '/work/cv' },
      { label: 'Contact', href: '/work/contact' },
    ],
  },
  {
    label: 'Blog',
    color: CYAN,
    children: [
      {
        label: '2026',
        children: [
          { label: 'November', href: '/blog/2026/11' },
          { label: 'October', href: '/blog/2026/10' },
          { label: 'July', href: '/blog/2026/07' },
        ],
      },
      { label: '2025', children: [{ label: 'December', href: '/blog/2025/12' }, { label: 'May', href: '/blog/2025/05' }] },
      { label: 'Tags', href: '/blog/tags' },
    ],
  },
  { label: 'Life', href: '/life', color: GREEN },
  { label: 'Voice', href: '/voice', color: MAGENTA },
];

const longTree: RhizomorphItem[] = [
  { label: 'Overview', href: '/overview' },
  {
    label: 'Haushaltsnahe Dienstleistungen und Handwerkerleistungen',
    color: CYAN,
    children: [
      { label: 'Belege, die noch fehlen und angefordert werden müssen', href: '/h/missing' },
      { label: 'Eingetragen', href: '/h/entered' },
      { label: 'Ein sehr langes Wort: Donaudampfschifffahrtsgesellschaft', href: '/h/long' },
    ],
  },
  { label: 'Sonderausgaben', href: '/sonder', color: MAGENTA },
  { label: 'Angaben zur Person und zum Haushalt', href: '/angaben', color: GRAY },
];

const manyTree: RhizomorphItem[] = [
  ...['Einkommen', 'Werbungskosten', 'Handwerker', 'Haushaltsnahe', 'Vorsorge', 'Kapitalerträge', 'Kinder', 'Immobilie', 'Sonderausgaben', 'Krankheitskosten'].map(
    (label, i): RhizomorphItem => ({ label, href: `/k/${i}` }),
  ),
  {
    label: 'Mehr',
    color: CYAN,
    children: ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'].map((label, i) => ({
      label,
      href: `/mehr/${i}`,
    })),
  },
];

const colourTree: RhizomorphItem[] = [
  { label: 'Brand amber', children: [{ label: 'Default', href: '/c/amber' }] },
  { label: 'Cyan', color: CYAN, children: [{ label: 'One', href: '/c/cyan/1' }, { label: 'Two', href: '/c/cyan/2' }] },
  { label: 'Green', color: GREEN, href: '/c/green' },
  { label: 'Magenta', color: MAGENTA, href: '/c/magenta' },
  { label: 'Yellow', color: YELLOW, href: '/c/yellow' },
  { label: 'Light gray', color: GRAY, href: '/c/gray' },
];

// ─── A tiny router, so the links change the current page without leaving Storybook ──

const RouterContext = createContext<(href: string) => void>(() => {});

const DemoLink = (({ href, children, onClick, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => {
  const go = useContext(RouterContext);
  return (
    <a
      href={href}
      {...rest}
      onClick={(e) => {
        e.preventDefault();
        onClick?.(e);
        go(href);
      }}
    >
      {children}
    </a>
  );
}) as unknown as NavLinkComponent;

function Demo({
  initial,
  page,
  ...props
}: Omit<RhizomorphProps, 'activeHref' | 'linkComponent'> & { initial?: string; page?: (href: string | undefined) => React.ReactNode }) {
  const [href, setHref] = useState(initial);
  return (
    <RouterContext.Provider value={setHref}>
      <Rhizomorph {...props} activeHref={href} linkComponent={DemoLink}>
        {page ? page(href) : props.children}
      </Rhizomorph>
    </RouterContext.Provider>
  );
}

const pageTitle = (href: string | undefined) => (href ? href.split('/').filter(Boolean).pop()!.toUpperCase() : 'Home');

const pad = (node: React.ReactNode) => <div style={{ padding: '24px 0' }}>{node}</div>;

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        margin: '0 0 12px',
        maxWidth: '72ch',
        fontFamily: 'var(--typography-font-family-primary), monospace',
        fontSize: 14,
        color: 'var(--color-semantic-text-secondary)',
      }}
    >
      {children}
    </p>
  );
}

function SampleContent({ title = 'Tags' }: { title?: string }) {
  return (
    <div style={{ fontFamily: 'var(--typography-font-family-primary), monospace', color: 'var(--color-semantic-text-primary)' }}>
      <h2 style={{ margin: '0 0 8px', color: 'var(--color-semantic-text-brand)', fontSize: 24 }}>{title}</h2>
      <p style={{ margin: 0, maxWidth: '72ch' }}>Sample content. The page this menu entry leads to.</p>
    </div>
  );
}

const sideBySide: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))',
  gap: 32,
  alignItems: 'start',
};

function Pane({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} style={{ minWidth: 0, border: '1px solid var(--color-semantic-border-brand-dim)', padding: 16 }}>
      <p
        style={{
          margin: '0 0 16px',
          fontFamily: 'var(--typography-font-family-primary), monospace',
          fontSize: 14,
          color: 'var(--color-semantic-text-brand)',
        }}
      >
        <b>{title}</b>
        {note ? ` · ${note}` : ''}
      </p>
      {children}
    </section>
  );
}

// ─── Meta ───────────────────────────────────────────────────────────────────

const meta = {
  id: 'components-rhizomorph',
  title: 'Navigation and search/Rhizomorph',
  component: Rhizomorph,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '**Rhizomorph** is a navigation with arms. ' +
          'The node (the egg yolk) sits at the start of a **straight row** of tags. In the row, a bundle of ' +
          'strands, one per tag, fans out of the yolk\'s neck, ' +
          'each turning from amber to its tag\'s colour (OKLab) and ending on the tag\'s border; the bundle thins ' +
          'as strands end; hovering or opening a tag brings its strand forward and fades the others. Opening an item ' +
          'sends a pulse back to the node, the yolk swells, and the next level grows: the line ' +
          'leaves the opened tag\'s bottom-left corner, turns (radius 8) and runs on as the border of its children. ' +
          'There is no tooth per item. The ' +
          'current page is the filled tag (`aria-current="page"`); an open branch is filled too and says ' +
          '`aria-expanded`. `activeCue="underline"` is the opt-in underline. No width cap: it spans what it is given.\n\n' +
          '**Keyboard:** Tab and Shift+Tab go through the node link and every tag in reading order, row by row; Enter ' +
          'or Space opens or closes a branch; Escape closes the deepest open level and returns focus to its tag. No ' +
          'arrow keys. The lines and the node drawing are hidden from assistive technology.\n\n' +
          '**Options set by props:** motion values (`motion`) and whether ' +
          'content is joined to its item (`join`). See the "Motion values" and "Content joined to its item" stories.',
      },
    },
  },
  tags: ['autodocs'],
  args: { items: tree },
  argTypes: {
    activeMatch: { control: 'inline-radio', options: ['exact', 'prefix'] },
    activeCue: { control: 'inline-radio', options: ['fill', 'underline'] },
    join: { control: 'inline-radio', options: ['none', 'line'] },
    layout: { control: 'inline-radio', options: ['rows', 'beside'] },
    narrowPath: { control: 'boolean' },
    reducedMotion: { control: 'boolean' },
  },
} satisfies Meta<typeof Rhizomorph>;

export default meta;
type Story = StoryObj<typeof meta>;

// ─── Stories ────────────────────────────────────────────────────────────────

export const Default: Story = {
  name: 'Default – straight line, two levels',
  render: (args) => pad(<Demo {...args} items={tree} initial="/blog/tags" homeHref="#home" />),
  parameters: {
    docs: {
      description: {
        story:
          'On `/blog/tags`: BLOG is open (filled, `aria-expanded="true"`), TAGS is the current page (filled, ' +
          '`aria-current="page"`). BLOG\'s strand is forward, the others are faded back (the others fade). Press WORK to ' +
          'switch branches, press BLOG again to close it, Escape to go up a level.',
      },
    },
  },
};

export const DeepTree: Story = {
  name: 'Deep tree – four levels',
  render: () => pad(<Demo items={deepTree} initial="/work/projects/thesis/sources" homeHref="#home" />),
  parameters: {
    docs: {
      description: {
        story:
          'The line runs from the node along the open path: through WORK, down into its row, through PROJECTS, ' +
          'down again, through THESIS and into its row. Each row starts just past where the line leaves its ' +
          'opened tag, so depth reads from the position as well as from the line.',
      },
    },
  },
};

export const Beside: Story = {
  name: 'Second level beside the content',
  render: () => (
    <div style={{ padding: 24 }}>
      <Demo
        items={deepTree}
        initial="/work/cv"
        homeHref="#home"
        layout="beside"
        page={(href) => <SampleContent title={pageTitle(href)} />}
      />
    </div>
  ),
  parameters: {
    noOverflowAt: [320, 390],
    docs: {
      description: {
        story:
          '`layout="beside"`. The second level hangs from the node as a column, and the current page\'s line runs on ' +
          'to the content and becomes its border. Open PROJECTS: the third level is a row above the content. With ' +
          'this layout `join` is `"line"` unless you set it.',
      },
    },
  },
};

export const PathOnAPhone: Story = {
  name: 'Only the path on a phone',
  render: () => (
    <div style={{ padding: 16 }}>
      <Demo
        items={deepTree}
        initial="/work/projects/timeline"
        homeHref="#home"
        page={(href) => <SampleContent title={pageTitle(href)} />}
      />
    </div>
  ),
  globals: { viewport: { value: 'phone375', isRotated: false } },
  parameters: {
    noOverflowAt: [320, 390],
    docs: {
      description: {
        story:
          'Under 720px a level you have chosen from shows only the chosen tag, so the header is the path to the ' +
          'page and no breadcrumb is needed. Press PROJECTS for its whole level, press it again to go one level up. ' +
          '`narrowPath={false}` shows every open level in full.',
      },
    },
  },
};

export const LongLabels: Story = {
  name: 'Long labels',
  render: () => pad(<Demo items={longTree} initial="/h/missing" />),
  parameters: {
    docs: {
      description: {
        story:
          'A label longer than the row wraps inside its tag; a word longer than the row breaks. Where a wrapped ' +
          'line sits under the opened tag, the line leaves the tag further right, clear of it.',
      },
    },
  },
};

export const ManySiblings: Story = {
  name: 'Many siblings',
  render: () => pad(<Demo items={manyTree} initial="/mehr/7" />),
  parameters: {
    docs: {
      description: {
        story:
          'Rows wrap. Only the first line of a level is threaded; the wrapped lines are plain rows. With MEHR open ' +
          'the trunk is bright to MEHR; the twelve children wrap in the same way.',
      },
    },
  },
};

export const TagColours: Story = {
  name: 'Each tag colour in the arms',
  render: () =>
    pad(
      <>
        <Note>
          Colours are CSS custom properties, as Tag's `color`: brand amber (default), `--color-cga-bright-cyan`,
          `-bright-green`, `-bright-magenta`, `-yellow`, `-light-gray`. Each arm holds amber for a third of its
          length, then runs into the tag's colour. Children inherit their branch's colour. Switch the theme in the
          toolbar: in the light theme the labels take the brand text colour (the CGA hues are pale amber there).
        </Note>
        <Demo items={colourTree} initial="/c/cyan/2" />
      </>,
    ),
};

export const UnderlineCue: Story = {
  name: 'activeCue="underline" (opt-in)',
  render: () => pad(<Demo items={tree} initial="/blog/tags" activeCue="underline" />),
};

export const InHeader: Story = {
  name: 'In a Header (the yolk is the brand)',
  render: () => (
    <Header
      brand="none"
      sticky={false}
      nav={<Demo items={tree} initial="/blog/2026" homeHref="#home" homeLabel="Sample home" />}
    />
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The yolk can replace the brand mark. Header ' +
          'gets `brand="none"` (opt-in: no brand link) and the Rhizomorph in its `nav` slot; the yolk is the ' +
          'home link, named "Sample home" (`homeLabel`), with a focus ring.',
      },
    },
  },
};

export const InPageShell: Story = {
  name: 'In a PageShell at full width',
  render: () => (
    <PageShell
      chromeWidth="full"
      header={
        <Header
          brand="none"
          sticky={false}
          nav={<Demo items={deepTree} initial="/blog/2026/11" homeHref="#home" homeLabel="Sample home" />}
        />
      }
      intro={{ title: 'November 2026', lead: 'Sample content. The shell has no width cap; the menu spans the band.' }}
      footer={<Footer copyright="2026 Sample" links={[{ label: 'Imprint', href: '#imprint' }]} />}
    >
      <div style={{ height: 200, border: '1px dashed var(--color-semantic-border-brand-dim)' }} />
    </PageShell>
  ),
};

export const FramePhone: Story = {
  name: 'Frame: phone',
  tags: ['!dev', '!autodocs'],
  render: () => (
    <div style={{ padding: 16 }}>
      <Demo items={deepTree} initial="/blog/2026/10" homeHref="#home" />
    </div>
  ),
};

export const Phone375: Story = {
  name: '375px',
  render: () =>
    pad(
      <>
        <Note>
          At 375px the top row wraps beside the node; only its first line is threaded, wrapped lines are plain rows.
          A nested row starts under its opened tag while 120px of row remain; children that land left of the drop
          (wrapped lines) are plain rows. Long labels wrap. No horizontal scroll.
        </Note>
        <Frame storyId="components-rhizomorph--frame-phone" title="Rhizomorph at 375px" height={520} />
      </>,
    ),
};

export const ReducedMotion: Story = {
  name: 'Reduced motion',
  render: () =>
    pad(
      <>
        <Note>
          `reducedMotion` forces the still version; the system setting does the same on its own. No pulse, no
          growth, no transitions: pressing a branch draws the next level at once, and the filled tag and
          `aria-expanded` change as usual.
        </Note>
        <Demo items={tree} initial="/life" reducedMotion />
      </>,
    ),
};

const presets: Array<{ title: string; note: string; motion?: Partial<RhizomorphMotion>; still?: boolean }> = [
  { title: 'Slower', note: 'grow 450, pulse 700 px/s, swell 1.2', motion: { growSpeed: 450, pulseSpeed: 700, swell: 1.2 } },
  {
    title: 'Default',
    note: `grow ${RHIZOMORPH_MOTION_DEFAULTS.growSpeed}, pulse ${RHIZOMORPH_MOTION_DEFAULTS.pulseSpeed} px/s, swell ${RHIZOMORPH_MOTION_DEFAULTS.swell}`,
  },
  { title: 'Brisker', note: 'grow 1800, pulse 2800 px/s, swell 1.5', motion: { growSpeed: 1800, pulseSpeed: 2800, swell: 1.5, pulseSize: 8 } },
  { title: 'Still', note: 'no motion (as reduced motion)', still: true },
];

export const ClosedBranchWithCurrentPage: Story = {
  name: 'Closed branch with the current page',
  render: () =>
    pad(
      <>
        <Note>
          For review. The current page is TAGS under BLOG. Left: the default, opened along the path to the current
          page. Middle: BLOG closed (`initialOpen="none"`, or close it by pressing BLOG on the left): it shows
          Tag&apos;s dot in its colour, its arm stays fully lit, and its name says &quot;contains current page&quot;
          (screen readers). No fill. Right: the same with markClosedCurrent off.
        </Note>
        <div style={sideBySide}>
          <Pane title="Open" note="the default">
            <Demo items={tree} initial="/blog/tags" />
          </Pane>
          <Pane title="Closed, marked" note="markClosedCurrent (default)">
            <Demo items={tree} initial="/blog/tags" initialOpen="none" />
          </Pane>
          <Pane title="Closed, not marked" note="markClosedCurrent={false}">
            <Demo items={tree} initial="/blog/tags" initialOpen="none" markClosedCurrent={false} />
          </Pane>
        </div>
      </>,
    ),
};

export const OpenPointMotion: Story = {
  name: 'Motion values',
  render: () =>
    pad(
      <>
        <Note>
          The motion values. Press BLOG or WORK in each pane and compare. The pulse runs back from
          the tag to the node, the yolk swells, then the next row grows at one speed. Values are props (`motion`).
        </Note>
        <div style={sideBySide}>
          {presets.map((p) => (
            <Pane key={p.title} title={p.title} note={p.note}>
              <Demo items={tree} motion={p.motion} reducedMotion={p.still} />
            </Pane>
          ))}
        </div>
      </>,
    ),
};

interface FeelArgs { size: number; weight: number; line: number; pulse: number; flow: number }
/** The yolk's tokens set the sizes here as they do in YolkNav: on the page, or on one part of it as here. */
export const Feel: StoryObj<FeelArgs> = {
  name: 'Tokens',
  args: { size: 44, weight: 1.2, line: 2, pulse: 1400, flow: 0.5 },
  argTypes: {
    size: { name: '--effect-web-yolk-size (px)', control: { type: 'range', min: 32, max: 72, step: 2 } },
    weight: { name: '--effect-web-yolk-arm-weight', control: { type: 'range', min: 0.4, max: 2.4, step: 0.1 } },
    line: { name: '--effect-web-yolk-line (px)', control: { type: 'range', min: 1, max: 4, step: 0.5 } },
    pulse: { name: '--effect-web-yolk-pulse-speed (px a second)', control: { type: 'range', min: 200, max: 3000, step: 100 } },
    flow: { name: '--effect-web-yolk-flow', control: { type: 'range', min: 0, max: 1, step: 0.05 } },
  },
  render: (feel) =>
    pad(
      <div
        key={JSON.stringify(feel)}
        style={{
          '--effect-web-yolk-size': `${feel.size}px`, '--effect-web-yolk-arm-weight': feel.weight, '--effect-web-yolk-line': `${feel.line}px`,
          '--effect-web-yolk-pulse-speed': feel.pulse, '--effect-web-yolk-flow': feel.flow,
        } as React.CSSProperties}
      >
        <Demo items={tree} initial="/blog/2025" join="line" page={(h) => <SampleContent title={pageTitle(h)} />} />
      </div>,
    ),
};

export const OpenPointJoin: Story = {
  name: 'Content joined to its item',
  render: () =>
    pad(
      <>
        <Note>
          Is the content visibly joined to its menu item? Left: not joined (`join="none"`, the
          default). Right: joined (`join="line"`): the current tag runs on straight down
          and the content takes its colour as a border. Choose another year or TAGS to see the line follow.
        </Note>
        <div style={sideBySide}>
          <Pane title="Not joined" note='join="none"'>
            <Demo items={tree} initial="/blog/2025" join="none" page={(h) => <SampleContent title={pageTitle(h)} />} />
          </Pane>
          <Pane title="Joined" note='join="line"'>
            <Demo items={tree} initial="/blog/2025" join="line" page={(h) => <SampleContent title={pageTitle(h)} />} />
          </Pane>
        </div>
      </>,
    ),
};

// ─── Yolk to arm: the junction ─────────────────────────────────

const oneArm: RhizomorphItem[] = [{ label: 'Work', href: '/j/work' }];
const twoArms: RhizomorphItem[] = [
  { label: 'Work', href: '/j/work' },
  { label: 'Blog', href: '/j/blog', color: CYAN },
];
const fourArms: RhizomorphItem[] = [
  { label: 'Work', href: '/j/work' },
  { label: 'Blog', href: '/j/blog', color: CYAN },
  { label: 'Life', href: '/j/life', color: GREEN },
  { label: 'Voice', href: '/j/voice', color: MAGENTA },
];

/** The node and the first stretch of the arms at 8× (a vector enlargement of the live component). */
function Zoom8({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ width: 'min(100%, 720px)', height: 400, overflow: 'hidden', position: 'relative', background: 'var(--color-semantic-background-primary)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 400, transform: 'translate(-40px, -8px) scale(8)', transformOrigin: '0 0' }}>{children}</div>
    </div>
  );
}

function JunctionPair({ items, initial, label }: { items: RhizomorphItem[]; initial?: string; label: string }) {
  return (
    <>
      <Note>{label}</Note>
      <div style={sideBySide}>
        {(['neck', 'fluid'] as const).map((j) => (
          <Pane key={j} title={j === 'neck' ? 'Previous junction' : 'New junction (default)'} note={`junction="${j}"`}>
            <Demo items={items} initial={initial} junction={j} reducedMotion />
            <div style={{ height: 16 }} />
            <Zoom8>
              <Demo items={items} initial={initial} junction={j} reducedMotion />
            </Zoom8>
          </Pane>
        ))}
      </div>
    </>
  );
}

export const JunctionYolkToArm: Story = {
  name: 'Yolk to arm: junction',
  render: () =>
    pad(
      <>
        <Note>
          Where the arm leaves the yolk, at 1× and at 8×. Previous: the neck (the body’s pull) ends in a point and the
          strands start as wedges at it, about 7.5 px wide where the bundle is 13 px. New (default): the body is drawn out
          into the bundle as one outline (a smooth union of the membrane and the bundle, fillet radius 1.6 × the bundle’s
          half-width), never narrower than the bundle, reaching 22 px past the rim, past the strands’ 16 px fan; its last
          8 px fade so the strands emerge from under it. Same amber (`--rhizomorph-amber`) on both sides of the join. The
          pulse’s drop runs over the junction and the yolk.
        </Note>
        <JunctionPair items={oneArm} label="One arm." />
        <JunctionPair items={twoArms} label="Two arms." />
        <JunctionPair items={fourArms} label="Four arms, nothing selected." />
        <JunctionPair items={fourArms} initial="/j/blog" label="Four arms, BLOG current: its strand is forward and wider (the junction widens with it); the others faded." />
      </>,
    ),
};
