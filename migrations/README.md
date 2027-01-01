# eidotter migration guides

This folder holds one upgrade guide per eidotter release that has breaking or
visible changes for consumers. The guides are written for developers and AI
agents working in a consuming app who have not seen the eidotter repository.

## Naming

- `<version>.md`, for example `0.41.0.md`: one guide per minor (or major) whose
  changes a consumer can see or must act on.
- Patch releases and purely additive minors get no guide. Their notes are in
  the [CHANGELOG](https://github.com/CinimoDY/eiDotter/blob/main/CHANGELOG.md).
- A guide is written before its release is published, so it ships in that
  version's npm package.

## How to use them

1. Find your installed version (`npm ls eidotter`) and your target version.
2. Read every guide whose version is greater than your installed version and
   less than or equal to your target, oldest first. Each guide covers only the
   step from the previous minor.
3. Each guide has the same shape: who must act, how to bump, breaking and
   visible changes (each with what changed, how to find it, what to do, how to
   verify), new pieces to adopt, an ordered checklist, and pointers for
   consumers jumping several versions.

Remember the 0.x caret rule: `^0.40.2` never resolves to 0.41.0. Bump the range
explicitly.

## Where to find them

The folder ships in the npm package:

```
node_modules/eidotter/migrations/README.md
node_modules/eidotter/migrations/0.41.0.md
node_modules/eidotter/migrations/0.43.0.md
node_modules/eidotter/migrations/0.44.0.md
node_modules/eidotter/migrations/0.45.0.md
node_modules/eidotter/migrations/0.46.0.md
node_modules/eidotter/migrations/0.47.0.md
node_modules/eidotter/migrations/0.48.0.md
node_modules/eidotter/migrations/0.51.0.md
node_modules/eidotter/migrations/0.52.0.md
node_modules/eidotter/migrations/0.53.0.md
node_modules/eidotter/migrations/0.54.0.md
node_modules/eidotter/migrations/0.56.0.md
node_modules/eidotter/migrations/0.57.0.md
node_modules/eidotter/migrations/0.58.0.md
node_modules/eidotter/migrations/0.59.0.md
node_modules/eidotter/migrations/0.60.0.md
node_modules/eidotter/migrations/0.61.0.md
node_modules/eidotter/migrations/0.62.0.md
node_modules/eidotter/migrations/0.63.0.md
node_modules/eidotter/migrations/0.64.0.md
node_modules/eidotter/migrations/0.65.0.md
```

It is also exported, so tooling can resolve a guide by path:
`require.resolve('eidotter/migrations/0.41.0.md')`.

## Guides

| Version | Summary |
|---|---|
| [0.41.0](./0.41.0.md) | 16px floor, CSS reset and unused utilities no longer leak, `text-secondary` meaning change, Header lockup default, overlays on `DosDialog` (removed classes), focus rings; adopt `IconButton`, `DosDialog`, `DosWindow`, the favicon export and the `amber-paper` theme |
| [0.43.0](./0.43.0.md) | `Header` brand wraps instead of ellipsizing; adopt `PageShell`/`PageSection`, `Bench` and the opt-in `Header` `layout`/`rule`/`contained`/`brandCollapse` props |
| [0.44.0](./0.44.0.md) | Headings never AI-marked; `PageShell` inherits background and font; one-word Header brand never splits; `CmdPalette` cursor removed; adopt `LegalPage` `embedded` |
| [0.45.0](./0.45.0.md) | Header brand title never wraps (the icon drops first); `Switch` label colour follows the theme; adopt `DisplayMenu` as the one theme control |
| [0.46.0](./0.46.0.md) | One body size (16px) in every component; flush-left page column; non-sticky Header shows the page ground; adopt `HeaderButton` and the display theme helpers |
| [0.47.0](./0.47.0.md) | The default theme is `dos-86` (honest functional colours, body face for non-heading text, calmer CRT effects, `dos-86-light` for LIGHT); keep Pure Amber with `dosDark: 'pure-amber'` plus `data-theme="pure-amber"`; `amber-mono` is a deprecated alias of `pure-amber` |
| [0.48.0](./0.48.0.md) | Breaking: PageShell without a width cap (`maxWidth="1200px"` keeps it) and `NavProps['items']` / `HeaderProps['items']` as `NavEntry`; Button hover without glow; Tag `selected` as a fill and close as the right-hand segment; Nav current page as a fill; adopt `Amount`, `Pager`, link modes, Stat verdict words, Notification Undo |
| [0.51.0](./0.51.0.md) | Fluid body size (16px to 18px with the viewport) under `dos-86` and `dos-86-light`; every other theme keeps 16px; opt out by setting the body size variable back to `1rem` |
| [0.52.0](./0.52.0.md) | Fluid body size under every theme and the bare `:root`; pixel-face themes leave the 16px cell at wider viewports; opt out on `:root` or per theme |
| [0.53.0](./0.53.0.md) | Secondary, tertiary and ghost `Button` text is darker under `light`; timeline rail titles wrap; the `Stat` trend gets a role; adopt `LegalPage` `titleLevel`. Not on npm on its own: install 0.54.0 |
| [0.54.0](./0.54.0.md) | `Terminal` adds no `main` landmark; message, tab, filter and breadcrumb text under `light` reaches 4.5:1; lighter muted text under `cga-amber`; adopt `labels` for a site that is not in English |
| [0.55.0](./0.55.0.md) | `Rhizomorph` shows only the path on a phone; a theme on a part of the page is complete; `--terminal-*` are overrides only; adopt `YolkNav` and `layout="beside"` |
| [0.56.0](./0.56.0.md) | **Breaking:** the legal clauses require `name` and `address`; `light` is in JetBrains Mono; adopt `Sprite` |
| [0.57.0](./0.57.0.md) | Default names of `Pager`, `Breadcrumb` and `TimelineContainer` landmarks say what they show; `YolkNav` types the title only on landing and opens its options on a resting mouse; `cga-mode5` is `cga-mode4-p1`; adopt `RestingHand` |
| [0.58.0](./0.58.0.md) | The site title in the retro `Header` glows on hover; `RestingHand` draws a plain dot (two class names changed) |
| [0.59.0](./0.59.0.md) | `RestingHand` options fan out, the first one nearest; a mini yolk in `YolkNav` follows the reading; four tokens for the feel of the yolk |
| [0.60.0](./0.60.0.md) | Every label of `YolkNav` has an arm of its own (taller header, wider side menu); `YolkPage` has a frame (`frame="line"` is without); new defaults of the yolk's tokens; adopt `Tooltip` and `FeedbackForm` |
| [0.61.0](./0.61.0.md) | `Rhizomorph` takes its sizes from the yolk's tokens (44px node, 2px outlines, stronger arms); `YolkNav` sends a pulse to the yolk when the page changes; adopt `site` for a landing page; `Gauge` shows `secondary` under the ring; `FeedbackForm` stands left; `LabeledProgress` puts the value before a suffix of yours; adopt nine new components |
| [0.62.0](./0.62.0.md) | The mini yolk of `YolkNav` stops by the last line, has a ring, and a press on it opens a `RestingHand`; a fan opened by a press has a slice to touch for each option; `RestingHandReason` gains `'yolk'` |
| [0.63.0](./0.63.0.md) | `TextScramble` writes one cell at a time: `variant` `phosphor` (new default), `typed`, `count`, `beam`; the old random glyphs are `variant="random"` |
| [0.64.0](./0.64.0.md) | The yolk of `YolkNav` offers real options only: Sunglasses, Walk and Sun are gone from them, the layout switch stays |
| [0.65.0](./0.65.0.md) | Six arm colours instead of four: the fifth and sixth item of `YolkNav` and option of `RestingHand` have colours of their own |
| [0.66.0](./0.66.0.md) | `YolkNav` draws no line along the content by default; its `end` slot stays at the top right beside a vertical menu in a header |
| [0.67.0](./0.67.0.md) | `YolkNav`: the arms put the labels in their places, in one row with `end`, and draw back; `arms="springy"` keeps the menu as it was |
| [0.68.0](./0.68.0.md) | `YolkNav`: the yolk stands at one height on every page (taller headers); the room decides between a row and a column, the yolk has no options any more; `parentSite` is the way back up to the site above; no flicker under `pure-amber` |
