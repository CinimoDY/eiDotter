# eidotter Design System

A DOS-themed React component library with authentic CGA/amber phosphor aesthetics.

## Overview

eidotter provides 40 ready-to-use components with consistent DOS terminal styling:

- **Amber phosphor first** - Amber-on-black phosphor CRT aesthetic; the default `dos-86` keeps functional colours honest, Pure Amber keeps everything amber, and `light` / `amber-paper` are the light screens
- **CGA color palette** - 16 authentic CGA colors + amber extensions
- **Monospace typography** - Perfect DOS VGA 437 (pixel-perfect-vector VGA font)
- **Minimal rounded corners** - 2-4px max (DOS aesthetic)
- **Phosphor glow effects** - Authentic CRT visual effects
- **React Aria** - Accessible keyboard/focus handling on interactive components

## Quick Start

```tsx
import { Button, Card, Input } from 'eidotter';
import 'eidotter/styles';      // All styles: fonts, tokens, components, Tailwind utilities
// Optional (v0.19.4+): import 'eidotter/utilities';  // .dos-* classes for raw HTML / MDX / prose

function App() {
  return (
    <Card title="Login">
      <Input label="Username" placeholder="Enter username..." />
      <Button variant="primary">Submit</Button>
    </Card>
  );
}
```

## Available Components

| Component | Purpose |
|-----------|---------|
| Accordion | Collapsible sections (Section, AccordionFill) |
| Alert | Inline alert banner with featured icon and actions |
| Badge | Status indicators and tags |
| ActionBar | Selected rows or unsaved changes wait for a decision |
| ActionMenu | A button that opens a list of actions |
| Breadcrumb | Navigation path display |
| Button | User actions and form submission |
| Card | Content container with optional header/footer |
| ChatMessage | Chat message with role-based styling |
| ChatHistory | Scrollable message list with auto-scroll |
| ChatInput | Multiline textarea with Enter-to-send |
| ChatContainer | Composes ChatHistory + ChatInput |
| Checkbox | Boolean form inputs with DOS bracket indicator |
| CmdPalette | ⌘K / Ctrl+K command palette overlay with scored search + keyboard nav |
| CodeBlock | Code in a window, with a copy button |
| CommandPrompt | DOS command line display |
| DosFigure | Demoscene-style painted-screen media placeholder with scanline sweep |
| FilterBar | Multi-select toggle group |
| Footer | Site footer with legal links |
| Header | Sticky site header with branding + Nav |
| Icon | SVG icons backed by pixelarticons (MIT) — authentic DOS pixel art |
| InlineExpand | Inline disclosure widget |
| InlineLink | In-flow navigational anchor — dotted underline, phosphor-invert hover, external variant |
| Input | Text entry fields with label and error support |
| Textarea | Multiline text field with optional character limit and auto grow |
| NumberInput | Number field with step buttons and locale formatting |
| DateInput | One date, typed by segments, with a calendar popover |
| Slider | One value or a range, with centre-marked thumbs |
| DateRangeInput | From one date to another, with presets |
| UploadList | The files of a Dropzone and how far each one is |
| TrendLine | One value over days, with a range to compare it with |
| Dropzone | File drop area with a browse button |
| FeedbackForm | One quiet line that opens a small feedback form |
| Modal | Dialog overlays |
| Nav | Responsive navigation (desktop + mobile) |
| Notification | Toast popup with amber glow and auto-dismiss; `NotificationHost` + `notify()` for toasts raised from code |
| Progress | Loading and completion bars |
| RadioGroup | One choice out of a few, all in sight |
| RetroEffects | CRT scanlines and phosphor glow |
| Separator | Horizontal/vertical dividers |
| Stat | Metric display with trends |
| Stepper | Progress steps for a multi-step flow |
| Switch | Toggle controls |
| Table | Rows and columns with sorting, selection and actions per row |
| Tabs | Tab-based navigation |
| Tag | Interactive labels and filter chips |
| Terminal | Window container with title bar |
| TextScramble | DOS text decode animation |
| ThemePicker | Pictures of the themes for a settings page |
| TimelineContainer | Multi-zoom timeline views |
| TimelineNode | Timeline markers |

## Key Design Principle

**NEVER hardcode colors.** Always use design tokens:

```tsx
// Correct - use semantic tokens
<div className="bg-dos-bg-primary text-dos-text-accent">

// Wrong - hardcoded values
<div style={{ background: '#020003', color: '#e5b936' }}>
```

