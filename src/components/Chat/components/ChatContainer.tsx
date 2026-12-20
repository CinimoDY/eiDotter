'use client';

import React from 'react';
import { cn } from '../../../utils/cn';
import { ChatHistory, ChatMessageEntry } from './ChatHistory';
import { ChatInput } from './ChatInput';

export interface ChatContainerProps {
  /** Array of messages to display */
  messages: ChatMessageEntry[];
  /** Called when the user sends a message */
  onSend: (message: string) => void;
  /** Whether the last assistant message is still streaming */
  isStreaming?: boolean;
  /** Stops the running answer. While `isStreaming`, a button beside the input calls it. */
  onStop?: () => void;
  /** Text of that button. Default 'Stop'. */
  stopLabel?: string;
  /** Prompt character for the input field */
  inputPrompt?: string;
  /** Prefix shown before user messages */
  userPrefix?: string;
  /** Prefix shown before assistant messages */
  assistantPrefix?: string;
  /** Placeholder text for the input field */
  placeholder?: string;
  /** Accessible name of the input field. Default 'Chat input'. */
  inputLabel?: string;
  /** What an empty history says. Default 'Awaiting input...'. */
  emptyLabel?: string;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Additional CSS class name */
  className?: string;
}

/**
 * Complete DOS-themed chat interface composing ChatHistory and ChatInput.
 *
 * Designed to be placed inside a Terminal component for the full DOS window
 * experience, but works standalone too.
 *
 * ```tsx
 * <Terminal title="ADOS Chat">
 *   <ChatContainer messages={messages} onSend={send} isStreaming={loading} />
 * </Terminal>
 * ```
 */
export const ChatContainer: React.FC<ChatContainerProps & React.HTMLAttributes<HTMLDivElement>> = ({
  messages,
  onSend,
  isStreaming = false,
  onStop,
  stopLabel,
  inputPrompt,
  userPrefix,
  assistantPrefix,
  placeholder,
  inputLabel,
  emptyLabel,
  disabled = false,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        'flex flex-col h-full min-h-0',
        className,
      )}
      {...props}
    >
      <ChatHistory
        className="flex-1 min-h-0"
        messages={messages}
        isStreaming={isStreaming}
        userPrefix={userPrefix}
        assistantPrefix={assistantPrefix}
        emptyLabel={emptyLabel}
      />
      <ChatInput
        className="shrink-0"
        onSend={onSend}
        prompt={inputPrompt}
        placeholder={placeholder}
        inputLabel={inputLabel}
        onStop={isStreaming ? onStop : undefined}
        stopLabel={stopLabel}
        disabled={disabled}
      />
    </div>
  );
};
