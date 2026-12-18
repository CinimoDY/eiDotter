#!/usr/bin/env node
/**
 * `npm run test-a11y`: the accessibility and layout gate over the built
 * Storybook (DMNC-1736). It replaces `@storybook/test-runner`, which
 * Storybook 11 no longer supports.
 *
 * It reads the served Storybook's `index.json`, opens `iframe.html` with
 * Playwright, renders every story entry, reads the story's parameters from
 * the preview and runs four checks per story, in this order:
 *
 *   1. `parameters.noOverflowAt: [widths]`: the page must not scroll sideways
 *      at those viewport widths; with `parameters.noHeaderEndClip` also no
 *      Header end slot may clip its content (DMNC-1617, DMNC-1619).
 *   2. `parameters.stable = { watch, themes?, click? }`: the watched elements
 *      keep their box across the themes and after the click (0.46).
 *   3. axe on `#storybook-root` with the tags wcag2a, wcag2aa, wcag21aa,
 *      honouring `parameters.a11y.disable` and `parameters.a11y.config.rules`.
 *      One JSON line per scanned story goes to `A11Y_REPORT_PATH`.
 *   4. With `A11Y_FAIL_ON_VIOLATION` set, any violation not allowlisted in
 *      `.storybook/a11y-known-failures.json` fails the story (DMNC-1011).
 *
 * Story selection is the old runner's default: every entry that is not
 * `type: "docs"` and carries the `test` tag. Each story is loaded on its own
 * (`iframe.html?id=<id>&viewMode=story`) rather than switched to in a page
 * that showed other stories: a story that embeds another story in a frame
 * leaks that frame's render events into the page, and a switch after it can
 * reload the page. A story that does not render, or whose parameters cannot
 * be read, fails; nothing is skipped silently. The run prints a summary and
 * exits 1 on any failure.
 *
 * `--theme <name>` loads every story under that theme, the way the Storybook
 * toolbar does. The allowlist is the same for every theme. The stability
 * check is skipped then: it switches themes itself, starting from the default.
 *
 * Usage: node scripts/test-a11y.mjs [--url http://127.0.0.1:6007] [--workers 2]
 *        [--only <story id substring>] [--theme <name>]
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { configureAxe, getViolations, injectAxe } from 'axe-playwright';
import { THEME_VARIANTS } from './lib/theme-aliases.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa'];
// Playwright's default page size, which the old runner used too.
const DEFAULT_VIEWPORT = { width: 1280, height: 720 };
const RENDER_TIMEOUT_MS = 30_000;

/** @param {string[]} argv */
export function parseArgs(argv) {
  const args = { url: 'http://127.0.0.1:6007', workers: 2, only: undefined, theme: undefined };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = () => {
      const v = argv[i + 1];
      if (v === undefined) throw new Error(`test-a11y: ${arg} needs a value`);
      i += 1;
      return v;
    };
    if (arg === '--url') args.url = value();
    else if (arg === '--workers') args.workers = Number(value());
    else if (arg === '--only') args.only = value();
    else if (arg === '--theme') args.theme = value();
    else throw new Error(`test-a11y: unknown argument ${arg}`);
  }
  if (!Number.isInteger(args.workers) || args.workers < 1) {
    throw new Error('test-a11y: --workers must be a positive whole number');
  }
  return args;
}

/** Fails on a theme eidotter does not have: its scan would show the bare defaults and prove nothing. */
export function assertTheme(theme) {
  const variants = Object.values(THEME_VARIANTS).flat().map((v) => v.name ?? v);
  if (variants.includes(theme) || existsSync(resolve(root, `src/styles/theme.${theme}.css`))) return;
  throw new Error(`test-a11y: no theme "${theme}"`);
}

/** The address of one story, under `theme` when one is given. */
export function storyUrl(base, storyId, theme) {
  const url = new URL(`iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story`, base).toString();
  return theme ? `${url}&globals=theme:${encodeURIComponent(theme)}` : url;
}

/**
 * The entries the old runner tested: not docs, tagged `test`.
 * @param {{ v: number, entries: Record<string, any> }} index
 */
