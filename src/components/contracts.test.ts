/**
 * Contract tests for the code↔Figma component contracts (DMNC-1459; Button pilot
 * + Badge/Tag/Alert wave 2; health family + its two Figma helper sets, DMNC-1572 U8b).
 * Table-driven over the PILOT_COMPONENTS config.
 *
 * This rides the existing `npm test` CI gate in place of a new workflow step.
 * Three properties are asserted per component:
 *
 * 1. Determinism: regenerating the code contract twice with nothing changed
 *    produces byte-identical output.
 * 2. Freshness: the regenerated code/Figma contracts match the committed
 *    `*.contract.json` files — catches "the component changed but nobody ran
 *    `npm run extract-code-contract`" the same way `tailwind-preset.test.ts`
 *    catches token-generator drift.
 * 3. Parity: the committed contracts, diffed, have exactly the known, reviewed
 *    errors and warnings. Anything new fails the build instead of blending
 *    into the noise. Pins are updated deliberately, never deleted.
 */

import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join, resolve } from 'path';
import {
  extractCodeContract,
  PILOT_COMPONENTS as CODE_COMPONENTS,
} from '../../scripts/contracts/extract-code-contract';
import {
  CODE_ONLY_COMPONENTS,
  extractFigmaContract,
  PILOT_COMPONENTS as FIGMA_COMPONENTS,
} from '../../scripts/contracts/extract-figma-contract';
import { diffContracts } from '../../scripts/contracts/diff-contracts';
import { stableStringify, type ComponentContract } from '../../scripts/contracts/schema';

const ROOT = resolve(__dirname, '../..');

interface Pins {
  /** Known error-level code↔Figma drift (design calls — see IMPLEMENTATION_NOTES / PR body). */
  errors: string[];
  warnings: string[];
}

