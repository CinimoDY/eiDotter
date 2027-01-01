import React, { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Search } from 'pixelarticons/react/Search.js';
import { Button } from '../../Button';
import { DisplayMenu } from '../../DisplayMenu';
import { HeaderButton } from '../../HeaderButton';
import type { NavLinkProps } from '../../Nav';
import { engines } from './engine';
import { YolkNav } from './YolkNav';
import type { YolkAct, YolkNavArms, YolkNavCharacter, YolkNavFrame, YolkNavHandle, YolkNavItem, YolkNavNeighbours, YolkNavOrientation, YolkNavProps, YolkNavSite } from './YolkNav';
import { YolkPage } from './YolkPage';

const ITEMS: YolkNavItem[] = [
  { label: 'Principles', href: '/principles' },
  { label: 'Components', href: '/components' },
  { label: 'Themes', href: '/themes' },
  { label: 'Install', href: '/install' },
];
const MANY: YolkNavItem[] = [
  ...ITEMS,
  { label: 'Icons', href: '/icons' },
  { label: 'Tokens', href: '/tokens' },
  { label: 'Guidelines', href: '/guidelines' },
  { label: 'Source', href: 'https://github.com/CinimoDY/eiDotter' },
];
const NESTED: YolkNavItem[] = [
  { label: 'Principles', href: '/principles' },
  { label: 'Library', children: [{ label: 'Components', href: '/components' }, { label: 'Themes', href: '/themes' }, { label: 'Icons', href: '/icons' }] },
  { label: 'Start', children: [{ label: 'Install', href: '/install' }, { label: 'Guidelines', href: '/guidelines' }] },
];
const DEEP: YolkNavItem[] = [
  { label: 'Principles', href: '/principles' },
  { label: 'Library', children: [
    { label: 'Button', href: '/button' },
    { label: 'Forms', children: [{ label: 'Input', href: '/input' }, { label: 'Select', href: '/select' }, { label: 'Slider', href: '/slider' }] },
    { label: 'Tabs', href: '/tabs' },
  ] },
  { label: 'Themes', children: [{ label: 'Amber', href: '/amber' }, { label: 'Paper', href: '/paper' }, { label: 'Pure', href: '/pure' }] },
  { label: 'Install', href: '/install' },
];
const TITLES: Record<string, string> = {
  '/': 'A DOS design system', '/principles': 'Design principles', '/components': 'Components', '/themes': 'Themes', '/install': 'Get started',
  '/icons': 'Icons', '/tokens': 'Design tokens', '/guidelines': 'Guidelines',
  '/button': 'Button', '/input': 'Input', '/select': 'Select', '/slider': 'Slider', '/tabs': 'Tabs', '/amber': 'Amber', '/paper': 'Paper', '/pure': 'Pure',
};

/** Links that stay in the story, as a router's would. */
const Router = React.createContext<(href: string) => void>(() => {});
const StoryLink = ({ href, onClick, ...rest }: NavLinkProps) => {
  const go = React.useContext(Router);
  return <a href={href} {...rest} onClick={(e) => { e.preventDefault(); onClick?.(); go(href); }} />;
};

declare global {
  interface Window { yolkNav?: () => unknown }
}
/** What the browser checks read. */
const useProbe = () => useEffect(() => {
  window.yolkNav = () => engines.get(document.querySelector('.eidotter-yolk-nav')!)?.state();
}, []);

const TRICKS: [YolkAct, string][] = [['look', 'Look around'], ['sunglasses', 'Sunglasses'], ['sun', 'Sun'], ['walk', 'Walk']];

