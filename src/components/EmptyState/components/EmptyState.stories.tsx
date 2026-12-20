import React, { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmptyState } from './EmptyState';
import { Button } from '../../Button';
import { Input } from '../../Input';

const meta = {
  id: 'components-emptystate',
  title: 'Status/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'padded',
    backgrounds: {
      default: 'dos',
      values: [{ name: 'dos', value: '#000000' }],
    },
  },
  tags: ['autodocs'],
  argTypes: {
    tone: {
      control: 'select',
      options: ['default', 'error', 'warning', 'info'],
    },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: { title: 'No documents yet' },
};

export const WithDescription: Story = {
  args: {
    title: 'No documents yet',
    description: 'Upload a file or connect a source to populate this category.',
  },
};

export const WithAction: Story = {
  args: {
    title: 'Nothing here',
    description: 'Get started by adding your first entry.',
    action: <Button size="sm">Add entry</Button>,
  },
};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <EmptyState tone="default" title="Default" description="Neutral zero-state." />
      <EmptyState tone="info" title="Info" description="Informational zero-state." />
      <EmptyState tone="warning" title="Warning" description="Something needs attention." />
      <EmptyState tone="error" title="Error" description="Something went wrong." />
    </div>
  ),
};

/** A search without results says what was searched for, and has one button that clears it. */
export const NoResults: Story = {
  render: function Search() {
    const field = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState('zork');
    const names = ['autoexec.bat', 'config.sys', 'command.com'].filter((name) => name.includes(query));
    const clear = () => {
      setQuery('');
      field.current?.querySelector('input')?.focus();
    };
    return (
      <div style={{ maxWidth: 480 }}>
        <div ref={field}><Input label="Search files" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        {names.length > 0
          ? <ul style={{ marginTop: 16 }}>{names.map((name) => <li key={name}>{name}</li>)}</ul>
          : <EmptyState title={`No files for "${query}"`} description="Check the spelling, or search for less." action={<Button size="sm" onPress={clear}>Clear the search</Button>} />}
      </div>
    );
  },
};