## One body size

Every eidotter component renders its non-heading text at one size: 16px (`text-dos-text-base`, `--typography-font-size-text-base`). That covers labels, body copy, button, badge and tag text, select options, nav and MENU text, captions, hints, errors, legends, timeline labels and card text. Size props (`size="sm"`, `"lg"`, …) change height, padding and gap only; the text stays 16px at every size.

Under every theme and the bare `:root` (since 0.52.0; 0.51.0 had it under `dos-86` and `dos-86-light` only) that one size is fluid: `clamp(1rem, 0.9rem + 0.35vw, 1.125rem)`, 16px up to about 460px viewport width and 18px from about 1030px, with the line height at the same ratio (20px to 22.5px). It is still one size: every component reads the same variable. Under the pixel-face themes the text leaves the 16px cell at wider viewports, so its edges are smoothed; a site that wants the crisp cell sets the two variables back to `1rem` / `1.25rem`. Headings and display sizes keep their fixed steps under every theme. 16px is the floor everywhere (phone inputs never zoom). Size controls with `min-height`, not a px `height`, so they grow with the text.

The only larger text is real headings (h1 to h6, such as `SectionHeading`, `PageSection` titles, `LegalPage` h1/h2) and display numbers (the values of `Stat`, `Gauge`, `VitalsStrip`). Terminal and CommandPrompt keep their bitmap sizing.

Under the DOS themes, keep it that way. eidotter cannot stop you overriding font sizes, but the one size is the standard the components ship with, and it is strongly recommended to leave it intact: no smaller captions, no larger buttons. Express hierarchy with colour, uppercase and spacing instead.

## Files in This Guide

- [components.md](./components.md) - When to use each component, props, examples
- [patterns.md](./patterns.md) - Common composition and layout patterns
- [health-metabolism-patterns.md](./health-metabolism-patterns.md) - Design-from catalogue of health and metabolism display patterns (gauges, reserve meters, range bars, decay strips, vitals)
- [report-a-component.md](./report-a-component.md) - What to do when no component fits: build your own, then report it
- [changelog-convention.md](./changelog-convention.md) - Optional changelog style for the people who use your app

## Integration

### CSS Import (required)

```tsx
import 'eidotter/styles';      // All styles: fonts, tokens, components, Tailwind utilities

// Optional: import a theme
import 'eidotter/themes/cga-amber.css'; // dos-86 (the default) and Pure Amber (pure-amber, formerly amber-mono) are already bundled
```

**The default theme is `dos-86` (0.47).** Amber text with honest functional
colours (error red, success green, warning yellow, info cyan), component text
in the body face (JetBrains Mono Nerd Font; headings keep the display face)
and the calm long-reading CRT effects when a site mounts `RetroEffects`. The theme helpers
(`resolveDisplayTheme`, `displayMenuItems`) return it unless a site passes
another `dosDark`. To keep Pure Amber as a site's default, pass
`themes={{ dosDark: 'pure-amber' }}` and set `data-theme="pure-amber"` on
`<html>` at first paint (`migrations/0.47.0.md`). A page that sets no
`data-theme` gets the bare `:root` token defaults, unchanged since 0.46.
LIGHT on a `dos-86` site is `dos-86-light` (`amber-paper` with the body face, so
the header keeps its width); on any other dark theme it is `amber-paper`.

**The logo is the egg yolk (0.48).** `Logo`, `Mark`, `BrandLockup` and the
Header's lockup draw the brand mark (`Yolk`), and `eidotter/favicon.svg` is the
same drawing; `eidotter/brand/*` has it as SVG, app icons and a link-preview
image. Minimum size 16px; its clear space is its own box. `PageShell` has no
width cap by default since 0.48 (`maxWidth="1200px"` keeps the old one); see
`migrations/0.48.0.md`.

Individual imports are still available if you need granular control (e.g., providing your own font or overriding tokens):

```tsx
import 'eidotter/fonts.css';   // Perfect DOS VGA 437 @font-face
import 'eidotter/tokens.css';  // Design token CSS variables
import 'eidotter/styles';      // Component CSS + Tailwind utilities
```

### Fonts: what your build emits

`eidotter/styles` declares two font families: the display tier (Perfect DOS
VGA 437, one TTF, about 80 KB) and the body tier (JetBrains Mono Nerd Font,
four woff2 files, about 1 MB each). Your bundler copies every file an
`@font-face` rule points at into the build output, so the four woff2 files
land in `dist/` even if no page uses the body tier.

