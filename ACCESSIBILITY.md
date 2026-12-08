# Accessibility

eiDotter aims for **WCAG 2.1 Level AA** conformance with documented exceptions. This page is the conformance statement: what we claim, where we know we fall short, and how to report new issues.

> **Status:** Phase 1 audit complete (2026-05-05); all five identified defects remediated and re-verified (2026-05-18). The amber-mono default theme passes contrast at AA for every valid token usage; secondary themes have known gaps documented below.

## Conformance claim

eiDotter v0.22.x targets WCAG 2.1 Level AA. The audit covered:

- **Token color contrast** — every semantic foreground/background pair across all five themes. See [`solutions/best-practices/token-contrast-baseline-2026-05-05.md`](./solutions/best-practices/token-contrast-baseline-2026-05-05.md).
- **Storybook axe-core scan** — 325 stories run against WCAG 2.0 + 2.1 AA tags. See [`solutions/best-practices/storybook-a11y-baseline-2026-05-05.md`](./solutions/best-practices/storybook-a11y-baseline-2026-05-05.md).
- **Keyboard interaction** — every interactive component, both React Aria-backed and hand-rolled. See [`solutions/best-practices/keyboard-audit-2026-05-05.md`](./solutions/best-practices/keyboard-audit-2026-05-05.md).
- **Reduced motion + high contrast** — sampled 10 visually-active components for `prefers-reduced-motion` and `prefers-contrast` overrides. See [`solutions/best-practices/motion-contrast-spot-check-2026-05-05.md`](./solutions/best-practices/motion-contrast-spot-check-2026-05-05.md).

Out of scope for Phase 1, deferred to a follow-up audit:

- Screen-reader output verification (NVDA on Windows, VoiceOver on macOS) — current dev environment is Linux.
- Live high-contrast / reduced-motion verification with browser DevTools forced settings (only static analysis was performed).
- The remaining 27 components beyond the 10-component spot check for high-contrast glow neutralization.

## Known issues

The Phase 1 audit identified five defects. **All five are now fixed** in the remediation follow-up to the Phase 1 baseline. Figures below are verified before → after results from re-running the same axe scan and `scripts/check-contrast.mjs` against the fix.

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
- **Result:** `scripts/check-contrast.mjs` reports `text-primary → background-secondary` at **4.99:1** — passes WCAG AA Body. `amber-mono` was already unaffected.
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
( cd docs && python3 -m http.server 6007 ) &
A11Y_REPORT_PATH=solutions/best-practices/storybook-a11y-baseline-2026-05-05.ndjson \
  npm run test-a11y
```

Without `A11Y_FAIL_ON_VIOLATION`, axe violations are only reported. The scan still
exits 1 when a story does not render, when its parameters cannot be read, or when a
layout or stability guard fails (see below).

## CI regression gate (since 2026-06-10, DMNC-1011)

`build.yml` runs the same axe scan against the built Storybook on every PR with
`A11Y_FAIL_ON_VIOLATION=1`. In that mode, `scripts/test-a11y.mjs` fails any
story with a violation **not** pinned in `.storybook/a11y-known-failures.json`
— the ratchet of pre-existing violations (47 stories, mostly amber-aesthetic
`color-contrast` tensions) being worked off under DMNC-1012. Shrink that file
as entries get fixed; never grow it without a tracking issue.

Run the gate locally:

```bash
npm run build-storybook
( cd docs && python3 -m http.server 6007 ) &
A11Y_FAIL_ON_VIOLATION=1 A11Y_REPORT_PATH=/tmp/a11y-gate.jsonl npm run test-a11y
```

---

*Last audit: 2026-05-05. Next planned audit: when remediation PRs land or at v0.24.0, whichever is sooner.*
