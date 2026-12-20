import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Link01, SearchMd } from '../../../icons/published';
import { Card } from '../../Card';
import { LedgerRow } from '../../LedgerRow';
import { YolkPage } from '../../YolkNav';
import { RestingHand } from './RestingHand';
import type { RestingHandOption, RestingHandProps } from './RestingHand';

const meta: Meta<typeof RestingHand> = {
  id: 'components-restinghand',
  title: 'Navigation and search/RestingHand',
  component: RestingHand,
  parameters: {
    docs: {
      description: {
        component:
          'The resting hand gesture: let the mouse lie still on something. A ring forms around the pointer, and what can be done there grows out of it like fingers, up and to the right. ' +
          'A right click, the keyboard\'s menu key (or Shift+F10) and a held finger open the same options.\n\n' +
          '**A shortcut, never the only way.** Everything in the options needs a visible way elsewhere too.\n\n' +
          '**Order.** The first option is the nearest one: put the likeliest there. Up to four options fan out well; more than five stand in a column.\n\n' +
          '**Fan or column.** `layout="fan"`, the default, gives every option its own direction: quick to hit for two to four short options. `layout="column"` puts them one under the other on one edge: easier to read through, for long labels or labels that look alike.\n\n' +
          '**Round buttons.** Give every option an `icon` and a label of a word or two, and the fan draws round buttons: the stem grows out of the fingertip and widens into the button, the icon stands in the middle and the label on the rim. A label that is too long for the rim, a column or a tight place brings the boxes back, with the icon before the label.\n\n' +
          '**Placement.** Near an edge the fan turns, slides in or opens to the left. It stays clear of navigation and of the site title in `Header`; mark a title of your own with `data-resting-hand-clear`.\n\n' +
          '**Nested surfaces.** The innermost one with options answers. Where none has any, nothing happens; with `wink`, for building a page, the dot winks once.\n\n' +
          '**Where people read,** set `rest={false}`: a resting mouse would keep opening the options there. The other ways still work.\n\n' +
          '**The browser\'s own menu** stays on links, in text fields and on selected text.\n\n' +
          '**Keyboard.** The menu key moves the focus to the first option, the arrow keys go through them, and Escape closes them and puts the focus back. Options that came by themselves leave the focus where it is.',
      },
    },
  },
  tags: ['autodocs'],
  args: { layout: 'fan', rest: true, delay: 900, wink: true },
  argTypes: {
    options: { control: false },
    label: { control: false },
    as: { control: false },
    className: { control: false },
    children: { control: false },
    onOpenChange: { control: false },
  },
};
export default meta;
type Story = StoryObj<typeof RestingHand>;

const ground: React.CSSProperties = { background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: 24, minHeight: 420, boxSizing: 'border-box' };

function Surfaces({ layout, rest, delay, wink }: Pick<RestingHandProps, 'layout' | 'rest' | 'delay' | 'wink'>) {
  const [said, setSaid] = useState('Nothing chosen yet.');
  const say = (...labels: string[]): RestingHandOption[] => labels.map((label) => ({ label, onSelect: () => setSaid(label) }));
  return (
    <RestingHand rest={rest} delay={delay} wink={wink} options={[]} label="Page options">
      <div style={ground}>
        <p style={{ margin: '0 0 8px', maxWidth: '62ch' }}>Let the mouse lie still on a card or a row for a second, or right-click it. Here, beside them, the dot only winks.</p>
        <p role="status" style={{ margin: '0 0 24px' }}>{said}</p>
        <RestingHand layout={layout} rest={rest} delay={delay} options={say('Open', 'Compare', 'Copy link')} label="Card options" className="max-w-sm">
          <Card title="Principles">
            <p style={{ margin: 0 }}>A card with three options.</p>
          </Card>
        </RestingHand>
        <div style={{ marginTop: 24, maxWidth: 480 }}>
          {['Rent', 'Coffee'].map((row) => (
            <RestingHand key={row} layout={layout} rest={rest} delay={delay} options={say(`Edit ${row}`, `Split ${row}`)} label={`${row} options`}>
              <LedgerRow label={row} value="12.00" onPress={() => setSaid(row)} />
            </RestingHand>
          ))}
        </div>
      </div>
    </RestingHand>
  );
}

/** Each surface has its own options; the page around them has none. */
export const Default: Story = {
  render: ({ layout, rest, delay, wink }) => <Surfaces layout={layout} rest={rest} delay={delay} wink={wink} />,
  parameters: {
    docs: {
      source: {
        code: `<RestingHand
  label="Card options"
  options={[
    { label: 'Open', href: '/principles' },
    { label: 'Compare', onSelect: compare },
    { label: 'Copy link', onSelect: copyLink },
  ]}
>
  <Card title="Principles">…</Card>
</RestingHand>`,
      },
    },
  },
};

/** One surface whose options depend on the place: the heading, or the text. */
export const ByPlace: Story = {
  render: ({ layout, rest, delay, wink }) => (
    <RestingHand
      layout={layout}
      rest={rest}
      delay={delay}
      wink={wink}
      options={({ target }) => (target.closest('h2') ? [{ label: 'Copy link to heading' }] : [{ label: 'Quote' }, { label: 'Look up' }])}
    >
      <div style={ground}>
        <h2 style={{ margin: '0 0 12px' }}>A heading</h2>
        <p style={{ margin: 0, maxWidth: '62ch' }}>Text with other options than its heading.</p>
      </div>
    </RestingHand>
  ),
  parameters: {
    docs: {
      source: {
        code: `<RestingHand
  options={({ target }) =>
    target.closest('h2')
      ? [{ label: 'Copy link to heading' }]
      : [{ label: 'Quote' }, { label: 'Look up' }]
  }
>
  <h2>A heading</h2>
  <p>Text with other options than its heading.</p>
</RestingHand>`,
      },
    },
  },
};

