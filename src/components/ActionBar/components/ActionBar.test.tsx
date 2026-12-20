import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { ActionBar } from './ActionBar';

const Page = ({ gone = false }: { gone?: boolean }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      {!(gone && open) && <button onClick={() => setOpen(true)}>Change</button>}
      <ActionBar open={open} actions={[{ label: 'Reset', onPress: () => setOpen(false) }]}>Unsaved changes</ActionBar>
    </>
  );
};

describe('ActionBar', () => {
  it('has its text in a live region that is there before it opens', async () => {
    render(<Page />);
    const live = screen.getByRole('status');
    expect(live).toBeEmptyDOMElement();
    expect(screen.queryByRole('group')).toBeNull();
    await userEvent.click(screen.getByText('Change'));
    expect(screen.getByRole('status')).toBe(live);
    expect(live).toHaveTextContent('Unsaved changes');
    expect(screen.getByRole('group', { name: 'Actions' })).toBeInTheDocument();
  });

  it('gives the focus back to where it came from when a button closes it', async () => {
    render(<Page />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Reset' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Change')).toHaveFocus();
  });

  it('keeps the focus off the page body when that control is gone', async () => {
    const { container } = render(<Page gone />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Reset' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(document.body).not.toHaveFocus();
    expect(container).toContainElement(document.activeElement as HTMLElement);
  });

  it('leaves the focus alone when it was elsewhere', () => {
    const actions = [{ label: 'Save', onPress: () => {} }];
    const { rerender } = render(<><input /><ActionBar open actions={actions}>x</ActionBar></>);
    screen.getByRole('textbox').focus();
    rerender(<><input /><ActionBar open={false} actions={actions}>x</ActionBar></>);
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
