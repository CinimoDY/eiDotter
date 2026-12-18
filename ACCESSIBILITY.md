# Accessibility

eiDotter aims for **WCAG 2.1 Level AA** conformance with documented exceptions. This page is the conformance statement: what we claim, where we know we fall short, and how to report new issues.

> **Status:** every Storybook story is checked by axe-core in CI, in all nine themes, on every pull request (since 0.54.0; the default theme only since June 2026). The manual audit of 2026-05-05 is the last one done by hand; its five findings are fixed.

## Conformance claim

eiDotter targets WCAG 2.1 Level AA. What backs that up:

- **axe-core scan, automated** (WCAG 2.0 and 2.1, A and AA tags): every story in `dos-86` (the default), `pure-amber`, `amber-paper`, `dos-86-light`, `light`, `cga-amber`, `cga-mode4-p0`, `cga-mode4-p1` and `cga-mode5`. The known exceptions are listed below.
- **Token and component contrast tests, automated:** `src/styles/tokens.test.ts` and `src/styles/component-contrast.test.ts` compute the ratios of the colour pairs the components draw, per theme.
- **Keyboard interaction, by hand (2026-05-05):** every interactive component of that time. See [`solutions/best-practices/keyboard-audit-2026-05-05.md`](./solutions/best-practices/keyboard-audit-2026-05-05.md). Components added since have keyboard tests but no separate audit.
- **Reduced motion and high contrast, by hand (2026-05-05):** 10 visually active components. See [`solutions/best-practices/motion-contrast-spot-check-2026-05-05.md`](./solutions/best-practices/motion-contrast-spot-check-2026-05-05.md).

The baselines of that audit are kept for comparison: [token contrast](./solutions/best-practices/token-contrast-baseline-2026-05-05.md) and [axe scan](./solutions/best-practices/storybook-a11y-baseline-2026-05-05.md).

An automated scan finds only part of all accessibility problems. Not covered so far:

- Screen-reader output verification (NVDA on Windows, VoiceOver on macOS).
- Live high-contrast / reduced-motion verification with browser DevTools forced settings (only static analysis was performed).
- High-contrast glow neutralization in the components beyond the 10 of the spot check.

## Known exceptions

Eight stories are pinned in `.storybook/a11y-known-failures.json`. No others
fail, in any theme.

- **Pending and disabled states** are dimmed below 4.5:1 on purpose: `ChecklistRow` and `LedgerRow` with `pending`, `CommandPrompt` with `disabled`. WCAG 1.4.3 exempts disabled controls; a pending row is our own choice.
- **The `ei` in the wordmark** (four `Brand/Lockup` stories) is dimmer than 4.5:1 in the dark amber themes. WCAG 1.4.3 exempts logotypes.
- **A `Tag` that is both a button and closeable** nests its close button inside the tag's button role (axe `nested-interactive`), in every theme.

## Findings of the 2026-05-05 audit

The audit identified five defects. **All five are now fixed** in the remediation follow-up to the Phase 1 baseline. Figures below are verified before → after results from re-running the same axe scan and `scripts/check-contrast.mjs` against the fix.

### 1. `<Icon>` `aria-prohibited-attr` — ✅ Fixed

The `Icon` wrapper (`src/components/Icon/components/Icon.tsx`) rendered `<span aria-label="...">` without an explicit role. ARIA 1.2 prohibits `aria-label` on the implicit `generic` role.

- **Fix:** `<Icon role>` now defaults to `'img'` (still accepts `'button'` for interactive icons), so the accessible name is valid.
- **Result:** axe `aria-prohibited-attr` **67 → 1** across the story suite — every `Icon`-originated instance resolved.
- **Known straggler (separate follow-up):** the one remaining `aria-prohibited-attr` is in `Brand/Lockup` → `Wordmark` (`<span class="eidotter-wordmark" aria-label>` with `aria-hidden` children) — same root pattern, different component, out of scope here. Tracked for a later pass.

### 2. `<Tag>` `aria-allowed-attr` when selectable — ✅ Fixed

A selectable `<Tag>` rendered `<span role="button" aria-selected="true">`. `aria-selected` is not allowed on `button`.

- **Fix:** selectable/interactive `<Tag>` now uses `aria-pressed` (correct toggle-button semantic); non-interactive tags drop the attribute.
- **Result:** axe `aria-allowed-attr` **2 → 0**.

### 3. `<ChatHistory>` `scrollable-region-focusable` — ✅ Fixed

The chat log container scrolled but had no `tabindex="0"`.

- **Fix:** `tabIndex={0}` added to both the empty and populated `role="log"` containers.
- **Result:** axe `scrollable-region-focusable` **1 → 0**.

