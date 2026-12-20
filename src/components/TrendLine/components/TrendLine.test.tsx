import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { TrendLine } from './TrendLine';
import type { TrendLineProps } from './TrendLine';

const points = [
  { date: '2026-12-05', value: 70 },
  { date: '2026-12-01', value: 50 },
  { date: '2026-12-02', value: 30 },
  { date: '2026-12-03', value: null },
];
const band = { from: 40, to: 60, label: 'Sample range' };
const show = (props: Partial<TrendLineProps> = {}) => render(<TrendLine label="Sample" points={points} band={band} unit="u" {...props} />);
const said = () => screen.getByRole('slider').getAttribute('aria-valuetext');

describe('TrendLine', () => {
  it('reads out the latest value, and where it stands', () => {
    show();
    expect(screen.getByRole('slider', { name: 'Sample' })).toHaveAttribute('aria-valuemax', '4');
    expect(said()).toBe('Dec 5: 70 u, above range');
    expect(screen.getByText(/70 u, above range/)).toBeInTheDocument();
    expect(screen.getByText(/Sample range, 40–60 u/)).toBeInTheDocument();
  });

  it('the arrow keys stop at every day, also at those without a value', async () => {
    show();
    await userEvent.tab();
    await userEvent.keyboard('{Home}');
    expect(said()).toBe('Dec 1: 50 u, in range');
    await userEvent.keyboard('{ArrowRight}');
    expect(said()).toBe('Dec 2: 30 u, below range');
    await userEvent.keyboard('{ArrowRight}');
    expect(said()).toBe('Dec 3: no value');
    await userEvent.keyboard('{ArrowRight}');
    expect(said()).toBe('Dec 4: no value');
    await userEvent.keyboard('{End}{ArrowRight}');
    expect(said()).toBe('Dec 5: 70 u, above range');
  });

  it('the pointer reads the day below it, and leaving goes back to the latest', () => {
    show();
    const plot = screen.getByRole('slider');
    plot.getBoundingClientRect = () => ({ left: 0, width: 400 }) as DOMRect;
    fireEvent(plot, new MouseEvent('pointermove', { bubbles: true, clientX: 90 }));
    expect(said()).toBe('Dec 2: 30 u, below range');
    fireEvent(plot, new MouseEvent('pointerout', { bubbles: true }));
    expect(said()).toBe('Dec 5: 70 u, above range');
  });

  it('dashes the line over missing days only, and marks what is outside', () => {
    const { container } = show();
    expect(container.querySelectorAll('line')).toHaveLength(2);
    expect(container.querySelectorAll('.eidotter-trend-line__gap')).toHaveLength(1);
    expect(container.querySelectorAll('.eidotter-trend-line__mark--outside')).toHaveLength(2);
  });

  it('gives the scale even ends, and takes given ones as they are', () => {
    const { container, rerender } = show();
    const ends = () => [...container.querySelectorAll('.eidotter-trend-line__scale span')].map((end) => end.textContent);
    expect(ends()).toEqual(['74', '26']);
    rerender(<TrendLine label="Sample" points={points} min={0} max={99.5} />);
    expect(ends()).toEqual(['99.5', '0']);
  });

  it('without a band it judges nothing', () => {
    show({ band: undefined });
    expect(said()).toBe('Dec 5: 70 u');
  });

  it('draws one value and equal values without dividing by zero', () => {
    const { container, rerender } = show({ points: [{ date: '2026-12-01', value: 0 }], band: undefined });
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
    rerender(<TrendLine label="Sample" points={points.map((point) => ({ ...point, value: 5 }))} min={5} max={5} />);
    expect(container.innerHTML).not.toMatch(/NaN|Infinity/);
  });

  it('says that there is nothing, also when every date is wrong', () => {
    show({ points: [{ date: 'yesterday', value: 4 }], labels: { empty: 'Noch keine Werte' } });
    expect(screen.getByText('Noch keine Werte')).toBeInTheDocument();
    expect(screen.queryByRole('slider')).toBeNull();
  });
});
