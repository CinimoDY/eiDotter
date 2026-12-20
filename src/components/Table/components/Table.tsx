'use client';

import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Cell as AriaCell,
  Column as AriaColumn,
  Row as AriaRow,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
} from 'react-aria-components';
import { cn } from '../../../utils/cn';
import { ActionMenu } from '../../ActionMenu';
import type { ActionMenuEntry } from '../../ActionMenu';
import { Checkbox } from '../../Checkbox';
import './Table.css';

export interface TableColumn<Row> {
  /** Also the key of the row's value, unless `value` says otherwise. */
  id: string;
  label: string;
  /** What the cell shows. Default: the value as text. */
  render?: (row: Row) => React.ReactNode;
  /** What sorting compares. Default: `row[id]`. */
  value?: (row: Row) => string | number | Date | null | undefined;
  sortable?: boolean;
  /** `end` for numbers, so their places stand under each other. Default `start`. */
  align?: 'start' | 'end';
  /** Left out below 480px of table width. Show its value in another way too, such as a page for the row. */
  wideOnly?: boolean;
}

export interface TableSort {
  column: string;
  direction: 'ascending' | 'descending';
}

export interface TableLabels {
  /** The checkbox in the header. Default 'Select all'. */
  selectAll: string;
  /** The checkbox of a row. Default 'Select <row>'. */
  selectRow: (row: string) => string;
  /** The last column's header, for screen readers. Default 'Actions'. */
  actions: string;
  /** The menu of a row. Default 'Actions for <row>'. */
  rowActions: (row: string) => string;
  /** Shown without rows, unless `empty` is given. Default 'Nothing here yet'. */
  empty: string;
}

export const DEFAULT_TABLE_LABELS: TableLabels = {
  selectAll: 'Select all',
  selectRow: (row) => `Select ${row}`,
  actions: 'Actions',
  rowActions: (row) => `Actions for ${row}`,
  empty: 'Nothing here yet',
};

export interface TableProps<Row extends { id: string }> {
  /** Name of the table, for screen readers. */
  label: string;
  /** The first column names the row. */
  columns: TableColumn<Row>[];
  rows: Row[];
  /** Give this with `onSortChange` when the rows arrive sorted, e.g. from a server. Without it the table sorts by itself. */
  sort?: TableSort;
  defaultSort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  /** Puts a checkbox before every row. Show the ActionBar while some are selected. */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** The actions of a row, in a menu at its end. */
  rowActions?: (row: Row) => ActionMenuEntry[];
  /** What to show without rows, such as an EmptyState. */
  empty?: React.ReactNode;
  labels?: Partial<TableLabels>;
  className?: string;
}

/** The width below which `wideOnly` columns go; the stylesheet has the same one. */
const WIDE = 480;

const valueOf = <Row extends { id: string }>(column: TableColumn<Row>, row: Row) =>
  (column.value ? column.value(row) : (row as Record<string, unknown>)[column.id]) as string | number | Date | null | undefined;

/** Numbers and dates by size, text as a person sorts it ("file 2" before "file 10"), nothing last in both directions. */
function compare(a: unknown, b: unknown, direction: TableSort['direction']) {
  const none = (value: unknown) => value === null || value === undefined || value === '';
  if (none(a) || none(b)) return Number(none(a)) - Number(none(b));
  const size = (value: unknown) => (value instanceof Date ? value.getTime() : value);
  const [x, y] = [size(a), size(b)];
  const order = typeof x === 'number' && typeof y === 'number'
    ? x - y
    : String(x).localeCompare(String(y), undefined, { numeric: true });
  return direction === 'descending' ? -order : order;
}

/**
 * Rows and columns, with sorting, selection and a menu of actions for each row.
 * On a narrow place `wideOnly` columns go and text wraps. Paging is the Pager's
 * job. Arrow keys move between cells, Space selects a row.
 */