export function selectStories(index) {
  if (index?.v !== 5 || !index.entries) {
    throw new Error(`test-a11y: unsupported index.json (v ${index?.v}); expected v 5 with entries`);
  }
  const all = Object.values(index.entries);
  return {
    total: all.length,
    docs: all.filter((e) => e.type === 'docs').length,
    untagged: all.filter((e) => e.type !== 'docs' && !e.tags?.includes('test')).map((e) => e.id),
    stories: all.filter((e) => e.type !== 'docs' && e.tags?.includes('test')),
  };
}

/**
 * The CI ratchet (DMNC-1011): a known story may keep its known rule ids; any
 * other violation is fresh and fails.
 * @param {{ id: string }[]} violations
 * @param {string[]} allowedRules
 */
export function freshViolations(violations, allowedRules = []) {
  return violations.filter((v) => !allowedRules.includes(v.id));
}

// The preview's render events, as the old runner listened for them. A story
// is done at `storyFinished`, after the play function and the a11y addon ran.
const DONE_EVENT = 'storyFinished';
const ERROR_EVENTS = [
  'storyErrored',
  'storyThrewException',
  'playFunctionThrewException',
  'unhandledErrorsWhilePlaying',
  'storyMissing',
];

/**
 * Runs in the page before any of its scripts: records the preview's render
 * events from the moment Storybook creates its channel. If Storybook stops
 * creating the channel this way, no event is recorded and every story fails
 * on the render timeout; nothing passes unchecked.
 */
function recordRenderEvents(names) {
  const log = (globalThis.__a11yGateEvents = []);
  let channel;
  Object.defineProperty(globalThis, '__STORYBOOK_ADDONS_CHANNEL__', {
    configurable: true,
    get: () => channel,
    set: (value) => {
      channel = value;
      for (const name of names) {
        value.on(name, (payload) => {
          const first = Array.isArray(payload) ? payload[0] : payload;
          log.push({
            name,
            storyId: typeof first === 'string' ? first : first?.storyId,
            message: typeof first === 'string' ? first : (first?.description ?? first?.message),
          });
        });
      }
    },
  });
}

/** Waits until this story's render finished or any render error. Runs in Node. */
async function waitForRender(page, storyId) {
  const handle = await page.waitForFunction(
    ({ id, done, errors }) => {
      const events = globalThis.__a11yGateEvents ?? [];
      return (
        events.find((e) => errors.includes(e.name) && (e.name !== 'storyMissing' || e.storyId === id)) ??
        events.find((e) => e.name === done && e.storyId === id) ??
        false
      );
    },
    { id: storyId, done: DONE_EVENT, errors: ERROR_EVENTS },
    { timeout: RENDER_TIMEOUT_MS, polling: 50 },
  );
  const event = await handle.jsonValue();
  if (ERROR_EVENTS.includes(event.name)) throw new Error(`${event.name}: ${event.message ?? 'no message'}`);
}

/** Reads the story's parameters from the preview. Runs in the page. */
async function readParameters(storyId) {
  const preview = globalThis.__STORYBOOK_PREVIEW__;
  const load = preview?.storyStore?.loadStory?.bind(preview.storyStore) ?? preview?.loadStory?.bind(preview);
  if (!load) throw new Error('the preview offers no loadStory');
  const story = await load({ storyId });
  if (!story || typeof story.parameters !== 'object' || story.parameters === null) {
    throw new Error('the preview returned no parameters');
  }
  // Functions and DOM nodes cannot cross into Node; the checks need only data.
  const parameters = JSON.parse(JSON.stringify(story.parameters, (_k, v) => (typeof v === 'function' ? undefined : v)));
  return { parameters, pinnedTheme: story.storyGlobals?.theme, appliedTheme: document.documentElement.dataset.theme };
}

/**
 * The four checks, ported from `.storybook/test-runner.ts` (postVisit).
 * Throws on the first failing check; returns the report line otherwise
 * (`null` when the story has `a11y.disable`).
 */
