import React, { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components';
import { NumberInput } from './NumberInput';

const inc = (name = 'Increase Quantity') => screen.getByRole('button', { name });
const dec = (name = 'Decrease Quantity') => screen.getByRole('button', { name });

describe('NumberInput', () => {
  describe('rendering', () => {
    it('renders a labelled text field with role and classes', () => {
      render(<NumberInput label="Quantity" defaultValue={2} />);
      const input = screen.getByRole('textbox', { name: 'Quantity' });
      expect(input).toHaveValue('2');
      expect(input).toHaveClass('eidotter-number-input__input', 'font-dos', 'text-dos-text-base');
      expect(input.closest('.eidotter-number-input')).toHaveClass('eidotter-number-input--sides');
      expect(input.closest('[role="group"]')).toHaveClass('eidotter-number-input__group');
    });

    it('uses aria-label when there is no visible label', () => {
      render(<NumberInput aria-label="Price" defaultValue={1} />);
      expect(screen.getByRole('textbox', { name: 'Price' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Increase Price' })).toBeInTheDocument();
    });

    it('names the buttons without a field name', () => {
      render(<NumberInput defaultValue={1} />);
      expect(screen.getByRole('button', { name: 'Increase' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Decrease' })).toBeInTheDocument();
    });

    it('passes className to the root', () => {
      render(<NumberInput label="Quantity" className="custom" />);
      expect(screen.getByRole('textbox').closest('.eidotter-number-input')).toHaveClass('custom');
    });

    it('forwards the ref to the input', () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<NumberInput label="Quantity" ref={ref} />);
      expect(ref.current).toBe(screen.getByRole('textbox'));
    });

    it('sets placeholder and id on the input', () => {
      render(<NumberInput label="Quantity" placeholder="0" id="qty" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('placeholder', '0');
      expect(input).toHaveAttribute('id', 'qty');
    });

    it('shows the description, linked to the input', () => {
      render(<NumberInput label="Quantity" description="Up to 10 per order." />);
      expect(screen.getByRole('textbox')).toHaveAccessibleDescription('Up to 10 per order.');
    });

    it('marks required with an aria-hidden asterisk and aria-required', () => {
      render(<NumberInput label="Quantity" isRequired />);
      const star = screen.getByText('*');
      expect(star).toHaveAttribute('aria-hidden', 'true');
      expect(screen.getByRole('textbox', { name: 'Quantity' })).toBeRequired();
    });

    it('renders to a string on the server', () => {
      const html = renderToString(
        <NumberInput label="Quantity" defaultValue={3} description="Hint" name="qty" controls="stacked" />,
      );
      expect(html).toContain('eidotter-number-input');
      expect(html).toContain('value="3"');
      expect(html).toContain('Hint');
      expect(html).toContain('name="qty"');
    });
  });

  describe('controls', () => {
    it('sides: minus before the input, plus after it', () => {
      render(<NumberInput label="Quantity" />);
      const group = screen.getByRole('group');
      const kids = Array.from(group.children);
      expect(kids[0]).toBe(dec());
      expect(kids[1]).toBe(screen.getByRole('textbox'));
      expect(kids[2]).toBe(inc());
    });

    it('stacked: both buttons in the column after the input, up first', () => {
      const { container } = render(<NumberInput label="Quantity" controls="stacked" />);
      const stack = container.querySelector('.eidotter-number-input__stack')!;
      expect(stack).not.toBeNull();
      expect(stack.children[0]).toBe(inc());
      expect(stack.children[1]).toBe(dec());
      expect(container.querySelector('.eidotter-number-input--stacked')).not.toBeNull();
    });

    it('none: no buttons, arrows still step', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Quantity" controls="none" defaultValue={1} />);
      expect(screen.queryAllByRole('button')).toHaveLength(0);
      await user.click(screen.getByRole('textbox'));
      await user.keyboard('{ArrowUp}');
      expect(screen.getByRole('textbox')).toHaveValue('2');
    });

    it('step buttons are out of the Tab order', () => {
      render(<NumberInput label="Quantity" />);
      expect(inc()).toHaveAttribute('tabindex', '-1');
      expect(dec()).toHaveAttribute('tabindex', '-1');
    });

    it('labels translate the button names', () => {
      render(<NumberInput label="Menge" labels={{ increment: 'Erhöhen', decrement: 'Verringern' }} />);
      expect(screen.getByRole('button', { name: 'Erhöhen Menge' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Verringern Menge' })).toBeInTheDocument();
    });
  });

  describe('stepping', () => {
    it('increments and decrements by click', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<NumberInput label="Quantity" defaultValue={5} onChange={onChange} />);
      await user.click(inc());
      expect(screen.getByRole('textbox')).toHaveValue('6');
      await user.click(dec());
      await user.click(dec());
      expect(screen.getByRole('textbox')).toHaveValue('4');
      expect(onChange).toHaveBeenLastCalledWith(4);
    });

    it('steps by keyboard: arrows, Page Up/Down, Home/End', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Quantity" defaultValue={50} minValue={0} maxValue={100} step={1} />);
      const input = screen.getByRole('textbox');
      await user.click(input);
      await user.keyboard('{ArrowUp}');
      expect(input).toHaveValue('51');
      await user.keyboard('{ArrowDown}{ArrowDown}');
      expect(input).toHaveValue('49');
      await user.keyboard('{Home}');
      expect(input).toHaveValue('0');
      await user.keyboard('{End}');
      expect(input).toHaveValue('100');
    });

    it('steps by the step size', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Quantity" defaultValue={0} step={5} />);
      await user.click(inc());
      await user.click(inc());
      expect(screen.getByRole('textbox')).toHaveValue('10');
    });

    it('clamps at max and disables the increment button there', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Quantity" defaultValue={9} maxValue={10} />);
      expect(inc()).not.toBeDisabled();
      await user.click(inc());
      expect(screen.getByRole('textbox')).toHaveValue('10');
      expect(inc()).toBeDisabled();
      expect(dec()).not.toBeDisabled();
    });

    it('clamps at min and disables the decrement button there', () => {
      render(<NumberInput label="Quantity" defaultValue={1} minValue={1} />);
      expect(dec()).toBeDisabled();
    });

    it('clamps a typed value on blur', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<NumberInput label="Quantity" defaultValue={1} minValue={1} maxValue={10} onChange={onChange} />);
      const input = screen.getByRole('textbox');
      await user.clear(input);
      await user.type(input, '42');
      await user.tab();
      expect(input).toHaveValue('10');
      expect(onChange).toHaveBeenLastCalledWith(10);
    });
  });

  describe('formatting', () => {
    const price = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

    it('formats and parses en-US', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <I18nProvider locale="en-US">
          <NumberInput label="Price" defaultValue={1080.5} formatOptions={price} onChange={onChange} />
        </I18nProvider>,
      );
      const input = screen.getByRole('textbox');
      expect(input).toHaveValue('1,080.50');
      await user.clear(input);
      await user.type(input, '2,500.25');
      await user.tab();
      expect(onChange).toHaveBeenLastCalledWith(2500.25);
      expect(input).toHaveValue('2,500.25');
    });

    it('formats and parses de-DE', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <I18nProvider locale="de-DE">
          <NumberInput label="Preis" defaultValue={1080.5} formatOptions={price} onChange={onChange} />
        </I18nProvider>,
      );
      const input = screen.getByRole('textbox');
      expect(input).toHaveValue('1.080,50');
      await user.clear(input);
      await user.type(input, '2.500,25');
      await user.tab();
      expect(onChange).toHaveBeenLastCalledWith(2500.25);
      expect(input).toHaveValue('2.500,25');
    });

    it('align end and tabular figures are on the input', () => {
      render(<NumberInput label="Price" align="end" />);
      expect(screen.getByRole('textbox')).toHaveClass('eidotter-number-input__input--end');
    });

    it('align start is the default', () => {
      render(<NumberInput label="Price" />);
      expect(screen.getByRole('textbox')).not.toHaveClass('eidotter-number-input__input--end');
    });
  });

  describe('states', () => {
    it('error: invalid input, error text replaces the hint, error frame', () => {
      render(
        <NumberInput label="Quantity" variant="error" errorMessage="Only 3 in stock." description="Hint" />,
      );
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByText('Only 3 in stock.')).toHaveClass('text-dos-text-error');
      expect(screen.queryByText('Hint')).toBeNull();
      expect(screen.getByRole('group')).toHaveClass('eidotter-number-input__group--error');
      expect(input).toHaveAccessibleDescription('Only 3 in stock.');
    });

    it('no error text while valid', () => {
      render(<NumberInput label="Quantity" errorMessage="Only 3 in stock." />);
      expect(screen.queryByText('Only 3 in stock.')).toBeNull();
    });

    it('disabled: input and both buttons disabled', () => {
      render(<NumberInput label="Quantity" disabled defaultValue={2} />);
      expect(screen.getByRole('textbox')).toBeDisabled();
      expect(inc()).toBeDisabled();
      expect(dec()).toBeDisabled();
      expect(screen.getByRole('group')).toHaveClass('eidotter-number-input__group--disabled');
    });
  });

  describe('controlled and uncontrolled', () => {
    it('controlled: follows value, reports changes', async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [v, setV] = useState(3);
        return (
          <>
            <NumberInput label="Quantity" value={v} onChange={setV} />
            <output data-testid="out">{v}</output>
          </>
        );
      }
      render(<Controlled />);
      await user.click(inc());
      expect(screen.getByTestId('out')).toHaveTextContent('4');
      expect(screen.getByRole('textbox')).toHaveValue('4');
    });

    it('controlled without onChange stays put', async () => {
      const user = userEvent.setup();
      render(<NumberInput label="Quantity" value={3} />);
      await user.click(inc());
      expect(screen.getByRole('textbox')).toHaveValue('3');
    });

    it('uncontrolled: empty without a default', () => {
      render(<NumberInput label="Quantity" />);
      expect(screen.getByRole('textbox')).toHaveValue('');
    });
  });

  describe('form', () => {
    it('submits the raw number under name, not the formatted text', () => {
      const onSubmit = jest.fn((e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        return Object.fromEntries(new FormData(e.currentTarget).entries());
      });
      render(
        <I18nProvider locale="de-DE">
          <form onSubmit={onSubmit} data-testid="form">
            <NumberInput
              label="Preis"
              name="price"
              defaultValue={1080.5}
              formatOptions={{ minimumFractionDigits: 2 }}
            />
          </form>
        </I18nProvider>,
      );
      act(() => {
        fireEvent.submit(screen.getByTestId('form'));
      });
      expect(onSubmit.mock.results[0].value).toEqual({ price: '1080.5' });
    });
  });
});
