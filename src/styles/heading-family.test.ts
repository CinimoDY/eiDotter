/**
 * Heading family guard (DMNC-1643 PR F).
 *
 * Three font-family roles:
 * - `--typography-font-family-heading` (Tailwind `font-dos-heading`): real
 *   headings and display numbers. The DOS face (Perfect DOS VGA 437) in every
 *   DOS theme, the body face under the modern `light`.
 * - `--typography-font-family-display` (Tailwind `font-dos-display`): the brand
 *   and the bitmap face of Terminal and CommandPrompt. The DOS face in every
 *   theme, `light` included.
 * - `--typography-font-family-primary` (Tailwind `font-dos`): every other
 *   component text. The display face too, except where a theme points it at
 *   the body face (dos-86 does: JetBrains Mono everywhere except headings).
 *
 * The rule for "is it a heading", from the one-body-size plan: if it is not an
 * h1 to h6 (or role="heading") and not a display number, it is body text. The
 * DosWindow / DosDialog strip titles are listed on purpose.
 *
 * The test scans component source and dos-utilities.css (stories, tests and
 * MDX excluded) and fails on any use of the two families outside the lists.
 * Entries are `file:line` so a moved or new use needs a deliberate review; a
 * stale entry fails too, so the list stays short and true.
 */
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative, resolve } from 'path';

const SRC = resolve(__dirname, '..');

/** `file:line` (relative to src/) → why the heading family is allowed. */
const ALLOWLIST: Record<string, string> = {
  'styles/dos-utilities.css:41': 'heading: .dos-hero and .dos-h1 to .dos-h5',
  'components/SectionHeading/components/SectionHeading.tsx:46': 'heading: renders an <h3>',
  'components/PageShell/components/PageShell.css:91': 'heading: the page <h1>',
  'components/PageShell/components/PageShell.css:158': 'heading: PageSection <h2>-<h4>',
  'components/YolkNav/components/YolkNav.css:400': 'heading: the landing page <h1>, and the site name it comes from',
  'components/YolkNav/components/YolkNav.css:502': 'heading: the parent site name, in the place of the site name',
  'components/YolkNav/components/YolkPage.css:23': 'heading: the page <h1>',
  'components/DosWindow/components/DosWindow.css:53': 'heading: window strip marker and title (Card, Bench and DosFigure titles too)',
  'components/DosDialog/components/DosDialog.css:112': 'heading: dialog strip marker and <h2> title (Modal, Lightbox, CmdPalette)',
  'components/LegalPage/components/LegalPage.css:58': 'heading: LegalPage hero <h1>',
  'components/LegalPage/components/LegalPage.css:81': 'heading: LegalPage body <h2>',
  'components/TimelinePage/components/TimelinePage.css:87': 'heading: year group <h2>',
  'components/TimelinePage/components/TimelinePage.css:128': 'heading: entry title <h3>',
  'components/Stat/components/Stat.tsx:187': 'display number: the Stat value',
  'components/Gauge/components/Gauge.tsx:198': 'display number: the ring value',
  'components/VitalsStrip/components/VitalsStrip.css:34': 'display number: the tile value',
};

/** The same for the display family. */
const DISPLAY_ALLOWLIST: Record<string, string> = {
  'components/Brand/components/Wordmark.tsx:25': 'brand: the wordmark (BrandLockup composes it)',
  'components/Header/components/Header.css:41': 'brand: the Header brand lockup link',
  'components/Terminal/components/Terminal.css:18': 'Terminal/CommandPrompt bitmap face (legacy pattern)',
  'components/CommandPrompt/components/CommandPrompt.css:3': 'Terminal/CommandPrompt bitmap face (legacy pattern)',
};

const HEADING_FAMILY = /--typography-font-family-heading|font-dos-heading/;
const DISPLAY_FAMILY = /--typography-font-family-display|font-dos-display/;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (entry === '__tests__') continue;
      out.push(...sourceFiles(full));
    } else if (/\.(tsx?|css)$/.test(entry) && !/\.(stories|test)\.(tsx?|css)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

const hits = new Map<string, string>();
const displayHits = new Map<string, string>();
for (const file of [...sourceFiles(join(SRC, 'components')), join(SRC, 'styles', 'dos-utilities.css')]) {
  const rel = relative(SRC, file).split('\\').join('/');
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .forEach((line, i) => {
      // Comments that only mention the family are not uses.
      const code = line.replace(/\/\*.*?\*\/|\/\/.*$/g, '');
      if (HEADING_FAMILY.test(code)) hits.set(`${rel}:${i + 1}`, line.trim());
      if (DISPLAY_FAMILY.test(code)) displayHits.set(`${rel}:${i + 1}`, line.trim());
    });
}

describe('heading family (DMNC-1643 PR F)', () => {
  it('the display family is used only for the brand and the bitmap components', () => {
    expect([...displayHits.keys()].sort()).toEqual(Object.keys(DISPLAY_ALLOWLIST).sort());
  });

  it('is used only on allowlisted heading and display-number lines', () => {
    const unexpected = [...hits]
      .filter(([key]) => !(key in ALLOWLIST))
      .map(([key, line]) => `${key}  ${line}`);
    expect(unexpected).toEqual([]);
  });

  it('has no stale allowlist entries', () => {
    const stale = Object.keys(ALLOWLIST).filter((key) => !hits.has(key));
    expect(stale).toEqual([]);
  });

  it('gives every allowlist entry a reason', () => {
    for (const [key, reason] of Object.entries(ALLOWLIST)) {
      expect(`${key}: ${reason.trim()}`).toMatch(/: (heading|display number)/);
    }
  });

  it('no component CSS declares the display face by name (it must come through a family token)', () => {
    const named = sourceFiles(join(SRC, 'components'))
      .filter((f) => f.endsWith('.css'))
      .flatMap((f) =>
        readFileSync(f, 'utf8')
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .split(/\r?\n/)
          .filter((l) => /font-family:[^;]*Perfect DOS/.test(l))
          .map((l) => `${relative(SRC, f)}  ${l.trim()}`),
      );
    expect(named).toEqual([]);
  });
});