async function checkStory(page, story, parameters, { knownFailures, failOnViolation, theme }) {
  const label = `"${story.title} › ${story.name}"`;

  // 1. Layout guard (DMNC-1617): no sideways scroll at the listed widths.
  const widths = parameters.noOverflowAt;
  if (widths?.length) {
    const original = page.viewportSize();
    try {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForTimeout(100);
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        if (scrollWidth > width) {
          throw new Error(`layout: ${label} scrolls sideways at ${width}px (scrollWidth ${scrollWidth}px)`);
        }
        // `noHeaderEndClip: true`: every Header end slot shows its content
        // whole at these widths (DMNC-1619).
        if (parameters.noHeaderEndClip) {
          const clipped = await page.evaluate(() =>
            Array.from(document.querySelectorAll('.eidotter-header__end')).flatMap((slot) => {
              const box = slot.getBoundingClientRect();
              return Array.from(slot.children)
                .map((child) => child.getBoundingClientRect())
                .filter((r) => r.width > 0 && (r.right > box.right + 0.5 || r.left < box.left - 0.5))
                .map((r) => `${Math.round(r.left)}–${Math.round(r.right)} in ${Math.round(box.left)}–${Math.round(box.right)}`);
            }),
          );
          if (clipped.length) {
            throw new Error(`layout: ${label} clips Header end content at ${width}px (${clipped.join('; ')})`);
          }
        }
      }
    } finally {
      if (original) await page.setViewportSize(original);
    }
  }

  // 2. Stability guard (0.46): watched elements keep their box across the
  // listed themes and after the click. Themes are applied the way the
  // Storybook toolbar does (data-theme on <html> and the wrapper).
  const stable = parameters.stable;
  if (stable?.watch?.length && !theme) {
    const boxes = () =>
      page.evaluate(
        (selectors) =>
          selectors.map((s) => {
            const el = document.querySelector(s);
            if (!el) return `${s}: missing`;
            const r = el.getBoundingClientRect();
            return `${s}: ${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}`;
          }),
        stable.watch,
      );
    const before = await boxes();
    const compare = (what, after) => {
      const moved = after.filter((b, i) => b !== before[i]);
      if (moved.length) {
        throw new Error(`stability: ${label} moved after ${what}: ${moved.join('; ')} (was ${before.join('; ')})`);
      }
    };
    for (const theme of stable.themes ?? []) {
      await page.evaluate((name) => {
        document.querySelectorAll('[data-theme]').forEach((el) => el.setAttribute('data-theme', name));
      }, theme);
      await page.waitForTimeout(150);
      compare(`switching to the ${theme} theme`, await boxes());
    }
    if (stable.click) {
      await page.click(stable.click);
      await page.waitForTimeout(250);
      compare(`clicking ${stable.click}`, await boxes());
    }
  }

  // 3. axe scan.
  const a11y = parameters.a11y;
  if (a11y?.disable) return null;

  await injectAxe(page);
  await configureAxe(page, { rules: a11y?.config?.rules });
  const violations = await getViolations(page, '#storybook-root', {
    runOnly: { type: 'tag', values: AXE_TAGS },
  });
  const slim = violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    description: v.description,
    help: v.help,
    helpUrl: v.helpUrl,
    nodeCount: v.nodes?.length ?? 0,
    sample: v.nodes?.[0]?.target ?? null,
    sampleHtml: v.nodes?.[0]?.html ?? null,
  }));
  const line = {
    id: story.id,
    title: story.title,
    name: story.name,
    status: violations.length === 0 ? 'pass' : 'fail',
    violationCount: violations.length,
    violations: slim,
  };

  // 4. CI gate (DMNC-1011): report-only by default; with
  // A11Y_FAIL_ON_VIOLATION set, a violation not pinned in
  // a11y-known-failures.json fails. Shrink that file as entries get fixed;
  // never grow it without a tracking issue.
  if (failOnViolation && violations.length > 0) {
    const allowedRules = knownFailures[story.id] ?? [];
    const fresh = freshViolations(slim, allowedRules);
    if (fresh.length > 0) {
      const error = new Error(
        `axe: ${fresh.length} new WCAG violation(s) in ${label}: ` +
          fresh.map((v) => `${v.id} (${v.impact})`).join(', ') +
          (allowedRules.length ? ` (allowlisted here: ${allowedRules.join(', ')})` : ''),
      );
      error.reportLine = line;
      throw error;
    }
  }
  return line;
}