### 4. `<LegalPage>` link styling inside body prose — ✅ Fixed

Inline links in `LegalPage` body prose relied on color alone (WCAG 2.1 SC 1.4.1).

- **Fix:** body-prose links are underlined by default; attribution lines use the `text-muted` semantic token instead of `opacity: 0.6`.
- **Result:** axe `link-in-text-block` **1 → 0**.

### 5. `cga-amber` theme contrast on `background-secondary` — ✅ Fixed

In `cga-amber`, `text-primary` (`#adaaa5`) on `background-secondary` was **3.07:1** — failed AA Body.

- **Fix:** `cga.darkGray` (the `background-secondary` source token) darkened `#5A5852` → `#3A3935`.
- **Result:** `scripts/check-contrast.mjs` reports `text-primary → background-secondary` at **4.99:1** — passes WCAG AA Body. `pure-amber` (then `amber-mono`) was already unaffected. In 0.54.0 the theme's `text-muted` went from `#AA5500` (2.20:1 here) to `#D39E69` (4.88:1).
- **Mode 4 / Mode 5 themes** define `text-muted` as an `rgba(...)` value; effective contrast depends on the underlying background and was not computed automatically. Treat `text-muted` as decoration in those themes pending a follow-up fix.

### Disabled tokens — exempt by WCAG

`text-disabled` and `border-disabled` resolve to colors below 4.5:1 on every theme. **WCAG 2.1 SC 1.4.3 explicitly exempts inactive UI components** from contrast minimums — disabled is a deliberate signal of unavailability. We document this for transparency.

## Testing your integration

- **Run axe-core in Storybook:** serve a built Storybook and run [`scripts/test-a11y.mjs`](./scripts/test-a11y.mjs) (`npm run test-a11y`, or `node scripts/test-a11y.mjs --url <your-storybook-url>`). It opens every story with Playwright and runs `axe-playwright` against the `wcag2a`, `wcag2aa`, `wcag21aa` tags. It does not use `@storybook/test-runner`, which Storybook 11 no longer supports (DMNC-1736).
- **Run the contrast check on your tokens:** if you've extended or overridden eiDotter tokens, run `node scripts/check-contrast.mjs` to inspect your derived theme. Adapt the FG/BG token lists in that script if you've added new semantic tokens.
- **Honor user preferences:** every animated component respects `prefers-reduced-motion` (with a global fallback in [`src/styles/accessibility.css`](./src/styles/accessibility.css)) and most respect `prefers-contrast: more`. Don't override either.
- **Keyboard-only walkthrough:** every interactive component supports keyboard activation via React Aria primitives, native semantic elements, or documented Enter+Space patterns (see [`solutions/best-practices/keyboard-audit-2026-05-05.md`](./solutions/best-practices/keyboard-audit-2026-05-05.md)).

## Reporting issues

- **GitHub:** [Open an issue](https://github.com/CinimoDY/eiDotter/issues/new). Title format: `a11y: <short description>`. Include component, browser, AT (if any), and reduced-motion/high-contrast state.
- **Linear (internal):** project "eiDotter".

We treat new accessibility regressions on par with breaking-change regressions: they block a release.

## Re-running the audit

```bash
# Token contrast
node scripts/check-contrast.mjs                        # human-readable
node scripts/check-contrast.mjs --json                 # machine-readable

# Storybook axe scan
npm run build-storybook
npx vite preview --outDir docs --port 6007 --strictPort --host 127.0.0.1 &
A11Y_REPORT_PATH=solutions/best-practices/storybook-a11y-baseline-2026-05-05.ndjson \
  npm run test-a11y
```

Without `A11Y_FAIL_ON_VIOLATION`, axe violations are only reported. The scan still
exits 1 when a story does not render, when its parameters cannot be read, or when a
layout or stability guard fails (see below).

## CI regression gate

`build.yml` scans the built Storybook on every pull request with
`A11Y_FAIL_ON_VIOLATION=1`: the `build` job in the default theme, the
`a11y-themes` jobs in the eight others. A story fails with any violation that
is **not** in `.storybook/a11y-known-failures.json`. That list is the same for
every theme; shrink it as entries get fixed and never grow it without a
tracking issue.

Run the gate locally:

```bash
npm run build-storybook
npx vite preview --outDir docs --port 6007 --strictPort --host 127.0.0.1 &
A11Y_FAIL_ON_VIOLATION=1 A11Y_REPORT_PATH=/tmp/a11y-gate.jsonl npm run test-a11y
A11Y_FAIL_ON_VIOLATION=1 npm run test-a11y -- --theme light      # another theme
```

---

*Last audit by hand: 2026-05-05. This page describes 0.54.0.*
