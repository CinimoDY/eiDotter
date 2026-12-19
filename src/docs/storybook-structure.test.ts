import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { DOS_86 } from '../../.storybook/DOSTheme';
import { GROUPS } from '../../.storybook/groups';

jest.mock('storybook/theming/create', () => ({ create: (v: unknown) => v }));

const root = join(__dirname, '../..');
const read = (file: string) => readFileSync(join(root, file), 'utf8');
const stories = (readdirSync(join(root, 'src'), { recursive: true }) as string[])
  .filter((file) => file.endsWith('.stories.tsx'))
  .map((file) => ({ file, source: read(`src/${file}`) }));
/** The meta's own two lines; an id elsewhere in the file is data. */
const META = /^ {2}id: '([a-z0-9-]+)',\r?\n {2}title: '([^'/]+)\//m;
const names = GROUPS.map((g) => g.name);

describe('Storybook structure', () => {
  it('puts every story in a group of the introduction, under an id that does not follow the title', () => {
    const wrong = stories.filter(({ source }) => !names.includes(source.match(META)?.[2] ?? ''));
    expect(wrong.map((s) => s.file)).toEqual([]);
  });

  it('gives no id twice', () => {
    const ids = stories.map(({ source }) => source.match(META)?.[1]);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it('draws the sidebar in the values dos-86 has', () => {
    const value = (name: string): string => {
      const find = (css: string) => css.match(new RegExp(`^\\s*${name}: ([^;]+);`, 'm'))?.[1];
      const raw = find(read('src/styles/theme.dos-86.css')) ?? find(read('src/styles/tokens.css'))!;
      const ref = raw.match(/^var\((--[a-z0-9-]+)\)$/)?.[1];
      return ref ? value(ref) : raw;
    };
    for (const [name, hex] of Object.entries(DOS_86)) expect([name, value(name)]).toEqual([name, hex]);
  });
});