This is by design and costs no page weight: browsers download a font file
only when text on the page uses that face. A page that never renders
`font-dos-body`, `.dos-body`, `.dos-body-lg`, `.dos-caption`, `.dos-micro` or
`var(--typography-font-family-body)` requests the TTF only. The cost is
deploy size (about 4 MB of unused files).

If deploy size matters and you never use the body tier, drop its four
`@font-face` rules before your bundler resolves the CSS `url()`s. In Vite:

```js
// vite.config.js
const dropEidotterBodyFonts = {
  name: 'drop-eidotter-body-fonts',
  enforce: 'pre',
  transform(code, id) {
    if (!/eidotter[\\/]dist[\\/]eidotter\.css/.test(id)) return null;
    return code.replace(/@font-face\s*\{[^}]*JetBrains Mono Nerd Font[^}]*\}/g, '');
  },
};

export default { plugins: [dropEidotterBodyFonts] };
```

Checked with Vite 8 on a page that imports only `eidotter/styles`: the build
output drops from 4.2 MB to 268 KB, and only the TTF is emitted. Body-tier text
then falls back to the system `monospace`. Other bundlers need the same step
(remove the four rules from `node_modules/eidotter/dist/eidotter.css` before
CSS `url()` resolution); eidotter has not tested a recipe for them.

### Tailwind Preset (optional)

Use eidotter tokens as Tailwind classes in your own code:

```js
// tailwind.config.js
module.exports = {
  presets: [require('eidotter/tailwind.preset')],
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
};
```

## Every new site: icons in the `<head>`

A site built on eiDotter gives browsers and phones its own icons. Before the first release, put these in every page's `<head>`:

```html
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="apple-mobile-web-app-title" content="Short name">
<meta property="og:image" content="https://example.com/og.png">
```

- **iOS home-screen icon** (`apple-touch-icon`): a 180×180 PNG, used when someone adds the page to the home screen from Safari. `apple-mobile-web-app-title` suggests the name under it; keep it short.
- **Solid background.** Transparent areas usually turn black on iOS. Leave the corners square; iOS rounds them.
- **Publicly reachable.** The PNG must load without a login (also behind Cloudflare Access or a password); otherwise iOS shows a letter instead.
- **One icon per site.** Each site has its own icon, drawn from the yolk and changed to fit the site; the plain mark (`eidotter/brand/eidotter-mark-180.png`) is for eiDotter itself.
- **Next.js:** `app/apple-icon.png` and `appleWebApp.title` in the metadata write the two lines for you.
- **Check it** on an iPhone: Safari, Share, Add to Home Screen. An icon already on the home screen doesn't reliably update; delete it and add the page again.

## Several sites, one menu

When several sites belong together, they use the same menu: the same component, the same way back to the site they all start from (the front door), and each site its own entries. Keep the menus as data, in one JSON file with one `SiteMenu` per site (keyed by the site's address, all with the same `frontDoor`), never as a list typed into each site.

```ts
import { checkSiteMenu, siteMenuFor, type SiteMenu } from 'eidotter';
import menus from './menu.json';

const menu = menus['blog.example.com'];
const problems = checkSiteMenu(menu);       // run in the build or a test: a bad menu fails there
if (problems.length) throw new Error(problems.join('\n'));

const items = siteMenuFor(menu as SiteMenu, 'https://blog.example.com');
// <YolkNav items={items} site={{ title: 'blog.example.com', href: '/' }} activeHref={pathname} />
```

- Addresses in the file are absolute (`https://…`), because entries point across sites. `siteMenuFor` turns those on the site's own origin into paths.
- At most six top entries and three levels, as YolkNav draws them.
- Each site adds its own `site` (its name, top left) to the component.

## Anti-Patterns

These patterns break the eidotter aesthetic:

- Hardcoded hex colors (`color: #FFB000`)
- Light backgrounds
- Sans-serif fonts
- Rounded corners > 4px (`rounded-xl`, `rounded-full`)
- `prefers-color-scheme` (eidotter is dark-only)
- Arbitrary Tailwind values for colors (`bg-[#1a1a1a]`)

## Maintainers

- [`figma-architecture.md`](./figma-architecture.md) — how the multi-platform Figma DS is structured (Foundation → platform → app), the aliasing model, the sync pipeline, and the app-adoption recipe.
