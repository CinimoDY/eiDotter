import React, { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ChatContainer } from './ChatContainer';
import { ChatMessageEntry } from './ChatHistory';
import { Terminal } from '../../Terminal/components/Terminal';
import { Section } from '../../Accordion';
import { InlineLink } from '../../InlineLink';
import { componentRegistry } from '../../registry';

const meta = {
  id: 'components-chat-chatcontainer',
  title: 'Content/Chat/ChatContainer',
  component: ChatContainer,
  parameters: {
    layout: 'fullscreen',
    backgrounds: {
      default: 'dos',
      values: [{ name: 'dos', value: '#000000' }],
    },
    projectMeta: componentRegistry['ChatContainer'],
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ChatContainer>;

export default meta;
type Story = StoryObj<typeof meta>;

const initialMessages: ChatMessageEntry[] = [
  { id: '1', role: 'system', content: 'ADOS Chat v1.0 — Welcome to the DOS terminal.' },
  { id: '2', role: 'user', content: 'hello' },
  { id: '3', role: 'assistant', content: 'Greetings, user. How may I assist you today?' },
];

export const Default: Story = {
  args: {
    messages: initialMessages,
    onSend: (msg: string) => console.log('Send:', msg),
  },
  decorators: [
    (Story) => (
      <div style={{ height: '400px', padding: '16px' }}>
        <Story />
      </div>
    ),
  ],
};

export const InsideTerminal: Story = {
  render: () => (
    <div style={{ height: '500px', padding: '16px' }}>
      <Terminal title="ADOS Chat">
        <ChatContainer
          messages={initialMessages}
          onSend={(msg) => console.log('Send:', msg)}
          placeholder="Type a command..."
        />
      </Terminal>
    </div>
  ),
};

const FullDemoRender = () => {
  const [messages, setMessages] = useState<ChatMessageEntry[]>(initialMessages);
  const [streaming, setStreaming] = useState(false);

  const handleSend = (text: string) => {
    const userMsg: ChatMessageEntry = {
      id: String(Date.now()),
      role: 'user',
      content: text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMsg: ChatMessageEntry = {
        id: String(Date.now() + 1),
        role: 'assistant',
        content: `Processing "${text}"...\n\nCommand executed successfully.\nReady for next input.`,
      };
      setMessages((prev) => [...prev, aiMsg]);
      setStreaming(false);
    }, 2000);
  };

  return (
    <div style={{ height: '500px', padding: '16px' }}>
      <Terminal title="ADOS Chat v1.0">
        <ChatContainer
          messages={messages}
          onSend={handleSend}
          isStreaming={streaming}
          disabled={streaming}
          placeholder="Enter command..."
        />
      </Terminal>
    </div>
  );
};

export const FullDemo: Story = {
  render: FullDemoRender,
};

export const Empty: Story = {
  render: () => (
    <div style={{ height: '400px', padding: '16px' }}>
      <Terminal title="ADOS Chat">
        <ChatContainer
          messages={[]}
          onSend={(msg) => console.log('Send:', msg)}
          placeholder="Start chatting..."
        />
      </Terminal>
    </div>
  ),
};

const answer = 'CONFIG.SYS loads the drivers, AUTOEXEC.BAT runs after it. Put the mouse driver in AUTOEXEC.BAT: it can be loaded later, and it leaves more memory for games.';

const steps = (
  <Section title="3 steps">
    <ol style={{ margin: 0, paddingLeft: '3ch' }}>
      <li>Searched the manual for "mouse driver"</li>
      <li>Read 2 pages</li>
      <li>Compared the memory that each way uses</li>
    </ol>
  </Section>
);

const sources = (
  <p style={{ margin: '8px 0 0' }}>
    Sources: <InlineLink showGlyph={false} href="#config">CONFIG.SYS</InlineLink>, <InlineLink showGlyph={false} href="#autoexec">AUTOEXEC.BAT</InlineLink>
  </p>
);

/**
 * `below` takes whatever stands under an answer: here its steps, folded in a
 * Section, and its sources. `onStop` shows a button beside the input while the
 * answer runs. Send a message and stop the answer halfway. The field stays
 * usable meanwhile, so the focus is not lost.
 */
export const StepsSourcesAndStop: Story = {
  parameters: { noOverflowAt: [320] },
  args: { messages: [], onSend: () => {} },
  render: function Chat() {
    const [messages, setMessages] = useState<ChatMessageEntry[]>([
      { id: 'q', role: 'user', content: 'Where do I load the mouse driver?' },
      { id: 'a', role: 'assistant', content: answer, below: <>{steps}{sources}</> },
    ]);
    const [length, setLength] = useState<number | null>(null);
    const running = length !== null && length < answer.length;
    useEffect(() => {
      if (!running) return;
      const timer = setTimeout(() => setLength(length + 4), 60);
      return () => clearTimeout(timer);
    }, [running, length]);

    const shown: ChatMessageEntry[] = length === null ? messages : [
      ...messages,
      { id: `a${messages.length}`, role: 'assistant', content: answer.slice(0, length), below: running ? undefined : <>{steps}{sources}</> },
    ];
    const stop = () => {
      setMessages([...messages, { id: `a${messages.length}`, role: 'assistant', content: `${answer.slice(0, length ?? 0)}…`, below: 'Stopped' }]);
      setLength(null);
    };
    return (
      <div style={{ height: '520px', padding: '16px' }}>
        <Terminal title="Help">
          <ChatContainer
            messages={shown}
            isStreaming={running}
            onStop={stop}
            placeholder="Ask about DOS"
            onSend={(content) => {
              setMessages([...shown, { id: `q${shown.length}`, role: 'user', content }]);
              setLength(0);
            }}
          />
        </Terminal>
      </div>
    );
  },
};
