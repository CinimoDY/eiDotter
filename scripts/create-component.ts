/**
 * The files of a new component, in the pattern of the current ones (V.37:
 * Tailwind utilities through `cn()`, a CSS file on tokens, stories, tests).
 * The CLI is create-component.cli.ts.
 */

/** @returns relative path under src/components -> file content */
export function componentFiles(name: string, description: string): Record<string, string> {
  if (!/^[A-Z][a-zA-Z0-9]*$/.test(name)) {
    throw new Error(`"${name}" is not a PascalCase component name, e.g. StatusLine`);
  }
  const block = `eidotter-${name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;

  return {
    [`${name}/index.ts`]: `export { ${name} } from './components';
export type { ${name}Props } from './components';
`,
    [`${name}/components/index.ts`]: `export { ${name} } from './${name}';
export type { ${name}Props } from './${name}';
`,
    [`${name}/components/${name}.tsx`]: `import React from 'react';
import { cn } from '../../../utils/cn';
import './${name}.css';

export interface ${name}Props extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/** ${name}: ${description} */
export const ${name}: React.FC<${name}Props> = ({ children, className, ...props }) => (
  <div className={cn('${block} font-dos text-dos-text-base', className)} {...props}>
    {children}
  </div>
);

${name}.displayName = '${name}';
`,
    [`${name}/components/${name}.css`]: `/* ${name}: what Tailwind utilities cannot express, on eiDotter tokens. */

.${block} {
  color: var(--color-semantic-text-primary);
}
`,
    [`${name}/components/${name}.stories.tsx`]: `import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentRegistry } from '@/components/registry';
import { ${name} } from './${name}';

const meta = {
  id: 'components-${name.toLowerCase()}',
  title: 'Content/${name}', // the sidebar group, from .storybook/groups.ts
  component: ${name},
  parameters: {
    layout: 'padded',
    projectMeta: componentRegistry['${name}'],
  },
  tags: ['autodocs'],
} satisfies Meta<typeof ${name}>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { children: '${name}' },
};
`,
    [`${name}/components/${name}.test.tsx`]: `import React from 'react';
import { render, screen } from '@testing-library/react';
import { ${name} } from './${name}';

describe('${name}', () => {
  it('renders its children', () => {
    render(<${name}>content</${name}>);
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('keeps the block class next to a custom className', () => {
    const { container } = render(<${name} className="custom" />);
    expect(container.firstChild).toHaveClass('${block}', 'custom');
  });
});
`,
  };
}
