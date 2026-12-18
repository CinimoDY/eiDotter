'use client';

import React, { useCallback, useRef, useState } from 'react';
import { cn } from '../../../utils/cn';

export interface CopyButtonProps {
  /** Text to copy to the clipboard. */
  value: string;
  /** Resting label (DOS aesthetic). @default '[cp]' */
  label?: string;
  /** Label shown briefly after a successful copy. @default '[OK]' */
  copiedLabel?: string;
  /** Accessible name + tooltip in the resting state. @default 'Copy to clipboard' */
  title?: string;
  /** Accessible name + tooltip after copying. @default 'Copied!' */
  copiedTitle?: string;
  /** Label shown briefly when the browser refuses the copy. @default '[!!]' */
  failedLabel?: string;
  /** Accessible name + tooltip after a failed copy. @default 'Copy failed' */
  failedTitle?: string;
  /** Additional CSS class name. */
  className?: string;
}

/**
 * DOS-styled copy-to-clipboard button — shows `[cp]`, flips to `[OK]` for ~1.5s
 * after a successful copy, or to `[!!]` when the browser refuses it. Uses the async Clipboard API with a `execCommand`
 * fallback. Ported from a private consumer (DMNC-858); English default labels (was
 * German) and `text-dos-link` semantic roles.
 */
export const CopyButton: React.FC<CopyButtonProps> = ({
  value,
  label = '[cp]',
  copiedLabel = '[OK]',
  title = 'Copy to clipboard',
  copiedTitle = 'Copied!',
  failedLabel = '[!!]',
  failedTitle = 'Copy failed',
  className,
}) => {
  const [result, setResult] = useState<'copied' | 'failed' | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showResult = useCallback((ok: boolean) => {
    setResult(ok ? 'copied' : 'failed');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setResult(null), 1500);
  }, []);

  const fallbackCopy = useCallback((): boolean => {
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      ta.remove();
      return false;
    }
  }, [value]);

  const copy = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(
        () => showResult(true),
        () => showResult(fallbackCopy()),
      );
    } else {
      showResult(fallbackCopy());
    }
  }, [value, showResult, fallbackCopy]);

  const currentTitle = result === 'copied' ? copiedTitle : result === 'failed' ? failedTitle : title;

  return (
    <button
      type="button"
      onClick={copy}
      title={currentTitle}
      aria-label={currentTitle}
      className={cn(
        'eidotter-copy-button',
        'font-dos text-dos-text-base px-1',
        'text-dos-link hover:text-dos-link-hover cursor-pointer',
        className,
      )}
    >
      {result === 'copied' ? copiedLabel : result === 'failed' ? failedLabel : label}
    </button>
  );
};

CopyButton.displayName = 'CopyButton';
