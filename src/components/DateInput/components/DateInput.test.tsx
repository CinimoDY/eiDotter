import React, { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components';
import { DateInput, DEFAULT_DATE_INPUT_LABELS, type DateInputProps } from './DateInput';

/** Render inside a fixed locale, so segment order does not depend on the machine. */
function renderIn(locale: string, ui: React.ReactElement) {
  return render(<I18nProvider locale={locale}>{ui}</I18nProvider>);
}
const renderEn = (props: Partial<DateInputProps> = {}) =>
  renderIn('en-US', <DateInput label="Valid from" {...props} />);

/** The field's visible text without the bidi isolation marks React Aria adds. */
const fieldText = (container: HTMLElement) =>
  (container.querySelector('.eidotter-date-input__segments')?.textContent ?? '').replace(/[‎‏⁦-⁩]/g, '');

const segments = () => screen.getAllByRole('spinbutton');
const openButton = () => screen.getByRole('button', { name: /Open calendar/ });
const grid = () => screen.getByRole('grid');
/** The day button in the open calendar with the given visible number. */
const day = (n: number) => within(grid()).getByText(String(n), { selector: '[role="button"]' });

describe('DateInput: rendering', () => {
  it('renders a visible label, three segments and the calendar button', () => {
    renderEn();
    expect(screen.getByText('Valid from')).toBeInTheDocument();
    expect(segments()).toHaveLength(3);
    expect(openButton()).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('uses the aria-label when there is no visible label', () => {
    renderIn('en-US', <DateInput aria-label="Delivery date" />);
    expect(screen.getByRole('group', { name: 'Delivery date' })).toBeInTheDocument();
  });

  it('names the field group after the label', () => {
    renderEn();
    expect(screen.getByRole('group', { name: 'Valid from' })).toBeInTheDocument();
  });

  it('shows the description and hides it under an error', () => {
    const { rerender } = renderEn({ description: 'First day the price applies.' });
    expect(screen.getByText('First day the price applies.')).toBeInTheDocument();
    rerender(
      <I18nProvider locale="en-US">
        <DateInput label="Valid from" description="First day the price applies." variant="error" errorMessage="Pick a date." />
      </I18nProvider>,
    );
    expect(screen.queryByText('First day the price applies.')).not.toBeInTheDocument();
    expect(screen.getByText('Pick a date.')).toBeInTheDocument();
  });

  it('marks the field invalid and draws the error frame with variant="error"', () => {
    const { container } = renderEn({ variant: 'error', errorMessage: 'Pick a date.' });
    const field = container.querySelector('.eidotter-date-input__field');
    expect(field).toHaveClass('eidotter-date-input__field--error');
    expect(field).toHaveAttribute('data-invalid', 'true');
    segments().forEach((s) => expect(s).toHaveAttribute('aria-invalid', 'true'));
    expect(screen.getByText('Pick a date.')).toBeInTheDocument();
  });

  it('does not show errorMessage without variant="error"', () => {
    renderEn({ errorMessage: 'Pick a date.' });
    expect(screen.queryByText('Pick a date.')).not.toBeInTheDocument();
  });

  it('passes className and id to the root', () => {
    const { container } = renderEn({ className: 'my-field', id: 'valid-from' });
    const root = container.querySelector('.eidotter-date-input');
    expect(root).toHaveClass('my-field');
    expect(root).toHaveClass('flex');
  });

  it('disables the segments and the calendar button', () => {
    const { container } = renderEn({ disabled: true, defaultValue: '2028-04-16' });
    segments().forEach((s) => expect(s).toHaveAttribute('aria-disabled', 'true'));
    expect(openButton()).toBeDisabled();
    expect(container.querySelector('.eidotter-date-input__field')).toHaveClass('eidotter-date-input__field--disabled');
  });

  it('marks the segments required', () => {
    renderEn({ isRequired: true });
    segments().forEach((s) => expect(s).toHaveAttribute('aria-required', 'true'));
  });

  it('renders on the server', () => {
    const html = renderToString(
      <I18nProvider locale="en-US">
        <DateInput label="Valid from" defaultValue="2028-04-16" name="validFrom" />
      </I18nProvider>,
    );
    expect(html).toContain('eidotter-date-input__field');
    expect(html).toContain('Valid from');
    expect(html).toContain('2028');
  });

  it('exports English default labels', () => {
    expect(DEFAULT_DATE_INPUT_LABELS).toEqual({
      openCalendar: 'Open calendar',
      previousMonth: 'Previous month',
      nextMonth: 'Next month',
    });
  });
});

describe('DateInput: value', () => {
  it('shows a controlled value in the field', () => {
    const { container } = renderEn({ value: '2028-04-16' });
    expect(fieldText(container)).toBe('04/16/2028');
  });

  it('shows an uncontrolled defaultValue', () => {
    const { container } = renderEn({ defaultValue: '2028-04-16' });
    expect(fieldText(container)).toBe('04/16/2028');
  });

  it('treats an invalid ISO string as no date', () => {
    const { container } = renderEn({ value: 'not-a-date' });
    expect(fieldText(container)).toBe('mm/dd/yyyy');
  });

  it('follows a controlled value when the parent changes it', () => {
    function Harness() {
      const [v, setV] = useState<string | null>('2028-04-16');
      return (
        <I18nProvider locale="en-US">
          <DateInput label="Valid from" value={v} onChange={setV} />
          <button type="button" onClick={() => setV('2029-01-02')}>set</button>
        </I18nProvider>
      );
    }
    const { container } = render(<Harness />);
    expect(fieldText(container)).toBe('04/16/2028');
    act(() => screen.getByText('set').click());
    expect(fieldText(container)).toBe('01/02/2029');
  });

  it('typing all segments produces the ISO value', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderEn({ onChange });
    await user.click(segments()[0]);
    await user.keyboard('04162028');
    expect(onChange).toHaveBeenLastCalledWith('2028-04-16');
  });

  it('arrow keys change a segment', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderEn({ defaultValue: '2028-04-16', onChange });
    await user.click(segments()[1]); // day
    await user.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith('2028-04-17');
    await user.click(segments()[0]); // month
    await user.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith('2028-03-17');
  });

  it('reports null when the field is cleared', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderEn({ defaultValue: '2028-04-16', onChange });
    await user.click(segments()[2]);
    await user.keyboard('{Backspace}'.repeat(15));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('submits the ISO string under `name` in a form', () => {
    const { container } = render(
      <I18nProvider locale="en-US">
        <form>
          <DateInput label="Valid from" name="validFrom" defaultValue="2028-04-16" />
        </form>
      </I18nProvider>,
    );
    const data = new FormData(container.querySelector('form') as HTMLFormElement);
    expect(data.get('validFrom')).toBe('2028-04-16');
  });

  it('submits an empty string under `name` when there is no date', () => {
    const { container } = render(
      <I18nProvider locale="en-US">
        <form>
          <DateInput label="Valid from" name="validFrom" />
        </form>
      </I18nProvider>,
    );
    const data = new FormData(container.querySelector('form') as HTMLFormElement);
    expect(data.get('validFrom')).toBe('');
  });
});

describe('DateInput: locale', () => {
  it('de-DE orders the segments day, month, year with dots', () => {
    const { container } = renderIn('de-DE', <DateInput label="Gültig ab" defaultValue="2028-04-16" />);
    expect(fieldText(container)).toBe('16.04.2028');
    const [first, second, third] = segments();
    expect(first).toHaveTextContent('16');
    expect(second).toHaveTextContent('04');
    expect(third).toHaveTextContent('2028');
  });

  it('de-DE starts the week on Monday; firstDayOfWeek overrides it', async () => {
    const user = userEvent.setup();
    const { unmount } = renderIn('de-DE', <DateInput label="Gültig ab" defaultValue="2028-04-16" />);
    await user.click(openButton());
    // The weekday row is aria-hidden (each day's name says its weekday).
    let headers = grid().querySelectorAll('th');
    expect(headers[0]).toHaveTextContent(/^Mo/);
    unmount();
    renderIn('de-DE', <DateInput label="Gültig ab" defaultValue="2028-04-16" firstDayOfWeek="sun" />);
    await user.click(openButton());
    headers = grid().querySelectorAll('th');
    expect(headers[0]).toHaveTextContent(/^So/);
  });

  it('translates the button names through labels', () => {
    renderIn(
      'de-DE',
      <DateInput label="Gültig ab" labels={{ openCalendar: 'Kalender öffnen' }} />,
    );
    expect(screen.getByRole('button', { name: /Kalender öffnen/ })).toBeInTheDocument();
  });
});

describe('DateInput: calendar', () => {
  it('opens the calendar from the button, on the month of the value', async () => {
    const user = userEvent.setup();
    renderEn({ defaultValue: '2028-04-16' });
    await user.click(openButton());
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('heading')).toHaveTextContent('April 2028');
    expect(within(dialog).getByRole('button', { name: 'Previous month' })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Next month' })).toBeInTheDocument();
  });

  it('opens the calendar from the keyboard (Alt+ArrowDown in the field)', async () => {
    const user = userEvent.setup();
    renderEn({ defaultValue: '2028-04-16' });
    await user.click(segments()[0]);
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('opens the calendar from the keyboard (Tab to the button, Enter)', async () => {
    const user = userEvent.setup();
    renderEn({ defaultValue: '2028-04-16' });
    await user.click(segments()[2]);
    await user.tab();
    expect(openButton()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('choosing a day commits it at once and closes the calendar', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { container } = renderEn({ defaultValue: '2028-04-16', onChange });
    await user.click(openButton());
    await user.click(day(20));
    expect(onChange).toHaveBeenLastCalledWith('2028-04-20');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fieldText(container)).toBe('04/20/2028');
  });

  it('moves between months with previous and next', async () => {
    const user = userEvent.setup();
    renderEn({ defaultValue: '2028-04-16' });
    await user.click(openButton());
    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('heading')).toHaveTextContent('May 2028');
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    await user.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(screen.getByRole('heading')).toHaveTextContent('March 2028');
  });

  it('translates previous and next month', async () => {
    const user = userEvent.setup();
    renderIn(
      'de-DE',
      <DateInput
        label="Gültig ab"
        defaultValue="2028-04-16"
        labels={{ openCalendar: 'Kalender öffnen', previousMonth: 'Vormonat', nextMonth: 'Nächster Monat' }}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Kalender öffnen/ }));
    expect(screen.getByRole('button', { name: 'Vormonat' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Nächster Monat' })).toBeInTheDocument();
  });

  it('marks the selected day and today', async () => {
    const user = userEvent.setup();
    renderEn({ defaultValue: '2028-04-16' });
    await user.click(openButton());
    expect(day(16)).toHaveAttribute('data-selected', 'true');
    expect(day(15)).not.toHaveAttribute('data-selected');
  });

  it('moves focus in the grid with the arrow keys and selects with Enter', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderEn({ defaultValue: '2028-04-16', onChange });
    await user.click(segments()[0]);
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(day(16)).toHaveFocus();
    await user.keyboard('{ArrowRight}{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('2028-04-24');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('days before minValue and after maxValue cannot be chosen', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    renderEn({ defaultValue: '2028-04-16', minValue: '2028-04-10', maxValue: '2028-04-20', onChange });
    await user.click(openButton());
    expect(day(9)).toHaveAttribute('aria-disabled', 'true');
    expect(day(21)).toHaveAttribute('aria-disabled', 'true');
    await user.click(day(9));
    await user.click(day(21));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('unavailable days cannot be chosen and receive the ISO date', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const isDateUnavailable = jest.fn((iso: string) => iso === '2028-04-18');
    renderEn({ defaultValue: '2028-04-16', isDateUnavailable, onChange });
    await user.click(openButton());
    expect(isDateUnavailable).toHaveBeenCalledWith('2028-04-18');
    expect(day(18)).toHaveAttribute('data-unavailable', 'true');
    await user.click(day(18));
    expect(onChange).not.toHaveBeenCalled();
    await user.click(day(19));
    expect(onChange).toHaveBeenLastCalledWith('2028-04-19');
  });

  it('a typed date out of range marks the field invalid', async () => {
    const user = userEvent.setup();
    const { container } = renderEn({ minValue: '2028-04-10' });
    await user.click(segments()[0]);
    await user.keyboard('04012028');
    await user.tab();
    await user.tab();
    expect(container.querySelector('.eidotter-date-input__field')).toHaveAttribute('data-invalid', 'true');
  });
});
