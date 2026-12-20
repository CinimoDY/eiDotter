'use client';

import React, { useState, useRef, useLayoutEffect } from 'react';
import { Button } from '../../Button';
import { cn } from '../../../utils/cn';
import { isComposing } from '../../../utils/isComposing';
import '../../../styles/keyframes.css';
import './ChatInput.css';

export interface ChatInputProps {
  /** Called when the user sends a message */
  onSend: (message: string) => void;
  /** Prompt character displayed before the input */
  prompt?: string;
  /** Placeholder text when input is empty */
  placeholder?: string;
  /** Accessible name of the text field. Default 'Chat input'. */
  inputLabel?: string;
  /** Pass it while an answer runs: a button appears that calls it. */
  onStop?: () => void;
  /** Text of that button. Default 'Stop'. */
  stopLabel?: string;
  /** Whether the input is disabled. The stop button works all the same. */
  disabled?: boolean;
  /** Additional CSS class name */
  className?: string;
}

/**
 * DOS-styled multiline chat input with Enter-to-send and Shift+Enter for newlines.
 *
 * Auto-grows as the user types, up to a max height. Shows a blinking cursor
 * when not focused.
 */
export const ChatInput: React.FC<ChatInputProps & React.HTMLAttributes<HTMLDivElement>> = ({
  onSend,
  prompt = '>',
  placeholder,
  inputLabel = 'Chat input',
  onStop,
  stopLabel = 'Stop',
  disabled = false,
  className,
  ...props
}) => {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [value]);

  // The stop button goes with the answer; the focus that stood on it goes to the field.
  const canStop = Boolean(onStop);
  const hadFocusRef = useRef(false);
  useLayoutEffect(() => {
    if (canStop || !hadFocusRef.current) return;
    hadFocusRef.current = false;
    if (document.activeElement === document.body) textareaRef.current?.focus();
  }, [canStop]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !disabled && !isComposing(e)) {
      e.preventDefault();
      const trimmed = value.trim();
      if (trimmed) {
        onSend(trimmed);
        setValue('');
      }
    }
  };

  const handleContainerClick = () => {
    if (!disabled && textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  return (
    <div
      className={cn(
        'flex items-start font-dos text-dos-text-base p-2 cursor-text',
        'text-dos-text-brand',
        'eidotter-chat-input',
        disabled && 'eidotter-chat-input--disabled',
        className,
      )}
      onClick={handleContainerClick}
      {...props}
    >
      <span className="text-dos-text-brand mr-2 mt-0.5 whitespace-nowrap select-none" aria-hidden="true">{prompt}</span>
      <div className="flex items-start flex-1 min-w-0">
        <textarea
          ref={textareaRef}
          className="eidotter-chat-input__textarea"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          aria-label={inputLabel}
        />
        <span className="eidotter-chat-input__cursor" aria-hidden="true">_</span>
      </div>
      {onStop && (
        // Not a press on the line around it, which focuses the field.
        <span
          className="eidotter-chat-input__stop"
          onClick={(event) => event.stopPropagation()}
          onFocus={() => { hadFocusRef.current = true; }}
          onBlur={() => { hadFocusRef.current = false; }}
        >
          <Button size="sm" onPress={onStop}>{stopLabel}</Button>
        </span>
      )}
    </div>
  );
};
