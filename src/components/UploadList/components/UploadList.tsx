'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';
import { isSafeHref } from '../../../utils/isSafeHref';
import { Button } from '../../Button';
import { formatBytes } from '../../Dropzone/components/validateFiles';
import { IconButton } from '../../IconButton';
import { LabeledProgress } from '../../LabeledProgress';
import './UploadList.css';

export interface UploadListItem {
  id: string;
  name: string;
  /** In bytes. */
  size?: number;
  status: 'waiting' | 'loading' | 'done' | 'error';
  /** 0 to 100, while `loading`. Without it the line says only that it is loading. */
  progress?: number;
  /** Why it failed, in words the person can act on. */
  error?: string;
  /** Makes the name a link, once the file has an address. */
  href?: string;
}

export interface UploadListLabels {
  waiting: string;
  loading: string;
  done: string;
  error: string;
  retry: string;
  /** Name of the button while a file waits or loads. */
  cancel: (name: string) => string;
  /** Name of the button when it is done or failed. */
  remove: (name: string) => string;
}

export const DEFAULT_UPLOAD_LIST_LABELS: UploadListLabels = {
  waiting: 'Waiting',
  loading: 'Loading',
  done: 'Done',
  error: 'Failed',
  retry: 'Try again',
  cancel: (name) => `Cancel ${name}`,
  remove: (name) => `Remove ${name}`,
};

export interface UploadListProps {
  files: UploadListItem[];
  /** Name of the list, for screen readers. Default `'Files'`. */
  label?: string;
  /** Stops a file that waits or loads. Without it there is no button. */
  onCancel?: (id: string) => void;
  /** Takes a finished or failed file out. Without it there is no button. */
  onRemove?: (id: string) => void;
  /** Starts a failed file again. Without it there is no button. */
  onRetry?: (id: string) => void;
  labels?: Partial<UploadListLabels>;
  className?: string;
}

/**
 * The files of a Dropzone and how far each one is: waiting, loading, done, or
 * failed with the reason. It uploads nothing; the site does, and passes the state.
 */
export const UploadList: React.FC<UploadListProps> = ({
  files, label = 'Files', onCancel, onRemove, onRetry, labels, className,
}) => {
  const text = { ...DEFAULT_UPLOAD_LIST_LABELS, ...labels };
  const list = useRef<HTMLUListElement>(null);
  /** The button pressed last and the place of its line, for the focus when the button goes. */
  const pressed = useRef<{ button: Element; at: number } | null>(null);
  const before = useRef(new Map(files.map(({ id, status }) => [id, status])));
  const [news, setNews] = useState('');

  useLayoutEffect(() => {
    const last = pressed.current;
    if (!last || last.button.isConnected) return;
    pressed.current = null;
    if (document.activeElement !== document.body) return;
    const lines = list.current?.children;
    const next = lines?.[Math.min(last.at, lines.length - 1)]?.querySelector<HTMLElement>('button');
    (next ?? list.current)?.focus();
  }, [files]);

  // A screen reader hears the end of each file, not every percent.
  const { done, error } = text;
  useEffect(() => {
    const ended = files.filter(({ id, status }) => (status === 'done' || status === 'error') && before.current.get(id) !== status);
    before.current = new Map(files.map(({ id, status }) => [id, status]));
    if (ended.length) {
      setNews(ended.map((file) => `${file.name}: ${file.status === 'done' ? done : file.error ?? error}`).join('. '));
    }
  }, [files, done, error]);

  const press = (id: string, at: number, action: (id: string) => void) => ({ target }: { target: Element }) => {
    pressed.current = { button: target, at };
    action(id);
  };

  return (
    <div className={cn('eidotter-upload-list', className)}>
      <ul ref={list} aria-label={label} tabIndex={-1} className="eidotter-upload-list__list">
        {files.map((file, at) => {
          const running = file.status === 'waiting' || file.status === 'loading';
          const end = running ? onCancel : onRemove;
          const bar = file.status === 'loading' && file.progress !== undefined;
          return (
            <li key={file.id} className={cn('eidotter-upload-list__file', `eidotter-upload-list__file--${file.status}`)}>
              <span className="eidotter-upload-list__name">
                {file.href && isSafeHref(file.href) ? <a href={file.href}>{file.name}</a> : file.name}
              </span>
              {file.size !== undefined && <span className="eidotter-upload-list__size">{formatBytes(file.size)}</span>}
              <span className="eidotter-upload-list__end">
                {end && (
                  <IconButton
                    icon="Close"
                    variant="bare"
                    label={(running ? text.cancel : text.remove)(file.name)}
                    onPress={press(file.id, at, end)}
                  />
                )}
              </span>
              <div className="eidotter-upload-list__state">
                {bar ? <LabeledProgress value={file.progress!} aria-label={file.name} /> : (
                  <span>{file.status === 'error' ? file.error ?? text.error : text[file.status]}</span>
                )}
                {file.status === 'error' && onRetry && (
                  <Button size="sm" aria-label={`${text.retry}: ${file.name}`} onPress={press(file.id, at, onRetry)}>{text.retry}</Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <span className="sr-only" role="status">{news}</span>
    </div>
  );
};

UploadList.displayName = 'UploadList';
