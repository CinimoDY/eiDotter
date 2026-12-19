import React, { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../Button';
import { HeaderButton } from '../../HeaderButton';
import type { NavLinkProps } from '../../Nav';
import { engines } from './engine';
import { YolkNav } from './YolkNav';
import type { YolkAct, YolkNavHandle, YolkNavItem, YolkNavOrientation } from './YolkNav';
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
const TITLES: Record<string, string> = {
  '/': 'A DOS design system', '/principles': 'Design principles', '/components': 'Components', '/themes': 'Themes', '/install': 'Get started',
  '/icons': 'Icons', '/tokens': 'Design tokens', '/guidelines': 'Guidelines',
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

function Site({ items = ITEMS, start = '/', defaultOrientation, reducedMotion, length = 1 }: {
  items?: YolkNavItem[]; start?: string; defaultOrientation?: YolkNavOrientation; reducedMotion?: boolean; length?: number;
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
          defaultOrientation={defaultOrientation}
          reducedMotion={reducedMotion}
          lively={lively}
          end={<HeaderButton aria-pressed={!!light} onPress={() => setLight(!light)}>Light</HeaderButton>}
        >
          <p style={{ maxWidth: '62ch', margin: '0 0 14px' }}>
            Press the yolk for the menu. Let the mouse rest on it, right-click it, or press the down arrow for more.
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
            <Button variant="secondary" onPress={() => setLively(!lively)}>{lively ? 'Calm down' : 'Something exciting'}</Button>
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
          'A site header with one yolk, and the yolk is the menu button. Where a visitor lands it types the page title beside itself, an arm pushes the title to its place, and the menu grows: labels in line with the yolk, with one bundle of arms running through them. ' +
          'On the next page the title comes out of the chosen label. Let the mouse rest on the yolk for its options. The current item\'s line runs on and becomes the edge of the content. `YolkPage` renders the title and the content too; `YolkNav` alone points at a heading and content the site renders itself. ' +
          'One or two levels of items: an item with `children` opens its own below it. For more levels use `Rhizomorph`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof YolkNav>;

/** The whole thing: a small site with four pages. */
export const Page: Story = { render: () => <Site /> };

/** The visitor can choose this in the yolk's options. The site can also start with it. */
export const Vertical: Story = { render: () => <Site defaultOrientation="vertical" start="/components" /> };

/** Eight items. In a narrow window the horizontal menu wraps, and only the first row is on the bundle. */
export const EightItems: Story = { render: () => <Site items={MANY} start="/components" /> };

/** Eight items in the vertical menu, beside a long page. */
export const EightItemsVertical: Story = { render: () => <Site items={MANY} start="/themes" defaultOrientation="vertical" length={40} /> };

/** Two levels: LIBRARY and START open their own pages, one at a time. The menu starts open on the way to the current page. */
export const TwoLevels: Story = { render: () => <Site items={NESTED} start="/themes" /> };

/** Two levels in the vertical menu, as on a phone: the second stands under its item. */
export const TwoLevelsVertical: Story = { render: () => <Site items={NESTED} start="/themes" defaultOrientation="vertical" length={12} /> };

/** Two items. */
export const TwoItems: Story = { render: () => <Site items={ITEMS.slice(0, 2)} start="/principles" /> };

/** Reduced motion: everything is in its place from the start, and a press changes the menu at once. */
export const ReducedMotion: Story = { render: () => <Site reducedMotion start="/principles" /> };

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
