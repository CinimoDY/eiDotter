#!/usr/bin/env node
/**
 * Lists where Figma variables and code tokens differ (DMNC-1729).
 *
 * Code side: the built CSS custom properties, `src/styles/tokens.css` plus
 * one `theme.<name>.css` per theme, with `var()` references resolved.
 * Figma side: the committed variable snapshots in `figma-snapshots/variables/`
 * (exported through the desktop bridge; the Variables REST API is
 * Enterprise-only, so the snapshot is the source).
 *
 * Reports, per snapshot:
 *   - value differs      a variable and its token resolve to different values
 *   - missing in code    a Figma variable with no token of that name
 *   - missing in Figma   a token, in a group the file holds, with no variable
 *   - theme without mode a code theme the file has no mode for
 * and, as a note that does not fail the check, colour values that are
 * literals rather than aliases of a library variable.
 *
 * Report only: it changes neither side.
 *
 * Usage:
 *   node scripts/check-figma-tokens.mjs            # table, exit 1 on a difference
 *   node scripts/check-figma-tokens.mjs --json     # machine-readable
 *   node scripts/check-figma-tokens.mjs --styles <dir> --snapshots <dir>
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const arg = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const wantJson = args.includes('--json');
const stylesDir = arg('--styles', join(repoRoot, 'src/styles'));
const snapshotsDir = arg('--snapshots', join(repoRoot, 'figma-snapshots/variables'));

/**
 * Which code theme a Figma mode stands for. A mode that is not listed is
 * compared with the theme of the same name. `null` = the bare `:root`.
 */
const MODE_THEMES = {
  // The Web DS "Default" mode was set up from the bare `:root` (the token
  // defaults before any theme), which is neither pure-amber nor dos-86.
  Default: null,
};

/** Code themes that are aliases or variants of another and need no mode. */
// The CGA themes stay code-only by decision (2026-12-04): Figma carries only
// the themes the sites use.
const THEMES_WITHOUT_OWN_MODE = new Set(['amber-mono', 'cga-amber', 'cga-mode4-p0', 'cga-mode4-p1', 'cga-mode5']);

/**
 * Token groups a semantic file is expected to hold. A code token in one of
 * these groups with no Figma variable is reported; other groups (primitives,
 * shadows, per-platform effect parameters) belong to other files.
 */
const SEMANTIC_GROUPS = [
  'color-semantic-',
  'typography-font-size-',
  'typography-line-height-',
  'typography-font-weight-',
  'typography-font-family-',
  'spacing-',
  'border-radius-',
  'border-width-',
  'duration-',
  'opacity-',
  'z-index-',
  'focus-ring-',
  'effects-',
  'effect-web-',
];

// ---------- code side ----------

function parseDeclarations(block) {
  const out = {};
  for (const match of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) out[match[1]] = match[2].trim();
  return out;
}

function ruleBlocks(source) {
  const blocks = [];
  // Comments first: a description may contain braces or a semicolon.
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) blocks.push({ selector: match[1].trim(), body: match[2] });
  return blocks;
}

function loadRoot() {
  const css = readFileSync(join(stylesDir, 'tokens.css'), 'utf8');
  const out = {};
  for (const { selector, body } of ruleBlocks(css)) {
    if (selector.split(',').some((part) => part.trim() === ':root')) Object.assign(out, parseDeclarations(body));
  }
  return out;
}

function listThemes() {
  return readdirSync(stylesDir)
    .map((file) => file.match(/^theme\.(.+)\.css$/)?.[1])
    .filter(Boolean)
    .sort();
}

function loadTheme(root, theme) {
  if (theme === null) return { ...root };
  const file = join(stylesDir, `theme.${theme}.css`);
  if (!existsSync(file)) return null;
  const out = { ...root };
  const css = readFileSync(file, 'utf8');
  for (const { selector, body } of ruleBlocks(css)) {
    const names = selector.split(',').map((part) => part.trim());
    if (names.includes(`[data-theme="${theme}"]`)) Object.assign(out, parseDeclarations(body));
  }
  return out;
}