const PINS: Record<string, Pins> = {
  Button: {
    errors: [],
    warnings: [
      'size: Code "size" defines extra value(s) [small, medium, large] Figma doesn\'t model.',
      'size: Default mismatch for "size": Figma default is "xs", code default is "md".',
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
    ],
  },
  // Snapshot refreshed via the desktop bridge 2026-10-23 (Badge set only, after the
  // 2026-10-22 rename primary→accent, secondary→default): no errors, only the code's extra values.
  Badge: {
    errors: [],
    warnings: [
      'size: Code "size" defines extra value(s) [lg, small, medium] Figma doesn\'t model.',
      'size: Default mismatch for "size": Figma default is "sm", code default is "md".',
      'variant: Code "variant" defines extra value(s) [info, brand, gray, blue, indigo, purple, pink, orange] Figma doesn\'t model.',
      'variant: Default mismatch for "variant": Figma default is "accent", code default is "default".',
    ],
  },
  // Known Figma drift (design follow-up, listed in PR #519): Figma's Tag "variant" axis is a
  // colour scale (primary/success/warning/error/default) while code's `variant` is a fill
  // style (default/outlined/filled). The axes share a name but not a meaning.
  Tag: {
    errors: ['variant: Figma "variant" expects value(s) [primary, success, warning, error] the code cannot render.'],
    warnings: [
      'size: Code "size" defines extra value(s) [lg, small, medium] Figma doesn\'t model.',
      'size: Default mismatch for "size": Figma default is "sm", code default is "md".',
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      'variant: Code "variant" defines extra value(s) [outlined, filled, bare] Figma doesn\'t model.',
      'variant: Default mismatch for "variant": Figma default is "primary", code default is "default".',
    ],
  },
  // DMNC-1864. Figma's Input set models size (sm/md/lg) and state (idle/focus/error/
  // disabled); the code Input has no size prop, shows focus and disabled through
  // React Aria, and selects error with `variant`. A design follow-up, not a code fault.
  Input: {
    errors: [],
    warnings: [
      'size: Figma defines variant axis "size" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      'variant: Code defines variant axis "variant" with no Figma-side equivalent modeled.',
    ],
  },
  // Known Figma drift (design follow-up, listed in PR #519): Figma's Alert "color" has a
  // `primary` value the code cannot render (code's `AlertColor` uses brand/default instead).
  Alert: {
    errors: ['color: Figma "color" expects value(s) [primary] the code cannot render.'],
    warnings: [
      'color: Code "color" defines extra value(s) [brand, default] Figma doesn\'t model.',
      // New in the one-sided-default check: Alert resolves its colour in resolveColor() (from `color`
      // or the deprecated `type`), so the code has no literal default for the extractor to read.
      'color: Figma default for "color" is "primary" but code declares no literal default (computed or absent) — verify they agree.',
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
    ],
  },
  // Health family (DMNC-1572 U8b). No errors: the sets were built from the registry. The
  // Figma set default is the top-left variant of the set grid, so size-default mismatches
  // are layout order, not a design disagreement. Tone/pattern/status have no literal code
  // default because the component derives them (from bands, from tone, or per item).
  Gauge: {
    errors: [],
    warnings: [
      // Figma set default is its first (sm) variant; code renders md by default.
      'size: Default mismatch for "size": Figma default is "sm", code default is "md".',
      // Code derives tone from `bands` when `tone` is not passed.
      'tone: Figma default for "tone" is "neutral" but code declares no literal default (computed or absent) — verify they agree.',
    ],
  },
  Meter: {
    errors: [],
    warnings: [
      // Code derives the fill pattern from tone (tonePatterns) when `pattern` is not passed.
      'pattern: Figma default for "pattern" is "solid" but code declares no literal default (computed or absent) — verify they agree.',
      // Figma set default is its first (xs) variant; code renders sm by default.
      'size: Default mismatch for "size": Figma default is "xs", code default is "sm".',
      // Code derives tone from `bands` when `tone` is not passed.
      'tone: Figma default for "tone" is "info" but code declares no literal default (computed or absent) — verify they agree.',
    ],
  },
  MeterGroup: { errors: [], warnings: [] },
  RangeBar: {
    errors: [],
    warnings: [
      // Per-segment in code; Figma models pattern on the `RangeBar Segment` helper set (RangeBarSegment pin).
      'pattern: Code defines variant axis "pattern" with no Figma-side equivalent modeled.',
      // Figma set default is its first (sm) variant; code renders md by default.
      'size: Default mismatch for "size": Figma default is "sm", code default is "md".',
      // Per-segment in code; Figma models tone on the `RangeBar Segment` helper set (RangeBarSegment pin).
      'tone: Code defines variant axis "tone" with no Figma-side equivalent modeled.',
    ],
  },
  SeriesBars: {
    errors: [],
    warnings: [
      // Code colours each bar from `toneFor` (or the goal), else neutral; no component-level tone default.
      'tone: Figma default for "tone" is "neutral" but code declares no literal default (computed or absent) — verify they agree.',
    ],
  },
  DecayStrip: { errors: [], warnings: [] },
  VitalsStrip: {
    errors: [],
    warnings: [
      // status is per tile (VitalTile.status, `?? 'ok'` inline in the tile loop), not a component default.
      'status: Figma default for "status" is "ok" but code declares no literal default (computed or absent) — verify they agree.',
      // tone is per tile (VitalTile.tone), derived from the tile's bands when absent.
      'tone: Figma default for "tone" is "neutral" but code declares no literal default (computed or absent) — verify they agree.',
    ],
  },
  // Helper contracts: the Figma helper sets model the per-item surface (RangeBarSegment
  // interface, SeriesBarsPoint bars) that code renders inside the parent component.
  RangeBarSegment: {
    errors: [],
    warnings: [
      // orientation is inherited from the parent RangeBar; a segment has no orientation of its own.
      'orientation: Figma defines variant axis "orientation" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      // Code derives a segment's pattern from its tone (tonePatterns) when `pattern` is not passed.
      'pattern: Figma default for "pattern" is "none" but code declares no literal default (computed or absent) — verify they agree.',
      // `tone` is a required segment field in code, so there is no default.
      'tone: Figma default for "tone" is "neutral" but code declares no literal default (computed or absent) — verify they agree.',
    ],
  },
  SeriesBarsBar: {
    errors: [],
    warnings: [
      // A bar's tone comes from the parent's `toneFor` (or goal) thresholds, else neutral; no literal default.
      'tone: Figma default for "tone" is "neutral" but code declares no literal default (computed or absent) — verify they agree.',
    ],
  },
  // Form and flow sets (DMNC-1737). No errors. Figma follows Input: one `state` axis carries
  // focus, error, disabled and the interaction states, so the code's `variant` (default|error)
  // is the Figma `state=error` value, not an axis of its own.
  Textarea: {
    errors: [],
    warnings: [
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      // Empty (placeholder) or filled; in code that is the field value.
      'value: Figma defines variant axis "value" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
    ],
  },
  NumberInput: {
    errors: [],
    warnings: [
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
    ],
  },
  DateInput: {
    errors: [],
    warnings: [
      // state also has `open` (the calendar popover).
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      'value: Figma defines variant axis "value" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      'variant: Code defines variant axis "variant" with no Figma-side equivalent modeled.',
    ],
  },
  Slider: {
    errors: [],
    warnings: [
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      // One thumb or two: in code, a number or a [start, end] value.
      'type: Figma defines variant axis "type" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
      'variant: Code defines variant axis "variant" with no Figma-side equivalent modeled.',
    ],
  },
  Dropzone: {
    errors: [],
    warnings: [
      // idle, hover, drop, focus, loading, error, disabled: boolean props and internal state in code.
      'state: Figma defines variant axis "state" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
    ],
  },
  Stepper: {
    errors: [],
    warnings: [
      // compact is the horizontal Stepper below 480px container width (a container query in code).
      'layout: Figma defines variant axis "layout" with no code-side variant equivalent — verify code covers it some other way (prop, CSS state, etc).',
    ],
  },
};

