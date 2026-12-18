'use client';

import React, { useState, useRef, useEffect } from 'react';
import { isComposing } from '../../../utils/isComposing';
import '../../../styles/keyframes.css';
import './CommandPrompt.css';

export interface CommandPromptProps {
  /**
   * The prompt string displayed before cursor
   * @default "C:\>"
   */
  prompt?: string;
  /**
   * Called when user presses Enter with command text
   */
  onCommand: (command: string) => void;
  /**
   * Auto-focus the input on mount
   */
  autoFocus?: boolean;
  /**
   * Optional class name
   */
  className?: string;
  /**
   * Placeholder text when input is empty
   */
  placeholder?: string;
  /**
   * Whether the command prompt is disabled
   */
  disabled?: boolean;
  /**
   * Accessible name of the input
   * @default "Command input"
   */
  'aria-label'?: string;
}

/**
 * DOS-styled CommandPrompt component with authentic terminal aesthetics
 *
 * Features:
 * - Configurable prompt string (e.g., "C:\>", "$")
 * - Enter key triggers onCommand callback
 * - Arrow up and down recall the commands entered before, as DOSKEY did
 * - Blinking cursor for DOS feel
 * - Auto-focus support
 * - WCAG 2.1 AA compliant
 */
export const CommandPrompt: React.FC<CommandPromptProps> = ({
  prompt = 'C:\\>',
  onCommand,
  autoFocus = false,
  className = '',
  placeholder,
  disabled = false,
  'aria-label': ariaLabel = 'Command input',
}) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const historyRef = useRef<string[]>([]);
  /** Index into the history; its length is the line being typed. */
  const positionRef = useRef(0);
  const draftRef = useRef('');

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled || isComposing(e)) return;
    const history = historyRef.current;

    if (e.key === 'Enter' && value.trim()) {
      const command = value.trim();
      if (history[history.length - 1] !== command) history.push(command);
      positionRef.current = history.length;
      onCommand(command);
      setValue('');
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const next = positionRef.current + (e.key === 'ArrowUp' ? -1 : 1);
      if (next < 0 || next > history.length) return;
      e.preventDefault();
      if (positionRef.current === history.length) draftRef.current = value;
      positionRef.current = next;
      setValue(next === history.length ? draftRef.current : history[next]);
    }
  };

  const handleContainerClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <div
      className={`command-prompt ${disabled ? 'command-prompt--disabled' : ''} ${className}`.trim()}
      onClick={handleContainerClick}
    >
      <span className="command-prompt__prompt" aria-hidden="true">{prompt}</span>
      <div className="command-prompt__input-wrapper">
        <input
          ref={inputRef}
          className="command-prompt__input"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          spellCheck={false}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          placeholder={placeholder}
          disabled={disabled}
          aria-label={ariaLabel}
          size={value.length || placeholder?.length || 1}
        />
        <span className="command-prompt__cursor" aria-hidden="true">_</span>
      </div>
    </div>
  );
};