/** A cup, 24 by 24. */
const Cup = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M8 2h2v2H8zM6 4h2v2H6zM14 2h2v2h-2zM12 4h2v2h-2zM4 8h14v2H4zM4 10h2v6H4zM16 10h2v6h-2zM18 10h4v2h-4zM20 12h2v2h-2zM18 14h4v2h-4zM6 16h10v2H6zM2 20h18v2H2z" />
  </svg>
);

/** An icon on every option: round buttons that grow out of the fingertip. Right-click the card. */
export const Round: Story = {
  args: { wink: false },
  render: function Round({ layout, rest, delay }) {
    const [said, setSaid] = useState('Nothing chosen yet.');
    const say = (label: string, icon: React.ReactNode): RestingHandOption => ({ label, icon, onSelect: () => setSaid(label) });
    return (
      <div style={{ ...ground, paddingTop: 200 }}>
        <p role="status" style={{ margin: '0 0 24px' }}>{said}</p>
        <RestingHand layout={layout} rest={rest} delay={delay} label="Table options" className="max-w-sm" options={[say('Search', <SearchMd />), say('Coffee', <Cup />), say('Copy link', <Link01 />)]}>
          <Card title="Meeting table">
            <p style={{ margin: 0 }}>Three options with icons.</p>
          </Card>
        </RestingHand>
      </div>
    );
  },
  parameters: {
    docs: {
      source: {
        code: `import { Link01, SearchMd } from 'eidotter/icons';

<RestingHand
  label="Table options"
  options={[
    { label: 'Search', icon: <SearchMd />, onSelect: search },
    { label: 'Copy link', icon: <Link01 />, onSelect: copyLink },
  ]}
>
  <Card title="Meeting table">…</Card>
</RestingHand>`,
      },
    },
  },
};

/** One under the other, for labels one has to read: long ones, or ones that look alike. Right-click the card. */
export const Column: Story = {
  args: { layout: 'column', wink: false },
  render: ({ layout, rest, delay }) => (
    <div style={{ ...ground, paddingTop: 200 }}>
      <RestingHand layout={layout} rest={rest} delay={delay} label="Report options" className="max-w-sm" options={[{ label: 'Export this month' }, { label: 'Export this quarter' }, { label: 'Export this year' }, { label: 'Share a read-only link' }]}>
        <Card title="Report">
          <p style={{ margin: 0 }}>Four options that look alike.</p>
        </Card>
      </RestingHand>
    </div>
  ),
};

const PAGES = [{ label: 'Principles', href: '#principles' }, { label: 'Components', href: '#components' }, { label: 'Themes', href: '#themes' }];

/** On a page with a YolkNav: the options stay clear of the menu. */
export const WithYolkNav: Story = {
  args: { wink: false },
  parameters: { layout: 'fullscreen', noOverflowAt: [320, 390] },
  render: function WithYolkNav({ layout, rest, delay }) {
    const [said, setSaid] = useState('Nothing chosen yet.');
    const go = (label: string, top: number) => ({ label, onSelect: () => { setSaid(label); window.scrollTo({ top }); } });
    return (
      <div style={{ background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: '24px 32px', boxSizing: 'border-box' }}>
        <YolkPage items={PAGES} activeHref="#principles" title="Design principles">
          <RestingHand layout={layout} rest={rest} delay={delay} label="Page options" options={() => [go('Read on', window.scrollY + window.innerHeight * 0.7), go('Back to top', 0), { label: 'Next page', onSelect: () => setSaid('Next page') }]}>
            <p role="status" style={{ margin: '0 0 14px' }}>{said}</p>
            {Array.from({ length: 40 }, (_, i) => (
              <p key={i} style={{ maxWidth: '62ch', margin: '0 0 14px' }}>
                Sample text. Scroll, and a mini yolk comes out of the yolk and follows the reading. Let the mouse lie still, or right-click.
              </p>
            ))}
          </RestingHand>
        </YolkPage>
      </div>
    );
  },
};

const EDGES: React.CSSProperties[] = [{ left: 0, top: 0 }, { right: 0, top: 0 }, { left: 0, bottom: 0 }, { right: 0, bottom: 0 }, { left: '40%', top: '45%' }];

/** Near an edge the fan turns, slides in or opens to the left. Right-click a square. */
export const Edges: Story = {
  args: { wink: false },
  parameters: { layout: 'fullscreen', noOverflowAt: [320, 390] },
  render: ({ layout, rest, delay }) => (
    <div style={{ position: 'relative', height: 'calc(100vh - 56px)', background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)' }}>
      {EDGES.map((at, i) => (
        <div key={i} style={{ position: 'absolute', ...at }}>
          <RestingHand layout={layout} rest={rest} delay={delay} options={[{ label: 'Open' }, { label: 'Compare' }, { label: 'Copy link' }]}>
            <button type="button" aria-label={`Place ${i + 1}`} style={{ width: 64, height: 64, background: 'none', color: 'inherit', font: 'inherit', border: '1px solid var(--color-semantic-border-default)' }}>{i + 1}</button>
          </RestingHand>
        </div>
      ))}
    </div>
  ),
};
