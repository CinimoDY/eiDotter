import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { UploadList } from './UploadList';
import type { UploadListItem } from './UploadList';
import { Dropzone } from '../../Dropzone';

const files: UploadListItem[] = [
  { id: 'a', name: 'cover.png', size: 2_100_000, status: 'done', href: '#cover' },
  { id: 'b', name: 'tape-9.wav', size: 51_000_000, status: 'loading', progress: 62 },
  { id: 'c', name: 'map.tif', size: 130_000_000, status: 'error', error: 'The connection was lost' },
  { id: 'd', name: 'notes.txt', size: 4_000, status: 'waiting' },
];
const nothing = () => {};

const meta = {
  id: 'components-uploadlist',
  title: 'Status/UploadList',
  component: UploadList,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'The files of a Dropzone and how far each one is. It uploads nothing: the site does, and passes the state.\n\n' +
          '**Say why it failed**, in words the person can act on: "Larger than 10 MB", not "Error 413".\n\n' +
          'A screen reader hears when a file is done or failed, not every percent. When a line goes, the focus moves to the next one.',
      },
    },
  },
  args: { files, onCancel: nothing, onRemove: nothing, onRetry: nothing },
} satisfies Meta<typeof UploadList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EveryState: Story = {};

/** Choose some files. Nothing leaves your computer: the progress is played. The third one fails. */
export const WithADropzone: Story = {
  render: function Upload() {
    const [list, setList] = useState<UploadListItem[]>([]);
    const [count, setCount] = useState(0);
    const running = list.some(({ status }) => status === 'waiting' || status === 'loading');
    useEffect(() => {
      if (!running) return;
      const timer = setInterval(() => setList((now) => {
        const current = now.find(({ status }) => status === 'loading') ?? now.find(({ status }) => status === 'waiting');
        return now.map((file) => {
          if (file !== current) return file;
          const progress = (file.progress ?? 0) + 10;
          if (file.id === '2' && progress > 50) return { ...file, status: 'error', progress: 0, error: 'The connection was lost' };
          return progress >= 100 ? { ...file, status: 'done' } : { ...file, status: 'loading', progress };
        });
      }), 150);
      return () => clearInterval(timer);
    }, [running]);
    const without = (id: string) => setList((now) => now.filter((file) => file.id !== id));
    return (
      <div style={{ maxWidth: 480 }}>
        <Dropzone
          label="Files"
          multiple
          onFiles={(chosen) => {
            setList([...list, ...chosen.map(({ name, size }, i): UploadListItem => ({ id: String(count + i), name, size, status: 'waiting' }))]);
            setCount(count + chosen.length);
          }}
        >
          <UploadList
            files={list}
            onCancel={without}
            onRemove={without}
            onRetry={(id) => setList(list.map((file) => (file.id === id ? { ...file, id: `${id}-again`, status: 'waiting' } : file)))}
          />
        </Dropzone>
      </div>
    );
  },
};
