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

  it('straight from one control to the next, the first tooltip goes at once and the second waits', () => {
    render(<Page />);
    point(button('Save'));
    pass(450);
    point(button('Close'));
    expect(tip()).toBeNull();
    expect(button('Save')).not.toHaveAttribute('aria-describedby');
    pass(449);
    expect(tip()).toBeNull();
    pass(1);
    expect(tip()).toHaveTextContent('Close the panel');
  });

  it('the tooltip of the focused control comes back after one under the mouse, unless it was dismissed', () => {
    render(<Page />);
    const visitSave = () => {
      point(button('Save'));
      pass(450);
      expect(tip()).toHaveTextContent('Keep a copy');
      point(null);
    };
    focus(button('Close'));
    visitSave();
    expect(tip()).toHaveTextContent('Close the panel');
    expect(button('Close')).toHaveAttribute('aria-describedby', tip()!.id);
    fireEvent.keyDown(window, { key: 'Escape' });
    visitSave();
    expect(tip()).toBeNull();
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
    fireEvent.scroll(document);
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

  it('focus that comes from a press shows nothing, also in a text field', () => {
    render(<><span data-tip="Choose a colour"><input aria-label="Colour" /></span><TooltipLayer /></>);
    const field = screen.getByRole('textbox');
    fireEvent.pointerDown(field);
    act(() => field.focus());
    expect(tip()).toBeNull();
  });

  it('a control that only has the focus of a click does not keep its tooltip', () => {
    render(<Page />);
    fireEvent.pointerDown(button('Save'));
    act(() => button('Save').focus());
    point(null);
    point(button('Save'));
    pass(450);
    expect(tip()).toBeInTheDocument();
    point(null);
    expect(tip()).toBeNull();
  });

  it('a click before the delay is over counts as a press', () => {
    render(<Page />);
    point(button('Save'));
    fireEvent.pointerDown(button('Save'));
    point(button('Save'));
    pass(1000);
    expect(tip()).toBeNull();
  });

  it('goes when the pointer leaves the window, and does not come after that', () => {
    render(<Page />);
    const out = () => fireEvent(document.body, new MouseEvent('pointerout', { bubbles: true }));
    point(button('Save'));
    out();
    pass(1000);
    expect(tip()).toBeNull();
    point(button('Save'));
    pass(450);
    expect(tip()).toBeInTheDocument();
    out();
    expect(tip()).toBeNull();
  });

  it('a scroll keeps the tooltip of a focused control, and one elsewhere changes nothing', () => {
    render(<><ul data-testid="list" /><Page /></>);
    focus(button('Save'));
    fireEvent.scroll(document);
    expect(tip()).toBeInTheDocument();
    act(() => button('Save').blur());
    point(button('Save'));
    pass(450);
    fireEvent.scroll(screen.getByTestId('list'));
    expect(tip()).toBeInTheDocument();
  });

  it('describes the field that has the focus, and the field before its buttons under the mouse', () => {
    render(<><span data-tip="How many"><button>Less</button><input aria-label="Amount" /></span><TooltipLayer /></>);
    const field = screen.getByRole('textbox');
    focus(field);
    expect(field).toHaveAttribute('aria-describedby', tip()!.id);
    act(() => field.blur());
    point(field);
    pass(450);
    expect(field).toHaveAttribute('aria-describedby', tip()!.id);
    expect(button('Less')).not.toHaveAttribute('aria-describedby');
  });

  it('does not describe a hidden native control', () => {
    render(<><span data-tip="Pick one"><span aria-hidden="true"><select /></span><button>Colour</button></span><TooltipLayer /></>);
    point(button('Colour'));
    pass(450);
    expect(button('Colour')).toHaveAttribute('aria-describedby', tip()!.id);
  });

  it('follows a text that changes, and goes with the control', async () => {
    const Toggle = ({ text }: { text?: string }) => <>{text !== undefined && <Button data-tip={text}>Sound</Button>}<TooltipLayer /></>;
    const { rerender } = render(<Toggle text="Mute" />);
    focus(button('Sound'));
    await act(async () => rerender(<Toggle text="Unmute" />));
    expect(tip()).toHaveTextContent('Unmute');
    await act(async () => rerender(<Toggle />));
    expect(tip()).toBeNull();
  });

  it('an empty text is no tooltip', () => {
    render(<><Page /><Button data-tip="">Empty</Button></>);
    point(button('Save'));
    pass(450);
    point(button('Empty'));
    expect(tip()).toBeNull();
  });

  it('leaves no description behind when the layer goes', () => {
    const { rerender } = render(<><Button data-tip="More">Own</Button><TooltipLayer /></>);
    focus(button('Own'));
    rerender(<><Button data-tip="More">Own</Button></>);
    expect(button('Own')).not.toHaveAttribute('aria-describedby');
  });

  it('has the theme of its control, and is not hidden by an open dialog', () => {
    render(<><div data-theme="light"><Button data-tip="More">Own</Button></div><TooltipLayer /></>);
    focus(button('Own'));
    expect(tip()!.parentElement).toHaveAttribute('data-theme', 'light');
    expect(tip()!.parentElement).toHaveAttribute('data-react-aria-top-layer', 'true');
  });

  it('works on a Button that is a link', () => {
    render(<><Button href="/a" data-tip="Go there">Link</Button><TooltipLayer /></>);
    focus(screen.getByRole('link'));
    expect(tip()).toHaveTextContent('Go there');
  });

  it('renders nothing on the server', () => {
    expect(renderToString(<TooltipLayer />)).toBe('');
  });
});
