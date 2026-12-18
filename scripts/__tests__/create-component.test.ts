import { readFileSync } from 'fs';
import { resolve } from 'path';
import { componentFiles } from '../create-component';

const tokens = readFileSync(resolve(__dirname, '../../src/styles/tokens.css'), 'utf8');

describe('componentFiles', () => {
  const files = componentFiles('StatusLine', 'one line of status.');

  it('creates component, styles, stories, test and both index files', () => {
    expect(Object.keys(files).sort()).toEqual([
      'StatusLine/components/StatusLine.css',
      'StatusLine/components/StatusLine.stories.tsx',
      'StatusLine/components/StatusLine.test.tsx',
      'StatusLine/components/StatusLine.tsx',
      'StatusLine/components/index.ts',
      'StatusLine/index.ts',
    ]);
  });

  it('uses the eidotter- block class in markup, styles and test', () => {
    for (const file of ['StatusLine.tsx', 'StatusLine.css', 'StatusLine.test.tsx']) {
      expect(files[`StatusLine/components/${file}`]).toContain('eidotter-status-line');
    }
  });

  it('refers only to tokens that exist', () => {
    const used = [...files['StatusLine/components/StatusLine.css'].matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]);
    expect(used.length).toBeGreaterThan(0);
    for (const token of used) expect(tokens).toContain(`${token}:`);
  });

  it('rejects a name that is not PascalCase', () => {
    expect(() => componentFiles('status-line', '')).toThrow('PascalCase');
    expect(() => componentFiles('../Escape', '')).toThrow('PascalCase');
  });
});
