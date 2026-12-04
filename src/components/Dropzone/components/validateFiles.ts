/**
 * Pure file checks for Dropzone: accepted type, size and count. No DOM, no
 * React, so the rules can be tested without a drag and drop.
 */

export type DropzoneRejectionReason = 'type' | 'size' | 'count';

export interface DropzoneRejection {
  file: File;
  reason: DropzoneRejectionReason;
}

export interface DropzoneLimits {
  /** MIME types (`image/png`), wildcards (`image/*`) or extensions (`.png`). Empty or absent: every type. */
  accept?: string[];
  /** Largest accepted file in bytes. */
  maxSize?: number;
  /** Most files accepted from one selection or drop. */
  maxFiles?: number;
}

export interface DropzoneValidation {
  accepted: File[];
  rejected: DropzoneRejection[];
}

/**
 * Whether a file matches one of the `accept` entries, as the native `accept`
 * attribute reads them: an extension matches the end of the file name, a
 * wildcard matches the MIME group, anything else the exact MIME type. Case is
 * ignored. A file with no MIME type matches only an extension entry.
 */
export function matchesAccept(file: File, accept?: string[]): boolean {
  if (!accept || accept.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = (file.type || '').toLowerCase();
  return accept.some((raw) => {
    const entry = raw.trim().toLowerCase();
    if (!entry) return false;
    if (entry.startsWith('.')) return name.endsWith(entry);
    if (!type) return false;
    if (entry === '*' || entry === '*/*') return true;
    if (entry.endsWith('/*')) return type.startsWith(entry.slice(0, -1));
    return type === entry;
  });
}

/**
 * Splits a selection into accepted and rejected files. Each file is checked
 * for type, then size; the files that pass both are counted in order, and
 * those past `maxFiles` are rejected with reason `count`.
 */
export function validateFiles(files: File[], limits: DropzoneLimits = {}): DropzoneValidation {
  const { accept, maxSize, maxFiles } = limits;
  const accepted: File[] = [];
  const rejected: DropzoneRejection[] = [];
  for (const file of files) {
    if (!matchesAccept(file, accept)) {
      rejected.push({ file, reason: 'type' });
    } else if (typeof maxSize === 'number' && file.size > maxSize) {
      rejected.push({ file, reason: 'size' });
    } else if (typeof maxFiles === 'number' && accepted.length >= maxFiles) {
      rejected.push({ file, reason: 'count' });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}

/** Bytes as a short English size: "800 B", "750 KB", "2 MB" (1 KB = 1024 B). */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = Math.round(value * 10) / 10;
  return `${rounded} ${units[unit]}`;
}
