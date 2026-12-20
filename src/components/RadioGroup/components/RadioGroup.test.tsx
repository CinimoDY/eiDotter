import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { RadioGroup } from './RadioGroup';

const options = [{ value: 'a', label: 'One' }, { value: 'b', label: 'Two', description: 'More' }, { value: 'c', label: 'Three', disabled: true }];

describe('RadioGroup', () => {
  it('is one tab stop, and the arrow keys choose', async () => {
    const onChange = jest.fn();
    render(<RadioGroup label="Number" options={options} defaultValue="a" onChange={onChange} />);
    expect(screen.getByRole('radiogroup', { name: 'Number' })).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: /One/ })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('radio', { name: /Two/ })).toBeChecked();
    expect(screen.getByText('(•)').closest('label')).toHaveTextContent('Two');
  });

  it('with `value` the page decides, and a disabled option stays out', async () => {
    const onChange = jest.fn();
    render(<RadioGroup aria-label="Number" options={options} value="a" onChange={onChange} />);
    await userEvent.click(screen.getByText('Three'));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByText('Two'));
    expect(onChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('radio', { name: /One/ })).toBeChecked();
  });

  it('says what is wrong in place of the help', () => {
    const { rerender } = render(<RadioGroup label="Number" options={options} description="Help" />);
    expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription('Help');
    rerender(<RadioGroup label="Number" options={options} description="Help" errorMessage="Choose one" />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('radiogroup')).toHaveAccessibleDescription('Choose one');
    expect(screen.queryByText('Help')).toBeNull();
  });

  it('gives its value to a form', () => {
    const { container } = render(<form><RadioGroup label="Number" name="n" options={options} defaultValue="b" /></form>);
    expect(new FormData(container.querySelector('form')!).get('n')).toBe('b');
  });
});
