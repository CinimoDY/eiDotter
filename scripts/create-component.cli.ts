/**
 * CLI wrapper for create-component.ts, run with tsx:
 * `npm run create-component <Name> ["what it is"]`.
 */
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { componentFiles } from './create-component';

const COMPONENTS = resolve(dirname(fileURLToPath(import.meta.url)), '../src/components');
const [name, description = 'describe what it is and when to use it.'] = process.argv.slice(2);

try {
  if (!name) throw new Error('usage: npm run create-component <Name> ["what it is"]');
  const files = componentFiles(name, description);
  if (existsSync(resolve(COMPONENTS, name))) throw new Error(`src/components/${name} already exists`);
  for (const [path, content] of Object.entries(files)) {
    const target = resolve(COMPONENTS, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
    console.log(`[create-component] src/components/${path}`);
  }
  console.log(`
Next:
  src/index.ts                export { ${name} } from './components/${name}';
                              export type { ${name}Props } from './components/${name}';
  src/components/registry.ts  ${name}: { origin: 'eidotter', consumers: [] },
  README.md, llms.txt         add ${name} to the component list and raise the count`);
} catch (error) {
  console.error(`[create-component] ${(error as Error).message}`);
  process.exit(1);
}
