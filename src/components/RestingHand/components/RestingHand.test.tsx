import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { HAND_EVENT } from '../../../utils/rest';
import { RestingHand } from './RestingHand';

const onSelect = jest.fn();
const OPTIONS = [{ label: 'Open', onSelect }, { label: 'Copy' }, { label: 'Docs', href: '/docs' }];

beforeEach(() => {
  jest.useFakeTimers();
  onSelect.mockClear();
});
afterEach(() => jest.useRealTimers());

const pointer = (el: Element, type: string, init: { x?: number; y?: number; pointerType?: string } = {}) => {
  const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: init.x ?? 10, clientY: init.y ?? 10 });
  Object.defineProperty(e, 'pointerType', { value: init.pointerType ?? 'mouse' });
  fireEvent(el, e);
};
const pass = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const group = () => screen.queryByRole('group');
const rightClick = (el: Element) => {
  const e = createEvent.contextMenu(el, { button: 2, clientX: 10, clientY: 10 });
  fireEvent(el, e);
  return e.defaultPrevented;
};

describe('RestingHand', () => {
  it('opens when the mouse lies still, not before, and leaves the focus alone', () => {
    const onOpenChange = jest.fn();
    render(<RestingHand options={OPTIONS} onOpenChange={onOpenChange}><p>Text</p></RestingHand>);
    pointer(screen.getByText('Text'), 'pointermove');
    pass(800);
    pointer(screen.getByText('Text'), 'pointermove', { x: 60 });
    pass(800);
    expect(group()).toBeNull();
    pass(100);
    expect(group()).toHaveAccessibleName('Options');
    expect(document.body).toHaveFocus();
    expect(onOpenChange).toHaveBeenCalledWith(true, 'rest');
    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(group()).toBeNull();
  });

  it('goes when the mouse strays', () => {
    render(<RestingHand options={OPTIONS}><p>Text</p></RestingHand>);
    pointer(screen.getByText('Text'), 'pointermove');
    pass(900);
    pointer(document.body, 'pointermove', { x: 600, y: 600 });
    pass(300);
    expect(group()).toBeNull();
  });

  it('after a press it waits until the mouse has moved on', () => {
    render(<RestingHand options={OPTIONS}><p>Text</p></RestingHand>);
    const text = screen.getByText('Text');
    pointer(text, 'pointermove');
    pointer(text, 'pointerdown');
    pointer(text, 'pointermove', { x: 20 });
    pass(2000);
    expect(group()).toBeNull();
    pointer(text, 'pointermove', { x: 90 });
    pass(900);
    expect(group()).not.toBeNull();
  });

  it('a right click opens the same options with the focus in them; arrows move, Escape goes back', () => {
    render(<RestingHand options={OPTIONS} rest={false}><button type="button">Row</button></RestingHand>);
    const row = screen.getByText('Row');
    row.focus();
    expect(rightClick(row)).toBe(true);
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(group()).toBeNull();
    expect(row).toHaveFocus();
  });

  it.each([{ key: 'F10', shiftKey: true }, { key: 'ContextMenu' }])('the keyboard opens them: %o', (key) => {
    render(<RestingHand options={OPTIONS}><button type="button">Row</button></RestingHand>);
    fireEvent.keyDown(screen.getByText('Row'), key);
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
  });

  it('a held finger opens them, and its release presses nothing', () => {
    const press = jest.fn();
    render(<RestingHand options={OPTIONS}><button type="button" onClick={press}>Row</button></RestingHand>);
    const row = screen.getByText('Row');
    pointer(row, 'pointerdown', { pointerType: 'touch' });
    pass(500);
    expect(group()).not.toBeNull();
    pointer(row, 'pointerup', { pointerType: 'touch' });
    fireEvent.click(row);
    expect(press).not.toHaveBeenCalled();
    fireEvent.click(row);
    expect(press).toHaveBeenCalledTimes(1);
  });

  it('a held finger that moves is a scroll', () => {
    render(<RestingHand options={OPTIONS}><p>Text</p></RestingHand>);
    pointer(screen.getByText('Text'), 'pointerdown', { pointerType: 'touch' });
    pointer(screen.getByText('Text'), 'pointermove', { pointerType: 'touch', y: 40 });
    pass(600);
    expect(group()).toBeNull();
  });

  it('the innermost surface with options answers; without any, the browser keeps its menu', () => {
    render(
      <RestingHand options={({ target }) => (target.id === 'none' ? [] : [{ label: 'Outer' }])}>
        <RestingHand options={[{ label: 'Inner' }]}><p>In</p></RestingHand>
        <RestingHand options={[]}><p>Empty</p></RestingHand>
        <p id="none">None</p>
      </RestingHand>,
    );
    rightClick(screen.getByText('In'));
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Inner']);
    fireEvent.keyDown(window, { key: 'Escape' });
    rightClick(screen.getByText('Empty'));
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Outer']);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(rightClick(screen.getByText('None'))).toBe(false);
    expect(group()).toBeNull();
  });

  it('leaves links and text fields to the browser', () => {
    render(<RestingHand options={OPTIONS}><a href="/x">Link</a><input aria-label="Field" /></RestingHand>);
    expect(rightClick(screen.getByText('Link'))).toBe(false);
    expect(rightClick(screen.getByLabelText('Field'))).toBe(false);
    pointer(screen.getByLabelText('Field'), 'pointermove');
    pass(900);
    expect(group()).toBeNull();
  });

  it('grows out of a ring around the pointer, never a yolk', () => {
    render(<RestingHand options={OPTIONS}><p>Text</p></RestingHand>);
    fireEvent.contextMenu(screen.getByText('Text'), { clientX: 300, clientY: 200 });
    const ring = group()!.querySelector('.eidotter-resting-hand__ring')!;
    expect(ring.getAttribute('transform')).toContain('translate(300 200) scale(0)');
    pass(3000);
    expect(ring.getAttribute('transform')).toContain('translate(300 200) scale(0.66');
    expect(group()!.querySelector('.eidotter-mini-yolk')).toBeNull();
  });

  describe('with icons', () => {
    const ICONS = OPTIONS.map((o) => ({ ...o, icon: <svg /> }));
    const open = (props: Partial<React.ComponentProps<typeof RestingHand>> = {}) => {
      const { container } = render(<RestingHand options={ICONS} {...props}><p>Text</p></RestingHand>);
      fireEvent.contextMenu(container.querySelector('p')!, { clientX: 300, clientY: 300 });
      return group()!;
    };

    it('the fan has round buttons, named by their labels alone', () => {
      expect(open()).toHaveAttribute('data-round');
      pass(3000);
      expect(screen.getByRole('button', { name: 'Open' }).style.transform).toBe('');
      fireEvent.click(screen.getByRole('button', { name: 'Open' }));
      expect(onSelect).toHaveBeenCalledTimes(1);
    });

    it('a column, an option without an icon and a label too long for the rim keep the boxes', () => {
      expect(open({ layout: 'column' })).not.toHaveAttribute('data-round');
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(open({ options: [...ICONS, { label: 'Plain' }] })).not.toHaveAttribute('data-round');
      fireEvent.keyDown(window, { key: 'Escape' });
      const width = jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(200);
      expect(open()).not.toHaveAttribute('data-round');
      width.mockRestore();
    });
  });

  it('the options grow to their places and then stop asking for frames', () => {
    render(<RestingHand options={OPTIONS}><p>Text</p></RestingHand>);
    rightClick(screen.getByText('Text'));
    expect(screen.getByRole('button', { name: 'Open' }).style.transform).toContain('scale(0)');
    pass(3000);
    expect(screen.getByRole('button', { name: 'Open' }).style.transform).toBe('');
    const ask = jest.spyOn(window, 'requestAnimationFrame');
    pass(500);
    expect(ask).not.toHaveBeenCalled();
    ask.mockRestore();
  });

  it('leaves the yolk of a YolkNav to itself', () => {
    render(<RestingHand options={OPTIONS}><button className="eidotter-yolk-nav__button">Menu</button></RestingHand>);
    rightClick(screen.getByText('Menu'));
    expect(group()).toBeNull();
  });

  it('winks only when asked, and only without options', () => {
    const { rerender, container } = render(<RestingHand options={[]}><p>Text</p></RestingHand>);
    const wink = () => container.querySelector('.eidotter-resting-hand__dot--wink');
    pointer(screen.getByText('Text'), 'pointermove');
    pass(900);
    expect(wink()).toBeNull();
    rerender(<RestingHand options={[]} wink><p>Text</p></RestingHand>);
    pointer(screen.getByText('Text'), 'pointermove', { x: 80 });
    pass(900);
    expect(wink()).toHaveAttribute('aria-hidden', 'true');
    pass(900);
    expect(wink()).toBeNull();
  });

  it('renders its content on the server', () => {
    expect(renderToString(<RestingHand as="section" options={OPTIONS}><p>Text</p></RestingHand>)).toMatch(/^<section[^>]*><p>Text<\/p><\/section>$/);
  });
});

