import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Table } from './Table';
import type { TableColumn, TableSort } from './Table';
import { ActionBar } from '../../ActionBar';
import { Button } from '../../Button';
import { DosWindow } from '../../DosWindow';
import { EmptyState } from '../../EmptyState';
import { Pager } from '../../Pager';

interface File { id: string; name: string; kind: string; changed: string; kb: number }
const files: File[] = [
  { id: 'a', name: 'cover.png', kind: 'Image', changed: '2026-12-20', kb: 2100 },
  { id: 'b', name: 'notes.pdf', kind: 'Text', changed: '2026-12-19', kb: 340 },
  { id: 'c', name: 'tape-10.wav', kind: 'Sound', changed: '2026-12-18', kb: 48000 },
  { id: 'd', name: 'tape-9.wav', kind: 'Sound', changed: '2026-12-18', kb: 51000 },
  { id: 'e', name: 'levels.csv', kind: 'Data', changed: '2026-12-17', kb: 12 },
];
const columns: TableColumn<File>[] = [
  { id: 'name', label: 'Name', sortable: true },
  { id: 'kind', label: 'Kind', sortable: true, wideOnly: true },
  { id: 'changed', label: 'Changed', sortable: true, wideOnly: true },
  { id: 'kb', label: 'Size', sortable: true, align: 'end', render: ({ kb }) => (kb < 1000 ? `${kb} KB` : `${kb / 1000} MB`) },
];

const meta = {
  id: 'components-table',
  title: 'Content/Table',
  component: Table<File>,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'Rows and columns, with sorting, selection and a menu of actions for each row.\n\n' +
          '**Sorting.** The table sorts by itself. When the rows arrive sorted from a server, give `sort` and `onSortChange`.\n\n' +
          '**Selection.** `selectable` puts a checkbox before every row; show an ActionBar while some are selected.\n\n' +
          '**On a phone** columns with `wideOnly` go and text wraps. Show what they held in another way too.\n\n' +
          '**Keys.** Tab enters the table, the arrow keys move between cells, Space selects a row, Escape clears the selection.\n\n' +
          'Paging is not part of it: put a Pager below.',
      },
    },
  },
  args: { label: 'Files', columns, rows: files },
} satisfies Meta<typeof Table<File>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultSort: { column: 'name', direction: 'ascending' } } };

/** Select rows: the bar comes. The three dots have the actions of one row. */
export const SelectAndAct: Story = {
  render: function Files() {
    const [rows, setRows] = useState(files);
    const [selected, setSelected] = useState<string[]>(['a', 'b']);
    const remove = (ids: string[]) => {
      setRows(rows.filter(({ id }) => !ids.includes(id)));
      setSelected(selected.filter((id) => !ids.includes(id)));
    };
    return (
      <DosWindow title="Files">
        <Table
          label="Files"
          columns={columns}
          rows={rows}
          defaultSort={{ column: 'name', direction: 'ascending' }}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
          rowActions={({ id }) => [
            { label: 'Rename', onSelect: () => {} },
            { label: 'Move to', items: [{ label: 'Drafts', onSelect: () => {} }, { label: 'Archive', onSelect: () => {} }] },
            'separator',
            { label: 'Delete', onSelect: () => remove([id]), destructive: true },
          ]}
          empty={<EmptyState title="No files left" action={<Button size="sm" onPress={() => setRows(files)}>Bring them back</Button>} />}
        />
        <div style={{ marginTop: 16 }}>
          <ActionBar
            open={selected.length > 0}
            actions={[
              { label: 'Clear', onPress: () => setSelected([]) },
              { label: 'Delete', onPress: () => remove(selected), variant: 'destructive' },
            ]}
          >
            {selected.length} selected
          </ActionBar>
        </div>
      </DosWindow>
    );
  },
};

/** Two rows on a page. The page sorts all rows first, so it gives `sort` and `onSortChange`. */
export const WithAPager: Story = {
  render: function Pages() {
    const [page, setPage] = useState(0);
    const [sort, setSort] = useState<TableSort>({ column: 'kb', direction: 'descending' });
    const all = [...files].sort((a, b) => {
      const [x, y] = [a, b].map((file) => file[sort.column as keyof File]);
      return (x < y ? -1 : 1) * (sort.direction === 'ascending' ? 1 : -1);
    });
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <Table label="Files" columns={columns} rows={all.slice(page * 2, page * 2 + 2)} sort={sort} onSortChange={(next) => { setSort(next); setPage(0); }} />
        <Pager
          position={`Page ${page + 1} of 3`}
          previous={page > 0 ? { onPress: () => setPage(page - 1) } : undefined}
          next={page < 2 ? { onPress: () => setPage(page + 1) } : undefined}
        />
      </div>
    );
  },
};

export const Empty: Story = { args: { rows: [] } };