function readText(relativePath: string): string {
  return readFileSync(resolve(ROOT, relativePath), 'utf-8');
}

function readJson(relativePath: string): unknown {
  return JSON.parse(readText(relativePath));
}

const CODE_ONLY = Object.keys(CODE_ONLY_COMPONENTS).sort();
const PAIRED = CODE_COMPONENTS.filter((c) => !(c.component in CODE_ONLY_COMPONENTS));

describe('contract registration', () => {
  it('every code-contract component has a Figma target and a parity pin, or is declared code-only', () => {
    const code = CODE_COMPONENTS.map((c) => c.component).sort();
    const paired = PAIRED.map((c) => c.component).sort();
    expect([...paired, ...CODE_ONLY].sort()).toEqual(code);
    expect(FIGMA_COMPONENTS.map((c) => c.component).sort()).toEqual(paired);
    expect(Object.keys(PINS).sort()).toEqual(paired);
  });

  it('every code-only entry has a code contract and a reason', () => {
    for (const name of CODE_ONLY) {
      expect([name, CODE_COMPONENTS.some((c) => c.component === name)]).toEqual([name, true]);
      expect([name, CODE_ONLY_COMPONENTS[name].trim().length > 0]).toEqual([name, true]);
    }
  });
});

// DMNC-1864 A2: a prop that changes without its contract must fail the freshness
// test. Each case edits a copy of the source and expects a different contract.
describe('contracts catch a change made without regenerating them', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'eidotter-contract-'));
  afterAll(() => rmSync(tmp, { recursive: true, force: true }));
  copyFileSync(resolve(ROOT, 'tsconfig.json'), join(tmp, 'tsconfig.json'));

  const changed = (component: string, edit: (source: string) => string) => {
    const config = CODE_COMPONENTS.find((c) => c.component === component)!;
    const source = readText(config.sourcePath);
    const edited = edit(source);
    expect(edited).not.toBe(source);
    mkdirSync(dirname(join(tmp, config.sourcePath)), { recursive: true });
    writeFileSync(join(tmp, config.sourcePath), edited);
    return stableStringify(extractCodeContract(config, tmp)) !== readText(config.outputPath);
  };

  it.each([
    ['Badge', 'a new variant value', (s: string) => s.replace(/^(const variantClasses[^{]*\{\n)/m, "$1  neon: 'eidotter-badge--neon',\n")],
    ['Input', 'a new optional prop', (s: string) => s.replace('  isRequired?: boolean;', '  isRequired?: boolean;\n  hint?: string;')],
    ['Input', 'a prop that becomes required', (s: string) => s.replace('  label?: string;', '  label: string;')],
    ['FeedbackForm', 'a changed callback type', (s: string) => s.replace('Promise<string>;', 'Promise<void>;')],
    ['FeedbackForm', 'a removed required callback', (s: string) => s.replace(/^ {2}onSend: .*\n/m, '')],
    ['FeedbackForm', 'a changed default', (s: string) => s.replace('defaultOpen = false', 'defaultOpen = true')],
  ])('%s: %s', (component, _what, edit) => {
    expect(changed(component, edit)).toBe(true);
  });
});

