import React, { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { UploadList } from './UploadList';
import type { UploadListItem } from './UploadList';

const file = (id: string, more: Partial<UploadListItem> = {}): UploadListItem => ({ id, name: `${id}.txt`, status: 'done', ...more });

describe('UploadList', () => {
  it('shows how far a file is, and why one failed', () => {
    render(<UploadList files={[file('a', { status: 'loading', progress: 40 }), file('b', { status: 'error', error: 'Too large' }), file('c', { status: 'waiting' })]} />);
    expect(screen.getByRole('progressbar', { name: 'a.txt' })).toHaveAttribute('aria-valuenow', '40');
    expect(screen.getByText('Too large')).toBeInTheDocument();
    expect(screen.getByText('Waiting')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('cancels what runs, removes what ended, and tries again', async () => {
    const [onCancel, onRemove, onRetry] = [jest.fn(), jest.fn(), jest.fn()];
    render(<UploadList files={[file('a', { status: 'loading' }), file('b', { status: 'error' })]} onCancel={onCancel} onRemove={onRemove} onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel a.txt' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove b.txt' }));
    await userEvent.click(screen.getByRole('button', { name: 'Try again: b.txt' }));
    expect([onCancel, onRemove, onRetry].map((fn) => fn.mock.calls)).toEqual([[['a']], [['b']], [['b']]]);
  });

  it('says once when a file ends, and nothing about files that had ended before', () => {
    const { rerender } = render(<UploadList files={[file('old'), file('a', { status: 'loading', progress: 90 })]} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    rerender(<UploadList files={[file('old'), file('a')]} />);
    expect(screen.getByRole('status')).toHaveTextContent('a.txt: Done');
  });

  it('moves the focus to the next line, and to the list after the last one', async () => {
    const Page = () => {
      const [files, setFiles] = useState([file('a'), file('b')]);
      return <UploadList files={files} onRemove={(id) => setFiles(files.filter((one) => one.id !== id))} />;
    };
    render(<Page />);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Remove b.txt' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('list', { name: 'Files' })).toHaveFocus();
  });

  it('keeps the focus in the line after "Try again"', async () => {
    const Page = () => {
      const [status, setStatus] = useState<UploadListItem['status']>('error');
      return <UploadList files={[file('a'), file('b', { status })]} onCancel={jest.fn()} onRemove={jest.fn()} onRetry={() => setStatus('waiting')} />;
    };
    render(<Page />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again: b.txt' }));
    expect(screen.getByRole('button', { name: 'Cancel b.txt' })).toHaveFocus();
  });

  it('links only to a safe address', () => {
    render(<UploadList files={[file('a', { href: '/a' }), file('b', { href: 'javascript:alert(1)' })]} />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
