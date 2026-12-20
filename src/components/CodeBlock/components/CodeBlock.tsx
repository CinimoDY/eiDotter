import React from 'react';
import { cn } from '../../../utils/cn';
import { CopyButton } from '../../CopyButton';
import type { CopyButtonProps } from '../../CopyButton';
import { DosWindow } from '../../DosWindow';
import './CodeBlock.css';

export interface CodeBlockProps {
  /** The code, as text. This is what the button copies. */
  code: string;
  /** File name or language, in the strip. */
  title?: string;
  /** The same code with colours, from a highlighter of your choice. Default: `code` as it is. */
  children?: React.ReactNode;
  /** Labels of the copy button, to translate; `false` leaves the button out. */
  copy?: Omit<CopyButtonProps, 'value' | 'className'> | false;
  /** Breaks long lines in place of scrolling sideways. */
  wrap?: boolean;
  /** Name of the code for screen readers. Default: `title`, or `'Code'`. */
  'aria-label'?: string;
  className?: string;
}

/**
 * Code in a window, with a button that copies it. It brings no highlighter:
 * pass coloured code as `children`. Works in a server component.
 */
export const CodeBlock: React.FC<CodeBlockProps> = ({
  code, title, children, copy, wrap = false, className, 'aria-label': ariaLabel = title || 'Code',
}) => (
  <DosWindow
    title={title}
    controls={copy === false ? undefined : <CopyButton value={code} {...copy} />}
    className={cn('eidotter-code-block', wrap && 'eidotter-code-block--wrap', className)}
  >
    {/* Focusable, so that the keyboard can scroll it. */}
    <pre className="eidotter-code-block__code" role="region" aria-label={ariaLabel} tabIndex={0}>
      <code>{children ?? code}</code>
    </pre>
  </DosWindow>
);

CodeBlock.displayName = 'CodeBlock';
