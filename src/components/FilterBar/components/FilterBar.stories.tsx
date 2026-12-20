import React, { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FilterBar } from './FilterBar';
import { Button } from '../../Button';
import { EmptyState } from '../../EmptyState';
import { Pager } from '../../Pager';
import { Tag } from '../../Tag';
import { componentRegistry } from '@/components/registry';

const meta = {
  id: 'components-filterbar',
  title: 'Navigation and search/FilterBar',
  component: FilterBar,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dos',
      values: [
        { name: 'dos', value: '#000000' },
      ],
    },
    projectMeta: componentRegistry['FilterBar'],
  },
  tags: ['autodocs'],
  argTypes: {
    mode: {
      control: 'select',
      options: ['multi', 'single'],
      defaultValue: 'multi',
    },
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
      defaultValue: 'medium',
    },
    showAll: {
      control: 'boolean',
      defaultValue: false,
    },
    onChange: { action: 'selectionChanged' },
  },
} satisfies Meta<typeof FilterBar>;

export default meta;
type Story = StoryObj<typeof FilterBar>;

const defaultItems = [
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
  { id: 'draft', label: 'Draft' },
];

const itemsWithCounts = [
  { id: 'bugs', label: 'Bugs', count: 12 },
  { id: 'features', label: 'Features', count: 5 },
  { id: 'docs', label: 'Docs', count: 3 },
  { id: 'chores', label: 'Chores', count: 8 },
];

const paraItems = [
  { id: 'project', label: 'Projects', count: 3, color: '--color-cga-bright-cyan' },
  { id: 'area', label: 'Areas', count: 5, color: '--color-cga-bright-green' },
  { id: 'resource', label: 'Resources', count: 12, color: '--color-cga-yellow' },
  { id: 'archive', label: 'Archives', count: 8, color: '--color-cga-light-gray' },
  { id: 'inbox', label: 'Inbox', count: 4 },
];

// Default multi-select
export const Default: Story = {
  args: {
    items: defaultItems,
    'aria-label': 'Filter by status',
  },
};

// Single-select mode
export const SingleSelect: Story = {
  args: {
    items: defaultItems,
    mode: 'single',
    'aria-label': 'Filter by status',
  },
};

// With count badges
export const WithCounts: Story = {
  args: {
    items: itemsWithCounts,
    'aria-label': 'Filter by type',
  },
};

// With "All" toggle
export const WithAll: Story = {
  args: {
    items: itemsWithCounts,
    showAll: true,
    'aria-label': 'Filter by type',
  },
};

// Controlled mode
const ControlledExample = () => {
  const [activeIds, setActiveIds] = useState<string[]>(['bugs']);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <FilterBar
        items={itemsWithCounts}
        activeIds={activeIds}
        onChange={setActiveIds}
        showAll
        aria-label="Filter by type"
      />
      <p style={{ color: 'var(--color-semantic-text-muted)', fontSize: '12px', fontFamily: 'monospace' }}>
        Active: {activeIds.length > 0 ? activeIds.join(', ') : '(all)'}
      </p>
    </div>
  );
};

export const Controlled: Story = {
  render: () => <ControlledExample />,
};

// PARA categories with custom colors
export const PARAFilter: Story = {
  args: {
    items: paraItems,
    showAll: true,
    allLabel: 'All',
    'aria-label': 'Filter by PARA category',
  },
};

// All sizes
export const AllSizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <p style={{ color: 'var(--color-semantic-text-muted)', fontSize: '10px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Small
        </p>
        <FilterBar items={itemsWithCounts} size="small" aria-label="Small filter" />
      </div>
      <div>
        <p style={{ color: 'var(--color-semantic-text-muted)', fontSize: '10px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Medium
        </p>
        <FilterBar items={itemsWithCounts} size="medium" aria-label="Medium filter" />
      </div>
      <div>
        <p style={{ color: 'var(--color-semantic-text-muted)', fontSize: '10px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          Large
        </p>
        <FilterBar items={itemsWithCounts} size="large" aria-label="Large filter" />
      </div>
    </div>
  ),
};

// With disabled item
export const WithDisabledItem: Story = {
  args: {
    items: [
      { id: 'active', label: 'Active' },
      { id: 'archived', label: 'Archived', disabled: true },
      { id: 'draft', label: 'Draft' },
    ],
    'aria-label': 'Filter with disabled option',
  },
};

const finds = [
  ['cover.png', 'image'], ['tape-9.wav', 'sound'], ['notes.txt', 'text'], ['tape-10.wav', 'sound'], ['logo.png', 'image'], ['map.png', 'image'],
].map(([name, kind]) => ({ name, kind }));
const kinds = ['image', 'sound', 'text', 'data'].map((id) => ({
  id, label: id[0].toUpperCase() + id.slice(1), count: finds.filter(({ kind }) => kind === id).length,
}));

/**
 * What is applied stands below the filters as tags, each with its own close button, and one button clears
 * them all. Changing a filter goes back to the first page.
 */
export const AppliedFilters: Story = {
  parameters: { layout: 'padded', noOverflowAt: [320] },
  render: function Applied() {
    const [active, setActive] = useState<string[]>(['image', 'sound']);
    const [page, setPage] = useState(0);
    const count = useRef<HTMLParagraphElement>(null);
    const apply = (next: string[]) => { setActive(next); setPage(0); };
    // The button that was pressed goes away, so the focus goes to the count.
    const remove = (next: string[]) => { apply(next); count.current?.focus(); };
    const shown = finds.filter(({ kind }) => !active.length || active.includes(kind));
    const pages = Math.ceil(shown.length / 3);
    return (
      <div style={{ display: 'grid', gap: 16, maxWidth: 560 }}>
        <FilterBar aria-label="Kind of file" items={kinds} activeIds={active} onChange={apply} showAll />
        {active.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {kinds.filter(({ id }) => active.includes(id)).map(({ id, label }) => (
              <Tag key={id} closeable onClose={() => remove(active.filter((other) => other !== id))}>{label}</Tag>
            ))}
            <Button size="sm" variant="link" onPress={() => remove([])}>Clear all</Button>
          </div>
        )}
        <p ref={count} tabIndex={-1} role="status">{shown.length} of {finds.length} files</p>
        {shown.length > 0 ? (
          <ul>{shown.slice(page * 3, page * 3 + 3).map(({ name }) => <li key={name}>{name}</li>)}</ul>
        ) : (
          <EmptyState title="No files of this kind" action={<Button size="sm" onPress={() => remove([])}>Clear the filters</Button>} />
        )}
        {pages > 1 && (
          <Pager
            position={`Page ${page + 1} of ${pages}`}
            previous={page > 0 ? { onPress: () => setPage(page - 1) } : undefined}
            next={page < pages - 1 ? { onPress: () => setPage(page + 1) } : undefined}
          />
        )}
      </div>
    );
  },
};
