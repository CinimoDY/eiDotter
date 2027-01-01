# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

eiDotter is a DOS-themed React component library built with TypeScript. It provides authentic DOS/CGA terminal aesthetics for modern web applications. This is the shared design system foundation for the Timeline OS / Lifelin ecosystem.

## Commands

```bash
# Development
npm run dev                         # Start Vite dev server
npm run storybook                   # Launch Storybook on port 6006

# Testing
npm run test                        # Run Jest test suite
npm run test -- --watch             # Run tests in watch mode
npm run test -- --testPathPatterns="Button"  # Run tests matching pattern

# Build
npm run build                       # TypeScript + Vite production build
npm run build-storybook             # Build static Storybook to /docs, then fail if the output carries machine paths or environment (DMNC-1652)

# Yolk tokens: open a pull request with new defaults, and only those (values from the Storybook page Foundations/Yolk Tokens)
npm run tune-yolk -- size=48 flow=0.4   # add --dry-run to see the change first

# Linting
npm run lint                        # ESLint with TypeScript

# Component scaffolding
npm run create-component <Name>     # Generate component + stories + tests

# Figma sync (requires FIGMA_ACCESS_TOKEN, FIGMA_FILE_KEY in .env)
npm run sync-to-figma               # Push components to Figma
```

## Architecture

### Component Structure
```
src/components/ComponentName/
├── components/
│   ├── ComponentName.tsx           # Main component with JSDoc props
│   ├── ComponentName.stories.tsx   # Storybook stories
│   ├── ComponentName.test.tsx      # Jest + React Testing Library
│   ├── ComponentName.css           # BEM-style CSS using tokens
│   └── index.ts                    # Re-exports
└── index.ts                        # Public API
```

### Design Token Pipeline
Source files in `src/tokens/` (`base.tokens.json`, `theme.*.tokens.json`) → Style Dictionary v5 (DTCG format) → `src/styles/tokens.css`

**Do not edit `tokens.css` directly** — modify the JSON sources and rebuild.

**Terminal target (DMNC-1643):** `src/tokens/terminal.tokens.json` (roles and the 16 ANSI slots, references into `color.cga.*`) is resolved once per DOS theme by the `terminal` platform in `style-dictionary.config.mjs` into `dist/terminal/<theme>.json` (`{ name, roles, ansi, effects }`, exported as `eidotter/terminal/*`). It is not part of `tokens.css`, the Tailwind preset or the Swift package. `dist` is gitignored and emptied by `vite build`, so `npm run build` ends with `build-terminal`. Themes with a full 16-colour palette get a file (dos-86, cga-amber, cga-mode4-p0/p1); the monochrome `pure-amber` (formerly `amber-mono`; the alias gets no file of its own) and `amber-paper` and the modern `light` are listed in `NON_TERMINAL_THEMES` and get none. A new DOS theme gets a terminal file by being added to the `themes` list. Application files (Windows Terminal, iTerm2, Ghostty, Claude Code) are generated in the DOS-86 terminal theme's repo, not here. See `guidelines/terminal-target.md`.

### CGA Color Palette
The 16-color authentic CGA palette lives in `src/tokens/base.tokens.json`. Use CSS variables:
- `--color-cga-black` through `--color-cga-white`
- `--color-background-primary`, `--color-text-accent` (semantic tokens)

### Path Alias
`@` maps to `./src` in both Vite and TypeScript.

## Component Patterns

### New pattern: React Aria + Tailwind-first (V.37)

Components migrating to V.37 use React Aria primitives + Tailwind utilities + CSS for phosphor effects:

```tsx
import { Button as AriaButton } from 'react-aria-components';
import { cn } from '../../../utils/cn';
import './Button.css'; // phosphor glow effects only

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', ...props }) => (
  <AriaButton
    className={cn(
      'inline-flex items-center justify-center border-2 font-dos',
      sizeClasses[size],
      variantClasses[variant], // e.g. 'eidotter-btn--primary'
      props.className,
    )}
    {...props}
  />
);
```

- React Aria handles keyboard/press/focus/ARIA automatically
- `cn()` from `src/utils/cn.ts` merges Tailwind classes with conflict resolution
- CSS file contains only phosphor glow effects (box-shadow, keyframes) that Tailwind can't express
- Variant CSS classes prefixed `eidotter-[component]--*` to avoid consumer collisions
- Each component also emits a stable `eidotter-[component]` **block** class (e.g. `eidotter-btn`, `eidotter-badge`, `eidotter-tag`) as a variant-agnostic consumer hook. **Consumer override gotcha (DMNC-1112):** target the block class `.eidotter-btn` (or the element / a specific `eidotter-btn--*` variant) — **`.eidotter-button` is not a real class** and never was; CSS written against it silently no-ops.
- Backward-compatible prop aliases (small→sm, medium→md, large→lg)

### Legacy pattern: BEM CSS (Terminal, CommandPrompt only)

Terminal and CommandPrompt still use BEM class names (they use px-based bitmap font sizing that doesn't fit Tailwind's rem system). All other eidotter-specific components have been migrated to the V.37 pattern with `eidotter-*` prefixed CSS classes.

## Testing

Jest configured with:
- `jsdom` environment
- CSS modules mocked via `identity-obj-proxy`
- 80% coverage threshold enforced
- Test files: `*.test.tsx` or `__tests__/` directories

## Token Quick Reference

Use semantic tokens for all styling. See `docs/TOKENS.md` for complete reference.

| Purpose | CSS Variable | Tailwind |
|---------|--------------|----------|
| Page background | `var(--color-semantic-background-primary)` | `bg-dos-bg-primary` |
| Card/surface bg | `var(--color-semantic-background-secondary)` | `bg-dos-bg-secondary` |
| Accent bg | `var(--color-semantic-background-accent)` | `bg-dos-bg-accent` |
| Body text | `var(--color-semantic-text-primary)` | `text-dos-text-primary` |
| Secondary text (visible, de-emphasised on dark bg) | `var(--color-semantic-text-secondary)` | `text-dos-text-secondary` |
| Text on the accent fill (`background-accent`; amber in most themes, blue in cga-amber) | `var(--color-semantic-text-on-accent)` | `text-dos-text-on-accent` |
| Near-black text on a light surface, no fill (e.g. Nav modern); near-black in every theme | `var(--color-semantic-text-on-light)` | `text-dos-text-on-light` |
| Text on the brand-amber fill (on-brand = brand fill; on-accent = accent fill; identical under amber-mono, different in cga-amber) | `var(--color-semantic-text-on-brand)` | `text-dos-text-on-brand` |
| Accent text | `var(--color-semantic-text-accent)` | `text-dos-text-accent` |
| Muted text | `var(--color-semantic-text-muted)` | `text-dos-text-muted` |
| Border | `var(--color-semantic-border-default)` | `border-dos-border-default` |
| Focus border | `var(--color-semantic-border-focus)` | `border-dos-border-focus` |
| Phosphor glow | `var(--shadow-glow-md)` | `shadow-dos-glowMd` |
| DOS drop shadow | `var(--shadow-drop)` | `shadow-dos-drop` |

## Responsive CSS

Use **CSS container queries** (not media queries) for component-level responsiveness.
Components are consumed in varied layout contexts (sidebars, full-width, etc.).

```css
.component { container: component-name / inline-size; }

/* Mobile-first defaults, then enhance */
@container component-name (min-width: 480px) { /* standard */ }
@container component-name (min-width: 768px) { /* wide */ }
```

- Thresholds: 480px (standard), 768px (wide)
- Group `@container` blocks at bottom of CSS file, ordered by threshold ascending
- See `TimelineContainer` CSS files for reference implementation

## Anti-Patterns (NEVER DO)

These patterns break the eidotter design system:

```css
/* NEVER: Hardcode hex colors */
color: #FFB000;
background: #1a1a1a;

/* NEVER: Use opacity modifiers on borders */
border-color: rgba(255, 255, 255, 0.1);
```

```tsx
/* NEVER: Use Tailwind arbitrary values for colors */
<div className="bg-[#020003] text-[#b87c1a]">

/* NEVER: Use non-eidotter Tailwind colors */
<div className="bg-gray-900 text-amber-500 border-white/10">

/* NEVER: Use large border radius */
<div className="rounded-full rounded-2xl rounded-xl">

/* NEVER: Define custom CSS variables that conflict */
:root { --background: #f9fafb; --foreground: #171717; }
```

**Always use:**
- `bg-dos-*`, `text-dos-*`, `border-dos-*` for semantic colors
- `bg-cga-*`, `text-cga-*` for primitive colors
- `rounded-dos-sm` (2px) or `rounded-dos-base` (4px max)
- `font-dos` for typography
- Eidotter's existing tokens from `tokens.css`

**Labels:** no fixed English string in a component. One string is its own prop with an English default; several are `labels?: Partial<XLabels>` merged over a defaults constant (functions are fine for text with a number or a title). `src/components/translatable-labels.test.tsx` covers them.

## Component Selection

| User Need | Component |
|-----------|-----------|
| User action button | `<Button>` |
| Dismissible message | `<Alert>` |
| Content container | `<Card>` |
| Boolean toggle | `<Checkbox>` or `<Switch>` |
| Dialog/overlay | `<Modal>` (or `<DosDialog>` for a custom overlay shell) |
| Icon-only control (close, prev/next, window controls) | `<IconButton>` |
| In-page window panel with title strip | `<DosWindow>` |
| ⌘K command palette / jump-to | `<CmdPalette>` |
| Navigation tabs | `<Tabs>` |
| Status indicator | `<Badge>` |
| Text input | `<Input>` |
| Multiline text | `<Textarea>` |
| Number with step buttons (prices, quantities) | `<NumberInput>` |
| One date in a form | `<DateInput>` |
| One value or a range on a track | `<Slider>` |
| File upload area | `<Dropzone>` |
| A way to give feedback, at the end of a page | `<FeedbackForm>` (in `<Footer>`) |
| Loading state (known progress) | `<Progress>` |
| Loading placeholder (pending content) | `<Skeleton>` |
| Small pixel illustration (under construction, empty page, 404) | `<Sprite>` |
| Collapsible section | `<Section>` (Accordion) |
| Navigation path | `<Breadcrumb>` |
| Site header, with the site title top left (one per site: the site's address as `brandName`, links home; never for page or section headings) | `<Header>` |
| Theme / display options in the header | `<DisplayMenu>` in Header `end` |
| Any other header control (⌘K launcher, search) | `<HeaderButton>` |
| Whole-page column (header, intro, sections, footer on one edge) | `<PageShell>` + `<PageSection>` |
| Before/after compare panes | `<Bench>` |
| Site footer | `<Footer>` |
| Timeline marker | `<TimelineNode>` |
| Multi-zoom timeline | `<TimelineContainer>` |
| Inline text expansion | `<InlineExpand>` |
| Inline navigational anchor | `<InlineLink>` |
| Demoscene media placeholder | `<DosFigure>` |
| DOS text decode effect | `<TextScramble>` |
| CRT effects | `<RetroEffects>` |
| Ring gauge with percent and secondary value | `<Gauge>` |
| Reserve bar with optimal tick | `<Meter>` |
| Stacked range bar | `<RangeBar>` |
| Short bar series with goal line | `<SeriesBars>` |
| On-board decay over time | `<DecayStrip>` |
| Monitor-style vitals tiles | `<VitalsStrip>` |
| Money amount in running text or a column (tabular, true minus, maskable) | `<Amount>` / `formatAmount()` |
| One choice out of a few, all in sight | `<RadioGroup>` |
| Choosing a theme on a settings page, with "System" | `<ThemePicker>` + `deviceIsLight()` / `onDeviceLightChange()` |
| The files of a Dropzone and how far each one is | `<UploadList>` |
| From one date to another, with presets | `<DateRangeInput>` |
| One value over days with a normal range | `<TrendLine>` |
| Code with a copy button | `<CodeBlock>` |
| Rows and columns: sorting, selecting, actions per row | `<Table>` |
| A menu of actions behind a button (three dots, "Export") | `<ActionMenu>` |
| Selected rows or unsaved changes wait for a decision | `<ActionBar>` |
| Previous / next / position (pages, months, steps) | `<Pager>` |
| Step progress for a multi-step flow | `<Stepper>` |
| The eiDotter logo | `<Logo>` (static) / `<Mark>` (breathing); the brand mark itself, with sizes and animated states: `<Yolk>` |
| Site navigation with arms from the brand mark, nested levels (no Breadcrumb needed beside it) | `<Rhizomorph>` |
| Site header where the yolk is the menu button and brings in the page title (up to three levels) | `<YolkNav>` / `<YolkPage>` |
| Short text about a control on hover or focus, with its key | `data-tip` on the control, `<TooltipLayer>` once in the app |
| Context options on a card, row or page area: resting mouse, right click, menu key, held finger | `<RestingHand>` |

## Documentation

- `llms.txt` — Machine-readable overview for AI agents
- `solutions/` — Documented solutions and best practices (searchable by YAML frontmatter: module, tags, problem_type)
- `CODING_STANDARDS.md` — Rules the code here follows; read it before writing or reviewing code, and update it when a change establishes or retires a rule
- `REVIEW.md` — What blocks a merge; read it before reviewing, and update it when that changes
- `CONCEPTS.md` — Shared domain vocabulary (entities, named processes, status concepts with project-specific meaning); relevant when orienting to the codebase or discussing domain concepts
- `plans/` — Implementation plans (naming: `YYYY-MM-DD-NNN-<type>-<name>-plan.md`)

**Note — `docs/` is Storybook build output, not tracked in git.** The entire directory is wiped on every Storybook build (`npm run build-storybook` runs `scripts/build-storybook.mjs`, which builds to `docs` by default). This includes `docs/DESIGN_PRINCIPLES.md`, `docs/TOKENS.md`, `docs/INTEGRATION.md`, and `docs/CROSS_PLATFORM_VARIANTS.md` (their content lives in component stories + this CLAUDE.md) as well as any skill-generated content. Never write skill output to `docs/solutions/`, `docs/plans/`, `docs/brainstorms/`, or any other `docs/*` subdir.

**Storybook-safe locations for skill-generated content** (all at repo root):

- `solutions/<category>/` — compound-engineering solutions (ce:compound)
- `.compound-engineering/artifacts/` — new files from the Compound Engineering plugin (`docs_root` in `.compound-engineering/config.yaml`); the existing lessons stay in `solutions/`, so search both
- `plans/` — implementation plans (ce:plan / superpowers:writing-plans); gitignored, local-only
- `ideation/` — open ideation notes
- `.superpowers/` — superpowers specs and plans
- `.devjournal/` — devjournal sessions

## Icon Library (tree-shakable)

Eidotter ships a tree-shakable icon catalog derived from the eiDotter Icons Figma file (`IOnWrXPMSiF7Nn5irr6UYZ`, Line icons page, 1,172 components).

**Two sets, one export surface:**

- **Curated subset** (~43 icons) — polished, committed to git, published to npm. Exposed as `eidotter/icons`.
- **Full catalog** (1,172 icons) — unpolished, gitignored, for Dom's local use. Exposed as `eidotter/icons/all` (locally resolves to 1,172; from npm resolves to the same 43 since that's all that ships).

