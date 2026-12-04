'use client';

import React, { forwardRef, useCallback, useId, useRef, useState } from 'react';
import {
  DropZone as AriaDropZone,
  FileTrigger,
  type DropZoneProps as AriaDropZoneProps,
  type FileDropItem,
} from 'react-aria-components';
import { Button } from '../../Button';
import { Icon } from '../../Icon';
import { Progress } from '../../Progress';
import { cn } from '../../../utils/cn';
import {
  validateFiles,
  formatBytes,
  type DropzoneRejection,
} from './validateFiles';
import './Dropzone.css';

export type { DropzoneRejection, DropzoneRejectionReason } from './validateFiles';

/** Every user-facing string, for other languages. */
export interface DropzoneLabels {
  /** Browse button with `multiple` off. Default "Choose file". */
  browse: string;
  /** Browse button with `multiple` on. Default "Choose files". */
  browseMultiple: string;
  /** Text after the browse button. Default "or drag and drop". */
  or: string;
  /** Shown while files are dragged over the box. Default "Drop to add". */
  drop: string;
  /** Shown while `loading`. Default "Adding…". */
  loading: string;
  /** Name of the drop target when there is no `label`. Default "File drop area". */
  area: string;
  /** Accessible name of the error glyph. Default "Error". */
  errorIcon: string;
  /** Message for a file of a type not in `accept`. */
  rejectedType: (fileName: string) => string;
  /** Message for a file larger than `maxSize` (bytes). */
  rejectedSize: (fileName: string, maxSize: number) => string;
  /** Message for a file past `maxFiles` (1 when `multiple` is off). */
  rejectedCount: (fileName: string, maxFiles: number) => string;
}

export const DROPZONE_DEFAULT_LABELS: DropzoneLabels = {
  browse: 'Choose file',
  browseMultiple: 'Choose files',
  or: 'or drag and drop',
  drop: 'Drop to add',
  loading: 'Adding…',
  area: 'File drop area',
  errorIcon: 'Error',
  rejectedType: (name) => `${name}: file type not accepted`,
  rejectedSize: (name, maxSize) => `${name}: larger than ${formatBytes(maxSize)}`,
  rejectedCount: (name, maxFiles) =>
    maxFiles === 1 ? `${name}: only one file can be added` : `${name}: only ${maxFiles} files can be added`,
};

export interface DropzoneProps {
  /** Visible field label above the box, as on Input. Also names the drop target and the group. */
  label?: string;
  /** Supporting text in the box, e.g. the accepted types and sizes. */
  hint?: React.ReactNode;
  /** MIME types (`image/png`), wildcards (`image/*`) or extensions (`.png`). Filters the picker and is checked on every file. */
  accept?: string[];
  /** Allow several files per selection or drop. Default false (one file). */
  multiple?: boolean;
  /** Largest accepted file in bytes. */
  maxSize?: number;
  /** Most files accepted from one selection or drop (with `multiple`). `0` means the list is full: the box takes no files and the browse button is disabled. */
  maxFiles?: number;
  /** Not operable, drawn on the secondary background. */
  disabled?: boolean;
  /** The consumer is working on the last files: the box is inert and shows `labels.loading`. */
  loading?: boolean;
  /** An error from the consumer (an upload that failed, say), shown with the error look. */
  error?: string;
  /** Called with the accepted files of each selection or drop (never empty). */
  onFiles?: (files: File[]) => void;
  /** Called with the rejected files of each selection or drop (never empty). */
  onReject?: (rejections: DropzoneRejection[]) => void;
  /** Strings, merged over the English defaults. */
  labels?: Partial<DropzoneLabels>;
  /** Form field name: a hidden file input carries the last accepted files in a form submit, where the browser allows it. */
  name?: string;
  /** Rendered under the box: the consumer's list of chosen files or thumbnails. */
  children?: React.ReactNode;
  className?: string;
}

type DropEvent = Parameters<NonNullable<AriaDropZoneProps['onDrop']>>[0];

function isFileItem(item: DropEvent['items'][number]): item is FileDropItem {
  return item.kind === 'file';
}

/**
 * Dropzone: a file drop area with a browse button. It selects files and
 * reports them (`onFiles`, `onReject`); it uploads nothing and lists nothing.
 * Built on React Aria `DropZone` (drop, paste and the accessible drop target)
 * and `FileTrigger` (the picker behind the browse button).
 */
