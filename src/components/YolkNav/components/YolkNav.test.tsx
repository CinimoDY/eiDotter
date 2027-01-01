import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import React, { createRef, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { engines } from './engine';
import { YolkNav } from './YolkNav';
import type { YolkNavHandle, YolkNavProps } from './YolkNav';
import { YolkPage } from './YolkPage';

const ITEMS = [
  { label: 'Principles', href: '/principles' },
  { label: 'Components', href: '/components' },
  { label: 'Source', href: 'https://example.com/source', target: '_blank' },
];

const media = window.matchMedia as jest.Mock;
const matching = (...queries: string[]) =>
  media.mockImplementation((query: string) => ({ matches: queries.some((q) => query.includes(q)), media: query, addEventListener: jest.fn(), removeEventListener: jest.fn() }));

beforeEach(() => {
  window.sessionStorage.clear();
  matching();
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
});
afterEach(() => jest.restoreAllMocks());

const yolk = () => screen.getByRole('button', { name: 'Menu' });
const root = () => document.querySelector<HTMLElement>('.eidotter-yolk-nav')!;
const state = () => engines.get(root())!.state();
/** Rendered still: every move takes one frame. */
const show = async (props: Partial<YolkNavProps> = {}) => {
  const view = render(<YolkNav items={ITEMS} reducedMotion {...props} />);
  await waitFor(() => expect(state().started).toBe(true));
  return view;
};

describe('YolkNav', () => {
  it('gives six items six arm colours, and a seventh the first again', () => {
    const items = Array.from({ length: 7 }, (_, i) => ({ label: `Page ${i}`, href: `/${i}` }));
    const html = renderToString(<YolkNav items={items} />);
    const nav = html.slice(html.indexOf('<nav'));
    expect([...nav.matchAll(/--yolk-nav-item:var\(--color-semantic-arm-(\d)\)/g)].map((m) => m[1])).toEqual(['1', '2', '3', '4', '5', '6', '1']);
  });

  it('opens by itself, and the yolk closes and opens the menu it names', async () => {
    const onOpenChange = jest.fn();
    await show({ onOpenChange });
    await waitFor(() => expect(yolk()).toHaveAttribute('aria-expanded', 'true'));
    expect(document.getElementById(yolk().getAttribute('aria-controls')!)).toBe(screen.getByRole('list'));
    fireEvent.click(yolk());
    await waitFor(() => expect(state().m).toEqual([0, 0, 0]));
    expect(yolk()).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(root()).not.toHaveAttribute('data-open'));
    fireEvent.click(yolk());
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
    expect(onOpenChange.mock.calls).toEqual([[true, 'auto'], [false, 'press'], [true, 'press']]);
  });

  it.each(['letgo', 'approach', 'stay', 'springy', 'loose', 'comb'] as const)('with %s arms every label arrives in its place, goes home and comes back', async (arms) => {
    render(<YolkNav items={ITEMS} arms={arms} />);
    await waitFor(() => expect(state().swinging || !state().m.includes(0)).toBe(true));
    await waitFor(() => expect(state()).toMatchObject({ m: [1, 1, 1], swinging: false, joinM: 1 }), { timeout: 8000 });
    const label = screen.getByText('Components');
    expect(label.style).toMatchObject({ transform: '', opacity: '' });
    fireEvent.click(yolk());
    await waitFor(() => expect(root()).not.toHaveAttribute('data-open'), { timeout: 3000 });
    expect(label.style.opacity).toBe('0');
    fireEvent.click(yolk());
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]), { timeout: 4000 });
  }, 15000);

  it('is in its place at once when the window gets another width', async () => {
    const before = window.innerWidth;
    const { rerender } = render(<YolkNav items={ITEMS} />);
    await waitFor(() => expect(state().swinging).toBe(true));
    try {
      window.innerWidth = 320;
      rerender(<YolkNav items={ITEMS.slice(0, 2)} />);
      expect(state().m).toEqual([1, 1]);
      expect(screen.getByText('Components').style).toMatchObject({ transform: '', opacity: '' });
    } finally {
      window.innerWidth = before;
    }
  });

  it('its arms let go by default, and the labels stay', async () => {
    render(<YolkNav items={ITEMS} />);
    expect(root()).toHaveAttribute('data-serves');
    await waitFor(() => expect(state().arms).toContain('holds'), { timeout: 4000 });
    await waitFor(() => expect(state()).toMatchObject({ m: [1, 1, 1], arms: ['home', 'home', 'home'], swinging: false, shape: 'yolk' }), { timeout: 4000 });
  }, 10000);

  it('says when its labels need more than one row, so the controls in end become icons', async () => {
    // Beside controls with words there is no room for Source; beside icons there is.
    let fits = false;
    const rows = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function box(this: HTMLElement) {
      const nav = this.closest('.eidotter-yolk-nav') as HTMLElement | null;
      const second = !fits && !!nav && nav.dataset.tight === undefined && this.textContent === 'Source';
      return new DOMRect(0, second ? 48 : 0, 100, 36);
    });
    try {
      const { rerender } = render(<YolkNav items={ITEMS} />);
      // At once: the controls are there before the menu comes.
      expect(root()).toHaveAttribute('data-tight');
      // The menu before 0.67 has a row of its own.
      rerender(<YolkNav items={ITEMS} arms="springy" />);
      expect(root()).not.toHaveAttribute('data-tight');
      rerender(<YolkNav items={ITEMS} />);
      expect(root()).toHaveAttribute('data-tight');
      rerender(<YolkNav items={ITEMS} orientation="vertical" />);
      await waitFor(() => expect(root()).not.toHaveAttribute('data-tight'));
      fits = true;
      rerender(<YolkNav items={ITEMS} orientation="horizontal" />);
      await waitFor(() => expect(root()).toHaveAttribute('data-menu', 'horizontal'));
      expect(root()).not.toHaveAttribute('data-tight');
    } finally {
      rows.mockRestore();
    }
  }, 10000);

  it('the menu before 0.67 is one prop away', async () => {
    await show({ arms: 'springy' });
    expect(root()).not.toHaveAttribute('data-serves');
    fireEvent.click(yolk());
    await waitFor(() => expect(state().m).toEqual([0, 0, 0]));
    expect(state().shape).toBe('yolk');
  });

  it('closed, the yolk is three bars; open, it is itself', async () => {
    await show();
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
    fireEvent.click(yolk());
    await waitFor(() => expect(state().shape).toBe('bars'));
    fireEvent.click(yolk());
    await waitFor(() => expect(state().shape).toBe('yolk'));
  });

  it('the keyboard brings an arm to its label, and a key puts what is on its way in its place', async () => {
    render(<YolkNav items={ITEMS} />);
    await waitFor(() => expect(state().arms).toContain('out'));
    fireEvent.keyDown(document.body, { key: 'a' });
    expect(state().m).toEqual([1, 1, 1]);
    await waitFor(() => expect(state().arms).toEqual(['home', 'home', 'home']), { timeout: 3000 });
    const label = screen.getByText('Components');
    const matches = label.matches.bind(label);
    jest.spyOn(label, 'matches').mockImplementation((s) => s === ':focus-visible' || matches(s));
    fireEvent.focusIn(label);
    await waitFor(() => expect(state().arms).toEqual(['home', 'holds', 'home']), { timeout: 3000 });
    fireEvent.focusOut(label);
    await waitFor(() => expect(state().arms).toEqual(['home', 'home', 'home']), { timeout: 3000 });
  }, 12000);

  it('a label pressed while an arm carries it is chosen, though it jumps to its place', async () => {
    const onClick = jest.fn((e: Event) => e.preventDefault());
    render(<YolkNav items={ITEMS} />);
    await waitFor(() => expect(state().arms[0]).toBe('out'));
    const label = screen.getByText('Principles');
    label.addEventListener('click', onClick);
    document.elementFromPoint = () => document.body;
    try {
      fireEvent.pointerDown(label);
      expect(state().m).toEqual([1, 1, 1]);
      fireEvent.pointerUp(document.body);
      expect(onClick).toHaveBeenCalledTimes(1);
      // In its place, the browser's own click is enough.
      fireEvent.pointerDown(label);
      fireEvent.pointerUp(document.body);
      expect(onClick).toHaveBeenCalledTimes(1);
    } finally {
      delete (document as Partial<Document>).elementFromPoint;
    }
  });

  it('a label pressed in the air is not chosen when the pointer moves away first', async () => {
    const onClick = jest.fn((e: Event) => e.preventDefault());
    render(<YolkNav items={ITEMS} />);
    await waitFor(() => expect(state().arms[0]).toBe('out'));
    const label = screen.getByText('Principles');
    label.addEventListener('click', onClick);
    document.elementFromPoint = () => document.body;
    try {
      const at = (type: string, x: number) => new MouseEvent(type, { bubbles: true, clientX: x, clientY: 0 });
      fireEvent(label, at('pointerdown', 0));
      fireEvent(document.body, at('pointerup', 80));
      expect(onClick).not.toHaveBeenCalled();
    } finally {
      delete (document as Partial<Document>).elementFromPoint;
    }
  });

  it('the minimum character does not move, and its arms are not there', async () => {
    render(<YolkNav items={ITEMS} character="minimum" />);
    await waitFor(() => expect(state()).toMatchObject({ m: [1, 1, 1], arms: ['home', 'home', 'home'], swinging: false }));
    fireEvent.focus(yolk());
    expect(state().arms).toEqual(['home', 'home', 'home']);
  });

  it('character and values can change on a page', async () => {
    const { rerender } = render(<YolkNav items={ITEMS} character="everyday" values={{ hold: 30 }} />);
    await waitFor(() => expect(state().arms).toEqual(['holds', 'holds', 'holds']), { timeout: 5000 });
    rerender(<YolkNav items={ITEMS} character="minimum" />);
    await waitFor(() => expect(state().arms).toEqual(['home', 'home', 'home']));
  }, 10000);

  it('with `back` an open menu\'s yolk is an arrow that leads back; closed, and on a phone, it is the menu button', async () => {
    const back = { label: 'Back to projects', onPress: jest.fn() };
    const { unmount } = await show({ back });
    const arrow = await screen.findByRole('button', { name: 'Back to projects' });
    expect(arrow).not.toHaveAttribute('aria-expanded');
    await waitFor(() => expect(state().shape).toBe('back'));
    fireEvent.click(arrow);
    expect(back.onPress).toHaveBeenCalledTimes(1);
    expect(state().open).toBe(true);
    unmount();
    matching('max-width: 719px');
    await show({ back });
    fireEvent.click(yolk());
    await waitFor(() => expect(yolk()).toHaveAttribute('aria-expanded', 'true'));
    expect(back.onPress).toHaveBeenCalledTimes(1);
  });

  it('the page can change the arms while the menu is open', async () => {
    const { rerender } = await show();
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
    rerender(<YolkNav items={ITEMS} reducedMotion arms="comb" />);
    expect(state()).toMatchObject({ kind: 'comb', m: [1, 1, 1] });
  });

  it('waits for a press with defaultOpen={false}', async () => {
    await show({ defaultOpen: false });
    expect(yolk()).toHaveAttribute('aria-expanded', 'false');
  });

  it('marks the current page, also by section', async () => {
    const { rerender } = await show({ activeHref: '/components' });
    expect(screen.getByText('Components')).toHaveAttribute('aria-current', 'page');
    rerender(<YolkNav items={ITEMS} reducedMotion activeHref="/principles/type" activeMatch="prefix" />);
    expect(screen.getByText('Principles')).toHaveAttribute('aria-current', 'page');
    expect(document.querySelectorAll('[aria-current]')).toHaveLength(1);
  });

  it('gives inner links to the router and leaves links elsewhere plain; an unsafe href is no link', async () => {
    const Link = ({ href, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} data-router="" {...rest} />;
    await show({ items: [...ITEMS, { label: 'Bad', href: 'javascript:alert(1)' }], linkComponent: Link });
    expect(screen.getByText('Principles')).toHaveAttribute('data-router');
    const source = screen.getByText('Source');
    expect(source).not.toHaveAttribute('data-router');
    expect(source).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('Bad').tagName).toBe('SPAN');
  });

  /** Labels of 100px beside an end slot, in a header of `width`; each that does not fit goes into a row below. */
  const inHeader = (width: () => number) => {
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => width());
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function box(this: HTMLElement) {
      const nav = this.closest<HTMLElement>('.eidotter-yolk-nav');
      const i = nav ? [...nav.querySelectorAll('.eidotter-yolk-nav__list > li')].indexOf(this.closest('.eidotter-yolk-nav__list > li')!) : -1;
      if (!nav || i < 0) return new DOMRect(0, 0, 100, 36);
      const spare = parseFloat(nav.querySelector<HTMLElement>('nav')!.style.marginRight) || 0;
      const room = width() - spare - (nav.dataset.tight === undefined ? 100 : 40);
      const mark = this.closest('li')!.querySelector('[aria-expanded="true"]') ? 60 : 0;
      return new DOMRect(0, nav.dataset.menu === 'vertical' || (i + 1) * 100 + mark > room ? i * 48 : 0, 100, 36);
    });
  };

  it('is a row where the labels fit, first with icons in end, and a column where they do not', async () => {
    let width = 500;
    inHeader(() => width);
    const { rerender } = await show();
    const at = (next: number) => {
      width = next;
      rerender(<YolkNav items={ITEMS} reducedMotion />);
      return [root().dataset.menu, root().dataset.tight];
    };
    expect(at(500)).toEqual(['horizontal', undefined]);
    expect(at(360)).toEqual(['horizontal', '']);
    expect(at(330)).toEqual(['vertical', undefined]);
    // Back to a row only with some room to spare, so a scrollbar that comes and goes cannot turn it back and forth.
    expect(at(350)).toEqual(['vertical', undefined]);
    expect(at(370)).toEqual(['horizontal', '']);
    expect(state().m).toEqual([1, 1, 1]);
  });

  it('a given orientation stays, whatever the room', async () => {
    inHeader(() => 330);
    const { rerender } = await show({ orientation: 'horizontal' });
    expect(root().dataset.menu).toBe('horizontal');
    rerender(<YolkNav items={ITEMS} reducedMotion defaultOrientation="horizontal" />);
    expect(root().dataset.menu).toBe('horizontal');
    rerender(<YolkNav items={ITEMS} reducedMotion />);
    expect(root().dataset.menu).toBe('vertical');
    rerender(<YolkNav items={ITEMS} reducedMotion orientation="horizontal" />);
    await waitFor(() => expect(root().dataset.menu).toBe('horizontal'));
  });

  it('does not turn when an item is opened', async () => {
    inHeader(() => 345);
    const items = [...ITEMS.slice(0, 2), { label: 'More', children: [{ label: 'Themes', href: '/themes' }] }];
    await show({ items });
    fireEvent.click(screen.getByRole('button', { name: /More/ }));
    expect(screen.getByRole('link', { name: 'Themes' })).toBeInTheDocument();
    expect(root().dataset.menu).toBe('horizontal');
  });

  describe('the way up', () => {
    const parentSite = { title: 'example.com', href: 'https://example.com' };
    const site = { title: 'My site', href: '/' };
    const over = (el: Element, x: number) => {
      const e = new MouseEvent('pointerover', { bubbles: true, clientX: x, clientY: 5 });
      Object.defineProperty(e, 'pointerType', { value: 'mouse' });
      act(() => { el.dispatchEvent(e); });
    };

    it('comes with the mouse on the yolk, stays on the way to a name, and goes', async () => {
      await show({ parentSite, site });
      const link = screen.getByRole('link', { name: 'Up to example.com' });
      expect(link).toHaveAttribute('href', 'https://example.com');
      expect(root()).not.toHaveAttribute('data-up');
      over(yolk(), 10);
      await waitFor(() => expect(root()).toHaveAttribute('data-up'));
      await waitFor(() => expect(state().stem).toBe(1));
      over(document.body, 40);
      over(screen.getByRole('link', { name: 'My site' }), 80);
      await act(() => new Promise((ok) => setTimeout(ok, 500)));
      expect(root()).toHaveAttribute('data-up');
      over(document.body, 400);
      await waitFor(() => expect(root()).not.toHaveAttribute('data-up'));
      await waitFor(() => expect(state().stem).toBe(0));
      // Its own name alone does not bring it: it would move away under the mouse.
      over(screen.getByRole('link', { name: 'My site' }), 80);
      await act(() => new Promise((ok) => setTimeout(ok, 200)));
      expect(root()).not.toHaveAttribute('data-up');
    });

    it('comes with the focus on its link', async () => {
      await show({ parentSite });
      const link = screen.getByRole('link', { name: 'Up to example.com' });
      act(() => link.focus());
      expect(root()).toHaveAttribute('data-up');
      act(() => link.blur());
      expect(root()).not.toHaveAttribute('data-up');
    });

    it('is there with the menu where there is no mouse, and a line of the menu on a phone', async () => {
      matching('hover: none');
      const { unmount } = await show({ parentSite });
      await waitFor(() => expect(root()).toHaveAttribute('data-up'));
      fireEvent.click(yolk());
      await waitFor(() => expect(root()).not.toHaveAttribute('data-up'));
      unmount();
      matching('hover: none', 'max-width: 719px');
      await show({ parentSite });
      fireEvent.click(yolk());
      await waitFor(() => expect(root()).toHaveAttribute('data-open'));
      expect(root()).not.toHaveAttribute('data-up');
      expect(screen.getByRole('navigation')).toContainElement(screen.getByRole('link', { name: 'Up to example.com' }));
    });

    it('uses the router only within the site, and leaves out an address that could run a script', async () => {
      const Link = (p: { href: string; children?: React.ReactNode }) => <a data-router="" {...p} />;
      const { rerender } = await show({ parentSite, linkComponent: Link });
      expect(screen.getByRole('link', { name: 'Up to example.com' })).not.toHaveAttribute('data-router');
      rerender(<YolkNav items={ITEMS} reducedMotion linkComponent={Link} parentSite={{ title: 'All', href: '/all' }} />);
      expect(screen.getByRole('link', { name: 'Up to All' })).toHaveAttribute('data-router');
      rerender(<YolkNav items={ITEMS} reducedMotion parentSite={{ title: 'Bad', href: 'javascript:alert(1)' }} />);
      expect(screen.queryByText('Bad')).toBeNull();
    });
  });

  it('a phone has the vertical menu, closed', async () => {
    matching('max-width: 719px');
    await show({ reducedMotion: false });
    expect(root().dataset.menu).toBe('vertical');
    expect(yolk()).toHaveAttribute('aria-expanded', 'false');
  });

  it('a page can place the yolk and call it home; a press calls it too', async () => {
    const ref = createRef<YolkNavHandle>();
    render(<YolkNav ref={ref} items={ITEMS} />);
    await waitFor(() => expect(state().started).toBe(true));
    act(() => ref.current!.place({ x: 40, y: 300, scale: 2, pose: { eyes: 1 } }));
    await waitFor(() => expect(state().away).toEqual({ x: 40, y: 300, k: 2 }));
    act(() => ref.current!.comeHome());
    await waitFor(() => expect(state().away).toEqual({ x: 0, y: 0, k: 1 }));
    act(() => ref.current!.place({ x: 40, y: 300 }));
    fireEvent.click(yolk());
    await waitFor(() => expect(state().away).toEqual({ x: 0, y: 0, k: 1 }));
    expect(state().placed).toBe(false);
  });

  it('the page can close the menu while the yolk is away, and open it again', async () => {
    const ref = createRef<YolkNavHandle>();
    const onOpenChange = jest.fn();
    render(<YolkNav ref={ref} items={ITEMS} onOpenChange={onOpenChange} />);
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]), { timeout: 4000 });
    act(() => {
      ref.current!.setOpen(false);
      ref.current!.place({ x: 40, y: 300 });
    });
    await waitFor(() => expect(root()).toHaveAttribute('data-away'));
    await waitFor(() => expect(state().m).toEqual([0, 0, 0]));
    expect(yolk()).toHaveAttribute('aria-expanded', 'false');
    expect(state().placed).toBe(true);
    act(() => {
      ref.current!.comeHome();
      ref.current!.setOpen(true);
    });
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
    await waitFor(() => expect(root()).not.toHaveAttribute('data-away'));
    expect(onOpenChange.mock.calls).toEqual([[true, 'auto'], [false, 'page'], [true, 'page']]);
  });

  it('placing the yolk while the title comes in brings the menu to where the page wants it', async () => {
    const box = { x: 0, y: 100, left: 0, top: 100, right: 200, bottom: 140, width: 200, height: 40, toJSON: () => ({}) };
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(box);
    const ref = createRef<YolkNavHandle>();
    render(
      <>
        <YolkNav ref={ref} items={ITEMS} titleTarget="#t" />
        <h1 id="t" data-yolk-title="" style={{ visibility: 'hidden' }}>Title</h1>
      </>,
    );
    await waitFor(() => expect(state().playing).toBe(true));
    expect(state()).toMatchObject({ open: false, wanted: true });
    act(() => ref.current!.place({ x: 40, y: 300 }));
    expect(state()).toMatchObject({ playing: false, open: true, placed: true });
  });

  it('under reduced motion it stays in the header', async () => {
    matching('prefers-reduced-motion');
    const ref = createRef<YolkNavHandle>();
    render(<YolkNav ref={ref} items={ITEMS} />);
    await waitFor(() => expect(state().started).toBe(true));
    act(() => {
      ref.current!.place({ x: 40, y: 300 });
      ref.current!.play('walk');
    });
    expect(state().placed).toBe(false);
    expect(state().p.dx).toBe(0);
  });

  it('works under strict mode and leaves the heading as it was', async () => {
    const { unmount } = render(
      <StrictMode>
        <YolkNav items={ITEMS} titleTarget="#t" reducedMotion />
        <h1 id="t" data-yolk-title="">Title</h1>
      </StrictMode>,
    );
    const title = screen.getByRole('heading');
    await waitFor(() => expect(title).toHaveAttribute('data-yolk-ready'));
    await waitFor(() => expect(yolk()).toHaveAttribute('aria-expanded', 'true'));
    unmount();
    expect(title).not.toHaveAttribute('data-yolk-ready');
    expect(title.style.transform).toBe('');
  });

  it('gives the focus to the yolk when the menu closes around a link', async () => {
    await show();
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
    act(() => screen.getByRole('link', { name: 'Components' }).focus());
    fireEvent.click(yolk());
    await waitFor(() => expect(root()).not.toHaveAttribute('data-open'));
    expect(yolk()).toHaveFocus();
  });

  it('ends in the layout asked for last', async () => {
    const { rerender } = await show({ orientation: 'horizontal' });
    const ask = (orientation: 'horizontal' | 'vertical') => rerender(<YolkNav items={ITEMS} reducedMotion orientation={orientation} />);
    ask('vertical');
    ask('horizontal');
    await waitFor(() => expect(state().switching).toBe(false));
    expect(state().orientation).toBe('horizontal');
    await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
  });

  it('keeps a place it was given before it started', async () => {
    let ready = () => {};
    Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: new Promise<void>((ok) => { ready = ok; }) } });
    try {
      const ref = createRef<YolkNavHandle>();
      render(<YolkNav ref={ref} items={ITEMS} />);
      act(() => ref.current!.place({ x: 40, y: 300 }));
      expect(state()).toMatchObject({ started: false, placed: false, open: false });
      await act(async () => ready());
      await waitFor(() => expect(state()).toMatchObject({ started: true, placed: true }));
    } finally {
      Reflect.deleteProperty(document, 'fonts');
    }
  });

  it('a new current page does not open the menu over the title', async () => {
    const box = { x: 0, y: 100, left: 0, top: 100, right: 200, bottom: 140, width: 200, height: 40, toJSON: () => ({}) };
    jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(box);
    const page = (activeHref: string) => (
      <>
        <YolkNav items={ITEMS} titleTarget="#t" activeHref={activeHref} />
        <h1 id="t" data-yolk-title="" style={{ visibility: 'hidden' }}>Title</h1>
      </>
    );
    const { rerender } = render(page('/principles'));
    await waitFor(() => expect(state().playing).toBe(true));
    rerender(page('/components'));
    expect(state()).toMatchObject({ playing: true, open: false, wanted: true });
  });

  describe('with a frame', () => {
    const size = (width: number, height: number, top = 0) => ({ x: 0, y: top, left: 0, top, right: width, bottom: top + height, width, height, toJSON: () => ({}) });
    const rect = () => document.querySelector<SVGRectElement>('[data-part="frame"] rect')!;
    beforeEach(() => {
      jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function box(this: Element) {
        return this.id === 'c' ? size(900, 1000, 120) : size(200, 32, 80);
      });
    });
    const page = (more: Partial<YolkNavProps> = {}) => <><YolkNav items={ITEMS} reducedMotion contentTarget="#c" frame="corner" {...more} /><div id="c" /></>;

    it('it is all there without motion, whether the menu is open or not', async () => {
      render(page({ defaultOpen: false }));
      await waitFor(() => expect(state().frameM).toBe(1));
      expect(rect().parentElement).toHaveStyle({ display: 'block' });
      expect(rect()).toHaveAttribute('x', '24');
      expect(rect()).toHaveAttribute('stroke-dasharray', 'none');
    });

    it('wipes the whole canvas at every size of the yolk', async () => {
      const calls: unknown[][] = [];
      const ctx = new Proxy({}, {
        get: (_, name) => (name === 'fillStyle' ? '#000000' : (...args: unknown[]) => { calls.push([name, ...args]); }),
        set: () => true,
      });
      jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never);
      jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(24);
      render(page());
      await waitFor(() => expect(state().frameM).toBe(1));
      const wiped = calls.flatMap(([name], i) => (name === 'clearRect' ? [i] : []));
      expect(wiped.length).toBeGreaterThan(0);
      // In its own pixels, not the yolk's.
      wiped.forEach((i) => expect(calls[i - 1]).toEqual(['setTransform', 1, 0, 0, 1, 0, 0]));
    });

    it('a line stands beside the content only where the page asks for it', async () => {
      jest.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function box(this: Element) {
        return this.id === 'c' ? { ...size(900, 1000, 60), x: 300, left: 300, right: 1200 } : size(200, 32, 80);
      });
      const edge = () => document.querySelector('[data-part="edge"]');
      const { rerender } = render(page({ frame: undefined, orientation: 'vertical', activeHref: '/principles' }));
      await waitFor(() => expect(state()).toMatchObject({ m: [1, 1, 1], frame: null }));
      expect(edge()).not.toBeVisible();
      rerender(page({ frame: 'line', orientation: 'vertical', activeHref: '/principles' }));
      await waitFor(() => expect(edge()).toBeVisible());
      rerender(page({ frame: 'none', orientation: 'vertical', activeHref: '/principles' }));
      await waitFor(() => expect(edge()).not.toBeVisible());
    });

    it.each(['line', 'none'] as const)('%s is not a frame, and the page can change one for the other', async (frame) => {
      const { rerender } = render(page({ frame }));
      await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
      expect(rect().parentElement).toHaveStyle({ display: 'none' });
      rerender(page());
      await waitFor(() => expect(state().frameM).toBe(1));
      expect(rect().parentElement).toHaveStyle({ display: 'block' });
    });

    describe('the pulse', () => {
      /** With motion and everything in its place; Principles and Components have colours of their own. */
      const ready = async (more: Partial<YolkNavProps> = {}) => {
        const at = (activeHref: string, again: Partial<YolkNavProps> = {}) => page({ reducedMotion: false, activeHref, ...more, ...again });
        const view = render(at('/principles'));
        await waitFor(() => expect(state()).toMatchObject({ m: [1, 1, 1], joinM: 1, frameM: 1, swinging: false }), { timeout: 8000 });
        return { ...view, go: (href: string, again?: Partial<YolkNavProps>) => view.rerender(at(href, again)) };
      };
      const tint = () => Number(document.querySelector('[data-part="tint"]')!.getAttribute('opacity'));

      it('a new page sends a drop home; then the yolk takes its colour and the frame does, and all is quiet', async () => {
        const { go } = await ready();
        go('/components');
        expect(state().beat).toMatchObject({ landed: false, taken: 0 });
        expect(tint()).toBe(0);
        await waitFor(() => expect(tint()).toBeGreaterThan(0.3));
        expect(state().beat!.landed).toBe(true);
        await waitFor(() => expect(state().beat).toBeNull(), { timeout: 4000 });
        expect(state().frameM).toBe(1);
        await waitFor(() => expect(tint()).toBe(0));
      }, 15000);

      it.each([
        ['without `pulse`', { pulse: false }],
        ['under reduced motion', { reducedMotion: true }],
      ])('%s the frame changes at once', async (_, props) => {
        const { go } = await ready(props);
        go('/components');
        expect(state().beat).toBeNull();
      }, 15000);

      it('closing the menu on the way ends it', async () => {
        const { go } = await ready();
        go('/components');
        fireEvent.click(yolk());
        await waitFor(() => expect(state().beat).toBeNull());
      }, 15000);
    });

    it('everything is a share of the yolk: a bigger one scales the drawing', async () => {
      jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(96);
      render(page());
      await waitFor(() => expect(state().frameM).toBe(1));
      expect(rect()).toHaveAttribute('transform', 'scale(2)');
      // Its right edge stays on the content's, 900px across.
      const { box } = state().frame!;
      expect(box.r * 2).toBeCloseTo(899);
      expect(box.l * 2).toBe(48);
    });
  });

  describe('with motion', () => {
    const box = { x: 0, y: 100, left: 0, top: 100, right: 200, bottom: 140, width: 200, height: 40, toJSON: () => ({}) };
    const page = (activeHref: string, title: string) => (
      <>
        <YolkNav items={ITEMS} titleTarget="#t" activeHref={activeHref} />
        <h1 id="t" data-yolk-title="" style={{ fontSize: 64 }}>{title}</h1>
      </>
    );
    const mouse = (el: Element, x: number) => {
      const e = new MouseEvent('pointerover', { bubbles: true, clientX: x, clientY: 1 });
      Object.defineProperty(e, 'pointerType', { value: 'mouse' });
      fireEvent(el, e);
    };
    beforeEach(() => jest.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(box));
    const opened = () => waitFor(() => expect(state().m).toEqual([1, 1, 1]), { timeout: 4000 });

    it('on the next page the title comes out of the chosen item: nothing is typed, the menu stays', async () => {
      const { rerender } = render(page('/principles', 'Principles'));
      await opened();
      rerender(page('/components', 'Components'));
      expect(state()).toMatchObject({ playing: false, open: true });
      expect(state().T.k).toBeLessThan(1);
      expect(state().push.tag).not.toBeNull();
      await waitFor(() => expect(state().T).toMatchObject({ x: 0, y: 0, k: 1, c: 1, tint: 0 }), { timeout: 3000 });
      expect(document.getElementById('t')!.style).toMatchObject({ transform: '', color: '', clipPath: '' });
    });

    it('shows the moving title in its own layer, where no header of the page covers it, and gives it back', async () => {
      const copy = () => root().querySelector<HTMLElement>('[data-part="title-copy"]');
      const { rerender, unmount } = render(page('/principles', 'Principles'));
      await opened();
      expect(copy()).toBeNull();
      rerender(page('/components', 'Components'));
      const title = document.getElementById('t')!;
      expect(copy()).toHaveTextContent('Components');
      expect(copy()!.style.fontSize).toBe('64px');
      expect(copy()).toHaveAttribute('aria-hidden', 'true');
      expect(copy()).not.toHaveAttribute('id');
      // Only one of the two is seen, and there is still one heading.
      expect(title.style.clipPath).toBe('inset(0 0 100% 0)');
      expect(screen.getAllByRole('heading')).toEqual([title]);
      await waitFor(() => expect(copy()).toBeNull(), { timeout: 3000 });
      expect(title.style.clipPath).toBe('');
      rerender(page('/principles', 'Principles'));
      expect(copy()).not.toBeNull();
      const nav = root();
      unmount();
      expect(nav.querySelector('[data-part="title-copy"]')).toBeNull();
      expect(title.style.clipPath).toBe('');
    });

    it('on a phone the title of a chosen page is typed beside the yolk, and a press takes over at once', async () => {
      matching('max-width: 719px');
      const { rerender } = render(page('/principles', 'Principles'));
      await waitFor(() => expect(state().started).toBe(true));
      fireEvent.click(yolk());
      await opened();
      rerender(page('/components', 'Components'));
      expect(state()).toMatchObject({ playing: true, T: { c: 0 } });
      await waitFor(() => expect(state().T.k).toBeLessThan(1), { timeout: 3000 });
      expect(state()).toMatchObject({ open: false, playing: true });
      fireEvent.click(yolk());
      expect(state()).toMatchObject({ playing: false, wanted: true });
      await waitFor(() => expect(state().T).toMatchObject({ x: 0, y: 0, k: 1, c: 1 }), { timeout: 3000 });
    }, 25000);

    it('the mouse on the title or the yolk brings a closed menu, unless the page moved under it', async () => {
      render(page('/principles', 'Principles'));
      await opened();
      fireEvent.click(yolk());
      await waitFor(() => expect(state().open).toBe(false));
      mouse(document.getElementById('t')!, -1);
      mouse(document.body, 5);
      await act(() => new Promise((ok) => { setTimeout(ok, 200); }));
      expect(state().open).toBe(false);
      mouse(document.getElementById('t')!, 9);
      await waitFor(() => expect(state().open).toBe(true));
    });

    it('types a title once per tab', async () => {
      const first = render(<><YolkNav items={ITEMS} titleTarget="#t" /><h1 id="t" style={{ visibility: 'hidden' }}>Title</h1></>);
      await waitFor(() => expect(state().playing).toBe(true));
      first.unmount();
      render(<><YolkNav items={ITEMS} titleTarget="#t" /><h1 id="t" style={{ visibility: 'hidden' }}>Title</h1></>);
      await waitFor(() => expect(state().started).toBe(true));
      expect(state().playing).toBe(false);
    });
  });

  describe('with a second level', () => {
    const NESTED = [
      { label: 'Principles', href: '/principles' },
      { label: 'Library', children: [{ label: 'Components', href: '/components' }, { label: 'Themes', href: '/themes' }] },
      { label: 'Start', children: [{ label: 'Install', href: '/install' }] },
    ];
    const branch = (name: RegExp) => screen.getByRole('button', { name });

    it('is open on the way to the current page; another item replaces it', async () => {
      await show({ items: NESTED, activeHref: '/themes' });
      expect(branch(/^Library/)).toHaveAttribute('aria-expanded', 'true');
      expect(within(screen.getByRole('list', { name: 'Library' })).getByRole('link', { name: 'Themes' })).toHaveAttribute('aria-current', 'page');
      await waitFor(() => expect(state().m).toEqual([1, 1, 1, 1, 1]));
      fireEvent.click(branch(/^Start/));
      expect(screen.queryByRole('link', { name: 'Themes' })).toBeNull();
      expect(branch(/^Library ?, contains current page/)).toHaveAttribute('aria-expanded', 'false');
      await waitFor(() => expect(state().m).toEqual([1, 1, 1, 1]));
      fireEvent.click(branch(/^Start/));
      expect(screen.queryByRole('link', { name: 'Install' })).toBeNull();
    });

    it('gives every level an id of its own, whatever the script of the labels', async () => {
      const level = (label: string, children: YolkNavProps['items']) => ({ label, children });
      const below = [level('色', [{ label: 'Page', href: '/page' }])];
      await show({ items: [level('部品', below), level('原則', below)] });
      const ids = [...document.querySelectorAll('ul.eidotter-yolk-nav__sub')].map((ul) => ul.id);
      expect(ids).toHaveLength(4);
      expect(new Set(ids).size).toBe(4);
    });

    it('a new page opens the way to it, and marks a section by prefix', async () => {
      const { rerender } = await show({ items: NESTED, activeHref: '/principles' });
      expect(screen.queryByRole('link', { name: 'Install' })).toBeNull();
      rerender(<YolkNav items={NESTED} reducedMotion activeHref="/install/windows" activeMatch="prefix" />);
      expect(screen.getByRole('link', { name: 'Install' })).toHaveAttribute('aria-current', 'page');
    });

    it('every page is in the server HTML, also under a closed item', () => {
      const html = renderToString(<YolkNav items={NESTED} activeHref="/themes" />);
      expect(html).toContain('href="/install"');
      expect(html.match(/<ul[^>]*hidden=""/g)).toHaveLength(1);
    });

    it('keeps the open item when others arrive before it, and marks a page once', async () => {
      const { rerender } = await show({ items: NESTED, activeHref: '/themes' });
      rerender(<YolkNav items={[{ label: 'Admin', children: [{ label: 'Users', href: '/users' }] }, ...NESTED, { label: 'Themes again', href: '/themes' }]} reducedMotion activeHref="/themes" />);
      expect(branch(/^Library/)).toHaveAttribute('aria-expanded', 'true');
      expect(branch(/^Admin/)).toHaveAttribute('aria-expanded', 'false');
      expect(document.querySelectorAll('[aria-current]')).toHaveLength(1);
      await waitFor(() => expect(state().m).toEqual([1, 1, 1, 1, 1, 1, 1]));
    });

    it('answers a closed and opened label once', async () => {
      await show({ items: NESTED, activeHref: '/themes' });
      const add = jest.spyOn(screen.getByRole('link', { name: 'Themes' }), 'addEventListener');
      fireEvent.click(branch(/^Library/));
      fireEvent.click(branch(/^Library/));
      expect(add).not.toHaveBeenCalled();
      await waitFor(() => expect(state().m).toEqual([1, 1, 1, 1, 1]));
    });

    it('Escape goes back to the item', async () => {
      await show({ items: NESTED, activeHref: '/themes' });
      const link = screen.getByRole('link', { name: 'Themes' });
      act(() => link.focus());
      fireEvent.keyDown(link, { key: 'Escape' });
      expect(branch(/^Library/)).toHaveFocus();
      expect(branch(/^Library/)).toHaveAttribute('aria-expanded', 'false');
    });

    const DEEP = [
      { label: 'Principles', href: '/principles' },
      { label: 'Library', children: [
        { label: 'Button', href: '/button' },
        { label: 'Forms', children: [{ label: 'Input', href: '/input' }, { label: 'Slider', href: '/slider' }] },
        { label: 'Tabs', href: '/tabs' },
      ] },
      { label: 'Install', href: '/install' },
    ];
    const press = (key: string, more = {}) => fireEvent.keyDown(document.activeElement!, { key, ...more });

    it('opens the whole way to a page two levels down, and closes a level with all below it', async () => {
      const { rerender } = await show({ items: DEEP, activeHref: '/input' });
      expect(branch(/^Forms/)).toHaveAttribute('aria-expanded', 'true');
      expect(screen.getByRole('link', { name: 'Input' })).toHaveAttribute('aria-current', 'page');
      await waitFor(() => expect(state().m).toEqual(Array(8).fill(1)));
      fireEvent.click(branch(/^Library/));
      expect(branch(/^Library ?, contains current page/)).toHaveAttribute('aria-expanded', 'false');
      fireEvent.click(branch(/^Library/));
      // Its own level only; the one inside says where the page is.
      expect(branch(/^Forms ?, contains current page/)).toHaveAttribute('aria-expanded', 'false');
      rerender(<YolkNav items={DEEP} reducedMotion activeHref="/slider" />);
      expect(screen.getByRole('link', { name: 'Slider' })).toBeInTheDocument();
      const ids = [...document.querySelectorAll('[aria-controls]')].map((b) => b.getAttribute('aria-controls')!);
      expect(new Set(ids).size).toBe(ids.length);
      ids.forEach((id) => expect(document.getElementById(id)).not.toBeNull());
    });

    it('arrow keys go along a row, into a level and out again', async () => {
      await show({ items: DEEP, activeHref: '/principles' });
      act(() => screen.getByRole('link', { name: 'Principles' }).focus());
      press('ArrowRight');
      expect(branch(/^Library/)).toHaveFocus();
      press('ArrowDown'); // opens it
      expect(branch(/^Library/)).toHaveAttribute('aria-expanded', 'true');
      expect(branch(/^Library/)).toHaveFocus();
      press('ArrowDown'); // goes in
      expect(screen.getByRole('link', { name: 'Button' })).toHaveFocus();
      press('End');
      expect(screen.getByRole('link', { name: 'Tabs' })).toHaveFocus();
      press('ArrowLeft');
      press('ArrowDown');
      press('ArrowDown');
      expect(screen.getByRole('link', { name: 'Input' })).toHaveFocus();
      press('Escape'); // one level
      expect(branch(/^Forms/)).toHaveFocus();
      expect(branch(/^Forms/)).toHaveAttribute('aria-expanded', 'false');
      expect(branch(/^Library/)).toHaveAttribute('aria-expanded', 'true');
      press('ArrowUp');
      expect(branch(/^Library/)).toHaveFocus();
      press('ArrowUp');
      expect(branch(/^Library/)).toHaveAttribute('aria-expanded', 'false');
    });

    it('in a column up and down reach every label, and left goes out', async () => {
      await show({ items: DEEP, activeHref: '/input', orientation: 'vertical' });
      act(() => screen.getByRole('link', { name: 'Slider' }).focus());
      press('ArrowDown');
      expect(screen.getByRole('link', { name: 'Tabs' })).toHaveFocus();
      press('ArrowDown');
      expect(screen.getByRole('link', { name: 'Install' })).toHaveFocus();
      press('Home');
      expect(screen.getByRole('link', { name: 'Principles' })).toHaveFocus();
      act(() => screen.getByRole('link', { name: 'Slider' }).focus());
      press('ArrowLeft');
      expect(branch(/^Forms/)).toHaveFocus();
    });

    it('a key that leads nowhere, or comes with another one, stays the page\'s own', async () => {
      await show({ items: DEEP, activeHref: '/principles' });
      act(() => screen.getByRole('link', { name: 'Principles' }).focus());
      // fireEvent returns false when the default was prevented.
      expect(press('ArrowDown')).toBe(true);
      expect(press('ArrowLeft')).toBe(true);
      expect(press('ArrowRight', { altKey: true })).toBe(true);
      expect(press('ArrowRight')).toBe(false);
    });

    it('the opened item gets a heavier arm and its neighbours thinner ones', async () => {
      await show({ items: DEEP, activeHref: '/button', arms: 'springy' });
      // Principles, Library, Button, Forms, Tabs, Install
      await waitFor(() => expect(state().looks.map((l) => l.weight)).toEqual([0.45, 1.4, 1.4, 0.45, 0.45, 0.45]));
      expect(screen.getByRole('link', { name: 'Install' })).toHaveStyle({ opacity: '0.85' });
      fireEvent.click(branch(/^Library/));
      await waitFor(() => expect(state().looks.map((l) => l.weight)).toEqual([1, 1, 1]));
    });

    it('neighbours stay as they are, or only their arms fade', async () => {
      const { rerender } = await show({ items: DEEP, activeHref: '/button', neighbours: 'stay' });
      await waitFor(() => expect(new Set(state().looks.map((l) => `${l.label} ${l.arm} ${l.weight}`)).size).toBe(1));
      rerender(<YolkNav items={DEEP} reducedMotion activeHref="/button" neighbours="fade" />);
      await waitFor(() => expect(state().looks.map((l) => l.arm)).toEqual([0.35, 1, 1, 1, 1, 0.35]));
    });

    it('neighbours that leave take no focus, and come back', async () => {
      await show({ items: DEEP, activeHref: '/button', neighbours: 'leave' });
      const install = screen.getByText('Install');
      await waitFor(() => expect(install).toHaveStyle({ visibility: 'hidden' }));
      expect(state().m).toEqual([0, 1, 1, 1, 1, 0]);
      act(() => branch(/^Library/).focus());
      press('ArrowRight');
      expect(branch(/^Library/)).toHaveFocus();
      fireEvent.click(branch(/^Library/));
      await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
      expect(install).not.toHaveStyle({ visibility: 'hidden' });
    });

    it('marks nothing without a current page', async () => {
      await show({ items: [...NESTED, { label: 'Soon' }] });
      expect(document.querySelector('[data-current], [aria-current]')).toBeNull();
    });
  });

  describe('the landing page', () => {
    const site = { title: 'My site', href: '/' };
    const pages = ITEMS.map((i) => ({ ...i, description: `About ${i.label}` }));
    const page = (activeHref: string, more: Partial<YolkNavProps> = {}) => (
      <YolkPage items={pages} site={site} title="Principles" activeHref={activeHref} reducedMotion {...more}><p>Text</p></YolkPage>
    );
    const started = () => waitFor(() => expect(state().started).toBe(true));

    it('the site name is a link on every page, and the heading of its own page', async () => {
      const { rerender } = render(page('/principles'));
      await started();
      expect(screen.getByRole('link', { name: 'My site' })).toHaveAttribute('href', '/');
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Principles');
      expect(screen.queryByText('About Components')).toBeNull();
      rerender(page('/'));
      expect(screen.getAllByRole('heading', { level: 1 }).map((h) => h.textContent)).toEqual(['My site']);
      expect(screen.queryByRole('link', { name: 'My site' })).toBeNull();
      expect(screen.getByText('About Components')).toBeInTheDocument();
      await waitFor(() => expect(state()).toMatchObject({ m: [1, 1, 1], vertical: true, frameM: 0 }));
      rerender(page('/principles'));
      await waitFor(() => expect(state().vertical).toBe(false));
    });

    it('is there in the server HTML', () => {
      const html = renderToString(page('/'));
      expect(html).toContain('data-landing=""');
      expect(html).toMatch(/<h1[^>]*>My site<\/h1>/);
      expect(html).not.toContain('>Principles</h1>');
    });

    it('gives the focus of the pressed name to the heading', async () => {
      const { rerender } = render(page('/principles'));
      await started();
      const link = screen.getByRole('link', { name: 'My site' });
      link.addEventListener('click', (e) => e.preventDefault());
      link.focus();
      fireEvent.click(link);
      rerender(page('/'));
      expect(screen.getByRole('heading', { name: 'My site' })).toHaveFocus();
    });

    it('leaves the focus alone when nobody pressed the name', async () => {
      const { rerender } = render(page('/principles'));
      await started();
      rerender(page('/'));
      expect(document.body).toHaveFocus();
    });

    it('opens its menu on a phone too, and closes it on the next page', async () => {
      matching('max-width');
      const { rerender } = render(page('/'));
      await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
      rerender(page('/principles'));
      await waitFor(() => expect(state().m).toEqual([0, 0, 0]));
      rerender(page('/'));
      await waitFor(() => expect(state().m).toEqual([1, 1, 1]));
    });

    it('is a page like the others with more than six sections', async () => {
      const items = Array.from({ length: 7 }, (_, i) => ({ label: `Page ${i}`, href: `/${i}`, description: 'More' }));
      render(page('/', { items }));
      await started();
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Principles');
      expect(screen.getByRole('link', { name: 'My site' })).toHaveAttribute('aria-current', 'page');
      expect(screen.queryByText('More')).toBeNull();
    });

    it('does not link to an address that could run a script', async () => {
      render(page('/principles', { site: { title: 'My site', href: 'javascript:alert(1)' } }));
      await started();
      expect(screen.queryByRole('link', { name: 'My site' })).toBeNull();
      expect(screen.getByText('My site')).toBeInTheDocument();
    });
  });

  it('translates every string', async () => {
    await show({ parentSite: { title: 'example.com', href: 'https://example.com' }, labels: { menu: 'Menü', nav: 'Hauptnavigation', up: 'Hinauf zu' } });
    expect(screen.getByRole('button', { name: 'Menü' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Hauptnavigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Hinauf zu example.com' })).toBeInTheDocument();
  });
});

it('at rest the yolk is drawn about 20 times a second, and in every frame again once something moves', async () => {
  render(<YolkNav items={ITEMS} />);
  const body = root().querySelector('[data-part="body"]')!;
  const drawn = async (ms: number) => {
    const set = jest.spyOn(body, 'setAttribute');
    await act(() => new Promise((ok) => setTimeout(ok, ms)));
    const { length } = set.mock.calls.filter(([name]) => name === 'd');
    set.mockRestore();
    return length / (ms / 1000);
  };
  // A glance or a blink in between is drawn in every frame, so it may take a second look.
  await waitFor(async () => {
    expect(state().resting).toBe(true);
    const rate = await drawn(400);
    expect(rate).toBeGreaterThan(4);
    expect(rate).toBeLessThan(27);
  }, { timeout: 15000 });
  fireEvent.click(yolk());
  await waitFor(() => expect(state().swinging).toBe(true));
  expect(state().resting).toBe(false);
}, 20000);

describe('YolkPage', () => {
  it('has title, menu and content in the server HTML', () => {
    const html = renderToString(<YolkPage items={ITEMS} title="Themes" activeHref="/principles" contentId="main"><p>Text</p></YolkPage>);
    expect(html).toContain('>Themes</h1>');
    expect(html).toContain('<p>Text</p>');
    expect(html).toContain('href="/components"');
    expect(html).toMatch(/<main id="main" tabindex="-1"/);
    // The room inside the frame is there from the first paint.
    expect(html).toContain('data-frame="corner"');
  });

  it('renders a div where the app has its own main, and follows a new title', async () => {
    const { rerender } = render(<YolkPage items={ITEMS} title="One" contentAs="div" reducedMotion />);
    expect(screen.queryByRole('main')).toBeNull();
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('data-yolk-ready'));
    rerender(<YolkPage items={ITEMS} title="Two" contentAs="div" reducedMotion />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Two');
  });
});

it('YolkPage never dims its content', () => {
  const css = readFileSync(resolve(__dirname, 'YolkPage.css'), 'utf-8');
  expect(css).not.toMatch(/\bopacity\b/);
});

it('one rule places the yolk, so it stands at the same height on every page', () => {
  const css = readFileSync(resolve(__dirname, 'YolkNav.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
  const placing = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector, rules]) => /\bmargin(-top|-block|-block-start)?:/.test(rules)
      && selector.split(',').some((one) => /^\.eidotter-yolk-nav(?![\w-])[^\s>+~]*$/.test(one.trim())))
    .map(([, selector]) => selector.trim());
  expect(placing).toEqual(['.eidotter-yolk-nav']);
});

it('the word in the yolk\'s place takes presses only while it is shown', () => {
  const css = readFileSync(resolve(__dirname, 'YolkNav.css'), 'utf-8');
  expect(css).toMatch(/\n\.eidotter-yolk-nav__away \{[^}]*pointer-events: none;/);
  expect(css).toMatch(/\[data-away\] \.eidotter-yolk-nav__away \{[^}]*pointer-events: auto;/);
});
