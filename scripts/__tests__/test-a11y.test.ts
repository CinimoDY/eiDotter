import { execFileSync, spawnSync } from 'child_process';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const root = resolve(__dirname, '../..');
const script = resolve(root, 'scripts/test-a11y.mjs');

/** An expression over the script's exports, evaluated in Node (Jest does not load .mjs). */
const evaluate = (expression: string) =>
  execFileSync(process.execPath, ['--input-type=module', '-e', `import * as gate from ${JSON.stringify(script)}; console.log(${expression})`], {
    encoding: 'utf8',
  }).trim();

describe('test-a11y --theme', () => {
  it('asks Storybook for the theme only when one is given', () => {
    const url = "'http://127.0.0.1:6007', 'components-button--primary'";
    expect(evaluate(`gate.storyUrl(${url}, 'dos-86-light')`)).toMatch(/&globals=theme:dos-86-light$/);
    expect(evaluate(`gate.storyUrl(${url})`)).not.toContain('globals');
  });

  it('refuses a theme that does not exist', () => {
    const run = spawnSync(process.execPath, [script, '--theme', 'nope'], { encoding: 'utf8' });
    expect(run.status).not.toBe(0);
    expect(run.stderr + run.stdout).toContain('no theme "nope"');
  });

  it('CI scans every theme of the toolbar', () => {
    const toolbar = [...readFileSync(resolve(root, '.storybook/preview.ts'), 'utf8').matchAll(/\{ value: '([\w-]+)', title:/g)]
      .map((m) => m[1])
      // The default is the build job's own scan; amber-mono is an alias of pure-amber.
      .filter((t) => t !== 'dos-86' && t !== 'amber-mono');
    const matrix = readFileSync(resolve(root, '.github/workflows/build.yml'), 'utf8').match(/theme: \[([^\]]+)\]/);
    expect(matrix?.[1].split(', ').sort()).toEqual(toolbar.sort());
  });
});