describe.each(
  CODE_COMPONENTS.filter((c) => c.component in CODE_ONLY_COMPONENTS).map((c) => [c.component, c] as const),
)('%s code-only contract', (name, codeConfig) => {
  it('code contract: regenerating twice produces byte-identical output', () => {
    const first = stableStringify(extractCodeContract(codeConfig));
    const second = stableStringify(extractCodeContract(codeConfig));
    expect(second).toBe(first);
  });

  it(`code contract: matches the committed JSON (run \`npm run extract-code-contract\` if this fails)`, () => {
    expect(stableStringify(extractCodeContract(codeConfig))).toBe(readText(codeConfig.outputPath));
  });

  it('the Figma snapshot has no component set of this name (if it does, add a Figma target and a pin)', () => {
    const snapshot = readJson('figma-snapshots/web-ds.json');
    expect(() =>
      extractFigmaContract({ component: name, figmaNodeName: name, outputPath: 'unused' }, snapshot),
    ).toThrow(/No COMPONENT_SET named/);
  });
});

describe.each(PAIRED.map((c) => [c.component, c] as const))('%s contract', (name, codeConfig) => {
  const figmaTarget = FIGMA_COMPONENTS.find((c) => c.component === name)!;

  it('code contract: regenerating twice produces byte-identical output', () => {
    const first = stableStringify(extractCodeContract(codeConfig));
    const second = stableStringify(extractCodeContract(codeConfig));
    expect(second).toBe(first);
  });

  it(`code contract: matches the committed JSON (run \`npm run extract-code-contract\` if this fails)`, () => {
    const regenerated = stableStringify(extractCodeContract(codeConfig));
    expect(regenerated).toBe(readText(codeConfig.outputPath));
  });

  it(`figma contract: matches the committed JSON (run \`npm run extract-figma-contract\` if this fails)`, () => {
    const snapshot = readJson('figma-snapshots/web-ds.json');
    const regenerated = stableStringify(extractFigmaContract(figmaTarget, snapshot));
    expect(regenerated).toBe(readText(figmaTarget.outputPath));
  });

  const diff = () =>
    diffContracts(
      readJson(codeConfig.outputPath) as ComponentContract,
      readJson(figmaTarget.outputPath) as ComponentContract,
    );
  const fmt = (severity: 'error' | 'warning') =>
    diff()
      .violations.filter((v) => v.severity === severity)
      .map((v) => `${v.axis}: ${v.message}`)
      .sort();

  // Pins the current, reviewed findings so a *new* one fails the build
  // instead of blending into the noise (the "rotted contract" trap).
  it('parity: has exactly the known, accepted errors', () => {
    expect(fmt('error')).toEqual([...PINS[name].errors].sort());
  });

  it('parity: has exactly the known, accepted warnings', () => {
    expect(fmt('warning')).toEqual([...PINS[name].warnings].sort());
  });
});
