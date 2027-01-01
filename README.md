# eiDotter

```
┌──────────────────────────────────────────────┐
│  C:\> EIDOTTER_                              │
│                                              │
│  DOS terminal design system for React.       │
│  Authentic CGA phosphor. WCAG AA.            │
│  Tree-shakable. No CSS-in-JS runtime.        │
└──────────────────────────────────────────────┘
```

[![npm](https://img.shields.io/npm/v/eidotter.svg?color=ffb000&labelColor=020003&label=npm)](https://www.npmjs.com/package/eidotter)
[![CI](https://img.shields.io/github/actions/workflow/status/CinimoDY/eiDotter/build.yml?branch=main&color=ffb000&labelColor=020003&label=CI)](https://github.com/CinimoDY/eiDotter/actions/workflows/build.yml)
[![license](https://img.shields.io/badge/license-CC--BY--NC--4.0-ffb000?labelColor=020003)](./LICENSE.md)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-ffb000?labelColor=020003)](https://react.dev/)

**eiDotter** is a React component library that takes the DOS/CGA terminal aesthetic seriously: authentic 16-color palette, bitmap-accurate typography, phosphor glow physics, keyboard-first interactions. 87 components across forms, navigation, windowing, timelines, health displays, and terminal chrome — shipped as ES modules with a prebuilt stylesheet so consumers don't need Tailwind to use it.

→ **[Storybook](https://storybook.eidotter.com/)** &nbsp;·&nbsp; **[CHANGELOG](./CHANGELOG.md)** &nbsp;·&nbsp; **[Accessibility](./ACCESSIBILITY.md)** &nbsp;·&nbsp; **[Issues](https://github.com/CinimoDY/eiDotter/issues)** &nbsp;·&nbsp; **[npm](https://www.npmjs.com/package/eidotter)**

![Five eiDotter components on a near-black screen: a Terminal window, a command palette, a DosWindow, the Button variants and the twelve Sprite drawings, in amber with a red destructive button](.github/assets/components.png)

---

## Install

```bash
npm install eidotter
```

## Quick start

```tsx
import { Terminal, Alert, Button } from 'eidotter';
import 'eidotter/styles';

function App() {
  return (
    <Terminal title="MY-APP.EXE">
      <Alert color="success" title="System Ready">
        DOS interface loaded successfully.
      </Alert>
      <Button variant="primary">Execute</Button>
    </Terminal>
  );
}
```

A single CSS import pulls everything: font, tokens, component styles, and compiled Tailwind utilities. Tailwind is **not** required to use eiDotter — consume it as plain React + one stylesheet.

## Setup

### Styles

```tsx
import 'eidotter/styles';                    // Everything: font + tokens + components + utilities
import 'eidotter/themes/cga-amber.css';      // Optional: another theme (dos-86, the default, and Pure Amber are bundled)
import 'eidotter/utilities';                 // Optional: .dos-* typography classes for raw HTML
```

Granular imports are still available (`eidotter/fonts.css`, `eidotter/tokens.css`) if you want to override the font or tokens independently.

**Fonts in your build output:** your bundler emits the four JetBrains Mono Nerd Font woff2 files (body tier, about 4 MB) even if you never use the body tier. Browsers only download faces a page uses, so this is deploy size, not page weight. To leave them out, see "Fonts: what your build emits" in [`guidelines/README.md`](guidelines/README.md).

**Favicon and brand files:** the brand mark (the egg yolk) ships as `eidotter/favicon.svg`, with an ink contour for light browser chrome. Copy it into your site's public dir or point a bundler at it, then `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`. `eidotter/brand/*` adds the mark as SVG (`eidotter-mark-sm.svg`, `-md.svg`, `-full.svg`, `-mono.svg`), app icons (`eidotter-mark-180.png` for `apple-touch-icon`, `-192.png` and `-512.png` for a web app manifest) and a 1200 × 630 link-preview image (`eidotter-og-1200x630.png`).

### With Tailwind

If you already use Tailwind, register eiDotter's preset and drop the `eidotter/styles` import (the preset compiles utilities in your build):

```js
// tailwind.config.js
module.exports = {
  presets: [require('eidotter/tailwind.preset')],
  content: ['./src/**/*.{ts,tsx,jsx}'],
};
```

```tsx
<div className="bg-dos-bg-primary text-dos-text-accent font-dos">
  DOS terminal content
</div>
```

### With Tailwind v4: load eiDotter's CSS in a cascade layer

`dist/eidotter.css` ships the stock utilities its components use (`.flex`, `.flex-col`, `.hidden`, about 200) unlayered, and unlayered CSS beats Tailwind v4's `@layer utilities` whatever the order: your `md:flex-row` loses to eiDotter's `.flex-col`. Import eiDotter into a named layer before your utilities, in the CSS file that imports Tailwind:

```css
@layer theme, base, components, eidotter, utilities;
@import "tailwindcss";
@import "eidotter/styles" layer(eidotter);
```

Drop the JS `import 'eidotter/styles'` (it would add an unlayered second copy) and do not point `@source` at `node_modules/eidotter/dist`. Trade-off: inside the layer, eiDotter loses to any unlayered global rule of yours (an unlayered `* { margin: 0; padding: 0 }` beats eiDotter's component utilities), and eiDotter's reset beats element defaults in your `@layer base`. Keep your resets layered, and put global element styles in a layer declared after `eidotter`. Details: [migrations/0.41.0.md](./migrations/0.41.0.md#tailwind-v4-apps-load-eidotters-css-in-a-cascade-layer-recommended).

The preset auto-registers `tailwindcss-react-aria-components` and `tailwindcss-animate` if they resolve. Migrating from the pre-0.19.2 dual-preset split? See [CHANGELOG → 0.19.2](./CHANGELOG.md#0192--2026-04-18).

### Server Components (RSC / Next.js App Router)

The `.` barrel (`import { Button } from 'eidotter'`) inlines every component into one
module, so importing it into a **server component** pulls interactive components' hooks
into the RSC graph and fails. For server components, deep-import per component instead:

```tsx
// In a Server Component:
import { SectionHeading } from 'eidotter/components/SectionHeading'; // presentational — renders on the server
import { Button } from 'eidotter/components/Button';                 // interactive — resolves as a client reference

import 'eidotter/styles'; // CSS still ships once, app-wide (unchanged)
```

`eidotter/components/<Name>` (PascalCase, matching the component) carries `'use client'`
on interactive components automatically, so they cross the client boundary correctly while
presentational primitives stay server-renderable.

The `.` barrel also works in client code, but one value import from it ships every component
(dmnc.online went from 224 to 140 kB gzipped without it). For a site, import per component in client files too; the display theme
helpers are at `eidotter/display-theme`. Type-only imports from the barrel cost nothing.

## Upgrading

Every minor with breaking or visible changes ships an upgrade guide in the package, at `node_modules/eidotter/migrations/<version>.md` (source: [`migrations/`](./migrations/)). Read every guide between your installed version and the target, oldest first. Start with [0.41.0](./migrations/0.41.0.md), then [0.43.0](./migrations/0.43.0.md), [0.44.0](./migrations/0.44.0.md) , [0.45.0](./migrations/0.45.0.md), [0.46.0](./migrations/0.46.0.md), [0.47.0](./migrations/0.47.0.md), [0.48.0](./migrations/0.48.0.md) and [0.51.0](./migrations/0.51.0.md), [0.52.0](./migrations/0.52.0.md), [0.53.0](./migrations/0.53.0.md), [0.54.0](./migrations/0.54.0.md), [0.55.0](./migrations/0.55.0.md), [0.56.0](./migrations/0.56.0.md), [0.57.0](./migrations/0.57.0.md), [0.58.0](./migrations/0.58.0.md), [0.59.0](./migrations/0.59.0.md), [0.60.0](./migrations/0.60.0.md), [0.61.0](./migrations/0.61.0.md), [0.62.0](./migrations/0.62.0.md), [0.63.0](./migrations/0.63.0.md), [0.64.0](./migrations/0.64.0.md), [0.65.0](./migrations/0.65.0.md), [0.66.0](./migrations/0.66.0.md), [0.67.0](./migrations/0.67.0.md), [0.68.0](./migrations/0.68.0.md).

0.x caret ranges stop at the next minor (`^0.40.2` never resolves to 0.41.0), so bump the range explicitly: `npm install eidotter@^0.68.1`.

## Documentation

| | |
|---|---|
| **Live docs** | [Storybook](https://storybook.eidotter.com/) — every component with stories, controls, and source |
| **Design tokens** | `src/tokens/*.json` (DTCG format) → `tokens.css` via Style Dictionary |
| **Themes** | `dos-86` (default since 0.47: amber with honest functional colours, body text in JetBrains Mono with display-face headings, calmer CRT effects), `pure-amber` (Pure Amber, the previous default; `amber-mono` is its deprecated alias), `cga-amber`, `cga-mode4-p0/p1` (`cga-mode5` is a deprecated alias of `p1`), `light`, `amber-paper` (and its variant `dos-86-light`, the light theme of a `dos-86` site: same colours, body face) |
| **Font** | [Perfect DOS VGA 437](https://www.dafont.com/perfect-dos-vga-437.font) by Zeh Fernando — pixel-perfect-vector TTF (every glyph outline axis-aligned). Free-to-redistribute per bundled license. Single-weight; all `fontWeight` tokens resolve to 400 |
| **Icons** | [pixelarticons](https://github.com/halfmage/pixelarticons) (MIT) — DOS pixel-art glyphs |
| **Accessibility** | WCAG AA, React Aria primitives under interactive components, `prefers-reduced-motion` + `prefers-contrast` honored throughout |

## Components

87 components across six families — [complete catalog in Storybook](https://storybook.eidotter.com/). Also exported but not tabled below: Amount, Bench, CalendarHeatmap, Connector, CopyButton, ChecklistRow, DisplayMenu, EmptyState, HeaderButton, HoldToComplete, LabeledProgress, LedgerRow, PageShell (with PageSection), Pager, ProgressRing, Rhizomorph, SectionHeading, Select, TimelineFeed, TimelinePage and the `Mark` brand component.

<details>
<summary><strong>Windowing &amp; shell</strong> — Terminal, DosDialog, DosWindow, IconButton, Modal, Lightbox, CommandPrompt, CmdPalette, Header, Footer, Nav, Tooltip, Brand</summary>

| Component | Purpose |
|---|---|
| `Terminal` | DOS window with title bar, minimize/maximize/close controls |
| `DosDialog` | The one overlay shell (CmdPalette chrome, dark title strip, placement and size map); Modal, Lightbox and CmdPalette are built on it |
| `DosWindow` | In-page window chrome (title strip on a brand border with drop shadow); Card and DosFigure are built on it |
| `IconButton` | The one icon-only control for close, prev/next and window controls |
| `Modal` | Dialog overlay built on DosDialog (React Aria ModalOverlay + Modal + Dialog) |
| `Lightbox` | Fullscreen image viewer on Modal's primitives — prev/next, counter, keyboard nav, swipe |
| `CommandPrompt` | Interactive command-line input with blinking cursor |
| `CmdPalette` | ⌘K overlay with scored search, keyboard nav, configurable hotkey |
| `Header` | Sticky site header (retro / modern variants), composes branding + Nav |
| `Footer` | Site footer with default legal links (Impressum + Datenschutz) |
| `Nav` | Responsive navigation with desktop + mobile variants |
| `YolkNav` | Site header whose yolk is the menu button: it brings in the page title, and its arms put the menu's labels in their places and draw back; `YolkPage` renders title and content too |
| `RestingHand` | Options for any surface when the mouse lies still on it, on a right click, with the menu key or a held finger |
| `Tooltip` | A short text about a control, with the key that does the same; `TooltipLayer`, mounted once, serves every element with `data-tip` |
| `Brand` | Logo, Mark, Wordmark, BrandLockup — the eiDotter brand mark (the egg yolk, drawn by `Yolk`) and wordmark |

</details>

<details>
<summary><strong>Health &amp; metabolism</strong> — Gauge, Meter, MeterGroup, RangeBar, SeriesBars, DecayStrip, VitalsStrip, TrendLine</summary>

| Component | Purpose |
|---|---|
| `Gauge` | Quantised ring with a dominant percent, secondary value, tone, status, provenance tag and overflow marker |
| `Meter` | Single fill bar (vertical / horizontal) with an optimal tick or range and pattern fills |
| `MeterGroup` | Row or grid of Meters with an optional shared scale |
| `RangeBar` | Stacked range bar of ordered segments with legend and target tick (time-in-range style) |
| `TrendLine` | One value over days, with a range from the site and a read-out of each day |
| `SeriesBars` | Short bar series with a goal line and consumer-supplied threshold tones |
| `DecayStrip` | On-board decay over time from consumer-supplied samples — now marker, dimmed future, provenance required |
| `VitalsStrip` | Monitor-style vitals tiles with per-tile tone, status and paired values |

All six are presentational and server-safe; bands, targets and clinical copy are consumer props (no medical defaults), and tone is never the only signal.

</details>

<details>
<summary><strong>Content surfaces</strong> — Card, Accordion, Alert, Badge, Tag, Notification, Stat, Progress, Skeleton, Sprite, Separator, Breadcrumb, Stepper, LegalPage</summary>

| Component | Purpose |
|---|---|
| `Card` | Content container (elevated, bordered, glow, interactive, minimal, callout) |
| `Accordion` | Collapsible content sections (Section + AccordionFill) |
| `Alert` | Inline alert banner with featured icon, actions, 6 color variants |
| `Badge` | Status indicator chips |
| `Tag` | Interactive labels for tags, categories, filter chips |
| `Notification` | Toast popup with layered amber glow, auto-dismiss, progress variant; `NotificationHost` + `notify()` raise toasts from code |
| `Stat` | Key-value display for metrics |
| `Progress` | DOS-style progress bar with block characters |
| `Skeleton` | DOS/CGA loading placeholder — ░▒▓ shade rows with a CRT hum-bar band rolling top→bottom |
| `Sprite` | 12 pixel drawings in the style of DOS games, still or animated, coloured by the theme |
| `Separator` | Horizontal / vertical divider |
| `Breadcrumb` | Navigation path display |
| `Stepper` | Progress steps for a multi-step flow (numbered markers, one compact line below 480px) |
| `LegalPage` | Impressum / Datenschutz layout primitive with reusable German DDG/DSGVO clauses |

</details>

<details>
<summary><strong>Input</strong> — Button, ActionMenu, ActionBar, Table, Input, Textarea, NumberInput, DateInput, DateRangeInput, Slider, Dropzone, UploadList, FeedbackForm, RadioGroup, ThemePicker, Checkbox, Switch, Tabs, FilterBar</summary>

| Component | Purpose |
|---|---|
| `Button` | DOS-style buttons (primary, secondary, ghost, link) on React Aria `Button` |
| `ActionMenu` | A button that opens a list of actions, React Aria `Menu`; takes the same list as `RestingHand` |
| `ActionBar` | A bar for selected rows or unsaved changes: a text and up to three buttons |
| `Table` | Rows and columns with sorting, selection and a menu per row, React Aria `Table` |
| `Input` | Text input with error variant, React Aria `TextField` |
| `Textarea` | Multiline text field: Input's frame, `rows`, vertical resize, character limit with counter, `autoGrow` |
| `NumberInput` | Number field with step buttons, locale formatting, min/max, prefix and suffix, React Aria `NumberField` |
| `DateInput` | One date typed by segments in the locale's order, with a calendar popover |
| `Slider` | One value or a `[min, max]` range; centre-marked thumbs, value labels, React Aria `Slider` |
| `DateRangeInput` | From one date to another, with common ranges beside the calendar |
| `UploadList` | The files of a Dropzone: waiting, loading, done, or failed with the reason |
| `Dropzone` | File drop area with a browse button; checks type, size and count |
| `FeedbackForm` | One quiet line that opens a small feedback form; the site does the sending |
| `RadioGroup` | One choice out of a few, React Aria `RadioGroup` |
| `ThemePicker` | Pictures of the themes for a settings page, with "System" as a choice |
| `Checkbox` | `[X]`-bracket indicator, React Aria `Checkbox` |
| `Switch` | Toggle on/off, React Aria `Switch` |
| `Tabs` | Tabbed navigation on React Aria `TabList/Tab/TabPanel` |
| `FilterBar` | Multi-select toggle group for faceted filtering |

</details>

<details>
<summary><strong>Chat &amp; media</strong> — ChatMessage, ChatHistory, ChatInput, ChatContainer, CodeBlock, DosFigure, Icon, InlineLink, InlineExpand, AIText</summary>

| Component | Purpose |
|---|---|
| `ChatMessage` | Chat message with role-based DOS styling and streaming cursor |
| `ChatHistory` | Scrollable message list with auto-scroll + `role="log"` |
| `ChatInput` | Multiline textarea with Enter-to-send |
| `ChatContainer` | Composes ChatHistory + ChatInput — drop inside Terminal |
| `CodeBlock` | Code in a window, with a copy button |
| `DosFigure` | Demoscene painted-screen media placeholder with scanline sweep |
| `Icon` | Pixel icons: pixelarticons, and our own drawings where it has none |
| `InlineLink` | In-flow anchor with dotted underline + `▸` / `↗` glyph |
| `InlineExpand` | Inline disclosure widget for prose |
| `AIText` | Inline AI-content marker (`data-provenance="ai-draft"`) with shimmer gradient |

</details>

<details>
<summary><strong>Time &amp; effects</strong> — TimelineContainer, TimelineNode, TextScramble, RetroEffects</summary>

| Component | Purpose |
|---|---|
| `TimelineContainer` | Multi-zoom timeline (year / month / day / hour views); text / image / gallery / article entry kinds |
| `TimelineNode` | Axis markers with shape variants and glow |
| `TextScramble` | DOS text decode animation |
| `RetroEffects` | CRT scanlines, noise, phosphor glow |

</details>

## Design tokens

Authentic 16-color CGA palette plus amber/phosphor variants, exposed as CSS custom properties:

```css
--color-cga-amber: #FFB000;         /* Primary accent */
--color-cga-amber-bright: #FDCA9F;
--color-cga-amber-dim: #9A5700;
--color-cga-black: #020003;         /* Background */
/* …16-color CGA palette + semantic tokens */
```

Semantic tokens (`--color-semantic-*`) and Tailwind classes (`bg-dos-*`, `text-dos-*`, `border-dos-*`) are the preferred surface — the raw CGA names are primitives. Full reference in [`src/styles/tokens.css`](./src/styles/tokens.css) or in Storybook's Tokens page.

**Theming** is attribute-driven:

```html
<html data-theme="dos-86">       <!-- the default: amber text, honest red/green/yellow/cyan -->
<html data-theme="pure-amber">   <!-- Pure Amber, the previous default; `amber-mono` still works -->
```

The default is `dos-86` (0.47): it is what `resolveDisplayTheme()` and the DisplayMenu helpers return unless a site passes another `dosDark`. To keep Pure Amber as a site's default, pass `themes={{ dosDark: 'pure-amber' }}` and set `data-theme="pure-amber"` on first paint ([migrations/0.47.0.md](./migrations/0.47.0.md)). A page that sets no `data-theme` gets the bare `:root` token defaults, which are neither theme.

## Development

```bash
npm install
npm run storybook        # Launch Storybook on :6006
npm run build            # Production build (tsup + tsc)
npm run test             # Jest + React Testing Library
npm run lint             # ESLint
npm run build-tokens     # Rebuild tokens from src/tokens/*.json
```

## Design notes

eiDotter commits to the constraints that other "DOS-inspired" systems relax:

- **16 colors, no more.** The palette is a historical fact, not a starting point. Extensions (amber, green, phosphor variants) are declared themes, not ad-hoc hex codes.
- **Single-weight typography.** Perfect DOS VGA 437 has no bold variant — authentic DOS never had one. All `fontWeight` tokens resolve to `400` and `font-synthesis: none` blocks browser faux-bold. Emphasis comes from color, uppercase on labels, or inverse video — never weight.
- **Phosphor as physics, not decoration.** Warmup animations, glow layers, and scanline effects are wired into component states; consumers don't opt in per-component.
- **Keyboard-first.** React Aria powers every interactive component. Focus rings are loud amber on amber-dim. `prefers-reduced-motion` and `prefers-contrast` are honored across the board.
- **Tree-shakable, no CSS-in-JS.** Runtime deps are minimal and on-purpose: [React Aria](https://react-spectrum.adobe.com/react-aria/) + [pixelarticons](https://github.com/halfmage/pixelarticons), both MIT. Component CSS ships compiled; you pay no CSS-in-JS cost at runtime.

The aesthetic is a constraint the system holds itself to — not a theme that can be turned off.

## License

[CC-BY-NC-4.0](./LICENSE.md) — Creative Commons Attribution-NonCommercial 4.0 International. Bundled third-party licenses (pixelarticons MIT, Perfect DOS VGA 437 free-redistribution by Zeh Fernando, Flexi IBM VGA True CC BY-SA 4.0 — kept for legacy consumers) attributed in `LICENSE.md`.
