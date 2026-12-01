#!/usr/bin/env node
/**
 * `npm run build-brand`: writes the brand mark's static files from the same
 * drawing the Yolk component renders (src/components/Yolk/components/
 * staticSvg.ts on the shared yolk geometry), so the files and the component
 * cannot drift apart.
 *
 * SVGs need nothing else and are checked for freshness by
 * src/components/Yolk/components/brandAssets.test.ts. PNGs are rasterised
 * with `rsvg-convert` (librsvg) when it is on the PATH and skipped with a
 * message otherwise; they are committed, and CI does not rebuild them.
 */
import { createServer } from 'vite';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'brand');
mkdirSync(out, { recursive: true });

const server = await createServer({ root, configFile: false, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
const written = [];
try {
  const { brandSvgFiles, markSvg, ogImageSvg } = await server.ssrLoadModule('/src/components/Yolk/components/staticSvg.ts');
  for (const [rel, svg] of Object.entries(brandSvgFiles())) {
    if (/<script|\son[a-z]+=|href=/i.test(svg)) throw new Error(`${rel}: script, event handler or link in output`);
    const file = join(root, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, svg);
    written.push(file);
  }

  // App icons from the full drawing; the link preview from its SVG.
  const png = [
    ['eidotter-mark-180.png', markSvg({ size: 180, tier: 'full' }), 180, 180],
    ['eidotter-mark-192.png', markSvg({ size: 192, tier: 'full' }), 192, 192],
    ['eidotter-mark-512.png', markSvg({ size: 512, tier: 'full' }), 512, 512],
    ['eidotter-og-1200x630.png', ogImageSvg(), 1200, 630],
  ];
  let rsvg = true;
  try {
    execFileSync('rsvg-convert', ['--version'], { stdio: 'ignore' });
  } catch {
    rsvg = false;
    console.warn('rsvg-convert not found: PNGs skipped (the committed PNGs stay as they are).');
  }
  if (rsvg) {
    for (const [name, svg, w, h] of png) {
      const buf = execFileSync('rsvg-convert', ['-w', String(w), '-h', String(h), '-f', 'png'], { input: svg });
      const file = join(out, name);
      writeFileSync(file, buf);
      written.push(file);
    }
  }
  for (const file of written) console.log(`${relative(root, file).padEnd(40)} ${statSync(file).size} bytes`);
} finally {
  await server.close();
}
