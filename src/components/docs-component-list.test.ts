/**
 * README.md and llms.txt name every component directory exported from
 * src/index.ts and state their number. Both drifted: README said 63 and 73,
 * and YolkIntro was in neither.
 */
import { readFileSync } from 'fs';
import { resolve } from 'path';

const ROOT = resolve(__dirname, '../..');
const read = (file: string) => readFileSync(resolve(ROOT, file), 'utf8');

const exported = [
  ...new Set([...read('src/index.ts').matchAll(/from '\.\/components\/([A-Z]\w*)'/g)].map((m) => m[1])),
];

describe.each(['README.md', 'llms.txt'])('%s', (file) => {
  const text = read(file);

  it('names every exported component', () => {
    expect(exported.filter((name) => !new RegExp(`\\b${name}\\b`).test(text))).toEqual([]);
  });

  it('states the number of components', () => {
    const counts = [...text.matchAll(/\b(\d+) components\b/g)].map((m) => Number(m[1]));
    expect(counts.length).toBeGreaterThan(0);
    expect([...new Set(counts)]).toEqual([exported.length]);
  });
});