export function Table<Row extends { id: string }>({
  label, columns, rows, sort, defaultSort, onSortChange, selectable = false, selected, defaultSelected,
  onSelectedChange, rowActions, empty, labels, className,
}: TableProps<Row>) {
  const text = { ...DEFAULT_TABLE_LABELS, ...labels };
  const root = useRef<HTMLDivElement>(null);
  const [ownSort, setOwnSort] = useState(defaultSort);
  const [narrow, setNarrow] = useState(false);
  const order = sort ?? ownSort;

  // The stylesheet hides the columns at once; this takes them out, so that the arrow keys do not stop at them.
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < WIDE));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shownColumns = narrow ? columns.filter((column) => !column.wideOnly) : columns;
  const shownRows = useMemo(() => {
    const column = !sort && order && columns.find(({ id }) => id === order.column);
    if (!column) return rows;
    return [...rows].sort((a, b) => compare(valueOf(column, a), valueOf(column, b), order.direction));
  }, [rows, columns, sort, order]);

  const nameOf = (row: Row) => String(valueOf(columns[0], row) ?? row.id);
  const cellClass = (column: TableColumn<Row>) => cn(
    'eidotter-table__cell',
    column.align === 'end' && 'eidotter-table__cell--end',
    column.wideOnly && 'eidotter-table__cell--wide',
  );

  return (
    <div ref={root} className={cn('eidotter-table', className)}>
      <AriaTable
        aria-label={label}
        className="eidotter-table__table"
        selectionMode={selectable ? 'multiple' : 'none'}
        selectedKeys={selected}
        defaultSelectedKeys={defaultSelected}
        onSelectionChange={(keys) => onSelectedChange?.(
          shownRows.map(({ id }) => id).filter((id) => keys === 'all' || keys.has(id)),
        )}
        sortDescriptor={order}
        onSortChange={({ column, direction }) => {
          const next = { column: String(column), direction };
          setOwnSort(next);
          onSortChange?.(next);
        }}
      >
        <AriaTableHeader>
          {selectable && (
            <AriaColumn className="eidotter-table__cell eidotter-table__cell--tight">
              <Checkbox slot="selection" aria-label={text.selectAll} />
            </AriaColumn>
          )}
          {shownColumns.map((column) => (
            <AriaColumn
              key={column.id}
              id={column.id}
              isRowHeader={column.id === columns[0].id}
              allowsSorting={column.sortable}
              textValue={column.label}
              className={cn(cellClass(column), column.sortable && 'eidotter-table__cell--sortable')}
            >
              {({ sortDirection }) => {
                const mark = column.sortable && (
                  <span className="eidotter-table__sort" aria-hidden="true">
                    {sortDirection === 'ascending' ? '▴' : sortDirection === 'descending' ? '▾' : ''}
                  </span>
                );
                // Before a label at the end, so the label stands over its numbers.
                return column.align === 'end' ? <>{mark}{column.label}</> : <>{column.label}{mark}</>;
              }}
            </AriaColumn>
          ))}
          {rowActions && (
            <AriaColumn className="eidotter-table__cell eidotter-table__cell--tight">
              <span className="sr-only">{text.actions}</span>
            </AriaColumn>
          )}
        </AriaTableHeader>
        <AriaTableBody renderEmptyState={() => <div className="eidotter-table__empty">{empty ?? text.empty}</div>}>
          {shownRows.map((row) => (
            <AriaRow key={row.id} id={row.id} textValue={nameOf(row)} className="eidotter-table__row" data-row-id={row.id}>
              {selectable && (
                <AriaCell className="eidotter-table__cell eidotter-table__cell--tight">
                  {/* The empty aria-labelledby: React Aria would add the row's name a second time. */}
                  <Checkbox slot="selection" aria-label={text.selectRow(nameOf(row))} aria-labelledby="" />
                </AriaCell>
              )}
              {shownColumns.map((column) => (
                <AriaCell key={column.id} className={cellClass(column)}>
                  {column.render ? column.render(row) : String(valueOf(column, row) ?? '')}
                </AriaCell>
              ))}
              {rowActions && (
                <AriaCell className="eidotter-table__cell eidotter-table__cell--tight">
                  <ActionMenu label={text.rowActions(nameOf(row))} items={rowActions(row)} />
                </AriaCell>
              )}
            </AriaRow>
          ))}
        </AriaTableBody>
      </AriaTable>
    </div>
  );
}

Table.displayName = 'Table';
