import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CodeBlock } from './CodeBlock';

const code = `@echo off
set SOUND=C:\\SOUND
lh C:\\DOS\\mouse.com
prompt $p$g
echo Ready. This line is long on purpose, so that a narrow window has something to scroll.`;

const meta = {
  id: 'components-codeblock',
  title: 'Content/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],
  parameters: {
    noOverflowAt: [320],
    docs: {
      description: {
        component:
          'Code in a window, with a button that copies it.\n\n' +
          '**Colours.** It brings no highlighter. Pass the coloured code as `children`, and the plain text as `code`: that is what the button copies.\n\n' +
          'Long lines scroll inside the window; `wrap` breaks them.',
      },
    },
  },
  args: { title: 'autoexec.bat', code },
} satisfies Meta<typeof CodeBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Wrapped: Story = { args: { wrap: true } };

export const WithColours: Story = {
  args: {
    title: 'greet.js',
    code: "const name = 'A:'; // the first drive",
    children: (
      <>
        <span style={{ color: 'var(--color-semantic-text-brand)' }}>const</span> name ={' '}
        <span style={{ color: 'var(--color-semantic-text-success)' }}>{"'A:'"}</span>;{' '}
        <span style={{ color: 'var(--color-semantic-text-muted)' }}>{'// the first drive'}</span>
      </>
    ),
  },
};
