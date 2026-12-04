import React, { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Textarea } from './Textarea';

const box = (name = 'Notes') => screen.getByRole('textbox', { name });
const borderY = (el: Element) => {
  const s = window.getComputedStyle(el);
  return (parseFloat(s.borderTopWidth) || 0) + (parseFloat(s.borderBottomWidth) || 0);
};

describe('Textarea', () => {
  describe('rendering', () => {
    it('renders a labelled multiline textbox with Input frame classes', () => {
      render(<Textarea label="Notes" />);
      const el = box();
      expect(el.tagName).toBe('TEXTAREA');
      expect(el).toHaveClass(
        'eidotter-textarea__input',
        'border-2',
        'border-dos-border-default',
        'font-dos',
        'text-dos-text-base',
        'text-dos-text-brand',
        'p-2',
      );
      expect(el.closest('.eidotter-textarea')).toHaveClass('flex', 'flex-col', 'gap-1');
    });

    it('label uses Input label classes', () => {
      render(<Textarea label="Notes" />);
      expect(screen.getByText('Notes')).toHaveClass('text-dos-text-brand', 'font-dos', 'text-dos-text-base', 'uppercase');
    });

    it('uses aria-label when there is no visible label', () => {
      render(<Textarea aria-label="Comment" />);
      expect(screen.getByRole('textbox', { name: 'Comment' })).toBeInTheDocument();
    });

    it('passes className to the root', () => {
      render(<Textarea label="Notes" className="custom" />);
      expect(box().closest('.eidotter-textarea')).toHaveClass('custom');
    });

    it('forwards an object ref to the textarea', () => {
      const ref = React.createRef<HTMLTextAreaElement>();
      render(<Textarea label="Notes" ref={ref} />);
      expect(ref.current).toBe(box());
    });

    it('forwards a callback ref to the textarea', () => {
      let node: HTMLTextAreaElement | null = null;
      render(<Textarea label="Notes" ref={(n) => { node = n; }} />);
      expect(node).toBe(box());
    });

    it('sets placeholder and id on the textarea', () => {
      render(<Textarea label="Notes" placeholder="Write here" id="notes" />);
      expect(box()).toHaveAttribute('placeholder', 'Write here');
      expect(box()).toHaveAttribute('id', 'notes');
    });

    it('rows defaults to 4 and follows the prop', () => {
      const { rerender } = render(<Textarea label="Notes" />);
      expect(box()).toHaveAttribute('rows', '4');
      rerender(<Textarea label="Notes" rows={6} />);
      expect(box()).toHaveAttribute('rows', '6');
      expect(box().style.getPropertyValue('--eidotter-textarea-rows')).toBe('6');
    });

    it('marks required with an aria-hidden asterisk and aria-required', () => {
      render(<Textarea label="Notes" isRequired />);
      expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
      expect(box()).toBeRequired();
    });

    it('renders to a string on the server', () => {
      const html = renderToString(
        <Textarea label="Notes" defaultValue="Hallo" description="Hint" name="notes" maxLength={50} showCount autoGrow />,
      );
      expect(html).toContain('eidotter-textarea');
      expect(html).toContain('Hallo');
      expect(html).toContain('Hint');
      expect(html).toContain('name="notes"');
      expect(html).toContain('5/50');
    });
  });

  describe('value', () => {
    it('typing calls onChange with the string', async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<Textarea label="Notes" onChange={onChange} />);
      await user.type(box(), 'ab');
      expect(onChange).toHaveBeenNthCalledWith(1, 'a');
      expect(onChange).toHaveBeenLastCalledWith('ab');
      expect(box()).toHaveValue('ab');
    });

    it('Enter inserts a new line', async () => {
      const user = userEvent.setup();
      render(<Textarea label="Notes" />);
      await user.type(box(), 'one{Enter}two');
      expect(box()).toHaveValue('one\ntwo');
    });

    it('defaultValue shows', () => {
      render(<Textarea label="Notes" defaultValue="Erste Zeile" />);
      expect(box()).toHaveValue('Erste Zeile');
    });

    it('uncontrolled: editable from the default', async () => {
      const user = userEvent.setup();
      render(<Textarea label="Notes" defaultValue="a" />);
      await user.type(box(), 'b');
      expect(box()).toHaveValue('ab');
    });

    it('controlled: follows value, reports changes', async () => {
      const user = userEvent.setup();
      function Controlled() {
        const [v, setV] = useState('x');
        return (
          <>
            <Textarea label="Notes" value={v} onChange={setV} />
            <output data-testid="out">{v}</output>
          </>
        );
      }
      render(<Controlled />);
      await user.type(box(), 'y');
      expect(screen.getByTestId('out')).toHaveTextContent('xy');
      expect(box()).toHaveValue('xy');
    });

    it('controlled without onChange stays put', async () => {
      const user = userEvent.setup();
      render(<Textarea label="Notes" value="fixed" />);
      await user.type(box(), 'z');
      expect(box()).toHaveValue('fixed');
    });

    it('calls onFocus and onBlur', async () => {
      const user = userEvent.setup();
      const onFocus = jest.fn();
      const onBlur = jest.fn();
      render(<Textarea label="Notes" onFocus={onFocus} onBlur={onBlur} />);
      await user.click(box());
      expect(onFocus).toHaveBeenCalledTimes(1);
      await user.tab();
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it('autoFocus focuses the box', () => {
      render(<Textarea label="Notes" autoFocus />);
      expect(box()).toHaveFocus();
    });

    it('is reached with Tab', async () => {
      const user = userEvent.setup();
      render(<Textarea label="Notes" />);
      await user.tab();
      expect(box()).toHaveFocus();
    });
  });

  describe('limit and counter', () => {
    it('maxLength blocks further input', async () => {
      const user = userEvent.setup();
      render(<Textarea label="Notes" maxLength={5} />);
      expect(box()).toHaveAttribute('maxlength', '5');
      await user.type(box(), 'abcdefgh');
      expect(box()).toHaveValue('abcde');
    });

    it('counter shows current/max, updates while typing, is aria-hidden', async () => {
      const user = userEvent.setup();
      const { container } = render(<Textarea label="Notes" maxLength={10} showCount />);
      const count = container.querySelector('.eidotter-textarea__count')!;
      expect(count).toHaveTextContent('0/10');
      expect(count).toHaveAttribute('aria-hidden', 'true');
      expect(count).not.toHaveAttribute('data-full');
      await user.type(box(), 'Grüße');
      expect(count).toHaveTextContent('5/10');
      await user.type(box(), 'abcdefgh');
      expect(count).toHaveTextContent('10/10');
      expect(count).toHaveAttribute('data-full');
    });

    it('counter counts the default and the controlled value', () => {
      const { container, rerender } = render(<Textarea label="Notes" defaultValue="abc" maxLength={10} showCount />);
      expect(container.querySelector('.eidotter-textarea__count')).toHaveTextContent('3/10');
      rerender(<Textarea key="c" label="Notes" value="abcdef" maxLength={10} showCount />);
      expect(container.querySelector('.eidotter-textarea__count')).toHaveTextContent('6/10');
    });

    it('counter without a limit shows the count only', () => {
      const { container } = render(<Textarea label="Notes" defaultValue="abc" showCount />);
      expect(container.querySelector('.eidotter-textarea__count')).toHaveTextContent(/^3$/);
    });

    it('no counter without showCount', () => {
      const { container } = render(<Textarea label="Notes" maxLength={10} />);
      expect(container.querySelector('.eidotter-textarea__count')).toBeNull();
    });

    it('the limit is in the accessible description, after the hint', () => {
      render(<Textarea label="Notes" description="Shown on the invoice." maxLength={500} showCount />);
      expect(box()).toHaveAccessibleDescription('Shown on the invoice. Up to 500 characters.');
    });

    it('the limit alone is the description when there is no hint', () => {
      render(<Textarea label="Notes" maxLength={500} />);
      expect(box()).toHaveAccessibleDescription('Up to 500 characters.');
    });

    it('labels translate the counter and the limit', () => {
      const { container } = render(
        <Textarea
          label="Notizen"
          defaultValue="ab"
          maxLength={20}
          showCount
          labels={{ count: (c, m) => `${c} von ${m}`, limit: (m) => `Höchstens ${m} Zeichen.` }}
        />,
      );
      expect(container.querySelector('.eidotter-textarea__count')).toHaveTextContent('2 von 20');
      expect(screen.getByRole('textbox', { name: 'Notizen' })).toHaveAccessibleDescription('Höchstens 20 Zeichen.');
    });
  });

  describe('resize and autoGrow', () => {
    it('resize vertical by default, with the grip mark', () => {
      const { container } = render(<Textarea label="Notes" />);
      expect(box()).toHaveClass('eidotter-textarea__input--resize-vertical');
      const grip = container.querySelector('.eidotter-textarea__grip');
      expect(grip).not.toBeNull();
      expect(grip).toHaveAttribute('aria-hidden', 'true');
    });

    it('resize none: no grip', () => {
      const { container } = render(<Textarea label="Notes" resize="none" />);
      expect(box()).toHaveClass('eidotter-textarea__input--resize-none');
      expect(container.querySelector('.eidotter-textarea__grip')).toBeNull();
    });

    it('no grip while disabled; read only keeps it (the box can still be made taller to read)', () => {
      const { container, rerender } = render(<Textarea label="Notes" disabled />);
      expect(container.querySelector('.eidotter-textarea__grip')).toBeNull();
      rerender(<Textarea label="Notes" readOnly />);
      expect(container.querySelector('.eidotter-textarea__grip')).not.toBeNull();
    });

    it('autoGrow turns the grip off and sets the line bounds', () => {
      const { container } = render(<Textarea label="Notes" autoGrow rows={3} maxRows={8} />);
      expect(box()).toHaveClass('eidotter-textarea__input--auto-grow', 'eidotter-textarea__input--resize-none');
      expect(container.querySelector('.eidotter-textarea__grip')).toBeNull();
      expect(box().style.getPropertyValue('--eidotter-textarea-rows')).toBe('3');
      expect(box().style.getPropertyValue('--eidotter-textarea-max-rows')).toBe('8');
    });

    it('maxRows never falls below rows', () => {
      render(<Textarea label="Notes" autoGrow rows={6} maxRows={2} />);
      expect(box().style.getPropertyValue('--eidotter-textarea-max-rows')).toBe('6');
    });

    describe('fallback without field-sizing', () => {
      const original = (globalThis as { CSS?: unknown }).CSS;
      let scrollHeight = 60;
      beforeEach(() => {
        scrollHeight = 60;
        (globalThis as { CSS?: unknown }).CSS = { supports: () => false };
        jest.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockImplementation(() => scrollHeight);
      });
      afterEach(() => {
        (globalThis as { CSS?: unknown }).CSS = original;
        jest.restoreAllMocks();
      });

      it('sets the height from scrollHeight plus the border, on mount and while typing', async () => {
        const user = userEvent.setup();
        render(<Textarea label="Notes" autoGrow />);
        const b = borderY(box());
        expect(box().style.height).toBe(`${60 + b}px`);
        scrollHeight = 120;
        await user.type(box(), 'x');
        expect(box().style.height).toBe(`${120 + b}px`);
      });

      it('follows a controlled value change', () => {
        const { rerender } = render(<Textarea label="Notes" autoGrow value="a" onChange={() => {}} />);
        scrollHeight = 90;
        rerender(<Textarea label="Notes" autoGrow value={'a\nb\nc'} onChange={() => {}} />);
        expect(box().style.height).toBe(`${90 + borderY(box())}px`);
      });

      it('does nothing without autoGrow', () => {
        render(<Textarea label="Notes" />);
        expect(box().style.height).toBe('');
      });
    });

    it('leaves the height to CSS where field-sizing is supported', () => {
      const original = (globalThis as { CSS?: unknown }).CSS;
      (globalThis as { CSS?: unknown }).CSS = { supports: () => true };
      try {
        render(<Textarea label="Notes" autoGrow />);
        expect(box().style.height).toBe('');
      } finally {
        (globalThis as { CSS?: unknown }).CSS = original;
      }
    });
  });

  describe('states', () => {
    it('description is linked with aria-describedby', () => {
      render(<Textarea label="Notes" description="Shown on the invoice." />);
      const el = box();
      const ids = el.getAttribute('aria-describedby')!.split(' ');
      expect(ids.map((i) => document.getElementById(i)?.textContent)).toContain('Shown on the invoice.');
      expect(screen.getByText('Shown on the invoice.')).toHaveClass('text-dos-text-muted');
    });

    it('error: invalid, error text replaces the hint and is the description', () => {
      render(<Textarea label="Notes" variant="error" errorMessage="Too short." description="Hint" />);
      const el = box();
      expect(el).toHaveAttribute('aria-invalid', 'true');
      expect(el).toHaveClass('eidotter-textarea__input--error');
      expect(screen.getByText('Too short.')).toHaveClass('text-dos-text-error');
      expect(screen.queryByText('Hint')).toBeNull();
      expect(el).toHaveAccessibleDescription('Too short.');
    });

    it('error keeps the limit in the description', () => {
      render(<Textarea label="Notes" variant="error" errorMessage="Too short." maxLength={100} showCount />);
      expect(box()).toHaveAccessibleDescription(/Up to 100 characters\./);
      expect(box()).toHaveAccessibleDescription(/Too short\./);
    });

    it('no error text while valid', () => {
      render(<Textarea label="Notes" errorMessage="Too short." />);
      expect(screen.queryByText('Too short.')).toBeNull();
    });

    it('disabled: textarea disabled, disabled class', () => {
      render(<Textarea label="Notes" disabled defaultValue="x" />);
      expect(box()).toBeDisabled();
      expect(box()).toHaveClass('eidotter-textarea__input--disabled');
    });

    it('readOnly: not editable, still focusable', async () => {
      const user = userEvent.setup();
      render(<Textarea label="Notes" readOnly defaultValue="fixed" />);
      expect(box()).toHaveAttribute('readonly');
      await user.click(box());
      await user.type(box(), 'z');
      expect(box()).toHaveValue('fixed');
      expect(box()).toHaveFocus();
    });
  });

  describe('form', () => {
    it('submits the text under name', async () => {
      const user = userEvent.setup();
      const onSubmit = jest.fn((e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        return Object.fromEntries(new FormData(e.currentTarget).entries());
      });
      render(
        <form onSubmit={onSubmit} data-testid="form">
          <Textarea label="Notes" name="notes" defaultValue="Zeile 1" />
        </form>,
      );
      await user.type(box(), '{Enter}Zeile 2');
      act(() => {
        fireEvent.submit(screen.getByTestId('form'));
      });
      expect(onSubmit.mock.results[0].value).toEqual({ notes: 'Zeile 1\nZeile 2' });
    });
  });
});
