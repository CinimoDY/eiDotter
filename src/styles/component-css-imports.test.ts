/**
 * Every component stylesheet ships: a `.css` file under src/components that no
 * shipped module imports is missing from `dist/eidotter.css` without any other
 * test noticing. AIText.css was, so its screen-reader prefix was visible on
 * every consumer site. Demo and story stylesheets are Storybook-only.
 */
import { readFileSync, readdirSync, statSync } from 'fs';
import { dirname, join, relative, resolve } from 'path';

const SRC = resolve(__dirname, '..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const files = walk(SRC);
const shipped = files.filter((f) => /\.(tsx?|css)$/.test(f) && !/\.(stories|test)\./.test(f));
const imported = new Set(
  shipped.flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/(?:import|from)\s+['"](\.[^'"]+\.css)['"]/g)].map((m) =>
      resolve(dirname(file), m[1]),
    ),
  ),
);

const componentCss = files.filter(
  (f) => f.startsWith(join(SRC, 'components')) && f.endsWith('.css') && !/\.(demo|stories)\.css$/.test(f),
);

describe('component stylesheets', () => {
  it('finds the component stylesheets', () => {
    expect(componentCss.length).toBeGreaterThan(40);
  });

  it('are all imported by a shipped module', () => {
    expect(componentCss.filter((f) => !imported.has(f)).map((f) => relative(SRC, f))).toEqual([]);
  });
});
