import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Table } from './Table';
import type { TableColumn, TableProps } from './Table';

interface Row { id: string; name: string; size: number | null }
const rows: Row[] = [
  { id: 'a', name: 'file 10', size: 5 },
  { id: 'b', name: 'file 2', size: null },
  { id: 'c', name: 'file 1', size: 30 },
];
const columns: TableColumn<Row>[] = [
  { id: 'name', label: 'Name', sortable: true },
  { id: 'size', label: 'Size', sortable: true, align: 'end' },
];
const show = (props: Partial<TableProps<Row>> = {}) => render(<Table label="Files" columns={columns} rows={rows} {...props} />);
const names = () => screen.getAllByRole('rowheader').map((cell) => cell.textContent);
const header = (name: string) => screen.getByRole('columnheader', { name });

describe('Table', () => {
  it('sorts text as a person does, numbers by size, and puts nothing last both ways', async () => {
    show({ defaultSort: { column: 'name', direction: 'ascending' } });
    expect(names()).toEqual(['file 1', 'file 2', 'file 10']);
    expect(header('Name')).toHaveAttribute('aria-sort', 'ascending');
    await userEvent.click(header('Size'));
    expect(names()).toEqual(['file 10', 'file 1', 'file 2']);
    await userEvent.click(header('Size'));
    expect(names()).toEqual(['file 1', 'file 10', 'file 2']);
  });

  it('with `sort` the order of the rows is the page’s', async () => {
    const onSortChange = jest.fn();
    show({ sort: { column: 'name', direction: 'ascending' }, onSortChange });
    expect(names()).toEqual(['file 10', 'file 2', 'file 1']);
    await userEvent.click(header('Name'));
    expect(onSortChange).toHaveBeenCalledWith({ column: 'name', direction: 'descending' });
    expect(names()).toEqual(['file 10', 'file 2', 'file 1']);
  });

  it('selects one row and all rows, in ids', async () => {
    const onSelectedChange = jest.fn();
    show({ selectable: true, onSelectedChange });
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select file 2' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['b']);
    expect(screen.getByRole('checkbox', { name: 'Select file 2' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Select all' })).toBePartiallyChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select all' }));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['a', 'b', 'c']);
  });

  it('has a menu for each row that does not select it', async () => {
    const onSelectedChange = jest.fn();
    const onSelect = jest.fn();
    show({ selectable: true, onSelectedChange, rowActions: ({ id }) => [{ label: 'Delete', onSelect: () => onSelect(id) }] });
    await userEvent.click(screen.getByRole('button', { name: 'Actions for file 2' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onSelect).toHaveBeenCalledWith('b');
    expect(onSelectedChange).not.toHaveBeenCalled();
  });

  it('follows rows and columns that change', () => {
    const { rerender } = show();
    rerender(<Table label="Files" columns={columns.slice(0, 1)} rows={rows.slice(1)} />);
    expect(names()).toEqual(['file 2', 'file 1']);
    expect(screen.getAllByRole('columnheader')).toHaveLength(1);
  });

  it('says that there is nothing, in any language', () => {
    const { rerender } = show({ rows: [] });
    expect(screen.getByText('Nothing here yet')).toBeInTheDocument();
    rerender(<Table label="Dateien" columns={columns} rows={[]} labels={{ empty: 'Noch nichts hier' }} />);
    expect(screen.getByText('Noch nichts hier')).toBeInTheDocument();
  });

  it('translates every name it adds', () => {
    show({
      selectable: true,
      rowActions: () => [{ label: 'x' }],
      labels: { selectAll: 'Alle', selectRow: (row) => `${row} auswählen`, actions: 'Aktionen', rowActions: (row) => `Aktionen für ${row}` },
    });
    expect(screen.getByRole('checkbox', { name: 'Alle' })).toBeInTheDocument();
    expect(within(screen.getAllByRole('row')[1]).getByRole('checkbox', { name: 'file 10 auswählen' })).toBeInTheDocument();
    expect(header('Aktionen')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Aktionen für file 10' })).toBeInTheDocument();
  });

  it('has its rows in the server’s HTML', () => {
    expect(renderToString(<Table label="Files" columns={columns} rows={rows} />)).toContain('file 10');
  });
});
