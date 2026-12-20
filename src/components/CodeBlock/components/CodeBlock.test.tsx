import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { CodeBlock } from './CodeBlock';

describe('CodeBlock', () => {
  it('copies the plain text, also when coloured code is shown', async () => {
    const user = userEvent.setup();
    render(<CodeBlock title="a.js" code={'let a;\n\tlet b;'}><b>let</b> a;</CodeBlock>);
    await user.click(screen.getByRole('button', { name: 'Copy to clipboard' }));
    expect(await navigator.clipboard.readText()).toBe('let a;\n\tlet b;');
  });

  it('keeps line breaks, and the keyboard can reach it to scroll', () => {
    render(<CodeBlock code={'a\nb'} />);
    const region = screen.getByRole('region', { name: 'Code' });
    expect(region.textContent).toBe('a\nb');
    expect(region).toHaveAttribute('tabindex', '0');
  });

  it('has its labels translated, or no button', () => {
    const { rerender } = render(<CodeBlock code="a" copy={{ title: 'Kopieren' }} />);
    expect(screen.getByRole('button', { name: 'Kopieren' })).toBeInTheDocument();
    rerender(<CodeBlock code="a" copy={false} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
