import React, { useState } from 'react';
import { act, render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { I18nProvider } from 'react-aria-components';
import { Slider } from './Slider';

const sliders = () => screen.getAllByRole('slider') as HTMLInputElement[];
const valuesRow = (container: HTMLElement) => container.querySelector('.eidotter-slider__values');

describe('Slider', () => {
  describe('rendering', () => {
    it('renders one thumb for a number, with label and default bounds', () => {
      render(<Slider label="Volume" defaultValue={25} />);
      const [thumb] = sliders();
      expect(sliders()).toHaveLength(1);
      expect(thumb).toHaveAttribute('min', '0');
      expect(thumb).toHaveAttribute('max', '100');
      expect(thumb).toHaveAttribute('step', '1');
      expect(thumb).toHaveValue('25');
      expect(screen.getByRole('group')).toHaveClass('eidotter-slider');
      expect(screen.getByText('Volume')).toHaveClass('eidotter-slider__label');
    });

    it('renders two thumbs for a [min, max] pair', () => {
      render(<Slider label="Price" defaultValue={[20, 80]} />);
      const [lo, hi] = sliders();
      expect(sliders()).toHaveLength(2);
      expect(lo).toHaveValue('20');
      expect(hi).toHaveValue('80');
      expect(screen.getByRole('group')).toHaveClass('eidotter-slider--range');
    });

    it('a slider with no value at all is a single slider at minValue', () => {
      render(<Slider label="Level" minValue={10} />);
      expect(sliders()).toHaveLength(1);
      expect(sliders()[0]).toHaveValue('10');
    });

    it('passes minValue, maxValue and step to the thumbs', () => {
      render(<Slider label="Temperature" defaultValue={20} minValue={5} maxValue={30} step={5} />);
      const [thumb] = sliders();
      expect(thumb).toHaveAttribute('min', '5');
      expect(thumb).toHaveAttribute('max', '30');
      expect(thumb).toHaveAttribute('step', '5');
    });

    it('merges className onto the root', () => {
      render(<Slider label="Volume" defaultValue={10} className="custom-x" />);
      expect(screen.getByRole('group')).toHaveClass('eidotter-slider', 'custom-x');
    });

    it('renders on the server', () => {
      const html = renderToString(<Slider label="Price" defaultValue={[20, 80]} showOutput />);
      expect(html).toContain('eidotter-slider');
      expect(html).toContain('type="range"');
      expect(html).toContain('20 – 80');
    });
  });

  describe('value labels', () => {
    it('draws the value under each thumb by default, hidden from assistive tech', () => {
      const { container } = render(<Slider label="Volume" defaultValue={25} />);
      const row = valuesRow(container)!;
      expect(row).toHaveClass('eidotter-slider__values--below');
      expect(row).toHaveAttribute('aria-hidden', 'true');
      expect(row).toHaveTextContent('25');
      // Below comes after the track.
      const rail = container.querySelector('.eidotter-slider__rail')!;
      expect(rail.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('valueLabel="above" draws them over the track', () => {
      const { container } = render(<Slider label="Volume" defaultValue={25} valueLabel="above" />);
      const row = valuesRow(container)!;
      expect(row).toHaveClass('eidotter-slider__values--above');
      const rail = container.querySelector('.eidotter-slider__rail')!;
      expect(rail.compareDocumentPosition(row) & Node.DOCUMENT_POSITION_PRECEDING).toBeTruthy();
    });

    it('valueLabel="none" draws none', () => {
      const { container } = render(<Slider label="Volume" defaultValue={25} valueLabel="none" />);
      expect(valuesRow(container)).toBeNull();
    });

    it('each label carries its position as a custom property', () => {
      const { container } = render(<Slider label="Price" defaultValue={[0, 100]} />);
      const labels = container.querySelectorAll<HTMLElement>('[data-thumb-label]');
      expect(labels[0].style.getPropertyValue('--eidotter-slider-p')).toBe('0%');
      expect(labels[1].style.getPropertyValue('--eidotter-slider-p')).toBe('100%');
    });

    describe('merging two range labels', () => {
      const proto = HTMLElement.prototype;
      let clientWidth: PropertyDescriptor | undefined;
      let offsetWidth: PropertyDescriptor | undefined;
      beforeEach(() => {
        clientWidth = Object.getOwnPropertyDescriptor(proto, 'clientWidth');
        offsetWidth = Object.getOwnPropertyDescriptor(proto, 'offsetWidth');
        Object.defineProperty(proto, 'clientWidth', { configurable: true, get: () => 300 });
        Object.defineProperty(proto, 'offsetWidth', { configurable: true, get: () => 40 });
      });
      afterEach(() => {
        if (clientWidth) Object.defineProperty(proto, 'clientWidth', clientWidth);
        if (offsetWidth) Object.defineProperty(proto, 'offsetWidth', offsetWidth);
      });

      it('keeps two labels when the thumbs are far apart', () => {
        const { container } = render(<Slider label="Price" defaultValue={[10, 90]} />);
        expect(valuesRow(container)).not.toHaveClass('eidotter-slider__values--merged');
        expect(container.querySelector('.eidotter-slider__value--merged')).toBeNull();
      });

      it('merges into one label when the thumbs are close', () => {
        const { container } = render(<Slider label="Price" defaultValue={[48, 52]} />);
        expect(valuesRow(container)).toHaveClass('eidotter-slider__values--merged');
        expect(container.querySelector('.eidotter-slider__value--merged')).toHaveTextContent('48 – 52');
      });

      it('a merged label for two equal values shows the value once', () => {
        const { container } = render(<Slider label="Price" defaultValue={[50, 50]} />);
        expect(container.querySelector('.eidotter-slider__value--merged')?.textContent).toBe('50');
      });
    });
  });

  describe('output and formatting', () => {
    it('showOutput prints the combined value in an output element', () => {
      const { container } = render(<Slider label="Price" defaultValue={[20, 80]} showOutput />);
      const output = container.querySelector('output')!;
      expect(output).toHaveClass('eidotter-slider__output');
      expect(output).toHaveTextContent('20 – 80');
    });

    it('formats currency in en-US', () => {
      const { container } = render(
        <I18nProvider locale="en-US">
          <Slider label="Price" defaultValue={[20, 80]} showOutput formatOptions={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }} />
        </I18nProvider>,
      );
      expect(container.querySelector('output')).toHaveTextContent('$20 – $80');
      expect(sliders()[0]).toHaveAttribute('aria-valuetext', '$20');
    });

    it('formats currency in de-DE', () => {
      const { container } = render(
        <I18nProvider locale="de-DE">
          <Slider label="Preis" defaultValue={[20, 80]} showOutput formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} />
        </I18nProvider>,
      );
      // de-DE puts a no-break space between number and sign.
      expect(container.querySelector('output')!.textContent!.replace(/\u00a0/g, ' ')).toBe('20 € – 80 €');
      expect(sliders()[1].getAttribute('aria-valuetext')!.replace(/\u00a0/g, ' ')).toBe('80 €');
    });

    it('formats percent', () => {
      render(<Slider label="Opacity" defaultValue={0.25} minValue={0} maxValue={1} step={0.01} formatOptions={{ style: 'percent' }} />);
      expect(sliders()[0]).toHaveAttribute('aria-valuetext', '25%');
    });
  });

  describe('keyboard', () => {
    it('arrow keys move by step', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<Slider label="Volume" defaultValue={50} step={5} onChange={onChange} />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(sliders()[0]).toHaveValue('55');
      await user.keyboard('{ArrowLeft}{ArrowLeft}');
      expect(sliders()[0]).toHaveValue('45');
      await user.keyboard('{ArrowUp}');
      expect(sliders()[0]).toHaveValue('50');
      await user.keyboard('{ArrowDown}');
      expect(sliders()[0]).toHaveValue('45');
      expect(onChange).toHaveBeenLastCalledWith(45);
    });

    it('Page keys move by a larger step, Home and End jump to the ends', async () => {
      const user = userEvent.setup();
      render(<Slider label="Volume" defaultValue={50} />);
      await user.tab();
      await user.keyboard('{PageUp}');
      const afterPageUp = Number(sliders()[0].value);
      expect(afterPageUp).toBeGreaterThan(51);
      await user.keyboard('{PageDown}');
      expect(sliders()[0]).toHaveValue('50');
      await user.keyboard('{Home}');
      expect(sliders()[0]).toHaveValue('0');
      await user.keyboard('{End}');
      expect(sliders()[0]).toHaveValue('100');
    });

    it('a range keeps min at or below max', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<Slider label="Price" defaultValue={[40, 45]} onChange={onChange} />);
      await user.tab();
      await user.keyboard('{End}');
      expect(sliders()[0]).toHaveValue('45');
      await user.keyboard('{ArrowRight}');
      expect(sliders()[0]).toHaveValue('45');
      await user.tab();
      await user.keyboard('{Home}');
      expect(sliders()[1]).toHaveValue('45');
      expect(onChange).toHaveBeenLastCalledWith([45, 45]);
      expect(Array.isArray(onChange.mock.calls[0][0])).toBe(true);
    });

    it('fires onChangeEnd after a key press', async () => {
      const user = userEvent.setup();
      const onChangeEnd = jest.fn();
      render(<Slider label="Volume" defaultValue={10} onChangeEnd={onChangeEnd} />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(onChangeEnd).toHaveBeenCalledWith(11);
    });

    it('fires onChangeEnd with the pair for a range', async () => {
      const user = userEvent.setup();
      const onChangeEnd = jest.fn();
      render(<Slider label="Price" defaultValue={[10, 20]} onChangeEnd={onChangeEnd} />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(onChangeEnd).toHaveBeenCalledWith([11, 20]);
    });
  });

  describe('controlled and uncontrolled', () => {
    it('uncontrolled keeps its own value', () => {
      render(<Slider label="Volume" defaultValue={30} />);
      fireEvent.change(sliders()[0], { target: { value: '60' } });
      expect(sliders()[0]).toHaveValue('60');
    });

    it('controlled follows value and reports changes', () => {
      const onChange = jest.fn();
      const { rerender } = render(<Slider label="Volume" value={30} onChange={onChange} />);
      fireEvent.change(sliders()[0], { target: { value: '60' } });
      expect(onChange).toHaveBeenCalledWith(60);
      expect(sliders()[0]).toHaveValue('30');
      rerender(<Slider label="Volume" value={60} onChange={onChange} />);
      expect(sliders()[0]).toHaveValue('60');
    });

    it('a controlled range updates through state', async () => {
      const user = userEvent.setup();
      function Wrapper() {
        const [v, setV] = useState<[number, number]>([20, 80]);
        return (
          <>
            <Slider label="Price" value={v} onChange={setV} />
            <span data-testid="read">{v.join('-')}</span>
          </>
        );
      }
      render(<Wrapper />);
      await user.tab();
      await user.tab();
      await user.keyboard('{ArrowLeft}');
      expect(screen.getByTestId('read')).toHaveTextContent('20-79');
    });
  });

  describe('accessible names and roles', () => {
    it('a single thumb is named by the label', () => {
      render(<Slider label="Volume" defaultValue={10} />);
      expect(screen.getByRole('slider', { name: 'Volume' })).toBeInTheDocument();
      expect(screen.getByRole('group', { name: 'Volume' })).toBeInTheDocument();
    });

    it('range thumbs are named Minimum and Maximum by default', () => {
      render(<Slider label="Price" defaultValue={[20, 80]} />);
      expect(screen.getByRole('slider', { name: /Minimum/ })).toHaveValue('20');
      expect(screen.getByRole('slider', { name: /Maximum/ })).toHaveValue('80');
      expect(screen.getByRole('slider', { name: /Minimum/ })).toHaveAccessibleName(expect.stringContaining('Price'));
    });

    it('thumbLabels renames the two thumbs', () => {
      render(<Slider label="Preis" defaultValue={[20, 80]} thumbLabels={['Mindestpreis', 'Höchstpreis']} />);
      expect(screen.getByRole('slider', { name: /Mindestpreis/ })).toHaveValue('20');
      expect(screen.getByRole('slider', { name: /Höchstpreis/ })).toHaveValue('80');
    });

    it('aria-label names a slider without a visible label', () => {
      render(<Slider aria-label="Zoom" defaultValue={10} />);
      expect(screen.getByRole('slider', { name: 'Zoom' })).toBeInTheDocument();
      expect(document.querySelector('.eidotter-slider__header')).toBeNull();
    });
  });

  describe('description, error and disabled', () => {
    it('the description describes the thumbs', () => {
      render(<Slider label="Volume" defaultValue={10} description="Applies to all speakers." />);
      expect(screen.getByRole('slider')).toHaveAccessibleDescription('Applies to all speakers.');
    });

    it('variant="error" shows the error, describes and invalidates the thumbs, hides the description', () => {
      render(
        <Slider
          label="Price"
          defaultValue={[20, 80]}
          variant="error"
          description="Pick a range."
          errorMessage="The range is too narrow."
        />,
      );
      expect(screen.queryByText('Pick a range.')).toBeNull();
      expect(screen.getByText('The range is too narrow.')).toHaveClass('eidotter-slider__error');
      for (const thumb of sliders()) {
        expect(thumb).toHaveAttribute('aria-invalid', 'true');
        expect(thumb).toHaveAccessibleDescription('The range is too narrow.');
      }
      expect(screen.getByRole('group')).toHaveClass('eidotter-slider--error');
    });

    it('an errorMessage without variant="error" is not shown', () => {
      render(<Slider label="Volume" defaultValue={10} errorMessage="Too loud." />);
      expect(screen.queryByText('Too loud.')).toBeNull();
      expect(sliders()[0]).not.toHaveAttribute('aria-invalid');
    });

    it('disabled disables every thumb and ignores keys', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<Slider label="Price" defaultValue={[20, 80]} disabled onChange={onChange} />);
      for (const thumb of sliders()) expect(thumb).toBeDisabled();
      expect(screen.getByRole('group')).toHaveClass('eidotter-slider--disabled');
      expect(screen.getByRole('group')).toHaveAttribute('data-disabled');
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('forms', () => {
    it('submits a single value under name', () => {
      const { container } = render(
        <form>
          <Slider label="Volume" defaultValue={25} name="volume" />
        </form>,
      );
      const data = new FormData(container.querySelector('form')!);
      expect(data.get('volume')).toBe('25');
    });

    it('submits a range as two values under the same name, min first', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <form>
          <Slider label="Price" defaultValue={[20, 80]} name="price" />
        </form>,
      );
      await user.tab();
      await user.keyboard('{ArrowRight}');
      await act(async () => {});
      const data = new FormData(container.querySelector('form')!);
      expect(data.getAll('price')).toEqual(['21', '80']);
    });
  });

  describe('thumb marks and readout', () => {
    it('draws a centre dot and two brackets in every thumb, hidden from assistive technology', () => {
      const { container } = render(<Slider label="Price" defaultValue={[20, 80]} />);
      expect(container.querySelectorAll('.eidotter-slider__dot')).toHaveLength(2);
      expect(container.querySelectorAll('.eidotter-slider__bracket')).toHaveLength(4);
      container
        .querySelectorAll('.eidotter-slider__dot, .eidotter-slider__bracket')
        .forEach((mark) => expect(mark).toHaveAttribute('aria-hidden', 'true'));
    });

    it('shows the value over the thumb only without value labels and without the output', () => {
      const { container, rerender } = render(<Slider label="Volume" defaultValue={40} valueLabel="none" />);
      const readout = container.querySelector('.eidotter-slider__readout');
      expect(readout).toHaveTextContent('40');
      expect(readout).toHaveAttribute('aria-hidden', 'true');
      rerender(<Slider label="Volume" defaultValue={40} valueLabel="none" showOutput />);
      expect(container.querySelector('.eidotter-slider__readout')).toBeNull();
      rerender(<Slider label="Volume" defaultValue={40} />);
      expect(container.querySelector('.eidotter-slider__readout')).toBeNull();
    });

    it('keeps the readout in step with the value', async () => {
      const user = userEvent.setup();
      const { container } = render(<Slider label="Volume" defaultValue={40} valueLabel="none" />);
      await user.tab();
      await user.keyboard('{ArrowRight}');
      expect(container.querySelector('.eidotter-slider__readout')).toHaveTextContent('41');
    });

    it('gives every thumb its position for the readout', () => {
      const { container } = render(<Slider label="Volume" defaultValue={25} />);
      const thumb = container.querySelector<HTMLElement>('.eidotter-slider__thumb');
      expect(thumb?.style.getPropertyValue('--eidotter-slider-p')).toBe('25%');
    });

    it('marks no label as active while nothing is dragged', () => {
      const { container } = render(<Slider label="Price" defaultValue={[20, 80]} showOutput />);
      expect(container.querySelector('.eidotter-slider__value--active')).toBeNull();
    });
  });

  describe('thumb stacking', () => {
    it('puts the thumb nearer the middle on top', () => {
      const { container, rerender } = render(<Slider label="Price" value={[100, 100]} />);
      let thumbs = container.querySelectorAll<HTMLElement>('.eidotter-slider__thumb');
      expect(thumbs[0].style.zIndex).toBe('2');
      expect(thumbs[1].style.zIndex).toBe('1');
      rerender(<Slider label="Price" value={[0, 0]} />);
      thumbs = container.querySelectorAll<HTMLElement>('.eidotter-slider__thumb');
      expect(thumbs[0].style.zIndex).toBe('1');
      expect(thumbs[1].style.zIndex).toBe('2');
    });
  });
});
