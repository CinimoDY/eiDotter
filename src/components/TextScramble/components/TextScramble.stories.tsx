import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TextScramble } from './TextScramble';

const meta: Meta<typeof TextScramble> = {
  id: 'components-textscramble',
  title: 'Brand and effects/TextScramble',
  component: TextScramble,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['phosphor', 'typed', 'count', 'beam', 'random'],
    },
    speed: {
      control: { type: 'range', min: 10, max: 100, step: 5 },
    },
    delay: {
      control: { type: 'range', min: 0, max: 2000, step: 100 },
    },
    characters: {
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<typeof TextScramble>;

export const Default: Story = {
  args: {
    children: 'SYSTEM ONLINE',
    speed: 40,
  },
};

/** Each cell lights up █ ▓ ▒ ░ and then shows its character, left to right. The default. */
export const Phosphor: Story = {
  args: { children: 'SYSTEM READY. LOADING EIDOTTER...', variant: 'phosphor' },
};

/** The text appears behind the DOS underscore cursor. */
export const Typed: Story = {
  args: { children: 'SYSTEM READY. LOADING EIDOTTER...', variant: 'typed' },
};

/** Each cell counts up through the code page (A, B, C …) to its character. */
export const Count: Story = {
  args: { children: 'SYSTEM READY. LOADING EIDOTTER...', variant: 'count', speed: 35 },
};

/** A reverse-video block runs along the line and leaves the text behind it. */
export const Beam: Story = {
  args: { children: 'SYSTEM READY. LOADING EIDOTTER...', variant: 'beam' },
};

const AllVariantsDemo = () => {
  const [run, setRun] = useState(0);
  return (
    <div style={{ display: 'grid', gap: '12px' }}>
      {(['phosphor', 'typed', 'count', 'beam', 'random'] as const).map((variant) => (
        <div key={variant} style={{ display: 'grid', gridTemplateColumns: '7rem 1fr', gap: '8px' }}>
          <span className="text-dos-text-muted">{variant}</span>
          <TextScramble key={run} variant={variant}>SYSTEM READY. LOADING EIDOTTER...</TextScramble>
        </div>
      ))}
      <button type="button" onClick={() => setRun((r) => r + 1)} style={{ width: 'fit-content', padding: '4px 12px', cursor: 'pointer' }}>
        Replay
      </button>
    </div>
  );
};

/** All five effects with the same text. */
export const AllVariants: Story = {
  render: () => <AllVariantsDemo />,
};

export const SlowReveal: Story = {
  args: {
    children: 'LOADING COMPLETE',
    speed: 80,
  },
};

export const FastScramble: Story = {
  args: {
    children: 'READY',
    speed: 20,
  },
};

/** The effect before 0.63: random glyphs that settle from left to right. `characters` sets the glyphs. */
export const CustomCharacters: Story = {
  args: {
    variant: 'random',
    children: 'ENCRYPTED DATA',
    characters: '01',
    speed: 30,
  },
};

export const WithDelay: Story = {
  args: {
    children: 'DELAYED MESSAGE',
    speed: 40,
    delay: 1000,
  },
};

const DynamicTextDemo = () => {
  const messages = [
    'C:\\> DIR',
    'VOLUME IN DRIVE C IS DOS',
    'DIRECTORY OF C:\\',
    '3 FILE(S)  1,024 BYTES FREE',
  ];
  const [index, setIndex] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <TextScramble speed={30}>
        {messages[index]}
      </TextScramble>
      <button
        onClick={() => setIndex((i) => (i + 1) % messages.length)}
        style={{
          marginTop: '16px',
          padding: '4px 12px',
          cursor: 'pointer',
          width: 'fit-content',
        }}
      >
        Next message
      </button>
    </div>
  );
};

export const DynamicText: Story = {
  render: () => <DynamicTextDemo />,
};
