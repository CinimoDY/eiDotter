import React from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Stepper } from './Stepper';
import type { StepperStep } from './Stepper';

const STEPS: StepperStep[] = [
  { label: 'Cart' },
  { label: 'Shipping', shortLabel: 'Ship', description: 'Address and method' },
  { label: 'Payment' },
  { label: 'Confirmation', shortLabel: 'Confirm' },
];

const items = (container: HTMLElement) => Array.from(container.querySelectorAll('li'));

describe('Stepper', () => {
  it('renders a labelled group with an ordered list of steps', () => {
    render(<Stepper steps={STEPS} current={1} />);
    const group = screen.getByRole('group', { name: 'Progress' });
    const list = within(group).getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
  });

  it('derives the state of each step from the current index', () => {
    const { container } = render(<Stepper steps={STEPS} current={2} />);
    const states = items(container).map((li) =>
      ['complete', 'current', 'upcoming'].find((s) => li.classList.contains(`eidotter-stepper__item--${s}`)),
    );
    expect(states).toEqual(['complete', 'complete', 'current', 'upcoming']);
  });

  it('sets aria-current="step" on the current item only', () => {
    const { container } = render(<Stepper steps={STEPS} current={1} />);
    const lis = items(container);
    expect(lis[1]).toHaveAttribute('aria-current', 'step');
    expect(lis.filter((li) => li.hasAttribute('aria-current'))).toHaveLength(1);
  });

  it('shows a check glyph on completed steps and the number on the others', () => {
    const { container } = render(<Stepper steps={STEPS} current={1} />);
    const markers = Array.from(container.querySelectorAll('.eidotter-stepper__marker'));
    expect(markers[0].querySelector('svg')).not.toBeNull();
    expect(markers[0]).toHaveAttribute('aria-hidden', 'true');
    expect(markers[1]).toHaveTextContent('2');
    expect(markers[3]).toHaveTextContent('4');
  });

  it('reads status, position and label once per step', () => {
    const { container } = render(<Stepper steps={STEPS} current={1} />);
    const lis = items(container);
    const srText = (li: HTMLElement) => li.querySelector('.eidotter-stepper__sr')?.textContent;
    expect(srText(lis[0])).toBe('Completed: Step 1 of 4, ');
    expect(srText(lis[1])).toBe('Current: Step 2 of 4, ');
    expect(srText(lis[2])).toBe('Upcoming: Step 3 of 4, ');
    // The label appears once in the item; the marker number is aria-hidden.
    expect(within(lis[1]).getAllByText('Shipping')).toHaveLength(1);
    // The compact line repeats the current label but is hidden from assistive tech.
    const compact = container.querySelector('.eidotter-stepper__compact');
    expect(compact).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.eidotter-stepper__sr')).toHaveLength(4);
  });

  it('marks every step complete when current >= steps.length', () => {
    const { container } = render(<Stepper steps={STEPS} current={4} />);
    expect(items(container).every((li) => li.classList.contains('eidotter-stepper__item--complete'))).toBe(true);
    expect(container.querySelector('[aria-current]')).toBeNull();
    expect(container.querySelector('.eidotter-stepper__compact')).toHaveTextContent('4/4Confirm');
  });

  it('treats a negative current as the first step', () => {
    const { container } = render(<Stepper steps={STEPS} current={-2} />);
    expect(items(container)[0]).toHaveAttribute('aria-current', 'step');
  });

  it('has no interactive elements without onStepPress', () => {
    render(<Stepper steps={STEPS} current={3} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });

  it('renders buttons for completed steps only, with onStepPress', () => {
    render(<Stepper steps={STEPS} current={2} onStepPress={() => {}} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAccessibleName('Completed: Step 1 of 4, Cart');
    expect(buttons[1]).toHaveAccessibleName('Completed: Step 2 of 4, Shipping');
  });

  it('calls onStepPress with the index on click', async () => {
    const user = userEvent.setup();
    const onStepPress = jest.fn();
    render(<Stepper steps={STEPS} current={2} onStepPress={onStepPress} />);
    await user.click(screen.getByRole('button', { name: /Shipping/ }));
    expect(onStepPress).toHaveBeenCalledWith(1);
  });

  it('activates a completed step from the keyboard', async () => {
    const user = userEvent.setup();
    const onStepPress = jest.fn();
    render(<Stepper steps={STEPS} current={2} onStepPress={onStepPress} />);
    await user.tab();
    expect(screen.getByRole('button', { name: /Cart/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onStepPress).toHaveBeenLastCalledWith(0);
    await user.tab();
    await user.keyboard(' ');
    expect(onStepPress).toHaveBeenLastCalledWith(1);
    expect(onStepPress).toHaveBeenCalledTimes(2);
  });

  it('applies labels overrides, including the position function', () => {
    const { container } = render(
      <Stepper
        steps={[{ label: 'Warenkorb' }, { label: 'Versand' }, { label: 'Zahlung' }]}
        current={1}
        label="Fortschritt"
        labels={{
          complete: 'Erledigt',
          current: 'Aktuell',
          upcoming: 'Ausstehend',
          position: (p, t) => `Schritt ${p} von ${t}`,
        }}
      />,
    );
    expect(screen.getByRole('group', { name: 'Fortschritt' })).toBeInTheDocument();
    const sr = Array.from(container.querySelectorAll('.eidotter-stepper__sr')).map((n) => n.textContent);
    expect(sr).toEqual(['Erledigt: Schritt 1 von 3, ', 'Aktuell: Schritt 2 von 3, ', 'Ausstehend: Schritt 3 von 3, ']);
  });

  it('uses shortLabel in the compact line, and the label without one', () => {
    const { container, rerender } = render(<Stepper steps={STEPS} current={1} />);
    const compact = () => container.querySelector('.eidotter-stepper__compact');
    expect(compact()).toHaveTextContent('2/4Ship');
    rerender(<Stepper steps={STEPS} current={2} />);
    expect(compact()).toHaveTextContent('3/4Payment');
  });

  it('renders descriptions under the label', () => {
    const { container } = render(<Stepper steps={STEPS} current={0} />);
    const desc = container.querySelectorAll('.eidotter-stepper__description');
    expect(desc).toHaveLength(1);
    expect(desc[0]).toHaveTextContent('Address and method');
  });

  it('defaults to horizontal; vertical gets its class and no compact line', () => {
    const { container, rerender } = render(<Stepper steps={STEPS} current={1} />);
    expect(container.firstElementChild).toHaveClass('eidotter-stepper', 'eidotter-stepper--horizontal');
    rerender(<Stepper steps={STEPS} current={1} orientation="vertical" />);
    expect(container.firstElementChild).toHaveClass('eidotter-stepper--vertical');
    expect(container.querySelector('.eidotter-stepper__compact')).toBeNull();
  });

  it('passes className through to the root', () => {
    const { container } = render(<Stepper steps={STEPS} current={0} className="checkout-steps" />);
    expect(container.firstElementChild).toHaveClass('eidotter-stepper', 'checkout-steps');
  });

  it('renders on the server', () => {
    const html = renderToString(<Stepper steps={STEPS} current={1} onStepPress={() => {}} />);
    expect(html).toMatch(/^<div role="group" aria-label="Progress" class="eidotter-stepper eidotter-stepper--horizontal">/);
    expect(html).toContain('aria-current="step"');
    expect(html).toContain('Completed: Step 1 of 4, ');
  });

  it('renders an empty list for no steps', () => {
    const { container } = render(<Stepper steps={[]} current={0} />);
    expect(items(container)).toHaveLength(0);
    expect(container.querySelector('.eidotter-stepper__compact')).toBeNull();
  });
});
