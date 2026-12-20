import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { ThemePicker } from './ThemePicker';

const choices = [
  { value: 'system', label: 'System', themes: ['dos-86', 'light'] },
  { value: 'dark', label: 'Dark', themes: ['dos-86'] },
];

describe('ThemePicker', () => {
  it('is a group of radios, named by their labels only', async () => {
    const onChange = jest.fn();
    render(<ThemePicker choices={choices} defaultValue="system" onChange={onChange} label="Thema" />);
    expect(screen.getByRole('radiogroup', { name: 'Thema' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'System' })).toBeChecked();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenCalledWith('dark');
  });

  it('draws each picture in the colours of its themes', () => {
    const { container } = render(<ThemePicker choices={choices} value="dark" />);
    expect([...container.querySelectorAll('[data-theme]')].map((el) => el.getAttribute('data-theme'))).toEqual(['dos-86', 'light', 'dos-86']);
  });
});
