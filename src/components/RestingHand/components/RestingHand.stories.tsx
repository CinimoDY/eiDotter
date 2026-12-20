import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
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
          'The resting hand gesture: let the mouse lie still on something, and what can be done there fans out like fingers, up and to the right. ' +
          'A right click, the keyboard\'s menu key (or Shift+F10) and a held finger open the same options.\n\n' +
          '**A shortcut, never the only way.** Everything in the options needs a visible way elsewhere too.\n\n' +
          '**Order.** The first option is the nearest one: put the likeliest there. Up to four options fan out well; more than five stand in a column.\n\n' +
          '**Placement.** Near an edge the fan turns, slides in or opens to the left. It stays clear of navigation and of the site title in `Header`; mark a title of your own with `data-resting-hand-clear`.\n\n' +
          '**One yolk per page.** On a page with `YolkNav` its mini yolk comes to the hand and goes back afterwards. Anywhere else the options come out of a plain dot.\n\n' +
          '**Nested surfaces.** The innermost one with options answers. Where none has any, nothing happens; with `wink`, for building a page, the dot winks once.\n\n' +
          '**Where people read,** set `rest={false}`: a resting mouse would keep opening the options there. The other ways still work.\n\n' +
          '**The browser\'s own menu** stays on links, in text fields and on selected text.\n\n' +
          '**Keyboard.** The menu key moves the focus to the first option, the arrow keys go through them, and Escape closes them and puts the focus back. Options that came by themselves leave the focus where it is.',
      },
    },
  },
  tags: ['autodocs'],
  args: { rest: true, delay: 900, wink: true },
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

function Surfaces({ rest, delay, wink }: Pick<RestingHandProps, 'rest' | 'delay' | 'wink'>) {
  const [said, setSaid] = useState('Nothing chosen yet.');
  const say = (...labels: string[]): RestingHandOption[] => labels.map((label) => ({ label, onSelect: () => setSaid(label) }));
  return (
    <RestingHand rest={rest} delay={delay} wink={wink} options={[]} label="Page options">
      <div style={ground}>
        <p style={{ margin: '0 0 8px', maxWidth: '62ch' }}>Let the mouse lie still on a card or a row for a second, or right-click it. Here, beside them, the dot only winks.</p>
        <p role="status" style={{ margin: '0 0 24px' }}>{said}</p>
        <RestingHand rest={rest} delay={delay} options={say('Open', 'Compare', 'Copy link')} label="Card options" className="max-w-sm">
          <Card title="Principles">
            <p style={{ margin: 0 }}>A card with three options.</p>
          </Card>
        </RestingHand>
        <div style={{ marginTop: 24, maxWidth: 480 }}>
          {['Rent', 'Coffee'].map((row) => (
            <RestingHand key={row} rest={rest} delay={delay} options={say(`Edit ${row}`, `Split ${row}`)} label={`${row} options`}>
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
  render: ({ rest, delay, wink }) => <Surfaces rest={rest} delay={delay} wink={wink} />,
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
  render: ({ rest, delay, wink }) => (
    <RestingHand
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

const PAGES = [{ label: 'Principles', href: '#principles' }, { label: 'Components', href: '#components' }, { label: 'Themes', href: '#themes' }];

/** On a page with a YolkNav: the mini yolk follows the reading, and comes to a hand that rests. */
export const WithYolkNav: Story = {
  args: { wink: false },
  parameters: { layout: 'fullscreen', noOverflowAt: [320, 390] },
  render: function WithYolkNav({ rest, delay }) {
    const [said, setSaid] = useState('Nothing chosen yet.');
    const go = (label: string, top: number) => ({ label, onSelect: () => { setSaid(label); window.scrollTo({ top }); } });
    return (
      <div style={{ background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: '24px 32px', boxSizing: 'border-box' }}>
        <YolkPage items={PAGES} activeHref="#principles" title="Design principles">
          <RestingHand rest={rest} delay={delay} label="Page options" options={() => [go('Read on', window.scrollY + window.innerHeight * 0.7), go('Back to top', 0), { label: 'Next page', onSelect: () => setSaid('Next page') }]}>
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
  render: ({ rest, delay }) => (
    <div style={{ position: 'relative', height: '100vh', background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)' }}>
      {EDGES.map((at, i) => (
        <div key={i} style={{ position: 'absolute', ...at }}>
          <RestingHand rest={rest} delay={delay} options={[{ label: 'Open' }, { label: 'Compare' }, { label: 'Copy link' }]}>
            <button type="button" aria-label={`Place ${i + 1}`} style={{ width: 64, height: 64, background: 'none', color: 'inherit', font: 'inherit', border: '1px solid var(--color-semantic-border-default)' }}>{i + 1}</button>
          </RestingHand>
        </div>
      ))}
    </div>
  ),
};
