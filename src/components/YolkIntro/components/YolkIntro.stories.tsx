import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { YolkIntro } from './YolkIntro';
import { Rhizomorph } from '../../Rhizomorph';
import { Button } from '../../Button';

const meta = {
  title: 'Brand/YolkIntro',
  component: YolkIntro,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The minimal intro a page opens with. The yolk leaves its place in the menu, rolls across an otherwise empty ' +
          'screen and writes one line that says what the page is about, takes the line back in, and travels home while ' +
          'the page appears. It is one figure that moves: it never appears or vanishes somewhere else. ' +
          'It plays once per tab for each `path`, ends on any key, click, touch or scroll, and never plays under ' +
          '`prefers-reduced-motion`. The cover is decorative (`aria-hidden`); the page under it is complete. ' +
          'Home is the Rhizomorph\'s node, or a Header with `brand="yolk"`. ' +
          'Mount it once in the layout and pass the current path. A server-rendered site gets no flash of the page ' +
          'before the cover; a router that swaps pages in place passes `inlineScript={false}` and puts ' +
          '`introSeenScript` and `introNoScriptCss` in its own layout.',
      },
    },
  },
  tags: ['autodocs'],
} satisfies Meta<typeof YolkIntro>;

export default meta;
type Story = StoryObj<typeof meta>;

const ITEMS = [
  { label: 'Work', href: '#work' },
  { label: 'Projects', href: '#projects' },
  { label: 'Blog', href: '#blog' },
];

/** A page with a menu, and a button that plays the intro again (the story forgets that the path was seen). */
function Page({ hint, long }: { hint?: string; long?: boolean }) {
  const [run, setRun] = useState(0);
  const path = `/story-${run}`;
  return (
    <div style={{ minHeight: '100vh', padding: 16 }}>
      <YolkIntro key={run} path={path} hint={hint} long={long} />
      <Rhizomorph items={ITEMS} homeHref="#home" />
      <div style={{ marginTop: 48, display: 'grid', gap: 16, justifyItems: 'start' }}>
        <h1 className="font-dos text-dos-text-lg">{hint ?? document.title}</h1>
        <Button onPress={() => setRun((n) => n + 1)}>Play again</Button>
      </div>
    </div>
  );
}

/** A page's own line, at the quick pace every page gets. */
export const Quick: Story = {
  args: { path: '/story', hint: 'Design principles' },
  render: (args) => <Page hint={args.hint} />,
};

/** The slower version, for the page whose line is the site's message. */
export const Long: Story = {
  args: { path: '/story', hint: 'I build things that help people.', long: true },
  render: (args) => <Page hint={args.hint} long />,
};

/** Without a hint the line is the document title, without the site's name. */
export const TitleAsLine: Story = {
  args: { path: '/story' },
  render: () => <Page />,
};
