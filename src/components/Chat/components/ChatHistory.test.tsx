import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ChatHistory, ChatMessageEntry } from './ChatHistory';

const mockMessages: ChatMessageEntry[] = [
  { id: '1', role: 'user', content: 'hello' },
  { id: '2', role: 'assistant', content: 'hi there' },
  { id: '3', role: 'system', content: 'connected' },
];

describe('ChatHistory', () => {
  it('renders messages in order', () => {
    render(<ChatHistory messages={mockMessages} />);

    expect(screen.getByText('hello')).toBeInTheDocument();
    expect(screen.getByText('hi there')).toBeInTheDocument();
    expect(screen.getByText('connected')).toBeInTheDocument();
  });

  it('renders empty state when no messages', () => {
    render(<ChatHistory messages={[]} />);

    expect(screen.getByText('Awaiting input...')).toBeInTheDocument();
  });

  it('has role="log" for accessibility', () => {
    render(<ChatHistory messages={mockMessages} />);

    expect(screen.getByRole('log')).toBeInTheDocument();
  });

  it('has aria-live="polite"', () => {
    render(<ChatHistory messages={mockMessages} />);

    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
  });

  it('passes isStreaming to last assistant message only', () => {
    const msgs: ChatMessageEntry[] = [
      { id: '1', role: 'user', content: 'hello' },
      { id: '2', role: 'assistant', content: 'streaming...' },
    ];

    render(<ChatHistory messages={msgs} isStreaming />);

    // Last assistant message should have the streaming cursor
    expect(screen.getByText('_')).toBeInTheDocument();
  });

  it('does not stream when last message is from user', () => {
    const msgs: ChatMessageEntry[] = [
      { id: '1', role: 'assistant', content: 'done' },
      { id: '2', role: 'user', content: 'thanks' },
    ];

    render(<ChatHistory messages={msgs} isStreaming />);

    expect(screen.queryByText('_')).not.toBeInTheDocument();
  });

  it('renders with only user messages', () => {
    const msgs: ChatMessageEntry[] = [
      { id: '1', role: 'user', content: 'first' },
      { id: '2', role: 'user', content: 'second' },
    ];

    render(<ChatHistory messages={msgs} />);

    expect(screen.getByText('first')).toBeInTheDocument();
    expect(screen.getByText('second')).toBeInTheDocument();
  });

  it('renders single message without issues', () => {
    render(<ChatHistory messages={[{ id: '1', role: 'user', content: 'solo' }]} />);

    expect(screen.getByText('solo')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<ChatHistory messages={[]} className="custom" />);
    expect(container.firstChild).toHaveClass('eidotter-chat-history', 'custom');
  });

  it('spreads additional HTML attributes', () => {
    const { container } = render(
      <ChatHistory messages={[]} data-testid="history" />
    );
    expect(container.firstChild).toHaveAttribute('data-testid', 'history');
  });

  it('passes custom prefix props to ChatMessage', () => {
    render(
      <ChatHistory
        messages={[{ id: '1', role: 'user', content: 'hi' }]}
        userPrefix="$"
      />
    );

    expect(screen.getByText('$')).toBeInTheDocument();
  });

  describe('following the end', () => {
    const scrollTo = jest.fn();
    const originalScrollTo = Element.prototype.scrollTo;
    const reply = (content: string): ChatMessageEntry => ({ id: '2', role: 'assistant', content });
    const question: ChatMessageEntry = { id: '1', role: 'user', content: 'hello' };

    beforeEach(() => {
      scrollTo.mockClear();
      Element.prototype.scrollTo = scrollTo;
    });
    afterEach(() => {
      Element.prototype.scrollTo = originalScrollTo;
    });

    /** A 100px log with 500px of messages, scrolled to `top`. */
    const scrollLogTo = (top: number) => {
      const log = screen.getByRole('log');
      Object.defineProperty(log, 'scrollHeight', { configurable: true, value: 500 });
      Object.defineProperty(log, 'clientHeight', { configurable: true, value: 100 });
      log.scrollTop = top;
      fireEvent.scroll(log);
    };

    it('follows a streaming reply as it grows', () => {
      const { rerender } = render(<ChatHistory messages={[question, reply('a')]} isStreaming />);
      scrollLogTo(400);
      scrollTo.mockClear();

      rerender(<ChatHistory messages={[question, reply('a b')]} isStreaming />);

      expect(scrollTo).toHaveBeenCalledWith({ top: 500, behavior: 'auto' });
    });

    it('leaves a reader who scrolled up alone, until they are back at the end', () => {
      const { rerender } = render(<ChatHistory messages={[question, reply('a')]} isStreaming />);
      scrollLogTo(400);
      scrollLogTo(200);
      scrollTo.mockClear();

      rerender(<ChatHistory messages={[question, reply('a b')]} isStreaming />);
      rerender(<ChatHistory messages={[question, reply('a b'), { ...reply('c'), id: '3' }]} />);
      expect(scrollTo).not.toHaveBeenCalled();

      scrollLogTo(400);
      rerender(<ChatHistory messages={[question, reply('a b'), { ...reply('c d'), id: '3' }]} />);
      expect(scrollTo).toHaveBeenCalledTimes(1);
    });

    it("returns to the end with the reader's own message", () => {
      const { rerender } = render(<ChatHistory messages={[question, reply('a')]} />);
      scrollLogTo(400);
      scrollLogTo(200);
      scrollTo.mockClear();

      rerender(<ChatHistory messages={[question, reply('a'), { ...question, id: '3' }]} />);

      expect(scrollTo).toHaveBeenCalledWith({ top: 500, behavior: 'smooth' });
    });

    it('does not animate the scroll under reduced motion', () => {
      (window.matchMedia as jest.Mock).mockReturnValueOnce({ matches: true });
      render(<ChatHistory messages={[question]} />);
      expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
    });

    it("still calls the consumer's onScroll", () => {
      const onScroll = jest.fn();
      render(<ChatHistory messages={[question]} onScroll={onScroll} />);
      scrollLogTo(400);
      expect(onScroll).toHaveBeenCalledTimes(1);
    });
  });
});
