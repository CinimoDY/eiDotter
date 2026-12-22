'use client';

import React, { forwardRef } from 'react';
import { cn } from '../../../utils/cn';
import { useTextScramble } from '../../../hooks/useTextScramble';
import type { TextScrambleVariant } from '../../../hooks/useTextScramble';
import '../../../styles/keyframes.css';
import './TextScramble.css';

export interface TextScrambleProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The text to write */
  children: string;
  /**
   * The effect (default `'phosphor'`): `phosphor` lights each cell █ ▓ ▒ ░ and
   * then its character, left to right; `typed` writes the text behind the DOS
   * cursor; `count` counts each cell up through the code page to its
   * character; `beam` runs a reverse-video block along the line; `random` is
   * the effect before 0.63 (random glyphs from `characters`).
   */
  variant?: TextScrambleVariant;
  /** Milliseconds per frame (default: 40) */
  speed?: number;
  /** Glyphs for `variant="random"`; the other effects ignore it. */
  characters?: string;
  /** Milliseconds before the effect starts (default: 0) */
  delay?: number;
}

export const TextScramble = forwardRef<HTMLSpanElement, TextScrambleProps>(({
  children,
  variant = 'phosphor',
  speed,
  characters,
  delay,
  className,
  ...props
}, ref) => {
  const { text, isScrambling, cursor } = useTextScramble(children, {
    variant,
    speed,
    characters,
    delay,
  });

  // While the effect runs, screen readers get the whole text once and the
  // changing frames are hidden from them. `typed` and `beam` keep the width of
  // the line with the rest of the text, invisible.
  let frame: React.ReactNode = text;
  if (isScrambling && cursor !== null) {
    const rest = <span className="eidotter-text-scramble__rest">{children.slice(cursor + 1)}</span>;
    frame = variant === 'beam'
      ? <>{text.slice(0, cursor)}<span className="eidotter-text-scramble__beam"><span>{text.slice(cursor) || '\u00a0'}</span></span>{rest}</>
      : <>{text}<span className="eidotter-text-scramble__cursor">_</span>{rest}</>;
  }

  return (
    <span
      ref={ref}
      className={cn(
        'eidotter-text-scramble',
        isScrambling && 'eidotter-text-scramble--scrambling',
        className,
      )}
      data-variant={variant}
      {...props}
    >
      {isScrambling ? (
        <>
          <span className="eidotter-text-scramble__label">{children}</span>
          <span aria-hidden="true">{frame}</span>
        </>
      ) : text}
    </span>
  );
});

TextScramble.displayName = 'TextScramble';