describe('RestingHand opened from the mini yolk', () => {
  const ask = (el: Element, closed = jest.fn()) => {
    const e = new CustomEvent(HAND_EVENT, { bubbles: true, cancelable: true, detail: { x: 40, y: 300, closed } });
    act(() => { el.dispatchEvent(e); });
    return { opened: e.defaultPrevented, closed };
  };

  it('opens the options of the text at the place, with a slice for each and a centre', () => {
    const onOpenChange = jest.fn();
    render(<RestingHand options={OPTIONS} rest={false} onOpenChange={onOpenChange}><p>Last line</p></RestingHand>);
    expect(ask(screen.getByText('Last line')).opened).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(true, 'yolk');
    expect(document.body).toHaveFocus();
    const slices = document.querySelector<SVGGElement>('[data-slices]')!;
    expect(slices.style.display).toBe('');
    expect(slices.querySelectorAll('[data-slice]')).toHaveLength(3);
    expect(slices.querySelector('[data-slice]')!.getAttribute('d')).toMatch(/^M/);
  });

  it('a slice chooses its option and lights it up first; the hand says it was chosen', () => {
    render(<RestingHand options={OPTIONS} rest={false}><p>Last line</p></RestingHand>);
    const { closed } = ask(screen.getByText('Last line'));
    const slice = document.querySelectorAll('[data-slice]')[0];
    fireEvent.pointerEnter(slice);
    expect(screen.getByRole('button', { name: 'Open' })).toHaveAttribute('data-near');
    expect(document.querySelectorAll('[data-finger]')[0]).toHaveAttribute('data-near');
    fireEvent.pointerLeave(slice);
    expect(screen.getByRole('button', { name: 'Open' })).not.toHaveAttribute('data-near');
    fireEvent.click(slice);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(group()).toBeNull();
    expect(closed).toHaveBeenCalledWith({ chosen: true, by: undefined });
  });

  it('the centre and a press beside it cancel, and say so', () => {
    render(<RestingHand options={OPTIONS} rest={false}><p>Last line</p></RestingHand>);
    const first = ask(screen.getByText('Last line'));
    fireEvent.click(document.querySelector('[data-centre]')!);
    expect(group()).toBeNull();
    expect(onSelect).not.toHaveBeenCalled();
    expect(first.closed).toHaveBeenCalledWith(expect.objectContaining({ chosen: false }));
    const second = ask(screen.getByText('Last line'));
    pointer(document.body, 'pointerdown');
    expect(group()).toBeNull();
    expect(second.closed).toHaveBeenCalledWith(expect.objectContaining({ chosen: false, by: expect.any(Event) }));
  });

  it('nothing opens where there are no options; a right click keeps its hand without slices', () => {
    render(<div><p>Elsewhere</p><RestingHand options={OPTIONS} rest={false}><button type="button">Row</button></RestingHand></div>);
    expect(ask(screen.getByText('Elsewhere')).opened).toBe(false);
    rightClick(screen.getByText('Row'));
    expect(document.querySelector<SVGGElement>('[data-slices]')!.style.display).toBe('none');
  });
});