This repo is public on GitHub. Many icons are still rough and not ready for exposure — only promote/publish the curated subset. Expand the subset by editing `src/icons/published.manifest.json` and re-running `npm run generate-icons`.

**Package subpath exports:**

- `eidotter/icons` — curated subset (always exactly the manifest).
- `eidotter/icons/all` — whatever is locally generated (43 on fresh clones, 1,172 after `fetch-icons`).
- `eidotter/icons/<kebab-name>` — deep import of any single icon (e.g. `import { Heart } from 'eidotter/icons/heart'`).

**Tree-shaking:** `"sideEffects": ["**/*.css", "**/*.scss"]` in `package.json` lets bundlers prune unused icon components while preserving CSS side effects. Each icon is its own ES module with a named export.

**Regeneration pipeline** (requires `FIGMA_ACCESS_TOKEN` in `.env`):

```bash
npm run fetch-icons      # Figma REST API → scripts/icons/.cache/svgs.json (gitignored cache)
npm run generate-icons   # SVGs → src/icons/components/*.tsx + rewrites barrels + syncs .gitignore
npm run build-icons      # TSX → dist/icons/ (separate tsc pass with react-jsx runtime)
```

`npm run build` runs the main lib build + icons build. Icons are excluded from `tsconfig.build.json` because they compile via their own `tsconfig.icons.json` (react-jsx runtime, isolatedModules).

**Source layout:**
- `src/icons/components/<kebab>.tsx` — generated; never edit by hand. Run `generate-icons` to refresh.
- `src/icons/index.ts` — full barrel (gitignored — scans the filesystem at generation time).
- `src/icons/published.ts` — curated barrel (committed; auto-generated from `published.manifest.json`).
- `src/icons/published.manifest.json` — **edit this** to add/remove curated icons.
- `src/icons/types.ts` — `IconComponent`, `IconSvgProps`.

**Git strategy:** `.gitignore` has `src/icons/components/*.tsx` + `src/icons/index.ts` globally ignored, with `!` negation lines for each curated icon. The `build-barrels.mjs` script rewrites the `BEGIN CURATED ICONS` ↔ `END CURATED ICONS` section of `.gitignore` from `published.manifest.json` on every regeneration — so adding an icon to the manifest auto-un-ignores its `.tsx` for the next commit.

**Legacy `<Icon name="…" />` component** (src/components/Icon/) still exists for backward compat. Planned migration to per-icon imports in v0.20.0.

## Figma Design System

