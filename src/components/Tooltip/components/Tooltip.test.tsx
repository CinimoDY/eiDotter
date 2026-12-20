import React from 'react';
import { renderToString } from 'react-dom/server';
import { act, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Button } from '../../Button';
import { IconButton } from '../../IconButton';
import { Tooltip, TooltipLayer } from './Tooltip';
import type { TooltipLayerProps } from './Tooltip';

const tip = () => screen.queryByRole('tooltip');
const pass = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const button = (name: string) => screen.getByRole('button', { name });

/** jsdom lays nothing out, so the element under the pointer is given. */
let under: Element | null = null;
const point = (el: Element | null, { x = 500, y = 500, pointerType = 'mouse' } = {}) => {
  under = el;
  const event = new Event('pointermove', { bubbles: true });
  Object.assign(event, { clientX: x, clientY: y, pointerType });
  act(() => { window.dispatchEvent(event); });
};
const focus = (el: HTMLElement) => {
  fireEvent.keyDown(document.body, { key: 'Tab' });
  act(() => el.focus());
};

const Page = (props: TooltipLayerProps) => (
  <>
    <Button data-tip="Keep a copy" data-tip-key="⌘ S">Save</Button>
    <IconButton icon="Close" label="Close" data-tip="Close the panel" />
    <Button>Plain</Button>
    <TooltipLayer {...props} />
  </>
);

beforeEach(() => {
  jest.useFakeTimers();
  under = null;
  Object.defineProperty(document, 'elementFromPoint', { configurable: true, value: () => under });
});
afterEach(() => {
  jest.useRealTimers();
  Reflect.deleteProperty(document, 'elementFromPoint');
});

describe('Tooltip', () => {
  it('shows each part of a key in its own box, hidden from screen readers', () => {
    const { container, rerender } = render(<Tooltip text="Keep a copy" keyHint="⌘ ⇧ S" />);
    const boxes = () => [...container.querySelectorAll('kbd')].map((k) => k.textContent);
    expect(boxes()).toEqual(['⌘', '⇧', 'S']);
    expect(container.querySelector('.eidotter-tooltip__keys')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Tooltip text="Keep a copy" keyHint="⌘ ⇧ S" keys="one" />);
    expect(boxes()).toEqual(['⌘⇧S']);
    rerender(<Tooltip text="Keep a copy" />);
    expect(boxes()).toEqual([]);
  });
});

describe('TooltipLayer', () => {
  it('shows under the mouse after the delay and describes the control while shown', () => {
    render(<Page delay={300} />);
    point(button('Save'));
    pass(299);
    expect(tip()).toBeNull();
    pass(1);
    expect(tip()).toHaveTextContent('Keep a copy');
    expect(button('Save')).toHaveAttribute('aria-describedby', tip()!.id);
    point(button('Plain'));
    expect(tip()).toBeNull();
    expect(button('Save')).not.toHaveAttribute('aria-describedby');
  });

  it('a neighbour the pointer only brushed does not show later', () => {
    render(<Page />);
    point(button('Save'));
    pass(450);
    point(button('Close'));
    pass(100);
    point(button('Save'));
    pass(1000);
    expect(tip()).toHaveTextContent('Keep a copy');
  });

  it('never shows on touch', () => {
    render(<Page />);
    point(button('Save'), { pointerType: 'touch' });
    pass(1000);
    expect(tip()).toBeNull();
  });

  it('shows at once on keyboard focus and goes on blur', () => {
    render(<Page />);
    focus(button('Close'));
    expect(tip()).toHaveTextContent('Close the panel');
    act(() => button('Close').blur());
    expect(tip()).toBeNull();
  });

  it.each([
    ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
    ['a press', () => fireEvent.pointerDown(document.body)],
  ])('%s takes it away until the pointer has been elsewhere', (_, dismiss) => {
    render(<Page />);
    point(button('Save'));
    pass(450);
    dismiss();
    expect(tip()).toBeNull();
    point(button('Save'));
    pass(1000);
    expect(tip()).toBeNull();
    point(null);
    point(button('Save'));
    pass(450);
    expect(tip()).toBeInTheDocument();
  });

  it('goes when the page scrolls', () => {
    render(<Page />);
    point(button('Save'));
    pass(450);
    fireEvent.scroll(document.body);
    expect(tip()).toBeNull();
  });

  it.each([[true], [false]])('with staysUnderPointer=%s, the pointer on the tooltip', (staysUnderPointer) => {
    render(<Page staysUnderPointer={staysUnderPointer} />);
    point(button('Save'));
    pass(450);
    point(null, { x: 0, y: 0 }); // every box in jsdom is at 0, 0
    expect(tip() !== null).toBe(staysUnderPointer);
  });

  it('keeps a description the control already has', () => {
    render(<><p id="note">Note</p><Button aria-describedby="note" data-tip="More">Own</Button><TooltipLayer /></>);
    focus(button('Own'));
    expect(button('Own')).toHaveAttribute('aria-describedby', `note ${tip()!.id}`);
    act(() => button('Own').blur());
    expect(button('Own')).toHaveAttribute('aria-describedby', 'note');
  });

  it('describes the control inside an element that carries the text', () => {
    render(<><span data-tip="Choose a colour"><input aria-label="Colour" /></span><TooltipLayer /></>);
    focus(screen.getByRole('textbox'));
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby', tip()!.id);
  });

  it('renders nothing on the server', () => {
    expect(renderToString(<TooltipLayer />)).toBe('');
  });
});
