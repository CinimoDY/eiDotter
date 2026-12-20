import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { ActionMenu } from './ActionMenu';
import type { ActionMenuEntry } from './ActionMenu';
import type { RestingHandOption } from '../../RestingHand';

const open = async (items: ActionMenuEntry[], children?: React.ReactNode) => {
  render(<ActionMenu label="Actions for a" items={items}>{children}</ActionMenu>);
  await userEvent.click(screen.getByRole('button'));
  return screen.getByRole('menu');
};

describe('ActionMenu', () => {
  it('names its icon button and the menu, and says that it opens one', async () => {
    render(<ActionMenu label="Actions for a" items={[{ label: 'Open' }]} />);
    const button = screen.getByRole('button', { name: 'Actions for a' });
    expect(button).toHaveAttribute('aria-haspopup');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(button);
    expect(screen.getByRole('menu', { name: 'Actions for a' })).toBeInTheDocument();
  });

  it('runs an action, closes and gives the focus back, by keyboard', async () => {
    const onSelect = jest.fn();
    render(<ActionMenu label="x" items={[{ label: 'Open' }, { label: 'Rename', onSelect }]}>Export</ActionMenu>);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    await waitFor(() => expect(screen.getByRole('button', { name: /Export/ })).toHaveFocus());
  });

  it('a disabled action does nothing, and an unsafe address is no link', async () => {
    const onSelect = jest.fn();
    const menu = await open([{ label: 'Share', disabled: true, onSelect }, { label: 'Bad', href: 'javascript:alert(1)' }, { label: 'Page', href: '/a' }]);
    await userEvent.click(within(menu).getByText('Share'));
    expect(onSelect).not.toHaveBeenCalled();
    expect(within(menu).getByRole('menuitem', { name: 'Bad' })).not.toHaveAttribute('href');
    expect(within(menu).getByRole('menuitem', { name: 'Bad' })).toHaveAttribute('aria-disabled', 'true');
    expect(within(menu).getByRole('menuitem', { name: 'Page' })).toHaveAttribute('href', '/a');
  });

  it('draws a line only between two groups', async () => {
    const menu = await open(['separator', { label: 'A' }, 'separator', 'separator', { label: 'B' }, 'separator']);
    expect(within(menu).getAllByRole('separator')).toHaveLength(1);
  });

  it('an action that is on or off says which, and tells the page', async () => {
    const onSelect = jest.fn();
    const menu = await open([{ label: 'Grid', checked: true, onSelect }, { label: 'Names', checked: false }, 'separator', { label: 'Reset' }]);
    expect(within(menu).getByRole('menuitemcheckbox', { name: 'Grid' })).toHaveAttribute('aria-checked', 'true');
    expect(within(menu).getByRole('menuitemcheckbox', { name: 'Names' })).toHaveAttribute('aria-checked', 'false');
    expect(within(menu).getByRole('menuitem', { name: 'Reset' })).toBeInTheDocument();
    await userEvent.click(within(menu).getByText('Grid'));
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('opens a menu of its own with the right arrow', async () => {
    const onSelect = jest.fn();
    render(<ActionMenu label="x" items={[{ label: 'Move to', items: [{ label: 'Drafts', onSelect }] }]} />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}{ArrowRight}');
    expect(screen.getByRole('menuitem', { name: 'Drafts' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('takes the options of a RestingHand', async () => {
    const options: RestingHandOption[] = [{ label: 'Copy', color: 'var(--color-semantic-arm-1)', onSelect: () => {} }];
    expect(within(await open(options)).getByRole('menuitem', { name: 'Copy' })).toBeInTheDocument();
  });
});
