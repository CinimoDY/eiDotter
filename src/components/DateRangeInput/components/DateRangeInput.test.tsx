import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { I18nProvider } from 'react-aria-components';
import { DateRangeInput, lastDays, thisMonth } from './DateRangeInput';
import type { DateRangeInputProps } from './DateRangeInput';

const range = { from: '2026-12-07', to: '2026-12-18' };
const week = { label: 'One week', range: () => ({ from: '2026-12-01', to: '2026-12-07' }) };
const field = (props: Partial<DateRangeInputProps> = {}) => (
  <I18nProvider locale="de-DE"><DateRangeInput label="Zeitraum" {...props} /></I18nProvider>
);
const open = () => userEvent.click(screen.getByRole('button', { name: /Open calendar/ }));

describe('DateRangeInput', () => {
  it('shows both dates in the order of the locale', () => {
    render(field({ defaultValue: range }));
    expect(screen.getAllByRole('spinbutton').map((part) => part.textContent)).toEqual(['07', '12', '2026', '18', '12', '2026']);
  });

  it('a preset sets the range, closes the calendar and is marked next time', async () => {
    const onChange = jest.fn();
    render(field({ presets: [week], onChange }));
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'One week' }));
    expect(onChange).toHaveBeenCalledWith({ from: '2026-12-01', to: '2026-12-07' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await open();
    expect(screen.getByRole('button', { name: 'One week' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('two days in the calendar make a range, also the later one first', async () => {
    const onChange = jest.fn();
    render(field({ defaultValue: range, onChange }));
    await open();
    const day = (n: string) => within(screen.getByRole('grid')).getByText(n, { selector: '[role="button"]' });
    await userEvent.click(day('21'));
    await userEvent.click(day('15'));
    expect(onChange).toHaveBeenCalledWith({ from: '2026-12-15', to: '2026-12-21' });
  });

  it('with `value` the page decides; a date that is none counts as empty', () => {
    const { rerender } = render(field({ value: range }));
    rerender(field({ value: { from: 'nonsense', to: '2026-12-18' } }));
    expect(screen.getAllByRole('spinbutton')[0]).toHaveAttribute('data-placeholder', 'true');
  });

  it('gives ISO dates to a form', () => {
    const { container } = render(<form>{field({ defaultValue: range, startName: 'a', endName: 'b' })}</form>);
    const data = new FormData(container.querySelector('form')!);
    expect([data.get('a'), data.get('b')]).toEqual(['2026-12-07', '2026-12-18']);
  });

  it('says what is wrong', () => {
    render(field({ errorMessage: 'Zu lang', description: 'Hilfe' }));
    expect(screen.getByText('Zu lang')).toBeInTheDocument();
    expect(screen.queryByText('Hilfe')).toBeNull();
  });

  it('asks the presets only when open, so server and browser agree', () => {
    const asked = jest.fn(week.range);
    renderToString(field({ presets: [{ label: 'x', range: asked }] }));
    expect(asked).not.toHaveBeenCalled();
  });

  it('lastDays counts today, thisMonth has the whole month', () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 1, 10, 12));
    expect(lastDays(1)).toEqual({ from: '2026-02-10', to: '2026-02-10' });
    expect(lastDays(7)).toEqual({ from: '2026-02-04', to: '2026-02-10' });
    expect(thisMonth()).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    jest.useRealTimers();
  });
});