function Site({ items = ITEMS, start = '/', arms, character, values, back, frame, neighbours, pulse, site, parentSite, orientation, reducedMotion, length = 1 }: {
  items?: YolkNavItem[]; arms?: YolkNavArms; character?: YolkNavCharacter; values?: YolkNavProps['values']; back?: string; frame?: YolkNavFrame; neighbours?: YolkNavNeighbours; pulse?: boolean; site?: YolkNavSite; parentSite?: YolkNavSite; start?: string; orientation?: YolkNavOrientation; reducedMotion?: boolean; length?: number;
}) {
  const [path, setPath] = useState(start);
  const [lively, setLively] = useState(false);
  const [light, setLight] = useState<boolean | null>(null);
  const yolk = useRef<YolkNavHandle>(null);
  useProbe();
  return (
    <Router.Provider value={setPath}>
      <div
        data-theme={light === null ? undefined : light ? 'dos-86-light' : 'dos-86'}
        style={{ background: 'var(--color-semantic-background-primary)', color: 'var(--color-semantic-text-primary)', padding: '24px 16px', minHeight: '100vh', boxSizing: 'border-box' }}
      >
        <YolkPage
          ref={yolk}
          items={items}
          activeHref={path}
          title={TITLES[path] ?? path}
          linkComponent={StoryLink}
          arms={arms}
          character={character}
          values={values}
          back={back ? { label: `Back to ${TITLES[back]}`, onPress: () => setPath(back) } : undefined}
          frame={frame}
          neighbours={neighbours}
          pulse={pulse}
          site={site}
          orientation={orientation}
          parentSite={parentSite}
          reducedMotion={reducedMotion}
          lively={lively}
          end={<HeaderButton aria-pressed={!!light} onPress={() => setLight(!light)}>Light</HeaderButton>}
        >
          <p style={{ maxWidth: '62ch', margin: '0 0 14px' }}>
            Press the yolk for the menu.
          </p>
          {Array.from({ length }, (_, i) => (
            <p key={i} style={{ maxWidth: '62ch', margin: '0 0 14px' }}>
              Sample text. It can be read from the first moment: only the yolk, the title and the menu move.
            </p>
          ))}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}>
            <Button variant="secondary" onPress={() => yolk.current?.replayTitle()}>Title again</Button>
            {TRICKS.map(([id, label]) => (
              <Button key={id} variant="secondary" onPress={() => yolk.current?.play(id)}>{label}</Button>
            ))}
            <Button variant="secondary" onPress={() => setLively(!lively)}>{lively ? 'Calm down' : 'Get lively'}</Button>
            <Button variant="secondary" onPress={() => setPath('/')}>Home page</Button>
          </div>
        </YolkPage>
      </div>
    </Router.Provider>
  );
}

