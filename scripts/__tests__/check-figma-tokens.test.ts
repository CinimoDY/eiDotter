import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const script = join(__dirname, '..', 'check-figma-tokens.mjs');

interface Run {
  status: number;
  report: {
    differences: number;
    results: Array<{
      modes: Record<string, { theme: string; differs: Array<{ name: string; figma: string; code: string }> }>;
      missingInCode: string[];
      missingInFigma: string[];
      themesWithoutMode: string[];
      literalColours: Record<string, string[]>;
    }>;
  };
}

const ROOT_CSS = `:root {
  --color-cga-amber: #FFB000;
  --color-semantic-text-brand: var(--color-cga-amber); /** A note; with a semicolon and a { brace */
  --color-semantic-text-muted: #B87C1A;
  --spacing-1: 4px;
  --typography-font-size-text-base: 1rem;
  --duration-fast: 0.1s;
  --opacity-50: 0.5;
  --effects-overlay: rgba(8, 5, 0, 0.8);
  --typography-font-family-primary: 'Perfect DOS VGA 437', monospace;
}
`;

const PAPER_CSS = `[data-theme="amber-paper"], .theme-amber-paper {
  --color-semantic-text-brand: #020003;
}
`;

const value = (v: string | number, alias?: string) => (alias ? { value: v, alias } : { value: v });

function variable(name: string, type: string, base: string | number, paper: string | number = base, alias?: string) {
  return { name, type, values: { Default: value(base, alias), 'amber-paper': value(paper) } };
}

const MATCHING = [
  variable('color/semantic/text/brand', 'COLOR', '#ffb000', '#020003', 'color/cga/amber'),
  variable('color/semantic/text/muted', 'COLOR', '#b87c1a'),
  variable('spacing/1', 'FLOAT', 4),
  variable('typography/fontSize/text-base', 'FLOAT', 16),
  variable('duration/fast', 'FLOAT', 100),
  variable('opacity/50', 'FLOAT', 50),
  variable('effects/overlay', 'COLOR', '#080500cc'),
  variable('typography/fontFamily/primary', 'STRING', 'Perfect DOS VGA 437'),
];

function run(variables: unknown[], extraThemes: Record<string, string> = {}, paperCss = PAPER_CSS): Run {
  const dir = mkdtempSync(join(tmpdir(), 'figma-tokens-'));
  const styles = join(dir, 'styles');
  const snapshots = join(dir, 'snapshots');
  mkdirSync(styles);
  mkdirSync(snapshots);
  writeFileSync(join(styles, 'tokens.css'), ROOT_CSS);
  writeFileSync(join(styles, 'theme.amber-paper.css'), paperCss);
  for (const [name, css] of Object.entries(extraThemes)) writeFileSync(join(styles, `theme.${name}.css`), css);
  writeFileSync(
    join(snapshots, 'web-ds.json'),
    JSON.stringify({ file: 'Fixture', capturedAt: '2026-01-01', modes: ['Default', 'amber-paper'], variables }),
  );
  const argv = [script, '--json', '--styles', styles, '--snapshots', snapshots];
  try {
    return { status: 0, report: JSON.parse(execFileSync('node', argv, { encoding: 'utf8' })) };
  } catch (error) {
    const failed = error as { status: number; stdout: string };
    return { status: failed.status, report: JSON.parse(failed.stdout) };
  }
}

describe('check-figma-tokens', () => {
  it('passes when every variable matches its token in every mode', () => {
    const { status, report } = run(MATCHING);
    expect(report.differences).toBe(0);
    expect(status).toBe(0);
  });

  it('reads units: rem as 16px, seconds as ms, opacity as percent, rgba as hex', () => {
    const { report } = run(MATCHING);
    expect(report.results[0].modes.Default.differs).toEqual([]);
    expect(report.results[0].modes['amber-paper'].differs).toEqual([]);
  });

  it('reads a fluid clamp() as its minimum (the 16px floor Figma keeps)', () => {
    const fluid = PAPER_CSS.replace(
      '}',
      '  --typography-font-size-text-base: clamp(1rem, 0.9rem + 0.35vw, 1.125rem);\n}',
    );
    const { status, report } = run(MATCHING, {}, fluid);
    expect(report.results[0].modes['amber-paper'].differs).toEqual([]);
    expect(status).toBe(0);
    const off = PAPER_CSS.replace('}', '  --typography-font-size-text-base: clamp(1.125rem, 1rem + 1vw, 1.25rem);\n}');
    expect(run(MATCHING, {}, off).report.results[0].modes['amber-paper'].differs).toEqual([
      { name: 'typography/fontSize/text-base', figma: '16', code: '18' },
    ]);
  });

  it('reports a value that differs, per mode, and exits 1', () => {
    const variables = MATCHING.map((v) => (v.name === 'spacing/1' ? variable('spacing/1', 'FLOAT', 6) : v));
    const { status, report } = run(variables);
    expect(status).toBe(1);
    expect(report.results[0].modes.Default.differs).toEqual([{ name: 'spacing/1', figma: '6', code: '4' }]);
  });

  it('reads the Figma spelling of a font name as the CSS one', () => {
    const variables = MATCHING.map((v) =>
      v.name === 'typography/fontFamily/primary' ? variable(v.name, 'STRING', 'Perfect DOS VGA 437 Win') : v,
    );
    const { report } = run(variables);
    expect(report.results[0].modes.Default.differs).toEqual([]);
  });

  it('compares a mode with the theme of its name', () => {
    const variables = MATCHING.map((v) =>
      v.name === 'color/semantic/text/brand' ? variable(v.name, 'COLOR', '#ffb000', '#ffb000', 'color/cga/amber') : v,
    );
    const { report } = run(variables);
    expect(report.results[0].modes.Default.differs).toEqual([]);
    expect(report.results[0].modes['amber-paper'].differs).toEqual([
      { name: 'color/semantic/text/brand', figma: '#ffb000ff', code: '#020003ff' },
    ]);
  });

  it('reports a Figma variable with no code token', () => {
    const { status, report } = run([...MATCHING, variable('spacing/99', 'FLOAT', 99)]);
    expect(status).toBe(1);
    expect(report.results[0].missingInCode).toEqual(['spacing/99']);
  });

  it('reports a code token with no Figma variable, only in the groups the file holds', () => {
    const { report } = run(MATCHING.filter((v) => v.name !== 'color/semantic/text/muted'));
    // --color-cga-amber is a primitive: not expected in a semantic file.
    expect(report.results[0].missingInFigma).toEqual(['--color-semantic-text-muted']);
  });

  it('reports a code theme the file has no mode for', () => {
    const { status, report } = run(MATCHING, { 'dos-86': '[data-theme="dos-86"] { --spacing-1: 4px; }' });
    expect(status).toBe(1);
    expect(report.results[0].themesWithoutMode).toEqual(['dos-86']);
  });

  it('notes literal colours without counting them', () => {
    const { report } = run(MATCHING);
    expect(report.results[0].literalColours.Default).toEqual(['color/semantic/text/muted', 'effects/overlay']);
    expect(report.differences).toBe(0);
  });
});