export const Dropzone = forwardRef<HTMLDivElement, DropzoneProps>(({
  label,
  hint,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  disabled = false,
  loading = false,
  error,
  onFiles,
  onReject,
  labels: labelOverrides,
  name,
  children,
  className,
}, ref) => {
  const labels: DropzoneLabels = { ...DROPZONE_DEFAULT_LABELS, ...labelOverrides };
  const id = useId();
  const labelId = `${id}-label`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const [rejections, setRejections] = useState<DropzoneRejection[]>([]);
  const formInputRef = useRef<HTMLInputElement>(null);
  const countLimit = multiple ? maxFiles : 1;
  // `maxFiles={0}` (a full list): nothing more can be added, so the box takes no files.
  const inert = disabled || loading || countLimit === 0;

  const handleFiles = useCallback((files: File[]) => {
    if (files.length === 0) return;
    const { accepted, rejected } = validateFiles(files, { accept, maxSize, maxFiles: countLimit });
    setRejections(rejected);
    if (accepted.length > 0) {
      onFiles?.(accepted);
      const input = formInputRef.current;
      // Form submit: carry the accepted files on the named input. Browsers
      // without a DataTransfer constructor keep the input empty.
      if (input && typeof DataTransfer !== 'undefined') {
        try {
          const dt = new DataTransfer();
          accepted.forEach((f) => dt.items.add(f));
          input.files = dt.files;
        } catch {
          // Not supported here: the consumer still has the files from onFiles.
        }
      }
    }
    if (rejected.length > 0) onReject?.(rejected);
  }, [accept, maxSize, countLimit, onFiles, onReject]);

  const handleDrop = useCallback(async (e: DropEvent) => {
    if (inert) return;
    const files = await Promise.all(e.items.filter(isFileItem).map((item) => item.getFile()));
    handleFiles(files);
  }, [inert, handleFiles]);

  const messages = rejections.map((r) => {
    const fileName = r.file.name;
    if (r.reason === 'type') return labels.rejectedType(fileName);
    if (r.reason === 'size') return labels.rejectedSize(fileName, maxSize ?? 0);
    return labels.rejectedCount(fileName, countLimit ?? 1);
  });
  if (error) messages.push(error);
  const hasError = messages.length > 0;

  const describedBy = [hint ? hintId : null, hasError ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : labels.area}
      aria-busy={loading || undefined}
      aria-disabled={disabled || undefined}
      className={cn('eidotter-dropzone', className)}
      data-loading={loading || undefined}
    >
      {label && (
        <span id={labelId} className="eidotter-dropzone__label font-dos text-dos-text-base">
          {label}
        </span>
      )}
      <AriaDropZone
        aria-label={label ?? labels.area}
        isDisabled={inert}
        getDropOperation={() => (inert ? 'cancel' : 'copy')}
        onDrop={handleDrop}
        className={cn(
          'eidotter-dropzone__area font-dos text-dos-text-base',
          hasError && 'eidotter-dropzone__area--error',
          disabled && 'eidotter-dropzone__area--disabled',
          loading && 'eidotter-dropzone__area--loading',
        )}
      >
        {({ isDropTarget }) => (
          <>
            <span
              className={cn('eidotter-dropzone__icon', isDropTarget && 'eidotter-dropzone__icon--active')}
              aria-hidden="true"
            >
              <Icon name="Upload" size="S" decorative />
            </span>
            <span className="eidotter-dropzone__stack">
              <span
                className={cn('eidotter-dropzone__prompt', isDropTarget && 'eidotter-dropzone__hidden')}
              >
                <FileTrigger
                  acceptedFileTypes={accept}
                  allowsMultiple={multiple}
                  onSelect={(list) => handleFiles(list ? Array.from(list) : [])}
                >
                  <Button
                    variant="link"
                    size="sm"
                    disabled={inert}
                    className="eidotter-dropzone__browse"
                    aria-describedby={describedBy}
                  >
                    {multiple ? labels.browseMultiple : labels.browse}
                  </Button>
                </FileTrigger>{' '}
                <span className="eidotter-dropzone__or">{labels.or}</span>
              </span>
              <span
                className={cn('eidotter-dropzone__drop', !isDropTarget && 'eidotter-dropzone__hidden')}
                aria-hidden="true"
              >
                {labels.drop}
              </span>
            </span>
            {(hint || loading) && (
              <span className="eidotter-dropzone__stack">
                {hint && (
                  <span id={hintId} className={cn('eidotter-dropzone__hint', loading && 'eidotter-dropzone__hidden')}>
                    {hint}
                  </span>
                )}
                {loading && (
                  <span className="eidotter-dropzone__loading">
                    <Progress indeterminate blocks={8} aria-label={labels.loading} />
                    <span>{labels.loading}</span>
                  </span>
                )}
              </span>
            )}
          </>
        )}
      </AriaDropZone>
      <div id={errorId} role="alert" className="eidotter-dropzone__error font-dos text-dos-text-base">
        {hasError && (
          <>
            <Icon name="Error" size="S" className="eidotter-dropzone__error-icon" aria-label={labels.errorIcon} />
            <span className="eidotter-dropzone__messages">
              {messages.map((m, i) => (
                <span key={i} className="eidotter-dropzone__message">{m}</span>
              ))}
            </span>
          </>
        )}
      </div>
      {children}
      {name && (
        <input
          ref={formInputRef}
          type="file"
          name={name}
          multiple={multiple}
          hidden
          tabIndex={-1}
          aria-hidden="true"
          disabled={disabled}
          className="eidotter-dropzone__form-input"
        />
      )}
    </div>
  );
});

Dropzone.displayName = 'Dropzone';