const meta: Meta<typeof YolkNav> = {
  id: 'components-yolknav',
  title: 'Navigation and search/YolkNav',
  component: YolkNav,
  parameters: {
    layout: 'fullscreen',
    noOverflowAt: [320, 390],
    docs: {
      description: {
        component:
          'A site header with one yolk, and the yolk is the menu button. Where a visitor lands it types the page title beside itself, an arm pushes the title to its place, and its arms put the labels in their places, in one row with the page\'s own controls, and draw back (`arms`, `character`). Closed, it is three bars. ' +
          'On the next page the title comes out of the chosen label. The mouse on the yolk brings the name of the site above this one (`parentSite`). The menu is horizontal where its labels fit in one row and vertical where they do not. The yolk\'s arm runs on and becomes a frame around the page (`frame`: corner, content or line). `YolkPage` renders the title and the content too; `YolkNav` alone points at a heading and content the site renders itself. ' +
          'Up to three levels of items: an item with `children` opens its own below it, and `neighbours` says what the items beside it do meanwhile.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof YolkNav>;

/** The whole thing: a small site with four pages. */
export const Page: Story = { render: () => <Site /> };

/** The visitor can choose this in the yolk's options. The site can also start with it. */
export const Vertical: Story = { render: () => <Site orientation="vertical" start="/components" /> };

/** Eight items. In a narrow window the horizontal menu wraps, and only the labels of the first row have an arm of their own. */
export const EightItems: Story = { render: () => <Site items={MANY} orientation="horizontal" start="/components" /> };

/** Eight items in the vertical menu, beside a long page. */
export const EightItemsVertical: Story = { render: () => <Site items={MANY} start="/themes" orientation="vertical" length={40} /> };

/** Two levels: LIBRARY and START open their own pages, one at a time. The menu starts open on the way to the current page. */
export const TwoLevels: Story = { render: () => <Site items={NESTED} start="/themes" /> };

/** Two levels in the vertical menu, as on a phone: the second stands under its item. */
export const TwoLevelsVertical: Story = { render: () => <Site items={NESTED} start="/themes" orientation="vertical" length={12} /> };

interface SubmenuArgs { neighbours: YolkNavNeighbours; orientation: YolkNavOrientation; frame: YolkNavFrame }
/**
 * Three levels. Beside an opened item the others stay, fade, leave, or get
 * thinner arms while the opened one's gets heavier (`reinforce`, the default).
 * Arrow keys go along a level, into the next and out again; Escape closes one.
 */
export const Submenus: StoryObj<SubmenuArgs> = {
  args: { neighbours: 'reinforce', orientation: 'vertical', frame: 'corner' },
  argTypes: {
    neighbours: { control: 'inline-radio', options: ['reinforce', 'fade', 'leave', 'stay'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    frame: { control: 'inline-radio', options: ['corner', 'content', 'line', 'none'] },
  },
  render: ({ neighbours, orientation, frame }) => (
    <Site key={orientation} items={DEEP} start="/input" neighbours={neighbours} orientation={orientation} frame={frame} length={10} />
  ),
};

const SECTIONS: YolkNavItem[] = [
  { label: 'Principles', href: '/principles', description: 'What every screen keeps to.' },
  { label: 'Components', href: '/components', description: 'The parts, with the code to copy.' },
  { label: 'Themes', href: '/themes', description: 'Amber, paper and the colours of 1981.' },
  { label: 'Install', href: '/install', description: 'One package and one line of CSS.' },
];
/**
 * With `site` the site's name stands above the yolk's line. Pressing it opens
 * the landing page: the frame closes, the name comes down as the heading, and
 * the menu hangs below it with a line about each page. For up to six sections.
 */
export const Landing: Story = { render: () => <Site items={SECTIONS} site={{ title: 'eiDotter', href: '/' }} /> };

/** The same site on one of its pages. */
export const LandingClosed: Story = { name: 'Landing, from a page', render: () => <Site items={SECTIONS} site={{ title: 'eiDotter', href: '/' }} start="/components" length={8} /> };

interface PulseArgs { pulse: boolean; orientation: YolkNavOrientation; frame: YolkNavFrame; speed: number }
/**
 * Choose another page: its label sends a drop of its colour home along the arm.
 * The yolk swells and takes the colour for a moment, and then the frame takes
 * it. Without `pulse`, and under reduced motion, the frame changes at once.
 */
export const Pulse: StoryObj<PulseArgs> = {
  args: { pulse: true, orientation: 'horizontal', frame: 'corner', speed: 1400 },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    frame: { control: 'inline-radio', options: ['corner', 'content', 'line', 'none'] },
    speed: { name: '--effect-web-yolk-pulse-speed (px a second)', control: { type: 'range', min: 200, max: 3000, step: 100 } },
  },
  render: ({ pulse, orientation, frame, speed }) => (
    <div style={{ '--effect-web-yolk-pulse-speed': speed } as React.CSSProperties}>
      <Site key={orientation} pulse={pulse} orientation={orientation} frame={frame} start="/principles" length={8} />
    </div>
  ),
};

/** Three levels in a horizontal menu: each one a row of its own. */
export const SubmenusHorizontal: Story = { render: () => <Site items={DEEP} start="/input" /> };

interface FrameArgs { frame: YolkNavFrame; orientation: YolkNavOrientation; size: number }
/**
 * What the yolk's arm becomes around the page: `corner` (`YolkPage`'s default),
 * `content`, only a `line`, or `none` (`YolkNav`'s default). One token scales the yolk, the arms, the gaps,
 * the frame's corner, the side menu and the mini yolk.
 */
export const Frame: StoryObj<FrameArgs> = {
  args: { frame: 'corner', orientation: 'horizontal', size: 44 },
  argTypes: {
    frame: { control: 'inline-radio', options: ['corner', 'content', 'line', 'none'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    size: { name: '--effect-web-yolk-size (px)', control: { type: 'range', min: 32, max: 72, step: 2 } },
  },
  render: ({ frame, orientation, size }) => (
    <div key={`${orientation}${size}`} style={{ '--effect-web-yolk-size': `${size}px` } as React.CSSProperties}>
      <Site frame={frame} orientation={orientation} start="/principles" length={12} />
    </div>
  ),
};

interface ServingArgs { arms: YolkNavArms; character: YolkNavCharacter; orientation: YolkNavOrientation; weight: number; hold: number; speed: number; damping: number }
const FROM_CHARACTER = 0;
/**
 * Arms that serve. They put the labels in their places and let go (`letgo`, the
 * default), come to the label the mouse is near as well (`approach`), or stay
 * out (`stay`). `character` sets how much they move: `quiet` is the default,
 * `everyday` swings a little, `minimum` does not move. `values` replaces single
 * numbers; at 0 the character's own counts here.
 */
export const ServingArms: StoryObj<ServingArgs> = {
  args: { arms: 'letgo', character: 'quiet', orientation: 'horizontal', weight: 0, hold: 0, speed: 0, damping: 0 },
  argTypes: {
    arms: { control: 'inline-radio', options: ['letgo', 'approach', 'stay'] },
    character: { control: 'inline-radio', options: ['minimum', 'quiet', 'everyday'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    weight: { control: { type: 'range', min: 0, max: 1.6, step: 0.02 } },
    hold: { name: 'hold (seconds)', control: { type: 'range', min: 0, max: 5, step: 0.1 } },
    speed: { name: 'speed (swings a second)', control: { type: 'range', min: 0, max: 6, step: 0.1 } },
    damping: { control: { type: 'range', min: 0, max: 1.2, step: 0.02 } },
  },
  render: ({ arms, character, orientation, ...values }) => (
    <Site
      key={orientation}
      arms={arms}
      character={character}
      values={Object.fromEntries(Object.entries(values).filter(([, v]) => v !== FROM_CHARACTER))}
      orientation={orientation}
      start="/components"
    />
  ),
};

/**
 * Make the window narrower: where the row is full, the controls at the end
 * become icons, and only when that is not enough do the labels wrap.
 */
export const TightRow: Story = {
  render: () => (
    <header style={{ padding: '12px 16px 0' }}>
      <YolkNav
        items={ITEMS}
        linkComponent={StoryLink}
        activeHref="/principles"
        end={<div style={{ display: 'flex', gap: 8 }}><HeaderButton icon={<Search />} aria-label="Search" labelDisplay="responsive">Search ⌘K</HeaderButton><DisplayMenu items={[{ id: 'light', label: 'Light', checked: false, onChange: () => {} }]} /></div>}
      />
    </header>
  ),
};

/** Quiet and everyday side by side, with arms that stay out to compare their thickness. */
export const Characters: Story = {
  parameters: { noOverflowAt: undefined },
  render: () => (
    <div style={{ display: 'grid', gap: 48, padding: '24px 16px 96px' }}>
      {(['quiet', 'everyday'] as const).map((character) => (
        <YolkNav key={character} labels={{ nav: character }} items={ITEMS} arms="stay" character={character} linkComponent={StoryLink} activeHref="/themes" end={<HeaderButton>{character}</HeaderButton>} />
      ))}
    </div>
  ),
};

/** On a page below another the open menu's yolk is an arrow that leads back. Its button says where. */
export const Back: Story = { render: () => <Site back="/components" start="/themes" /> };

interface ArmsArgs {
  arms: YolkNavArms; orientation: YolkNavOrientation; weight: number; line: number; speed: number; damping: number; slack: number; flow: number;
}
/**
 * The menu before 0.67, on arms that stay, and the six tokens behind it:
 * `springy` was the default, `loose` hangs like a rope (`slack` only counts there and while a
 * comb is thrown), and `comb` is the calmest at rest. Press the yolk to see
 * them move.
 */
export const Arms: StoryObj<ArmsArgs> = {
  args: { arms: 'springy', orientation: 'horizontal', weight: 1.2, line: 2, speed: 3.5, damping: 0.6, slack: 1.1, flow: 0.5 },
  argTypes: {
    arms: { control: 'inline-radio', options: ['springy', 'loose', 'comb'] },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    weight: { name: '--effect-web-yolk-arm-weight', control: { type: 'range', min: 0.4, max: 2.4, step: 0.1 } },
    line: { name: '--effect-web-yolk-line (px)', control: { type: 'range', min: 1, max: 4, step: 0.5 } },
    speed: { name: '--effect-web-yolk-spring-speed', control: { type: 'range', min: 1, max: 8, step: 0.1 } },
    damping: { name: '--effect-web-yolk-spring-damping', control: { type: 'range', min: 0.2, max: 1.2, step: 0.05 } },
    slack: { name: '--effect-web-yolk-slack', control: { type: 'range', min: 1, max: 1.5, step: 0.01 } },
    flow: { name: '--effect-web-yolk-flow', control: { type: 'range', min: 0, max: 1, step: 0.05 } },
  },
  render: ({ arms, orientation, ...feel }) => (
    <div
      key={JSON.stringify([orientation, feel])}
      style={{
        '--effect-web-yolk-arm-weight': feel.weight, '--effect-web-yolk-line': `${feel.line}px`, '--effect-web-yolk-spring-speed': feel.speed,
        '--effect-web-yolk-spring-damping': feel.damping, '--effect-web-yolk-slack': feel.slack, '--effect-web-yolk-flow': feel.flow,
      } as React.CSSProperties}
    >
      <Site arms={arms} orientation={orientation} start="/components" />
    </div>
  ),
};

/** Two items. */
export const TwoItems: Story = { render: () => <Site items={ITEMS.slice(0, 2)} start="/principles" /> };

/** Reduced motion: everything is in its place from the start, and a press changes the menu at once. */
export const ReducedMotion: Story = { render: () => <Site reducedMotion start="/principles" /> };

/** A site that belongs to another. Put the mouse on the yolk, or press Tab from it: the name of the site above comes out on a stem, and this site's own name makes room. */
export const ParentSite: Story = {
  render: () => <Site site={{ title: 'games.example', href: '/' }} parentSite={{ title: 'example.com', href: 'https://example.com' }} start="/components" />,
};

/** The same on the landing page, where the site's own name is the heading. */
export const ParentSiteLanding: Story = {
  render: () => <Site items={SECTIONS} site={{ title: 'games.example', href: '/' }} parentSite={{ title: 'example.com', href: 'https://example.com' }} />,
};

/** Make the window narrower: where the labels no longer fit in one row, the menu becomes a column. */
export const ByTheRoom: Story = {
  render: () => <Site items={MANY.slice(0, 6)} start="/components" />,
};

/** The vertical menu in a site's header: the `end` slot stays at the top right. */
export const HeaderVertical: Story = {
  render: () => (
    <header style={{ padding: '12px 16px 0' }}>
      <YolkNav items={ITEMS} orientation="vertical" linkComponent={StoryLink} activeHref="/principles" end={<HeaderButton>Search</HeaderButton>} />
    </header>
  ),
};

/**
 * YolkNav alone, in a sticky header, pointed at the page's own heading and
 * content by selector. While the page scrolls through the story, the page
 * closes the menu and places the yolk; its button stays in the header.
 */
export const HeaderAlone: Story = {
  render: function HeaderAlone() {
    const yolk = useRef<YolkNavHandle>(null);
    const scene = useRef<HTMLElement>(null);
    const away = useRef(false);
    const pressed = useRef({ y: -Infinity, time: 0 });
    useProbe();
    useEffect(() => {
      const on = () => {
        const s = scene.current!;
        const t = (window.scrollY - s.offsetTop + window.innerHeight * 0.6) / s.offsetHeight;
        if (t <= 0 || t >= 1) {
          if (away.current) {
            yolk.current?.comeHome();
            if (window.innerWidth >= 720) yolk.current?.setOpen(true);
          }
          away.current = false;
          return;
        }
        // After a press the visitor has the menu until they scroll on.
        // On a phone the opening menu moves the page itself, so count from where it settles.
        if (performance.now() - pressed.current.time < 900) pressed.current.y = window.scrollY;
        if (Math.abs(window.scrollY - pressed.current.y) < 80) return;
        pressed.current.y = -Infinity;
        if (!away.current) yolk.current?.setOpen(false);
        away.current = true;
        const arc = Math.sin(Math.PI * t);
        yolk.current?.place({
          x: arc * Math.min(420, window.innerWidth * 0.45), y: arc * 260, scale: 1 + arc,
          pose: { eyes: 1, look: { x: 1 - 2 * t, y: 0.5 }, sunglasses: t > 0.4 && t < 0.7 ? 1 : 0 },
        });
      };
      window.addEventListener('scroll', on, { passive: true });
      return () => window.removeEventListener('scroll', on);
    }, []);
    return (
      <div>
        <header style={{ position: 'sticky', top: 0, zIndex: 2, padding: '12px 16px 0', background: 'var(--color-semantic-background-primary)' }}>
          <YolkNav ref={yolk} items={ITEMS} onOpenChange={(_, reason) => {
            if (reason !== 'press') return;
            pressed.current = { y: window.scrollY, time: performance.now() };
            away.current = false;
          }} titleTarget="#own-title" contentTarget="#own-content" linkComponent={StoryLink} activeHref="/principles" />
        </header>
        <main id="own-content" style={{ padding: '72px 16px 24px' }}>
          <h1 id="own-title" data-yolk-title="" className="eidotter-yolk-page__title">The page&apos;s own heading</h1>
          <p style={{ maxWidth: '62ch' }}>Scroll down: the yolk leaves the header, and a press on it still opens the menu.</p>
          <section ref={scene} aria-label="Scene" style={{ height: '160vh', marginTop: '40vh', borderTop: '2px solid var(--color-semantic-border-default)' }} />
          <p style={{ maxWidth: '62ch', minHeight: '60vh' }}>The scene is over, and the yolk is back in the header.</p>
        </main>
      </div>
    );
  },
};