async function fetchIndex(url) {
  const indexUrl = new URL('index.json', url).toString();
  let response;
  try {
    response = await fetch(indexUrl);
  } catch (error) {
    throw new Error(`test-a11y: could not reach ${indexUrl}. Is the built Storybook served there? (${error.message})`);
  }
  if (!response.ok) throw new Error(`test-a11y: ${indexUrl} answered ${response.status}`);
  return response.json();
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.theme) assertTheme(args.theme);
  const reportPath = process.env.A11Y_REPORT_PATH ?? 'solutions/best-practices/storybook-a11y-baseline-2026-05-05.json';
  const failOnViolation = Boolean(process.env.A11Y_FAIL_ON_VIOLATION);
  const knownFailures = JSON.parse(readFileSync(resolve(root, '.storybook/a11y-known-failures.json'), 'utf-8'));

  const reportDir = dirname(reportPath);
  if (!existsSync(reportDir)) mkdirSync(reportDir, { recursive: true });
  if (!existsSync(reportPath)) writeFileSync(reportPath, '');

  const selection = selectStories(await fetchIndex(args.url));
  const stories = args.only ? selection.stories.filter((s) => s.id.includes(args.only)) : selection.stories;
  console.log(
    `test-a11y: ${args.url} index.json has ${selection.total} entries: ${selection.stories.length} stories to test, ` +
      `${selection.docs} docs entries (not tested)` +
      (selection.untagged.length ? `, ${selection.untagged.length} stories without the test tag (not tested)` : '') +
      `. ${failOnViolation ? 'Failing on new violations.' : 'Report only (A11Y_FAIL_ON_VIOLATION not set).'}`,
  );
  if (args.theme) {
    console.log(`test-a11y: --theme ${args.theme}`);
  }
  if (args.only) console.log(`test-a11y: --only ${args.only}: ${stories.length} stories`);
  if (stories.length === 0) throw new Error('test-a11y: no stories selected');

  const appendReport = (line) => appendFileSync(reportPath, JSON.stringify(line) + '\n');
  const firstLine = (error) => error.message.split('\n')[0];
  const browser = await chromium.launch();
  const results = [];
  const queue = [...stories];

  const worker = async () => {
    const context = await browser.newContext({ viewport: DEFAULT_VIEWPORT });
    await context.addInitScript(recordRenderEvents, [DONE_EVENT, ...ERROR_EVENTS]);
    let page = await context.newPage();
    try {
      while (queue.length) {
        const story = queue.shift();
        const label = `${story.title} › ${story.name}`;
        try {
          await page.goto(storyUrl(args.url, story.id, args.theme), { waitUntil: 'load' });
          await waitForRender(page, story.id).catch((error) => {
            throw new Error(`render: "${label}" did not render: ${firstLine(error)}`);
          });
          const { parameters, pinnedTheme, appliedTheme } = await page.evaluate(readParameters, story.id).catch((error) => {
            throw new Error(`parameters: could not read the parameters of "${label}": ${firstLine(error)}`);
          });
          // A story may pin its own theme (story-level `globals`).
          if (args.theme && appliedTheme !== (pinnedTheme ?? args.theme)) {
            throw new Error(`theme: "${label}" rendered under "${appliedTheme}", not "${args.theme}"`);
          }
          const line = await checkStory(page, story, parameters, { knownFailures, failOnViolation, theme: args.theme });
          if (line) appendReport(line);
          results.push({ story, ok: true, scanned: Boolean(line) });
        } catch (error) {
          if (error.reportLine) appendReport(error.reportLine);
          results.push({ story, ok: false, scanned: Boolean(error.reportLine), message: error.message });
          console.error(`FAIL ${story.id}\n  ${error.message}`);
          // A failed story can leave the page in any state: the next one gets a new page.
          await page.close().catch(() => {});
          page = await context.newPage();
        }
      }
    } finally {
      await context.close();
    }
  };

  try {
    await Promise.all(Array.from({ length: Math.min(args.workers, queue.length) }, worker));
  } finally {
    await browser.close();
  }

  const failed = results.filter((r) => !r.ok);
  const scanned = results.filter((r) => r.scanned).length;
  const disabled = results.filter((r) => r.ok && !r.scanned).length;
  console.log(
    `\ntest-a11y: ${results.length} of ${stories.length} stories visited; ` +
      `${results.length - failed.length} passed, ${failed.length} failed. ` +
      `axe scanned ${scanned}, a11y.disable ${disabled}. Report: ${reportPath}`,
  );
  if (results.length !== stories.length) {
    console.error(`test-a11y: visited ${results.length} stories, expected ${stories.length}`);
    process.exit(1);
  }
  if (failed.length) {
    console.error('\nFailed stories:');
    for (const r of failed) console.error(`  ${r.story.id}: ${r.message}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message ?? error);
    process.exit(1);
  });
}
