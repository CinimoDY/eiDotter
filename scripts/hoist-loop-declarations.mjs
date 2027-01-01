#!/usr/bin/env node
/**
 * Take declarations out of top-level loop headers in dist/index.es.js (post-build).
 *
 * The minifier joins `var a = …; while (test) …` into `for (var a = …; test;) …`.
 * esbuild 0.25, which Vite 6 uses, misses names declared there when it renames
 * locals, and can give a local one of them. In 0.68.0 a local in Select took the
 * name of a context, and every page with a Select stayed blank. A loop means the
 * same with its `var` in front of it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseAst } from 'vite';

const file = resolve(import.meta.dirname, '../dist/index.es.js');
let code = readFileSync(file, 'utf-8');
const loops = parseAst(code).body.filter((node) => node.type === 'ForStatement' && node.init?.type === 'VariableDeclaration' && node.init.kind === 'var');
// From the end, so the places of the others stay true.
for (const { start, init } of loops.reverse()) {
  const declaration = code.slice(init.start, init.end).replace(/;$/, '');
  code = `${code.slice(0, start)}${declaration};\n${code.slice(start, init.start)}${code.slice(init.start + declaration.length)}`;
}
writeFileSync(file, code);
console.log(`hoist-loop-declarations: ${loops.length} top-level loop(s) rewritten`);