**Multi-platform DS (PR #335 / DMNC-916, May 2026):** Foundation library + per-platform DS files. All subscriber files alias Foundation primitives so a T1 change ripples everywhere.

| File | Key | Role |
|------|-----|------|
| **eiDotter Foundation** | `KoGTFX8INOAjFaOKPXnSlX` | Canonical T1 primitives (CGA palette) + T3 dimensions + T4 effect numerics + `typography/fontFamily/primary` (brand-locked Perfect DOS VGA 437 Win) + 29 Effect Styles (`shadow/drop`, amber + 6-color phosphor glows × xs/sm/md/lg). Library, subscribed-to. |
| **eiDotter Web DS** | `iohPpta7n73wCcP5xbsaJU` | Web T2 (126 semantic vars) + 49 ComponentSets (counted live 2026-12-08, private `_` helpers included) across 14 pages — Button (120 variants), tier-1 (12), tier-2 (10), tier-3 DOS-specific (11). All paints, fontFamily, fontSize, spacing, radius, border, opacity, and effect numerics variable-bound. Descriptions populated on every component. **Health page (DMNC-1572, #508):** 7 health-family sets + `RangeBar Segment` / `SeriesBars Bar` helpers + private `_HealthFill` pattern tiles (vector tiles, since the Plugin API rejects PATTERN paints). **Form sets (DMNC-1737):** `Textarea`, `NumberInput`, `DateInput`, `Slider` and `Dropzone` on the Forms page, `Stepper` (with the `Stepper Step` helper) on Navigation, plus the private `_FormGlyph` set (Calendar, Upload, Chevron Left/Right, the 0.50 glyphs the Icon set lacks). Snapshot at `figma-snapshots/web-ds.json`. |
| **eiDotter iOS DS** | `TEnlcIgXrB3akHvtjMy3po` | Apple iOS HIG (Labels/Backgrounds/Fills/Accents/Vibrant/IC modes) — 87 vars aliased to Foundation. |
| **eiDotter macOS DS** | `peVTIvO9oDzynkPXhQo0W8` | Apple macOS HIG + Liquid Glass shader params (kept as literals, not aliased per Phase 0j). |
| **eiDotter DS V.37 / "❖ Pattern Lab"** | `V4tIz3sAMRx7H9wMYeesA6` | UntitledUI-full component fork (rich UTI component set + dual-mode amber color). The **component-authoring reference the npm package is built against** — *not* a foundation; it aliases nothing in the production chain. Unpublished as a team library. |
| ~~"Foundation"~~ (abandoned) | `qlEyN6zHPX4XOohJefJ4bZ` | **Abandoned first attempt** on Molly Helmuth's DS (full UTI ramps + half-started DOS overlay). **Out of scope — do not subscribe to or alias.** Named "Foundation" and uses the same "❖" glyph as V.37, so easy to confuse with the canonical `KoGTFX8`; it is neither the foundation nor V.37. Retained only as a frozen palette-pattern source for DMNC-922. |

**Production chain (verified live 2026-06-07):** `eiDotter Foundation (KoGTFX8) → Web/iOS/macOS DS → apps`. Web DS's 126 semantic vars all alias Foundation (e.g. `color/semantic/status/success → color/cga/brightGreen`). Note `status/*` therefore inherits Foundation's amber-mono CGA (its `green/red/cyan` resolve to browns) — DMNC-1001 adds literal-CGA status primitives so apps can alias honest colours; the full rationalization is DMNC-922.

**Reverse pipeline (Figma → Swift):** `scripts/sync-figma-to-swift.ts` reads `figma-snapshots/{ios,macos}.json` + `foundation-keys.json` and emits `platforms/swiftui/Sources/EiDotterTokens/Apple{IOS,MacOS}.swift`. Walks variables; resolves cross-file Foundation aliases via key map; recursively resolves same-file alias chains; falls back to RGBA literals for KEEPs. Run via `npm run sync-figma-to-swift` after re-snapshotting. CI freshness guard in `build.yml` fails if committed Swift drifts from snapshot.

**Forward pipeline (npm → Figma):** `scripts/sync-to-figma.ts` reads `FIGMA_WEB_DS_KEY` (fallback `FIGMA_FILE_KEY`) and writes Markdown specs to `figma-specs/` at repo root (NOT `docs/figma-specs/` — Storybook wipes `docs/`). Component-set creation is figma-console MCP work, not REST.

**Effect Style limitation:** Figma's 2026 Plugin API does not allow Variables to bind to Effect Style colors — they're literal RGBA only. The 29 phosphor-glow styles in Foundation are locked to amber `#FFB000` (and per-color equivalents) at 50% opacity. An amber rebrand requires manual republish. Effect numerics (offset.x/y, radius, spread) DO bind via `figma.variables.setBoundVariableForEffect(effect, field, var)` — captured as Foundation T4 variables in `2. Effect Parameters` (DMNC-919).

**Opacity binding quirk:** `setBoundVariable('opacity', floatVar)` divides the variable's resolved value by 100. Figma opacity vars MUST be stored as percent (0–100), not decimal (0–1). The CSS-side `src/tokens/*.tokens.json` keeps decimal form — Style Dictionary reads from JSON, not Figma. Variable name `.` is also rejected; use pixel-value naming (`spacing/2px`) for half-step tokens. See `solutions/developer-experience/figma-variable-binding-quirks-2026-05-08.md`.

**Connection:** figma-console MCP (Southleft) — desktop bridge plugin (port 9223+). All inter-file aliasing uses `figma.variables.importVariableByKeyAsync(key)` + `setValueForMode(modeId, { type: 'VARIABLE_ALIAS', id: imported.id })`. Verified at scale during the multi-platform migration: 86 macOS alias updates landed in a single `figma_execute` call; the iOS migration ran 316 updates in batched form. Pattern is robust; batching threshold isn't precisely characterized — 86 is known-safe, plan for batching above that until empirically tested higher.

## External Dependencies: Untitled UI (reference only)

eiDotter uses Untitled UI as a **pattern reference**, not a dependency. **No UTI code is bundled or imported by eidotter at runtime or build time.**

- **No runtime dep:** `@untitledui-pro/icons` was removed in the pixelarticons swap. `vite.config.ts` externalizes any `@untitledui-pro/*` import as a defense-in-depth guardrail — any rogue import would fail the build loudly instead of silently bundling licensed assets.
- **Icons:** Backed by [`pixelarticons`](https://github.com/halfmage/pixelarticons) (MIT) — authentic DOS pixel art matching eidotter's aesthetic. Wrapped in `src/components/Icon/components/Icon.tsx` (ICON_MAP). Glyphs it lacks are our own, in `drawings.tsx` beside it. Rules for adding one: `IconDocs.mdx`.
- **Patterns:** V.37 component migration follows React Aria + Tailwind patterns inspired by UTI. eiDotter owns all component code — never import UTI React components.
- **Docs:** `docs/UNTITLEDUI_REACT.md` is a periodic snapshot kept as a migration-pattern reference. The MCP server (`untitledui` in `.mcp.json`) provides live reference access during development.
- **Figma:** UTI Figma library is set up with eiDotter's DOS tokens. eiDotter's Figma file is the source of truth for component design.
- **License rationale:** eidotter is published under CC-BY-NC-4.0. UTI Pro is a paid commercial license that does not permit sublicensing/redistribution. Bundling UTI Pro assets into `dist/eidotter.css` / `dist/index.es.js` would have been a license violation. Pixelarticons (MIT) avoids this entirely.

## Current Component Status (v0.68.1, January 2027)

**Components** (87, one per component directory exported from `src/index.ts`; `Tokens` is Storybook-only and not exported): Accordion, ActionBar, ActionMenu, AIText, Alert, Amount, Badge, Bench, Brand (Logo, Mark, Wordmark, BrandLockup), Breadcrumb, Button, CalendarHeatmap, Card, Chat (ChatMessage, ChatHistory, ChatInput, ChatContainer), Checkbox, ChecklistRow, CmdPalette, CodeBlock, CommandPrompt, Connector, CopyButton, DateInput, DateRangeInput, DecayStrip, DisplayMenu, DosDialog, DosFigure, DosWindow, Dropzone, EmptyState, FeedbackForm, FilterBar, Footer, Gauge, Header, HeaderButton, HoldToComplete, Icon, IconButton, InlineExpand, InlineLink, Input, LabeledProgress, LedgerRow, LegalPage, Lightbox, Meter (MeterGroup), Modal, Nav, Notification, NumberInput, PageShell (PageSection), Pager, Progress, ProgressRing, RadioGroup, RangeBar, RestingHand, RetroEffects, Rhizomorph, SectionHeading, Select, Separator, SeriesBars, Skeleton, Slider, Sprite, Stat, Stepper, Switch, Table, Tabs, Tag, Terminal, Textarea, TextScramble, ThemePicker, TimelineContainer, TimelineFeed, TimelineNode, TimelinePage, Tooltip, TrendLine, UploadList, VitalsStrip, Yolk, YolkNav (YolkPage)

**v0.41.2 (2026-10-23):** Patch. `useTextScramble` renders the target text on the server and first client render (DMNC-1609), so `Stat scramble` and `TextScramble` hydrate cleanly and static HTML carries real text.

**v0.61.3 (2026-12-20):** Patch. Tailwind's theme variables in dist sit in `@layer theme.eidotter`, so a Tailwind v4 app's own `@theme` wins in either load order (DMNC-1607, first part); `TimelineContainer` drills down under a controlled `zoomLevel` (through `onZoomChange`) and from the month level filters to the chosen month (DMNC-1399); an open `Section` keeps `min-width: 0` on its content so a long truncated line cannot widen it (DMNC-1867). Code contracts record every prop (DMNC-1864); the report form has contract fields (DMNC-1865).

**v0.61.2 (2026-12-20):** Patch. While `YolkNav` moves the title it shows a copy in its own layer (`titleCopy.ts`), because a sticky header covers the page's heading; on a phone a page chosen in the menu is typed too. Film such motion in WebKit (`recordVideo`): a screenshot forces a repaint and hides the fault. Also `Input` `defaultValue`, `DisplayMenu` `defaultOpen` focus, `FeedbackForm` centred in `Footer`. In `0.61.0.md`.

**v0.61.1 (2026-12-20):** Patch. `isSafeHref` drops control characters and spaces at either end before it reads the scheme, as browsers do, so a `javascript:` address behind one no longer counts as safe. No migration guide.

**v0.68.1 (2027-01-01):** Patch. `dist/index.es.js` declares nothing in the header of a top-level loop (`scripts/hoist-loop-declarations.mjs`, run by `npm run build`, guarded in `dist-bundle.test.ts`): esbuild 0.25 (Vite 6) misses such names, and `Select` from the main entry crashed. The empty brand row of a stacked `Header` with `brand="none"` adds no gap. No migration guide.

**v0.68.0 (2027-01-01):** Visible minor. `YolkNav`: one `margin-top` rule places the yolk, so it stands at the same height on every page, with or without `site`, and at every width (54px below the nav's top; DMNC-1933); never set another margin at the top of the root. `parentSite` is the way up: a stem out of the yolk with the parent's name (`upEl`, `stem` in `engine.ts`; DMNC-1927). Without `orientation` the room decides between a row and a column (`decide()`), and the yolk has no options any more (DMNC-1928). No flicker under `pure-amber`. Guide `migrations/0.68.0.md`. Consumers: `^0.68.0`.

**v0.67.1 (2026-12-30):** Patch. Where `YolkNav`'s labels and `end` do not fit in one row, the nav sets `data-tight` (`makeRoom()` in `engine.ts`) and a `HeaderButton` or `DisplayMenu` with `labelDisplay="responsive"` becomes an icon; the labels wrap only when that is not enough (DMNC-1918). In `0.67.0.md`.

**v0.67.0 (2026-12-30):** Visible minor (DMNC-1914). `YolkNav`'s arms serve: `arms="letgo"` (default, was `springy`) puts the labels in their places, in one row with `end`, and draws back; also `approach` and `stay` (`serve.ts`). `springy`, `loose`, `comb` are the menu of 0.66. `character` (`quiet` default, `everyday`, `minimum`) and `values` are per menu, a starting point and no site-wide setting; the tokens weight, speed and damping do not set these arms. Closed, the yolk is three bars; `back` makes the open menu's yolk an arrow (`shapes.ts`). Guide `migrations/0.67.0.md`. Consumers: `^0.67.0`.

**v0.66.0 (2026-12-30):** Visible minor. `YolkNav` draws no line along `contentTarget` by default (`frame="none"`, was `'line'`); `YolkPage` keeps `corner`. In a `<header>`, the `end` slot stays at the top right beside the vertical menu (DMNC-1910). Guide `migrations/0.66.0.md`. Consumers: `^0.66.0`.

**v0.65.0 (2026-12-28):** Visible minor (DMNC-1896). Six arm colours instead of four (`--color-semantic-arm-5`, `-6` in every theme); `YolkNav` and `RestingHand` take them in turn through `armToken()` in `src/utils/yolkGeometry.ts`. Guide `migrations/0.65.0.md`. Consumers: `^0.65.0`.

**v0.64.1 (2026-12-28):** Patch. `YolkNav` draws about 20 times a second at rest and, where its frames take long, every second frame while it moves, so page changes get the main thread (DMNC-1791). The horizontal label row runs under the `end` slot at full width, and the landing page's descriptions all sit the same way (DMNC-1896). No migration guide.

**v0.64.0 (2026-12-28):** Visible minor. The yolk's options in `YolkNav` are real options only: the layout switch on desktop, none on a phone or the landing page. The `sunglasses`, `sun` and `walk` labels are deprecated; `play()` still runs the animations. Guide `migrations/0.64.0.md`. Consumers: `^0.64.0`.

**v0.63.2 (2026-12-26):** Patch. Under the light themes only a resting `YolkNav` label takes `text-on-light`; a filled one (current, opened, hovered, focused) keeps its own text on the fill. 0.63.1 had made it near-black there too (2:1, 1:1 on a black fill). No migration guide.

**v0.63.1 (2026-12-26):** Patch. An animated `Yolk` writes its frames into the SVG directly, with no React update per frame (a looping yolk had held up transitions and lazy pages, DMNC-1791). `YolkNav` labels are near-black text under the light themes (`text-on-light`). `Connector` is deprecated: sites use the whole menu. No migration guide.

**v0.63.0 (2026-12-24):** Visible minor. `TextScramble` and `useTextScramble` write the text one cell at a time in a fixed order, as `variant`: `phosphor` (new default; each cell lights █ ▓ ▒ ░ then shows its character), `typed`, `count`, `beam`; the old random glyphs are `variant="random"`. New: `checkSiteMenu()` / `siteMenuFor()` and the `SiteMenu` type, one menu shared by several sites. Guide `migrations/0.63.0.md`. Consumers: `^0.63.0`.

**v0.62.3 (2026-12-21):** Patch. The icon of `Alert` and `Notification` sits in one ring of square pixel dots (a mask in `src/styles/icon-ring.css`, shared by both). `Alert` is one row at every width: its row layout was a container query on the container itself, which never applies. No migration guide.

**v0.62.2 (2026-12-21):** Patch. Where `contentTarget`'s text starts less than 26px from the screen's edge, YolkNav's mini yolk stops under the last line instead of beside it (`wanted()` in `mini.ts`), if 48px of content are free there; its touch area there is at least 24px wide. No migration guide.

**v0.62.1 (2026-12-21):** Patch. The mini yolk's touch area (`.eidotter-yolk-nav__grab`) stops 2px before `contentTarget`'s text and at the screen's edge; close to the text it reaches out on the free side, at least 24px. A link at the start of the last line was pressing the yolk.

**v0.62.0 (2026-12-21):** Visible minor (DMNC-1873). The mini yolk of `YolkNav` stops level with the last line of `contentTarget` (`lastLine()` in `mini.ts`), has a ring in the border colour, leans and grows towards a near pointer, and has a 48px touch area (`.eidotter-yolk-nav__grab`). A press there dispatches `HAND_EVENT` (`src/utils/rest.ts`) on the text beside it, and the `RestingHand` around that text opens with reason `'yolk'`. Opened by a press or a held finger, the fan has a slice per option (`slices.ts`: three in a quarter, five in a half circle, a 48px centre that cancels); the option about to be chosen lights up and its arm thickens. Guide `migrations/0.62.0.md`. Consumers: `^0.62.0`.

**v0.61.0 (2026-12-20):** Visible minor. New: `Table`, `ActionMenu`, `ActionBar`, `RadioGroup`, `ThemePicker`, `CodeBlock`, `UploadList`, `DateRangeInput`, `TrendLine`; groups in `CmdPalette` (`grouped`, `recent`) and `Select` (`group`); Chat `onStop` and `below`. `YolkNav` has a `pulse` and, with `site`, a landing page for up to six items. `Rhizomorph` reads the yolk's tokens (44px node, 2px outlines). `Gauge` shows `secondary` under the ring at every size, `FeedbackForm` stands left, `LabeledProgress` puts `value` before a `valueSuffix` other than `%`. `npm run tune-yolk` and the Storybook page "Yolk Tokens" set the yolk's tokens. Widths on GitHub's Linux are a little larger than on a Mac: leave more than 4px at 320px. Guide `migrations/0.61.0.md`. Consumers: `^0.61.0`.

**v0.60.0 (2026-12-20):** Visible minor. `YolkNav` has an arm for every label (`arms`), a frame around `contentTarget` (`frame`; `YolkPage` starts with `corner`), a third level, `neighbours` and arrow keys; `--effect-web-yolk-size` scales all of it, and the yolk's tokens have new defaults plus `-slack` and `-flow`. `RestingHand` and the mini yolk take the springs at 0.75 speed and 1.17 damping (`readFeel()`). New: `Tooltip` (`TooltipLayer`, `data-tip`), `FeedbackForm`, ten music and sound icons, `Icon` `size="XS"`, `ICON_NAMES`, `RestingHand` `layout="column"` and option `icon`. Guide `migrations/0.60.0.md`. Consumers: `^0.60.0`.

**v0.59.1 (2026-12-20):** Patch. `RestingHand` always grows from the pointer: a ring forms around the cursor (wider around a held finger) and the fingers leave its band; the pointer is the fixed origin in `spread.ts`, only the labels move near an edge. The mini yolk no longer comes to the hand (`src/utils/miniYolk.ts` is gone). In `0.59.0.md`.

**v0.59.0 (2026-12-20):** Visible minor (DMNC-1808, first part). `RestingHand` options fan out up and to the right on a golden spiral (`spread.ts`, pure placement: clear of `nav` links and buttons, the `Header` brand and `[data-resting-hand-clear]`; `hand.ts` draws; the first option is the nearest; over five give a column). `YolkNav` has a mini yolk that follows the reading (`mini.ts`, prop `readingMark`); in 0.59.0 only, it also came to the resting hand. Springs, tapered arms and the fan are in `src/utils/yolkPhysics.ts`. Tokens `--effect-web-yolk-arm-weight`, `-line`, `-spring-speed`, `-spring-damping` (`effect.web.yolk`), read where the parts are drawn (`readFeel()`); add one only when a value has to change in more than one place. Guide `migrations/0.59.0.md`. Consumers: `^0.59.0`.

**v0.58.1 (2026-12-20):** Patch. `YolkPage` content is never dimmed while the yolk's options are open. `RestingHand` options set `-webkit-text-fill-color: currentColor`, so their labels are visible inside `data-ai-block`. No migration guide.

**v0.58.0 (2026-12-20):** Visible minor. The retro `Header` brand link glows on hover and keyboard focus (`--color-cga-amber-glow`; none under the light paper themes and in high contrast). `RestingHand` draws a plain dot in `--color-semantic-arm-root` instead of a small yolk (`.eidotter-resting-hand__dot`, `--wink`): a page has one yolk, the site's. Guide `migrations/0.58.0.md`. Consumers: `^0.58.0`.

**v0.57.0 (2026-12-19):** Visible minor. `RestingHand`: options for a surface when the mouse lies still on it, on a right click, with the menu key or a held finger (dwell timer `src/utils/rest.ts`, comb geometry shared with YolkNav; the innermost surface with options answers; links and text fields keep the browser's menu). `YolkNav`: the title is typed only on landing (once per tab, `sessionStorage` `eidotter:yolk-typed`), later titles move out of the chosen item; options open on a resting mouse, on a comb. Default landmark names of `Pager`, `Breadcrumb` and `TimelineContainer` hold what they show. `cga-mode5` is an alias of `cga-mode4-p1`. Guide `migrations/0.57.0.md`. Consumers: `^0.57.0`.

**v0.56.1 (2026-12-19):** Patch. `dist/index.d.ts` goes through `scripts/finalize-component-emit.mjs` too, so `nodenext` / `node16` projects get the types (they were `any`); `src/styles/barrel-types.test.ts` guards it. Success, info and error text under `cga-amber` is readable on a card (`#FF8080` for errors, a deliberate non-CGA value). `Button` takes `id`, `aria-labelledby`, `aria-describedby` in both modes, `aria-pressed` / `-expanded` / `-controls` / `-haspopup` as a button, `aria-current` as a link. No guide.

**v0.56.0 (2026-12-19):** Visible minor. BREAKING: `AddressBlock`, `ImpressumAddress`, `ImpressumResponsible` and `DatenschutzController` require `name` and `address`; the package carries no real person's data, examples use a made-up one. `light` is in JetBrains Mono, text and headings; `--typography-font-family-display` is the DOS face in every theme (brand, Terminal, CommandPrompt). `Sprite`: 12 original 16 by 16 drawings in `sprites.ts`, one letter per pixel, coloured by `color.sprite.*` in every theme (its own set, because `color.cga` is remapped per theme), with an outline on light grounds. `docs/` is no longer tracked. Guide `migrations/0.56.0.md`. Consumers: `^0.56.0`.

**v0.55.0 (2026-12-19):** Visible minor. `YolkNav` / `YolkPage` (DMNC-1796): a header whose yolk is the menu button, one or two levels, arm tokens `arm-root` and `arm-1` to `-4`; its engine (`engine.ts`) draws on a canvas and owns `data-menu` / `data-open`. `Rhizomorph`: on a phone only the path shows (`narrowPath`, CSS from the server's HTML, `--off-path` entries hidden under 720px), `layout="beside"` (second level a column hanging from the yolk, `hang: 'node' | 'side'` in `geometry.ts`). A theme on a part of a page is complete: `completeNestedThemes()` in `style-dictionary.config.mjs` writes a second rule per theme file; `--terminal-*` are overrides only. Storybook groups by purpose: every story meta starts with `id` then `title` (`src/docs/storybook-structure.test.ts`). Guide `migrations/0.55.0.md`. Consumers: `^0.55.0`.

**v0.54.0 (2026-12-18):** Visible minor, the first npm release after 0.52.0 (0.53.0 was never published; its changes are in here). `Terminal` adds no `main` landmark; text under `light` and muted text under `cga-amber` (`#D39E69`, a deliberate non-CGA value like dos-86's `background.error`) reach 4.5:1; `labels` / label props for every fixed English string in Nav, Header, Terminal, Select, InlineExpand, the Timeline family, Footer, Chat, HoldToComplete, CommandPrompt and Breadcrumb; `armWidth` / `armColour` (one implementation in `src/utils/yolkGeometry.ts`); `CommandPrompt` history; the axe gate runs under every theme. Guide `migrations/0.54.0.md`. Consumers: `^0.54.0`.

**v0.53.0 (2026-12-18):** Visible minor. Not published to npm on its own. Secondary, tertiary and ghost `Button` text reads `text.brand` instead of `background.brand`; only `light` changes. Master-detail rail titles wrap onto a second line. `LegalPage` `titleLevel`; the `Stat` trend has `role="img"` (DMNC-1740). Guide `migrations/0.53.0.md`.

**v0.52.0 (2026-12-08):** Visible minor (DMNC-1739). The one body size is fluid under every theme and the bare `:root`, not only `dos-86` and `dos-86-light`: the clamp and its line height live in `web.tokens.json` and no theme file declares them. Under the pixel-face themes the text leaves the 16px cell at wider viewports (uneven strokes at 18px), accepted by Dom. Swift keeps 16; the preset fallback stays `1rem` / `1.25rem`. Opt out by setting the two variables back on `:root` or one theme's selector. Guide `migrations/0.52.0.md`. Consumers: `^0.52.0`.

**v0.51.0 (2026-12-08):** Visible minor (DMNC-1734). Under `dos-86` and `dos-86-light` the one body size is fluid: `--typography-font-size-text-base` is `clamp(1rem, 0.9rem + 0.35vw, 1.125rem)` (16px to about 460px viewport width, 18px from about 1030px) and the line height follows at the same ratio. Every other theme and the bare `:root` keep 16px; headings, display sizes and the Terminal/CommandPrompt bitmap sizing keep their fixed steps. The preset's `text-dos-text-base`, `text-xs`, `text-sm` and `leading-dos-text-base` read the CSS variables; desktop `Nav` links, the `DosWindow` body and the expanded `TimelineContainer` card body set the body size instead of inheriting the page's. Nothing breaks; opt out by setting the two variables back to `1rem` / `1.25rem`. Guide `migrations/0.51.0.md`. Consumers: `^0.51.0`.

**v0.50.0 (2026-12-04):** Minor, additive (DMNC-1725). Six form and flow components: `Stepper` (progress steps; one compact line below 480px container width), `NumberInput` (React Aria NumberField, step buttons, locale formatting, prefix/suffix), `DateInput` (segments in the locale's order plus a calendar popover; `@internationalized/date` is a dependency), `Textarea` (Input's frame; `rows`, vertical resize with a drawn pixel grip, `maxLength` + `showCount`, `autoGrow`; passes `value`/`defaultValue` to the TextField), `Dropzone` (React Aria DropZone + FileTrigger; accept, maxSize, maxFiles, rejections with reasons) and `Slider` (one value or a range; each thumb has a centre dot marking the exact value, brackets on hover and drag, and the value label or output inverts while dragged; with neither, the value shows over the thumb). All labels are props with English defaults. `Icon` gains `Upload` and `Calendar` (16 names). `dismissNotification` plays the exit animation. No migration guide (nothing breaks). Consumers: `^0.50.0`.

**v0.49.0 (2026-12-04):** Minor, additive (DMNC-1725). The toast host: `NotificationHost` mounted once in the app shell renders a queue into `NotificationStack`, and `notify({ title, message, type })` raises a notice from anywhere, also outside React render (`dismissNotification`, `clearNotifications`, `createNotificationStore`; the same `id` replaces a notice in place). At most `max` (3) notices show and later ones wait; an error never waits. A plain notice leaves after 6 s, an error or a notice with an action stays; host timers pause on hover and focus; when a focused notice leaves, focus moves to the next notice or back to where it came from. `labels` on the host translates the close button, Dismiss and the icon names. `Notification` gains `pausable`, `closeLabel`, `iconLabel` (defaults keep the 0.48 markup and timer). The default queue lives on `globalThis` (`Symbol.for('eidotter.notifications')`), shared by the `.` barrel and `eidotter/components/Notification`; `notify` does nothing on the server. Also the `fine:` Tailwind variant in the preset (compact density only with a mouse and no touch pointer). No migration guide (nothing breaks, nothing visible changes). Consumers: `^0.49.0`.

**v0.48.0 (2026-12-01):** Visible minor. The eiDotter logo is the egg yolk: `Logo`, `Mark`, `BrandLockup` (mark alone by default, `word` shows the wordmark), the Header's lockup and `eidotter/favicon.svg` draw it, from the new `Yolk` component (optical sizes 16px minimum, mono, arm stubs, animated states; automatic ink keyline under the light themes); `eidotter/brand/*` ships SVGs, app icons and a link-preview image; `Rhizomorph` (navigation with arms) and Header `brand="yolk"` / `"none"`. Also `Amount`, `Pager`, link modes (Button, Card, Tag, LedgerRow), Button hover without glow, Tag `selected` as a fill, Nav current page as a fill, Stat verdict words, Notification Undo. BREAKING: PageShell has no width cap by default (`maxWidth="1200px"` keeps it); `NavProps['items']` / `HeaderProps['items']` are `NavEntry[]`. Guide `migrations/0.48.0.md`. Consumers: `^0.48.0`.

**v0.47.0 (2026-11-21):** Visible minor (DMNC-1643). The default theme of the display helpers is `dos-86` (amber with honest functional colours, body face for non-heading text with display-face headings, calm long-reading effects); BREAKING (visible) for a site that sets `data-theme` from the helpers without a `dosDark`: keep Pure Amber with `themes={{ dosDark: 'pure-amber' }}` plus `data-theme="pure-amber"`. `amber-mono` is renamed `pure-amber` (old name is a deprecated alias); `dos-86-light` is the light theme of a `dos-86` site; PURE switch in the DisplayMenu; `RetroEffects` `preset="long-reading"`, aperture grille and opt-in `glowMode="sampled"`; terminal target `eidotter/terminal/*`; registry and docs name public consumer sites only. Guide `migrations/0.47.0.md`. Consumers: `^0.47.0`.

**v0.46.1 (2026-11-02):** Patch. `DisplayMenu` is non-modal (DMNC-1629): the page scrolls and stays readable behind the panel, no scrim or scroll lock; Escape, an outside press, the trigger, Tab out and page scroll close it; the panel is a labelled `role="group"`, not a dialog.

**v0.46.0 (2026-10-25):** Minor, the last before the DMNC-1623 interface planning. One body size (all non-heading component text 16px; guard `src/styles/one-body-size.test.ts`); `HeaderButton` (the one header control shape; DisplayMenu's trigger, ⌘K launchers); display theme helpers `displayMenuItems` / `resolveDisplayTheme` / `syncThemeColor`; PageShell and `Header contained` flush left (1200px cap, 45rem text measure); non-sticky Header transparent; amber-paper polish (DMNC-1620); Storybook `stable` guard. Guide `migrations/0.46.0.md`. Consumers: `^0.46.0`.

**v0.45.1 (2026-10-25):** Patch. `DisplayMenu` focuses its first enabled switch on open (Space works without a Tab); `Switch` passes `autoFocus`.

**v0.45.0 (2026-10-25):** Minor. `DisplayMenu` (DMNC-1619): the one theme/display control for Header `end` (trigger with pixel monitor glyph opens a React Aria popover dialog of eidotter Switches; consumers own the state; icon only below 640px, 32px on phones). Header brand title never wraps or ellipsizes; a lockup/mark brand drops its icon first on a tight row (CSS only, row-reverse wrap onto a clipped row), then the end slot clips; phone gaps 8px. `Switch` label on `text-brand` (`eidotter-switch__label`). Headings inside a marked li/p/blockquote keep their colour. `LegalPage` body links wrap long URLs. Test runner `noHeaderEndClip`. Guide `migrations/0.45.0.md`.

**v0.44.0 (2026-10-25):** Minor. 0.43 adoption findings (DMNC-1617): `PageShell` paints no background and sets no font (inherits the page), grid tracks `minmax(0, 1fr)` (no sideways scroll at 320/390), `tabIndex={-1}` on the content with `contentId`; `LegalPage` `embedded`; Header brand floor = its longest word (a one-word brand never splits, the end slot clips first); `provenance.css` never paints `h1`–`h6`; `CmdPalette` autoFocuses its input (phone keyboard on open) and drops the decorative blinking cursor. Storybook test runner: `parameters.noOverflowAt: [320, 390]` fails a story that scrolls sideways. Guide `migrations/0.44.0.md`.

**v0.43.0 (2026-10-24):** Minor. The "one block" page template (DMNC-1613): `PageShell` + `PageSection` (one centred column, intro with h1/lead/meta/TOC chips, sections without dividers) and `Bench` (before/after compare panes on `DosWindow`, keyboard-scrollable frames, stacks below 760px container width), both server-safe; opt-in `Header` `layout="stacked"`, `rule={false}`, `contained`, `brandCollapse="mark"` (icon only below 480px header width, name kept as accessible name). Visible for everyone: a long Header brand wraps instead of ellipsizing. Story `Templates/ReviewPage`; Figma Web DS "📄 Templates" page (Bench set + 1280/390 frames). Guide `migrations/0.43.0.md`.

**v0.42.0 (2026-10-24):** Minor. Portfolio-adoption fixes (DMNC-1612): Lightbox tall-image clipping at phone width and single-image prev/next, RangeBar legend name widths, CmdPalette/CommandPrompt at 390px, `Nav` `linkComponent` typing (`NavLinkProps`/`NavLinkComponent` exported), `IconButton` `size="touch"` + `tone="inherit"`, font-emission guide. Dependency updates (vite 8.3, storybook 10.6, chromatic 18).

**v0.41.3 (2026-10-23):** Consumer-bump fixes (DMNC-1611): Header with empty `items` renders no nav, brand focus ring, end slot no longer clips glows; `DosDialog` `head.headingLevel`; `Terminal` is `role="group"`; Tailwind v4 consumers should import `eidotter/styles` into a named cascade layer (see the upgrade guide). v0.41.2 fixed TextScramble/Stat SSR hydration.

**v0.41.1 (2026-10-23):** Patch with the post-merge review fixes (token utilities back in dist, layered preflight, `cn()` keeps colour with dos sizes, per-theme chart colours, focus rings/fill ink/high-contrast across themes, contract tooling). 0.41.0 shipped before these fixes; consumers use the latest release.

**v0.41.0 (2026-10-23):** Visible minor release. The 16px body-size floor (`text-dos-text-base`, preset `text-xs`/`text-sm` aliased to 1rem) and an amber keyboard focus ring land across Button, Input, Select and Accordion; the retro `Header` is one quiet brand-amber line with the lockup as its default brand; `Logo` and `Mark` share one egg-yolk geometry; `amber-paper` is the third theme. Overlay and window chrome is unified on `DosDialog`, `IconButton` and `DosWindow` (Modal, Lightbox, CmdPalette, Card and DosFigure rebuilt on them), `text-on-accent`/`text-on-brand`/`text-on-light` make text-on-fill explicit (`text-secondary` is now visible text), and `eidotter/styles` no longer leaks its reset or stock text utilities into consumers. Consumers on `^0.40.x` need an explicit bump to `^0.41.0`; see CHANGELOG for the breaking/visible list.

**DosDialog + shared motion (v0.41.0, DMNC-1592):** `DosDialog` is the one overlay shell: the CmdPalette chrome (brand border + amber glow, square, blurred scrim, `--z-index-modal`) with a dark title strip: yellow `text-accent` title, `▸` marker, `border-brand-dim` rule, never an amber-filled bar (`head={{ title, end, marker, decorative }}` or a ReactNode), `placement` center/top, one `size` map (sm 24rem, md 30rem, lg 40rem, full), `footer` with a 1px rule. Modal, Lightbox and CmdPalette are built on it; build any new overlay on it rather than on raw React Aria primitives. All shared motion lives in `src/styles/keyframes.css` (`eidotter-fade-*`, `-pop-*`, `-breathe`, `blink`, phosphor keyframes); dialog panels, the Select popover, Alert and Notification pop in/out (CRT turn-on, panels ~150ms) over fading scrims; content swaps fade; nothing translates; never redeclare one in a component file. `src/styles/keyframes.test.ts` fails on any duplicate `@keyframes` name in `src/` or any `animation` that names an undeclared keyframe.

**IconButton + DosWindow (v0.41.0, DMNC-1592 step 2):** `IconButton` is the one icon-only control: an `<Icon>` glyph (`Close` = the pixel X, the only close glyph; `Cancel` = minimise; `Fullscreen` = maximise; `Chevron Left/Right/Up/Down`) in a 1px `border-default` square outline, transparent fill, `text-accent` glyph; hover inverts (amber `background-brand`, `text-on-brand` glyph); focus-visible = 2px `border-focus` outline offset 2px; disabled opacity 0.5. `size` `md` (36×36, 20px glyph; every built-in control), `window` (28×28, 16px glyph, for dense chrome) or `touch` (44×44, 24px glyph, stage-sized targets; 0.42, DMNC-1612); `variant` `outline` (default) or `bare`; `tone` `accent` (default) or `inherit` (glyph, outline and focus ring take `currentColor`, hover tints with it, for coloured bars; DMNC-1612); `label` is required (`aria-label`). Modal and Lightbox close (md, overhanging the strip padding so the strip stays 36px + rule), Lightbox prev/next, Notification and Alert close, Tag remove (md, bare) and the Nav panel close all use it; never hand-roll an icon button or use a text `×`/`[x]`. `DosWindow` is the in-page window chrome: the DosDialog strip (dark, xs uppercase, `▸`, `border-brand-dim` rule) on a brand border + `--shadow-drop` (no glow, no backdrop), consumer-supplied `controls` (36px IconButtons, overhanging the strip padding), `footer`, `active` (inactive dims the title to `text-muted`). Server-safe. DosFigure and Card are built on it; Terminal is not.

**One egg-yolk mark (v0.41.0, DMNC-1586):** `Logo` and `Mark` render one internal `LogoGeometry` SVG (pixel ring + lit radial yolk, 5px glow), which is also the source of `public/favicon.svg`; `Mark` adds a compositor-friendly breath (scale 1 → 1.045 + glow swell, 4.3s; `morph` prop is the alias, off under reduced motion) and keeps its root class `eidotter-mark` and runtime `arms`, which now leave from the ring's outer edge (`computeArmPaths` `startRadius`). The CSS border-radius blob is retired.

**Health and metabolism family (v0.40.0):** Gauge (ring with percent and secondary value), Meter and MeterGroup (reserve bars with an optimal tick or range), RangeBar (stacked range bar with legend and target tick), SeriesBars (short bar series with a goal line), DecayStrip (on-board decay over time, with required provenance), and VitalsStrip (monitor-style vitals tiles, built on the extended Stat). All are presentational and take consumer-supplied bands, targets, and labels; eidotter ships no medical defaults, no dosing language, and no absorption math. Tone is never the only signal (fill pattern plus text), and nothing announces itself unless the consumer passes `announce`. Stories use only the synthetic `src/fixtures/health.ts` data, labelled "FIXTURE ONLY, illustrative"; the `Compositions/HealthDashboard` and `Compositions/GlanceStrip` stories show how the family composes. Pattern rationale: `guidelines/health-metabolism-patterns.md`. The value-model types (`Tone`, `ValueStatus`, `Provenance`, `Band`, `HealthLabels`) are exported from the barrel, types only. In print every family root (`.eidotter-health`) forces `color-scheme: light`, so its `Canvas`/`CanvasText` print fills resolve to white/black even on a `color-scheme: dark` page; RangeBar and SeriesBars also print all their text in `CanvasText` (DMNC-1610).

**TimelineContainer `article` entry kind (v0.38.0, DMNC-1281):** A fourth `TimelineEntryData` kind (`kind: 'article'`) for devlog-style entries — additive union member, no new top-level component. Collapsed = a decorative thumbnail strip (≤4 thumbs + a `+N` overflow cell) + an 80-char `summary` preview, all inside the single expand/collapse trigger. Expanded = an interactive gallery (→ Lightbox) + a rich `content` body + a sanitized `href` "READ MORE →" link (`hrefLabel` overrides the label; unsafe schemes like `javascript:` render no anchor). The read-more/gallery live in the always-in-DOM `inert` collapsed body, so they're unreachable until expanded. Works in all four modes (interactive/feed/static/master-detail) with no per-mode change. The gallery `grid→focused→lightbox` state machine + its Lightbox mount were extracted into a shared internal `GalleryGrid` (`{ images, isExpanded }`) reused by both the `gallery` and `article` variants — no public API change, existing gallery tests unchanged. Consumer driver: dmnc.tech `/log`.

**AIText (v0.24.x, DMNC-946):** Inline marker for AI-drafted prose — renders a `<span data-provenance="ai-draft">` with a **static, theme-aware** magenta gradient ('AI writer' style) from `src/styles/provenance.css` (shared with the per-paragraph diff pipeline, DMNC-884). Theme-aware stops: `#FF1A8C→#FF55FF` on amber/dark, `#C0228A→#7A3CC0` under light themes (`[data-theme="light"]`/`.light`). Restyled 2026-06-17 from the old animated magenta→white→cyan shimmer (the white midpoint failed on light backgrounds). Use for marking a phrase inside otherwise-human prose; for whole paragraphs in MDX prefer the raw `data-provenance` attribute.

**RetroEffects `boot` (v0.28.0, DMNC-1047):** CGA monitor turn-on played once on mount (~650ms: ignition line → raster opens → warm phosphor wash). The portfolio-wide first-load signature — consumers add the one prop. Compositor-only; skipped under reduced motion; `onBootComplete` for sequencing boot text. Add `bootOnce` to gate it to once per browser tab/session (sessionStorage, key `bootStorageKey`, default `'eidotter:retro-boot'`): plays on first load, suppressed on later mounts in the same tab; a new tab/visit replays. Falls back to playing if storage is blocked.

**RetroEffects sampled glow (v0.47.0, DMNC-1643):** `glowMode="sampled"` (opt-in; default `'element'` renders exactly as before; not the `glow` prop, which is the vignette) takes the phosphor glow from the rendered picture: RetroEffects renders an SVG `<filter id="eidotter-retro-glow-filter">` (two `feGaussianBlur` passes, tight 1.6px at 0.35 and halo 4.5px at 0.22 from the `--effect-phosphor-sampled-*` tokens read on the overlay root, each screened over the source) and, after mount, sets `data-eidotter-glow="sampled"` on the html element, whose CSS rule applies the filter. Always the html element: a filter on body or a wrapper becomes the containing block for `position: fixed` and breaks DosDialog, Lightbox, CmdPalette and fixed bars. Server and first client render are the element path; also the element path under reduced transparency, high contrast, without SVG filter support, on `light`/`amber-paper` (sampled strengths 0 there) and while powered off. One per page (fixed filter id). Costly on scroll without GPU rasterisation. Spike and decision record: `solutions/tooling-decisions/sampled-glow-technique-2026-11-21.md`. The principle (sampled wherever the platform allows, per-element glow is the fallback) is in `guidelines/design-principles.md`.

**No-FOUC contract (DMNC-1184):** the boot sequence opens with a **full-viewport opaque blackout that ships in the server HTML** (`booting` starts from `boot` for both the gated and non-gated paths — the gated skip/replay decision is made post-mount), so the page is never visible before the turn-on — the animation IS the reveal. The two boot panels are full-height (not the old `height: 50%`, which left the center band exposed) and overlap into a complete cover at rest, then collapse to their own edges so the raster opens from the center outward. The open is **pure CSS**: it works before hydration and with JS disabled (the cover self-resolves to `scaleY(0)` — nothing stays permanently hidden), and `prefers-reduced-motion` keeps the cover `display: none` so content shows immediately. Regression-guarded by `renderToString` tests asserting the cover is in the server HTML. **`bootOnce` SSR trade:** because the cover ships server-side and the server can't read `sessionStorage`, a *returning* visitor's full-reload/hard-refresh briefly shows the blackout before JS suppresses it post-hydration (a brief blackout on a fast host — the 140ms open delay means the turn-on usually isn't reached before teardown — never a content flash). SPA route changes keep the overlay mounted in the layout and never show it. Eliminating that brief returning-visitor blackout entirely needs server-visible session state (cookie / pre-paint inline script), which is consumer-side.

**Skeleton (v0.27.0, DMNC-1018):** DOS/CGA loading placeholder — rows of shade characters (░ ▒ ▓) with a CRT hum-bar glow band rolling top→bottom (1.6s, compositor-only; gentle opacity breathing under reduced motion, all animation off in high contrast). Variants: text/card/figure/timeline. Purely presentational — render while content loads, then swap out.

**Lightbox (v0.21.x+, DMNC-877):** Fullscreen image viewer built on Modal's React Aria primitives — prev/next navigation, counter, caption, keyboard nav, touch swipe. Used by TimelineContainer's image/gallery entry variants.

**LegalPage (DMNC-881):** Layout primitive for Impressum / Datenschutz pages — `<h1>` + "Stand: …" date hero, optional intro, optional `home` slot (back-link), and styled body that targets `<h2>`/`<p>`/`<ul>`/`<address>` children directly. Text sits on the 16px body floor since DMNC-1610 (body, date, intro, back-link and attribution lines at `text-base`, h2 at `text-sm` 20px, h1 at `text-lg` 24px); the earlier compact 12–14px local scale predated the DMNC-1579 floor and is gone. Hierarchy below the headings comes from colour, not a smaller size. Ships alongside reusable German DDG/DSGVO clause components (`ImpressumAddress`, `ImpressumLiabilityContent`, `DatenschutzController`, `DatenschutzPostHog`, etc.) so consumers stop copy-pasting paragraph wording across surfaces.

**v0.21.0 — Timeline overhaul Phase 2.** Two additive `<TimelineContainer>` capabilities, no new top-level components:
- **`renderEntry` prop** — pluggable entry renderer with `defaultRender()` opt-in. Threads through MonthView, DayView, HourView, and static mode. New types: `TimelineEntryRenderContext`, `TimelineRenderEntry`.
- **`mode="feed"`** — paginated vertical-list mode. New props: `pageSize` (default 10, ≥1), `onLoadMore(visibleCount)`. DOS-styled LOAD MORE button. Append-flow safe (visibleCount preserved when entries grow). Composes with `renderEntry`.

Also: Vite bumped to `^8.0.10` (Rolldown bundler — verified `dist/*` parity, ES bundle ~16% smaller from better tree-shaking). Tailwind major-version bumps were ignored by Dependabot until the deliberate v4 migration landed in 0.26.0 (ignore rule removed with it).

**v0.20.0 — three new components from the April 2026 design handoff:** `<InlineLink>` (navigational anchor; rizomorf parity #03), `<DosFigure>` (demoscene media placeholder; rizomorf parity #02), `<CmdPalette>` (⌘K command palette). All built to the V.37 pattern (React Aria + Tailwind + CSS for phosphor).

**Removed in timeline overhaul (PR #199):** TimelineEntry (TimelineItem), TimelineList — use `<TimelineContainer>` instead.

**Migrated to Tailwind-first (all 17 audited components):**
- Wave 1 (PR #200): Button, Badge, Alert, Checkbox, Switch, Tag — React Aria + Tailwind
- Wave 2 (PR #201): Separator, Stat, Breadcrumb, Progress — Tailwind + cn()
- Wave 3 (PR #202): Accordion, Footer, Tabs, FilterBar — Tailwind + cn()
- Wave 4 (PR #203): Input, Modal, Nav — Tailwind + cn()
- Wave 5 (PR #206): Input → React Aria TextField, Tabs → React Aria TabList/Tab/TabPanel, Modal → React Aria ModalOverlay/Modal/Dialog

**React Aria interactive components (8):** Button, Checkbox, Switch, Tag, Input, Tabs, Modal, Notification (close button)

**Alert V.37 (PR #220):** Migrated to uniform dark background, featured icon with outline rings, `color` prop (replaces `type`), `actions` slot, container-query responsive layout. `type` prop kept as deprecated alias.

**Notification (v0.17.0):** New toast component — 5 color types (primary, gray, success, warning, error), featured icon rings, layered amber glow shadow, avatar/image/progress variants, auto-dismiss with `duration` prop. Purely presentational — consumers handle positioning.

**Not migrated to Tailwind-first (bitmap font exceptions):** Terminal, CommandPrompt — use px-based bitmap font sizing incompatible with Tailwind's rem system. Icon and Tokens are utility components with no layout styling to migrate.

**Figma sync (v0.16.0):** 13 eidotter-specific components added to V.37 Figma file on "eiDotter Custom" page. Checkbox added in v0.16.1. UTI components verified — already had correct variant structures.

**Tailwind CSS build (v4 since 0.26.0, DMNC-866):** Tailwind v4 (`@tailwindcss/postcss`, Oxide engine) processes component utility classes; the generated JS preset stays the theme source in legacy mode via `@config "../../tailwind.config.cjs"` in `src/styles/tailwind.css` (the long-term CSS-first `@theme` formatter is a style-dictionary follow-up). No `autoprefixer` (v4 prefixes natively) and no `tailwindcss-animate` devDep (eidotter uses no `animate-*` utilities; the preset still auto-registers it for v3 consumers that install it). The compiled `dist/eidotter.css` includes the utilities components use plus every eidotter token utility (`text-`/`bg-`/`border-` for each `dos-*`/`cga-*` colour, `shadow-dos-*`, `font-dos-*` incl. the bold/semibold/regular aliases, `text-dos-text-*`/`text-dos-display-*` sizes) via a generated `@source inline()` safelist in `src/styles/tailwind.css` (`scripts/generate-tailwind-safelist.mjs`, run by `build-tokens`; a dist test checks every preset key) — consumers do NOT need Tailwind installed to use components or those token classes; stock Tailwind utilities (`text-xs`…, layout) are not shipped for them. `cn()` registers the dos sizes with tailwind-merge (generated `src/utils/dosFontSizes.ts`), so a dos colour and a dos size in one `cn()` call both survive. And `eidotter/tailwind.preset` works on Tailwind 3 and 4. `tailwind.preset.enhanced` (the deprecated alias from #282's split, restored as a shim in #283) was removed in v0.25.0 after its deprecation cycle completed — `tailwind.preset` is the only preset export.

**Icons (v0.18.0+):** Backed by [`pixelarticons`](https://github.com/halfmage/pixelarticons) (MIT licensed, ~480 base icons, authentic DOS pixel art style). The `<Icon>` component maps public names to glyphs via an internal ICON_MAP (`ICON_NAMES` lists them; `Done` and `Check` share a glyph): pixelarticons where it has one, our own drawings in `drawings.tsx` where it does not. Before adding an icon, read "Adding an icon" in `IconDocs.mdx`. Consumers use `<Icon name="Warning" size="S" />` unchanged. Note: **`Close` renders a custom pixel-art X mark** (pixelarticons v2 has no standalone X/close glyph, so a matching `PixelX` is drawn in `drawings.tsx` — added in v0.19.0). `Cancel` renders a minus glyph because it represents the Terminal window minimize control, not abort semantics. Earlier versions used `@untitledui-pro/icons` — removed for license reasons (UTI Pro is not sublicensable; bundling it into `dist` was a license violation). The old SVG spritesheet was removed in v0.18.0. MIT attribution for pixelarticons is included in `LICENSE.md` under "Third-Party Licenses".

**Header (PR #246):** Sticky site header composing branding link + Nav. Props: `brandName`, `brandHref`, `items`, `activeHref`, `variant` (retro/modern), `sticky`, `linkComponent`, `children` (custom branding), `className`, `context` (0.39), plus `brand` / `end` / `skipLinkTarget` (0.41, DMNC-1584). Uses `forwardRef`. **One portfolio header (0.41):** retro variant has a quiet 1px dim-amber bottom line (`border-brand-dim`, soft glow under a 1px dim-amber line), all header text in `text-brand` with `text-brand-bright` hover (no text-shadow), uppercase DOS nav labels (desktop, mobile panel, return pill). `brand` defaults to `'lockup'` (decorative Logo 28px + uppercase wide-tracked `brandName`); `'mark'` uses the morphing Mark, `'text'` is the pre-0.41 plain name; `children` always win. `end` is rendered once — after the desktop nav on wide screens, between brand and MENU on mobile (DOM order + the 768px nav swap, no duplicate node); absent `end` ⇒ DOM unchanged. `skipLinkTarget` (e.g. `'#main'`) adds a visually-hidden-until-focused SKIP TO CONTENT pill as the first child (off by default). Header.tsx stays hook-free (RSC server-safe leaf); Logo/Mark/Nav resolve as client references.

**Font (v0.22.0):** Switched primary font to [Perfect DOS VGA 437](https://www.dafont.com/perfect-dos-vga-437.font) by Zeh Fernando — pixel-perfect-vector TTF where every glyph outline is axis-aligned (no curves, no bezier easing). Free-to-redistribute per the author's bundled license; single-weight by design. PR #246 history: previously used Flexi IBM VGA True v2 (bezier outlines); Flexi files removed in DMNC-889 after the deprecation window closed.

**Two-tier typography (v0.37.2, DMNC-885; listed under 0.37.2 in the CHANGELOG and the upgrade guide, the first npm version with the body-tier fonts):** Display tier (Perfect DOS VGA 437, `--typography-font-family-primary`, classes `.dos-page`/`.dos-hero`/`.dos-h1–h5`/`.dos-label`/`.dos-code`) vs body tier (JetBrains Mono Nerd Font, `--typography-font-family-body`, classes `.dos-body`/`.dos-body-lg`/`.dos-caption`/`.dos-micro`). Body tier supports real weights 400/500/600/700 via `--typography-font-weight-body-{regular,medium,semibold,bold}`. Nerd Font glyphs (powerline, devicons) available in body text. 4 static woff2 files shipped in `src/styles/fonts/` (no variable woff2 — Nerd Fonts v3.4.0 only releases static TTFs; converted via fonttools+brotli). OFL-1.1 license included as `JetBrainsMonoNerdFont_OFL.txt`. **Heading family (DMNC-1643 PR F):** `--typography-font-family-heading` (`font-dos-heading`) is the display face in every DOS theme and the body face under `light` (Dom, 2026-12-19); only real headings and display numbers use it. `--typography-font-family-display` (`font-dos-display`) is the display face in every theme, for the brand and the Terminal/CommandPrompt bitmap face. `src/styles/heading-family.test.ts` lists every allowed `file:line` of both. All other component text reads `--typography-font-family-primary` (`font-dos`, now var-backed in the preset with the literal stack as fallback). `dos-86` points primary at the body face (JetBrains Mono everywhere except headings), `light` points both at it (Dom, 2026-12-19); every other theme resolves both to the display face. Terminal and CommandPrompt set `--typography-font-family-primary: var(--typography-font-family-display)` on their root, so their content (Chat in a Terminal) stays bitmap. A new heading or display number uses `font-dos-heading` and gets an allowlist line; anything else stays on `font-dos`.

**Chat components** (`src/components/Chat/`): Pure presentational — no AI SDK dependency. Consumers wire up `useChat` or any chat state. Compose inside `<Terminal>` for full DOS window experience.

**Hooks**: `useTextScramble` (rAF text decode), `useAnimatedDismiss` (animate-then-unmount pattern)

**Shared Utilities**: `src/utils/prefersReducedMotion.ts`, `src/utils/cn.ts` (Tailwind class merge), `src/styles/keyframes.css` (phosphor-warmup, phosphor-energize, blink)

**Breaking change in v0.14.0**: Terminal `minimizable`, `maximizable`, `closeable` now default to `false`. Consumers who need window controls must pass them explicitly.

**Registry**: `src/components/registry.ts` tracks origin, consumers, variant metadata, platform support, and per-component changelogs. All 25 core components fully populated (variants, platforms, changelog). Variant keys use `"prop:value"` format (e.g. `"variant:primary"`, `"size:small"`).

**Swift Package**: `platforms/swiftui/` contains SPM package with `EiDotterTokens` (generated) and `EiDotterUI` (DOSButton POC). Tokens output to `platforms/swiftui/Sources/EiDotterTokens/` only (`src/styles/EiDotterTokens.swift` removed in #253).

## Animation Patterns

All components have CRT phosphor animations. When adding animations:

- **Enter effects** (Badge, Card, TimelineNode): CSS `@keyframes` on the base class + `animation: none` in `prefers-reduced-motion`
- **Dismiss/exit** (Alert, Tag): Use `useAnimatedDismiss(animationName, onDismiss)` hook — handles closing state, ref guard, reduced-motion bypass
- **Toggle glow** (Checkbox, Switch): CSS transitions on `box-shadow`/`text-shadow` with `--duration-normal`
- **JS-measured positioning** (Tabs indicator): `useLayoutEffect` + `ResizeObserver` + CSS custom properties
- **Always-in-DOM expand/collapse** (Accordion): CSS transitions + `inert` attribute (never conditional render)
- **Shared keyframes**: `phosphor-warmup` and `phosphor-energize` live in `src/styles/keyframes.css` — import in TSX, not CSS
- **Reduced motion**: Every animation needs `@media (prefers-reduced-motion: reduce)` + JS bypass via `prefersReducedMotion()`
- **High contrast**: Neutralize `text-shadow`/`box-shadow` glows in `@media (prefers-contrast: high)`
- **Compositor-only**: Animate `transform` and `opacity` only — never `width`, `height`, `left`, `top`, `max-height`, `padding`

## Workflow: Planning New Features

**Always create a plan before implementing new ideas.** This ensures:
- Work is recoverable if sessions crash
- Plans can be reviewed before implementation
- Progress is documented

### Commands

```bash
# Create a structured plan for a new feature/request
/compound-engineering:workflows:plan <description>

# Review a plan with multi-agent analysis before implementation
/compound-engineering:plan_review <path/to/plan.md>

# Execute a reviewed plan
/compound-engineering:workflows:work <path/to/plan.md>
```

### Plan Storage

Plans live in `plans/` directory with naming convention: `YYYY-MM-DD-NNN-<type>-<name>-plan.md`

## Portfolio Context

This library is the foundation for several projects:
- **Rizomorf** - Portfolio showcase
- Native consumers use the Swift tokens from `platforms/swiftui/`

Project paths vary by environment:
- **macOS**: `~/coding/` (e.g. `~/coding/rizomorf`)
- **WSL (Windows)**: `/mnt/d/Coding/` (e.g. `/mnt/d/Coding/riz/rizomorf`)

See the workspace-level `CLAUDE.md` for the full project portfolio.

## Quick Rules

- **Hide what does not apply (Dom, 2026-10-25):** options that do not apply in the current mode are hidden, not shown disabled with an explanation. Example: DisplayMenu with DOS off shows no LIGHT row (`displayMenuItems()` never returns a disabled row). Disabled is for options that apply but are temporarily unavailable.
- **Theme control (0.46):** one `DisplayMenu` in Header `end`, labels DOS (style: DOS or modern) and LIGHT (brightness; under DOS it is `amber-paper`, nicknamed Eggyolk); a DOS-only site shows only LIGHT. Build the rows with `displayMenuItems(state, setState, themes)`, set `data-theme` from `resolveDisplayTheme(state, themes)`, and call `syncThemeColor()` on load and after every switch (theme-color meta for the phone status bar; never render that meta in JSX). Other header controls (⌘K) are `HeaderButton`s. **Default dark theme (DMNC-1643 PR E, 0.47):** `dosDark` defaults to `'dos-86'` (was `'amber-mono'`); a site keeps Pure Amber as its default with `themes={{ dosDark: 'pure-amber' }}` plus `data-theme="pure-amber"` on first paint (`migrations/0.47.0.md`), and a site that passes only `dosPure: 'pure-amber'` gets the PURE row. **PURE (DMNC-1643):** a site that passes `themes.dosPure` (e.g. `{ dosDark: 'dos-86', dosPure: 'pure-amber' }`) gets a third switch, MONO (the `pure` option; label overridable, was PURE in 0.47.0), shown only when DOS is on and LIGHT is off, hidden in every other state; `state.pure` is optional (absent = off). `dosPure` defaults to `null`, and a `dosPure` that is the same theme as `dosDark` (`amber-mono` and `pure-amber` count as one) shows no row. LIGHT under DOS follows the dark theme (DMNC-1643): `dos-86-light` when `dosDark` is `dos-86`, `amber-paper` otherwise (an explicit `dosLight`, including `null`, is always used as given). `dos-86-light` is amber-paper with the body face, so toggling LIGHT does not change the header width; it is built from `src/tokens/variant.dos-86-light.tokens.json` into `theme.amber-paper.css` (amber-paper's rule lists both names, one extra rule holds the font-family line; `THEME_VARIANTS` in `scripts/lib/theme-aliases.mjs`), exported as `eidotter/themes/dos-86-light.css` (same file as amber-paper). Known shifts that remain by design: dos-86 to pure-amber (PURE) and pure-amber to light (DOS switch on a site that stays on Pure Amber; dos-86 to light keeps every box). Alternatives for Dom's G3 pick are stories only (`DisplayMenu` "Alternative: …").
- **One body size (DMNC-1579, 0.46):** all non-heading component text (labels, body copy, button/badge/tag text, select options, nav and MENU text, captions, hints, errors, legends, timeline labels, card text) renders at `text-dos-text-base` (16px); Tailwind `text-xs`/`text-sm` are aliases of it in the preset. **Fluid under dos-86 and dos-86-light (0.51.0, DMNC-1734, `migrations/0.51.0.md`):** where component text is the body face, `theme.dos-86.tokens.json` and `variant.dos-86-light.tokens.json` set `--typography-font-size-text-base: clamp(1rem, 0.9rem + 0.35vw, 1.125rem)` (16px to about 460px viewport, 18px from about 1030px) and the line height at the same ratio (`clamp(1.25rem, 1.125rem + 0.4375vw, 1.40625rem)`); in 0.51.0 the base token, the bare `:root`, Pure Amber and every pixel-face theme keep `1rem`. **Since 0.52.0 (DMNC-1739, `migrations/0.52.0.md`, Dom 2026-12-08: fluid under all themes):** the clamp and its line height live in `web.tokens.json`, so the bare `:root` and every theme are fluid and no theme file declares a size; the pixel face is then off its 16px cell at wider viewports (smoothed edges), accepted. Headings/display sizes keep their fixed steps, Swift keeps 16 and the preset fallback stays `1rem` / `1.25rem` (`clampMin` in `style-dictionary.config.mjs`). The preset's `dos-text-base`/`xs`/`sm` and `leading-dos-text-base` read the variables with the old literal as fallback, so the theme value reaches Tailwind utilities; controls around body text use `min-height`, never a px `height`. Pinned in `default-theme.test.ts` ("fluid body size") and `tokens.test.ts` (dos-86-light variant). The only larger text is real headings (h1–h6), display numbers (`text-dos-display-*` values of Stat/Gauge/VitalsStrip and the like) and Terminal/CommandPrompt bitmap sizing. Under the DOS themes consumers are strongly advised to keep it: the one size is the standard the components ship with. `src/styles/one-body-size.test.ts` fails on any `text-dos-text-(xs|sm|md|lg|xl)` or `--typography-font-size-text-(xs|sm|md|lg|xl)` in component source outside its short, reasoned `file:line` allowlist. The only smaller text is the em-relative named exceptions, secondary glyphs that scale with their parent (CalendarHeatmap day labels 0.6em, ProgressRing centre label 0.5em, Stat/VitalsStrip unit suffix 0.5em of the display-size value). LegalPage renders body text on the one size (DMNC-1610); its h1/h2 are headings. Component code uses `text-dos-*` sizes only: `dist/eidotter.css` utilities are unlayered, so a stock `text-sm`/`text-base` in component source would override consumers' own utilities (a dist test fails on it). That includes comments in `src/**/*.{ts,tsx}`: Tailwind scans them as source. Three parts of dist are layered (`scripts/flatten-css-layers.mjs`), after a `@layer properties, theme, base, components, utilities;` statement: Tailwind's theme variables (`--spacing`, `--leading-*`, `--ease-*` …) in `@layer theme.eidotter`, so a Tailwind v4 consumer's own `@theme` wins (DMNC-1607); the Tailwind preflight in `@layer base.eidotter`, so a Tailwind v4 consumer's `p-7`/`mt-3`/`list-disc` beat it in either load order while consumers without Tailwind keep the resets; and the safelist-only token utilities (no component uses them; decided by Tailwind's own scanner) in `@layer utilities.eidotter`, so a consumer's `hover:`/`md:` variants beat the bare class. Classes components use stay unlayered. Tailwind v3 passes all of it through. Tailwind scans only shipped `src/**/*.{ts,tsx}` (`source(none)` + `@source` in `src/styles/tailwind.css`); stories/MDX are added for Storybook only via `.storybook/tailwind.css`.
- **text-secondary:** `text-secondary` is a visible de-emphasised tone on dark backgrounds (DMNC-1494). Text on a `background-brand` fill uses `text-on-brand`; text on a `background-accent` fill uses `text-on-accent`; unfilled text on a light surface uses `text-on-light`.
- **Themes:** `dos-86` (default since 0.47, bundled; DMNC-1643 PR E), `pure-amber` (Pure Amber, the previous default, still bundled; renamed from `amber-mono` in DMNC-1643), `cga-amber`, `cga-mode4-p0`, `cga-mode4-p1` (`cga-mode5` is its deprecated alias since 0.57), `light`, `amber-paper` — each `src/tokens/theme.<name>.tokens.json` → `src/styles/theme.<name>.css` → `eidotter/themes/<name>.css`, applied via `[data-theme="<name>"]`. Storybook has a Theme toolbar (`&globals=theme:<name>` in iframe URLs). **dos-86-light (DMNC-1643) is a variant of amber-paper, not a theme of its own: same values plus `--typography-font-family-primary: var(--typography-font-family-body)`; it gets no token file, terminal JSON or shadcn block (the shadcn rule and the component rules that name amber-paper list it too).** **amber-paper is a third theme (DMNC-1591, reverse video: amber ground, black ink, transparent glows, monochrome functional colour); it never replaces `light`.** Like the CGA mode themes it remaps `--color-cga-*` primitives inside its selector, so raw-primitive component CSS flips with it. New themes: add the name to the `themes` list in `style-dictionary.config.mjs` and `THEMES` in `scripts/generate-shadcn-shim.mjs`, add the `./themes/*` export, and the theme lists in `tokens.test.ts` / `shadcn.test.ts` / `package-exports.test.ts` / `component-contrast.test.ts`, plus the Storybook toolbar (`.storybook/preview.ts`). **`amber-mono` is a deprecated alias of `pure-amber`** (at least two minors, no runtime warning): `scripts/lib/theme-aliases.mjs` puts both names in one selector list (`[data-theme="pure-amber"], [data-theme="amber-mono"], .theme-pure-amber, .theme-amber-mono`) in the theme CSS and the shadcn shim, and `./themes/amber-mono.css` resolves to the same file; an alias never gets a token file, terminal JSON or block of its own. **How the default applies:** the bare `:root` in `tokens.css` (base + web tokens) is neither theme: it carries the amber-monochrome primitives with a mixed functional mapping, and a page that sets no `data-theme` gets exactly that (unchanged by PR E). The default theme is the `[data-theme]` rule bundled into `eidotter/styles` (`src/index.ts` imports `theme.dos-86.css` and `theme.pure-amber.css`, and only those), applied when a site sets `data-theme` (DisplayMenu's `DEFAULT_THEMES.dosDark` is `'dos-86'`). `src/styles/default-theme.test.ts` pins the bare `:root`, the bundled default (dos-86) and Pure Amber (the 0.46 default, exactly) against `__fixtures__/default-theme-baseline.json`; change it on purpose only. **dos-86 (DMNC-1643):** Pure Amber with honest functional colours (text, border, status, alert ground and glow for success/error/warning/info, the destructive fill) from the DOS-86 terminal theme's roles; the critical/destructive fill `background.error` is `#D00000` (PR E, Dom's pick), a deliberate non-CGA value: 3.61:1 on the screen, 3.66:1 on the card, white text on it 5.70:1 (the minimum that passes, #B90000, has no margin); text, borders, links, focus ring, card surface and AI provenance stay Pure Amber's; its ground is the DOS-86 screen #050300 (Pure Amber: #020003), so its terminal JSON equals the DOS-86 terminal theme in all 31 values. It remaps the hue primitives (`--color-cga-red` is #AA0000 there), so raw-primitive component CSS changes too (Alert error/success go honest); DosFigure's pins keep Pure Amber's yellow via a `:is([data-theme="dos-86"], .theme-dos-86)` rule that uses `text-accent`. Typeface (PR F): component text in the body face, headings in the display face (see Two-tier typography); under the default this is what every site that does not stay on Pure Amber shows. Alert and Notification `warning` take `text-warning` (yellow) through the same kind of rule, where every other theme keeps `text-brand`. Under dos-86 RetroEffects takes the long-reading effect values without a `preset` (scanlines 0.20 still, no flicker, grille 0.06 drawn as the overlay root's `::after`, vignette 0.22), from a theme-scoped block at the end of `RetroEffects.css`; Pure Amber keeps the default values, without the flicker (Dom, 2027-01-01). Pure Amber's output must stay byte-identical: theme-scope any dos-86 change. Storybook's default toolbar theme is `dos-86`.
- **Generated files:** `tokens.css`, `tokens.js`, `tokens.json`, `tailwind.preset.cjs`, `theme.*.css`, `EiDotterTokens.swift` are generated — edit JSON sources in `src/tokens/` instead. CI enforces freshness: `build.yml` rebuilds tokens and fails if generated files don't match committed output. Run `npm run build-tokens` after editing token JSON sources.
- **CI guardrails (post-v0.20.0):** `main` is branch-protected; `build (22.x)` must be green before merge (strict mode — CI re-runs on every HEAD). `build.yml` runs: token freshness check → `npm run lint-tokens` → build → `npm test` (1244 tests) → build storybook. The token-ref lint (`scripts/lint-token-refs.mjs`) catches any `var(--*)` ref or `text-dos-*`/`bg-dos-*`/etc. Tailwind class that doesn't resolve to a declared token or preset key. The preset parity contract (`src/styles/tailwind-preset.test.ts`) asserts every `semanticVarMap` entry in `style-dictionary.config.mjs` has a matching `theme.extend.colors` key. Never add `--no-verify`, `--admin`, or force-push workarounds to bypass — fix the underlying drift.
- **Storybook sidebar:** groups follow Apple's Human Interface Guidelines, by what a component does for the person using it; the list is `.storybook/groups.ts`. A story file's meta has a title `<Group>/<Component>` and an explicit `id`, so links survive a move between groups (`create-component` writes both, `src/docs/storybook-structure.test.ts` checks them). A component's guide is an MDX page attached to it: `<Meta of={Stories} name="Guide" />`. The themes the toolbar and the introduction offer are in `.storybook/themes.ts`.
- **Linear project:** eiDotter issues go in project "eiDotter", team "dmnc"
- **Storybook viewports:** Custom DOS viewports configured in `.storybook/preview.ts` (phone320, phone375, tablet768, desktop1024, ultrawide)
- **Button sizes (V.37):** xs=24px, sm=28px, md=32px, lg=40px, xl=44px min-height. Old aliases (small/medium/large) still work. Sizes change height, padding and gap only: the text is `text-dos-text-base` at every size (0.46), in Button, Badge, Tag, Select, Checkbox, Progress and the other sized components. Display values (Stat, Gauge, VitalsStrip) use `text-dos-display-*` (30–78px). Never hardcoded `text-[Npx]`.
- **Cursor is the DOS underscore, never a block:** every prompt/caret/streaming cursor (CommandPrompt, ChatInput, ChatMessage streaming, Terminal) is the 80s DOS underline `_` (baseline, blinking via the stepped `blink` keyframe) — not `█`. Text-based cursors render the `_` glyph; box-drawn ones (Terminal) are a ~2px bar on the baseline. `█` stays valid only for fills/progress/loading glyphs, not cursors. New components that show a prompt must follow this.
- **Font is single-weight:** Perfect DOS VGA 437 has no bold variant — authentic DOS never had one. All `fontWeight` tokens (`regular`/`semibold`/`bold`) resolve to `400`. Emphasis is expressed via color, `uppercase` (on labels like Badge/Tag), or `text-decoration: underline` (in high-contrast `@media` blocks), never via `font-weight`. `fonts.css` declares the `@font-face` at weight 400 with `font-synthesis: none` to prevent browser faux-bold synthesis. The `font-dos-bold`/`font-dos-semibold`/`font-dos-regular` utility aliases remain in `tailwind.preset.cjs` (all mapped to `400`) for backward compatibility with consumer code.
- **Timeline layout:** Nodes sit ON the axis line via `margin-left: calc(-1 * var(--spacing-6))` in views.css. All built-in views use `size="medium" variant="default"`. TimelineNode markers are `content-box` (rendered = width + 4px border).
- **Timeline labels:** Always visible at all container widths, at the body size (`text-base`) at every width (0.46; they no longer shrink below 480px), never `display: none`
- **Component contracts (DMNC-1459, DMNC-1864):** `npm run extract-code-contract` writes `src/components/<Name>/<Name>.contract.json` from the component's TypeScript (every prop of `<Name>Props` with its type, variant axes from the class maps), for the components listed in `scripts/contracts/extract-code-contract.ts`. `src/components/contracts.test.ts` fails when a committed contract is stale, and pins the reviewed code↔Figma differences. After changing the props of a listed component, rerun the script and commit the JSON. A new component goes in the list, with a Figma target and pin, or in `CODE_ONLY_COMPONENTS`.
- **Best practice docs:** `solutions/` are authoritative references — update them when changing the patterns they document
- After a solved, verified problem, offer once to invoke the `ce-compound` skill at the completion checkpoint when the work corrected a wrong belief about how something behaves: an approach that failed, a review finding that exposed a real defect, or an assumption, document, or first diagnosis that turned out wrong. A naming, style, or preference change does not count. Work that went as first planned does not need the offer. Do not judge whether the lesson deserves a document: `ce-compound` decides whether it qualifies and what holds it (a test, a lint rule, a coding standard, or a learning), and writes nothing when nothing qualifies. Offer at the checkpoint so what it writes can ship in the PR that produced it, and only where the repository treats captured learnings as tracked, committed knowledge.
- Write every report, summary, or handoff to the user through the `ce-noslop` skill. This applies when you are the top-level agent writing to the user, not when you are a subagent reporting to its caller. Do not apply it to code, config, verbatim quotes, or text the user asked to post as written.
- **Branch protection:** `main` requires PRs — even version bumps need a branch + PR, can't push directly
- **Overflow containment:** Use `max-width: 100%; min-width: 0` on flex containers + `overflow-x: auto` on scrollable content areas
- **npm publish:** never from a machine. Publishing a GitHub release runs `.github/workflows/publish.yml`, which publishes to npm through trusted publishing (OIDC, no token, no `npm login`). If a run fails, start the same workflow by hand on the release's tag.
- **Font-size tokens are rem:** All `--typography-font-size-*` tokens use rem (assumes 16px browser default). Hardcoded `font-size: Npx` in component CSS is an anti-pattern — use `var(--typography-font-size-*, fallback)` instead.
- **62.5% pattern incompatible:** eiDotter assumes `1rem = 16px`. Consumers using `html { font-size: 62.5% }` will see all text at 62.5% of intended size.
- **Consumer CSS imports:** A single `import 'eidotter/styles'` provides everything (fonts, tokens, component CSS, Tailwind utilities). Tailwind is NOT required — utilities are pre-compiled in `dist/eidotter.css`. Granular imports (`eidotter/fonts.css`, `eidotter/tokens.css`) remain available for consumers who override fonts or tokens independently. **Tailwind v4 consumers (DMNC-1611):** dist ships ~200 component-used stock utilities (`.flex`, `.flex-col`, `.hidden`, …) unlayered, so they beat the app's layered utilities (`md:flex-row` loses to eidotter's `.flex-col`). Recommended setup: in the app CSS `@layer theme, base, components, eidotter, utilities;` then `@import "tailwindcss";` then `@import "eidotter/styles" layer(eidotter);`, drop the JS `import 'eidotter/styles'`, and never `@source`/`content`-scan `node_modules/eidotter/dist`. Trade-off: inside the layer eidotter loses to the app's UNLAYERED globals (an unlayered `* { margin: 0; padding: 0 }` beats eidotter component utilities), and eidotter's reset beats the app's `@layer base` element defaults; apps keep resets layered and put global element styles in a layer after `eidotter`. Guide: `migrations/0.41.0.md` "Tailwind v4 apps". The dist-side fix is DMNC-1607. The logomark favicon ships as `eidotter/favicon.svg` (source `public/favicon.svg`; `src/assets/favicon.svg` is the Storybook copy, a test keeps them identical).
- **RSC / server-component imports (`eidotter/components/<Name>`, DMNC-1130):** The `.` barrel (`dist/index.es.js`) inlines all components with **zero** `'use client'` directives, so importing it into a Next.js **server component** crashes RSC (the DMNC-864 constraint). For server components, deep-import per component: `import { SectionHeading } from 'eidotter/components/SectionHeading'` (PascalCase, matches the source dir). The `./components/*` wildcard export points at an additive per-component ESM emit (`dist/components/<Name>/index.js`, built by `tsconfig.components.json` + `scripts/finalize-component-emit.mjs`) where interactive components carry `'use client'` and presentational ones don't — so presentational primitives render on the server and interactive ones resolve as client references. CSS still ships once via `eidotter/styles`. The `.` barrel is unchanged — still the default for client apps. **Adding a component automatically joins this surface** (the build pass + `package-exports.test.ts` parity cover every component dir). The directive↔interactivity invariant is **source-of-truth** via `scripts/sync-client-directives.mjs` (classifier in `scripts/lib/client-components.mjs`; `forwardRef` alone is NOT a client signal) and CI-guarded by `--check` + `scripts/assert-rsc-safety.mjs`. Import-only (no `require`) — ESM/bundler consumers only, like `./icons/*`.
- **shadcn/ui shim (`eidotter/shadcn.css`, DMNC-922):** For shadcn-based consumers. Maps shadcn var names (`--background`/`--foreground`/`--card`/`--primary`/`--muted`/`--accent`/`--destructive`/`--border`/`--ring`/`--popover`/`--secondary` + best-effort `--sidebar-*`/`--chart-*`) → eidotter semantic roles as **HSL channels**, so existing `hsl(var(--background))` usages consume eidotter's themeable palette and re-theme via `[data-theme]`. Import it after `eidotter/styles`, then delete your own `:root`/`.dark`/etc. colour definitions. **Opt-in — NOT bundled into `eidotter/styles`.** Generated by `scripts/generate-shadcn-shim.mjs` in `build-tokens` (`src/styles/shadcn.css`, freshness-checked) — never hand-edit; change the role mapping in the script. `sidebar`/`chart` are amber-family aliases — override per surface for real data-viz.
- **Update docs on release:** Always update README.md, CLAUDE.md, and guidelines/README.md when releasing versions or changing consumer setup.
- **Migration guide per visible minor:** every minor with breaking or visible consumer changes ships `migrations/<version>.md` (what changed, how to find it, what to do, how to verify, plus an ordered checklist), written and merged **before** the release is published so it lands in that version's npm package (`node_modules/eidotter/migrations/`, exported as `eidotter/migrations/*`). Add a row to `migrations/README.md` and a link line in the CHANGELOG entry. Verify every prop, class, token and import path against source; never name private or internal consumers (the package is public).
- **Accessibility audit (Phase 1, 2026-05-05):** WCAG 2.1 AA conformance statement in `ACCESSIBILITY.md`. Baseline reports under `solutions/best-practices/{token-contrast,storybook-a11y,keyboard-audit,motion-contrast-spot-check}-2026-05-05.md`. Re-run via `node scripts/check-contrast.mjs` (token contrast) and `npm run test-a11y` (axe scan, requires built `docs/` served on 6007). **The axe gate (DMNC-1736):** `scripts/test-a11y.mjs` is a standalone Playwright script, not `@storybook/test-runner` (Storybook 11 dropped it). It reads `index.json` of the served Storybook, loads each story entry that is not docs and has the `test` tag on its own page (`iframe.html?id=…`), reads the story's parameters from the preview, and runs the `noOverflowAt`/`noHeaderEndClip` layout guard, the `stable` guard, and axe (wcag2a, wcag2aa, wcag21aa) on `#storybook-root`; with `A11Y_FAIL_ON_VIOLATION` set, any violation not in `.storybook/a11y-known-failures.json` fails; one JSON line per scanned story goes to `A11Y_REPORT_PATH`. A story that does not render or whose parameters cannot be read fails, never skipped. `--only <id substring>` runs a subset. `--theme <name>` loads every story under that theme: the `build` job scans the default theme, the `a11y-themes` matrix in `build.yml` the other seven, with one allowlist for all (a test keeps the matrix in step with the Storybook toolbar). Story markup uses semantic tokens, never a raw amber or grey: it has to read in every theme. Five known defects tracked for follow-up plan: Icon `aria-prohibited-attr`, Tag `aria-allowed-attr` when selectable, ChatHistory not keyboard-scrollable, LegalPage links rely on color alone, cga-amber `bg-secondary` body contrast.