function resolve(vars, value, depth = 0) {
  if (depth > 12) return value;
  return value.replace(/var\((--[a-z0-9-]+)(?:\s*,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/gi, (_, name, fallback) => {
    if (vars[name] !== undefined) return resolve(vars, vars[name], depth + 1);
    return fallback !== undefined ? resolve(vars, fallback.trim(), depth + 1) : `var(${name})`;
  });
}

// ---------- names and values ----------

/** `typography/fontSize/text-xs` → `--typography-font-size-text-xs` */
function tokenName(figmaName) {
  return (
    '--' +
    figmaName
      .split('/')
      .map((part) => part.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase())
      .join('-')
  );
}

const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');

function normalizeColor(value) {
  const text = String(value).trim().toLowerCase();
  let match = text.match(/^#([0-9a-f]{3,8})$/);
  if (match) {
    let digits = match[1];
    if (digits.length === 3 || digits.length === 4) digits = [...digits].map((c) => c + c).join('');
    if (digits.length === 6) digits += 'ff';
    return digits.length === 8 ? `#${digits}` : null;
  }
  match = text.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (match) {
    const alpha = match[4] === undefined ? 1 : match[4].endsWith('%') ? parseFloat(match[4]) / 100 : parseFloat(match[4]);
    return `#${hex2(match[1])}${hex2(match[2])}${hex2(match[3])}${hex2(alpha * 255)}`;
  }
  if (text === 'transparent') return '#00000000';
  return null;
}

/**
 * A code value as the number Figma stores: px, ms, or a bare number. A fluid
 * `clamp(min, preferred, max)` reads as its minimum (the fluid body size under
 * dos-86 is `clamp(1rem, …, 1.125rem)`; Figma keeps the 16px floor).
 */
function normalizeNumber(value) {
  const clamp = String(value).trim().match(/^clamp\(\s*([^,]+),[^,]+,[^,]+\)$/);
  if (clamp) return normalizeNumber(clamp[1]);
  const match = String(value).trim().match(/^(-?[\d.]+)(px|rem|ms|s|%)?$/);
  if (!match) return null;
  const n = parseFloat(match[1]);
  switch (match[2]) {
    case 'rem':
      return n * 16;
    case 's':
      return n * 1000;
    default:
      return n;
  }
}

/**
 * Figma names a font as the installed file does, CSS as the `@font-face`
 * does: "JetBrainsMono Nerd Font" is 'JetBrains Mono Nerd Font', and the
 * "Win" build of Perfect DOS VGA 437 is the same face.
 */
const fontKey = (family) => family.toLowerCase().replace(/\s+win$/, '').replace(/\s+/g, '');
const firstFamily = (value) => String(value).split(',')[0].trim().replace(/^['"]|['"]$/g, '');

function compareValue(variable, figmaValue, codeValue) {
  if (variable.type === 'COLOR') {
    const a = normalizeColor(figmaValue);
    const b = normalizeColor(codeValue);
    // One step of 8-bit alpha is rounding (0.8 → 204 or 0.7 → 178/179), not a difference.
    const same =
      a !== null && b !== null && a.slice(0, 7) === b.slice(0, 7) && Math.abs(parseInt(a.slice(7), 16) - parseInt(b.slice(7), 16)) <= 1;
    return { same, figma: a ?? String(figmaValue), code: b ?? String(codeValue) };
  }
  if (variable.type === 'FLOAT') {
    let a = Number(figmaValue);
    const b = normalizeNumber(codeValue);
    // Figma divides a bound opacity by 100, so opacity is stored as percent.
    if (variable.name.startsWith('opacity/')) a = a / 100;
    return { same: b !== null && Math.abs(a - b) < 1e-4, figma: String(a), code: b === null ? String(codeValue) : String(b) };
  }
  const a = firstFamily(figmaValue);
  const b = firstFamily(codeValue);
  return { same: fontKey(a) === fontKey(b), figma: a, code: b };
}

// ---------- compare ----------

function compareSnapshot(snapshot, root, themes) {
  const result = {
    file: snapshot.file,
    capturedAt: snapshot.capturedAt,
    modes: {},
    missingInCode: [],
    missingInFigma: [],
    themesWithoutMode: [],
    literalColours: {},
  };
  const figmaTokens = new Set(snapshot.variables.map((variable) => tokenName(variable.name)));
  const coveredThemes = new Set();

  for (const mode of snapshot.modes) {
    const theme = mode in MODE_THEMES ? MODE_THEMES[mode] : mode;
    const vars = loadTheme(root, theme);
    const entry = { theme: theme ?? ':root', differs: [] };
    result.modes[mode] = entry;
    result.literalColours[mode] = [];
    if (!vars) {
      entry.error = `no theme.${theme}.css for this mode`;
      continue;
    }
    if (theme) coveredThemes.add(theme);
    for (const variable of snapshot.variables) {
      const name = tokenName(variable.name);
      const modeValue = variable.values[mode];
      if (!modeValue) continue;
      if (variable.type === 'COLOR' && !modeValue.alias) result.literalColours[mode].push(variable.name);
      if (vars[name] === undefined) continue;
      const compared = compareValue(variable, modeValue.value, resolve(vars, vars[name]));
      if (!compared.same) entry.differs.push({ name: variable.name, figma: compared.figma, code: compared.code });
    }
  }

  for (const variable of snapshot.variables) {
    if (root[tokenName(variable.name)] === undefined) result.missingInCode.push(variable.name);
  }
  for (const name of Object.keys(root).sort()) {
    const bare = name.slice(2);
    if (SEMANTIC_GROUPS.some((group) => bare.startsWith(group)) && !figmaTokens.has(name)) result.missingInFigma.push(name);
  }
  for (const theme of themes) {
    if (!coveredThemes.has(theme) && !THEMES_WITHOUT_OWN_MODE.has(theme)) result.themesWithoutMode.push(theme);
  }
  return result;
}

function countDifferences(result) {
  return (
    Object.values(result.modes).reduce((sum, mode) => sum + mode.differs.length + (mode.error ? 1 : 0), 0) +
    result.missingInCode.length +
    result.missingInFigma.length +
    result.themesWithoutMode.length
  );
}

function print(result) {
  const line = (text = '') => process.stdout.write(`${text}\n`);
  line(`\n${result.file} (snapshot of ${result.capturedAt})`);
  for (const [mode, entry] of Object.entries(result.modes)) {
    line(`\n  Mode "${mode}" against theme ${entry.theme}: ${entry.error ?? `${entry.differs.length} value(s) differ`}`);
    for (const diff of entry.differs) line(`    ${diff.name}: Figma ${diff.figma}, code ${diff.code}`);
  }
  const list = (title, items) => {
    line(`\n  ${title}: ${items.length}`);
    for (const item of items) line(`    ${item}`);
  };
  list('Figma variables with no code token', result.missingInCode);
  list('Code tokens with no Figma variable', result.missingInFigma);
  list('Code themes with no Figma mode', result.themesWithoutMode);
  line('\n  Note, not counted: colour values that are literals, not aliases of a library variable');
  for (const [mode, names] of Object.entries(result.literalColours)) line(`    ${mode}: ${names.length}`);
}

function main() {
  if (!existsSync(snapshotsDir)) {
    process.stderr.write(`No snapshot directory at ${snapshotsDir}\n`);
    process.exit(2);
  }
  const files = readdirSync(snapshotsDir).filter((file) => file.endsWith('.json')).sort();
  if (files.length === 0) {
    process.stderr.write(`No variable snapshots in ${snapshotsDir}\n`);
    process.exit(2);
  }
  const root = loadRoot();
  const themes = listThemes();
  const results = files.map((file) => compareSnapshot(JSON.parse(readFileSync(join(snapshotsDir, file), 'utf8')), root, themes));
  const total = results.reduce((sum, result) => sum + countDifferences(result), 0);

  if (wantJson) {
    process.stdout.write(`${JSON.stringify({ differences: total, results }, null, 2)}\n`);
  } else {
    results.forEach(print);
    process.stdout.write(`\n${total === 0 ? 'No differences.' : `${total} difference(s).`}\n`);
  }
  process.exit(total === 0 ? 0 : 1);
}

main();
