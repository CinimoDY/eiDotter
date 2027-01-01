# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.68.1] - 2027-01-01

Patch. No migration guide; [migrations/0.68.0.md](./migrations/0.68.0.md) covers the header around a `YolkNav`.

### Fixed

- `Select` from the main entry (`import { Select } from 'eidotter'`) no longer leaves the page blank in apps built with Vite 6 (esbuild 0.25; React error 130). Since 0.68.0 a name in `dist/index.es.js` was declared where that esbuild misses it. The per-component entries were not affected.
- `Header` with `layout="stacked"`, `brand="none"` and no `end` or `items`: the empty brand row no longer adds an 8px gap above the `nav` node, so a `YolkNav` there stands at the same height as on other pages.

## [0.68.0] - 2027-01-01

Visible minor. Upgrade guide: [migrations/0.68.0.md](./migrations/0.68.0.md).

### Added

- `YolkNav` and `YolkPage`: `parentSite={{ title, href }}`, the way back up to the site this one belongs to. The mouse on the yolk, or the keyboard's focus, brings a stem out of it with the parent's name; the site's own name makes room. On a touch screen it is there while the menu is open, on a phone as the menu's first line. The label `up` ("Up to") is read before the name.

### Changed

- `YolkNav` and `YolkPage` without `orientation`: the room decides. The menu is horizontal where its labels fit in one row beside `end`, and vertical where they do not; before, it was horizontal and the labels wrapped. `orientation` keeps one side.
- `YolkNav`: the yolk has no options any more (the layout switch on a resting mouse, a right click, the down arrow or a held finger). A right click on it opens the browser's own menu.
- `RetroEffects` has no flicker under `pure-amber` (and its old name `amber-mono`), as already under `dos-86`. Scanlines and glow stay. The other themes keep the flicker; `flicker={false}` turns it off there.
- `YolkNav` and `YolkPage`: the yolk stands at the same height on every page. The line for a name above it is kept without `site` too, on the landing page, on a phone and with every kind of `arms`: 32px at the yolk's default size. A header without a name is 32px taller, a landing page 19px, a phone's header with a name 6px.
- `YolkNav` with arms that serve: from 720px, the site's name (`site`) stands 6px further from the labels below it, 8px instead of 2px from their frames. The header is 6px taller, so the name keeps its place.

### Deprecated

- `YolkNav`: `defaultOrientation` (now the same as `orientation`), `onOrientationChange` (never called) and the labels `help`, `options`, `horizontal` and `vertical` (not used).

### Fixed

- `YolkPage` with `site` and the vertical menu: the content beside the menu starts at the yolk's height again, and its frame below the `end` slot. It started a line higher.
- `YolkNav` on a phone: the open menu of the landing page makes room for the last item's `description` too. The page's text ran over its last line.
- `YolkNav`: the hidden word "Menu" on the yolk takes no presses. Where it was wider than the yolk, it covered the left edge of the first label.

### Removed

- The class `eidotter-yolk-nav--named` on `YolkNav`'s root. No style needs it now.

## [0.67.1] - 2026-12-30

Patch. No migration guide; [migrations/0.67.0.md](./migrations/0.67.0.md) mentions the change.

### Fixed

- `YolkNav` with arms that serve: where the labels and the controls in `end` do not fit in one row, a `HeaderButton` or `DisplayMenu` with `labelDisplay="responsive"` becomes an icon first; the labels wrap only when that is not enough. The buttons became icons only below 640px, so five labels stood in two or three rows between 720px and about 980px. No change needed in a site that uses these two components; for controls of your own, `YolkNav`'s root has the attribute `data-tight` then (DMNC-1918).

## [0.67.0] - 2026-12-30

Visible minor. Upgrade guide: [migrations/0.67.0.md](./migrations/0.67.0.md).

### Added

- `YolkNav` and `YolkPage`: `arms` takes `'letgo'`, `'approach'` and `'stay'`, arms that serve the labels from underneath.
- `character` (`'quiet'`, `'everyday'`, `'minimum'`) and `values` (`weight`, `hold`, `speed`, `damping`) say how much such arms move, per menu.
- `back={{ label, onPress }}`: while the menu is open the yolk is an arrow, and a press on it leads back.

### Changed

- `YolkNav`: `arms` is `'letgo'` by default, was `'springy'`. The arms put the labels in their places and draw back into the yolk. The mouse on the yolk, or the keyboard's focus, brings them out again. Set `arms="springy"` to keep the menu as it was.
- With arms that serve, a horizontal menu's labels stand on the yolk's line, in one row with the `end` slot; the site's name stands above them. Closed, the yolk is three bars.

## [0.66.0] - 2026-12-30

Visible minor. Upgrade guide: [migrations/0.66.0.md](./migrations/0.66.0.md).

### Added

- `YolkNav` and `YolkPage`: `frame="none"`, no line and no frame at the content.

### Changed

- `YolkNav`: `frame` is `'none'` by default, was `'line'`. The line ran from the current label to the right end of `contentTarget`, whatever stood below it, and read as a loose end. Set `frame="line"` to keep it. `YolkPage` still starts with its frame (`'corner'`).

### Fixed

- `YolkNav` in a `<header>`: with the vertical menu, the `end` slot stays at the top right, as with the horizontal one. It stood under the last item (DMNC-1910).

## [0.65.0] - 2026-12-28

Visible minor. Upgrade guide: [migrations/0.65.0.md](./migrations/0.65.0.md).

### Added

- Two more arm colours, `--color-semantic-arm-5` and `--color-semantic-arm-6`, in every theme (also `dos-arm-5` and `dos-arm-6` in the Tailwind preset and the Swift tokens): light blue and white under `dos-86` and `cga-amber`, violet and black under `light` and `dos-86-light`. Each reaches 4.5:1 on the page (DMNC-1896).

### Changed

- `YolkNav` and `RestingHand` take six colours in turn instead of four, so the fifth and sixth item no longer repeat the first two. Items with their own `color` stay as they are.

## [0.64.1] - 2026-12-28

Patch. Nothing to change on your side.

### Fixed

- `YolkNav`: the row of labels no longer gives up width to the `end` slot, which stands above it, so six labels stay on one row down to about 900px. On the landing page every description sits the same way: beside its label, and below it on a phone (DMNC-1896).
- `YolkNav` takes less of the main thread, which a page change needs on a slow computer (DMNC-1791). At rest the yolk is drawn about 20 times a second instead of in every frame; it goes back to every frame as soon as something moves. Where its frames take long, it leaves every second one to the page while it moves; the movement takes as long as before. Attributes that have not changed are no longer set again, and the outline's angles take less time.

## [0.64.0] - 2026-12-28

Visible minor. Upgrade guide: [migrations/0.64.0.md](./migrations/0.64.0.md).

### Changed

- `YolkNav`: the yolk's options are real options only. Sunglasses, Walk and Sun are no longer offered; the desktop menu keeps the layout switch, and a phone or the landing page has no yolk options. The `sunglasses`, `sun` and `walk` labels are deprecated and unused; the tricks stay in the engine (`play()`).

## [0.63.2] - 2026-12-26

Patch. Nothing to change on your side; sites that stayed on 0.63.0 can take this one.

### Fixed

- `YolkNav` under the light themes: the current, opened, hovered or focused label keeps its own text on the fill again. 0.63.1 made it near-black there too, 2:1 on a dark arm colour. Only a resting label takes `text-on-light`.

## [0.63.1] - 2026-12-26

Patch. Nothing to change on your side.

### Fixed

- `Yolk`: an animated yolk no longer re-renders React on every frame; the frames are written into the SVG directly. A looping yolk had kept normal-priority work waiting, so page changes in a transition (React Router, Next.js) and lazy pages waited for it (DMNC-1791, found in Musikant).
- `YolkNav` under the light themes (`light`, `amber-paper`, `dos-86-light`): the labels' text is near-black in every state (`text-on-light`), because the CGA hues are pale there and fell to about 2:1 against the ground and under a fill. The border, the arm and the fill keep the hue.

### Deprecated

- `Connector`: a site uses the whole menu (`YolkNav` or `Rhizomorph`, fed by one `SiteMenu`), not arms alone. It still works and is removed in a later minor.

## [0.63.0] - 2026-12-24

Visible minor. Upgrade guide: [migrations/0.63.0.md](./migrations/0.63.0.md).

### Changed

- `TextScramble` and `useTextScramble`: four DOS effects that write the text one cell at a time, in a fixed order, as `variant`: `phosphor` (each cell lights up █ ▓ ▒ ░ and then shows its character, left to right; the new default), `typed` (behind the DOS underscore cursor), `count` (each cell counts up through the code page to its character) and `beam` (a reverse-video block runs along the line). The random glyphs of earlier versions are `variant="random"`; `characters` applies only to it. Visible: a `TextScramble` or a `Stat` with `scramble` that sets no `variant` now shows the phosphor effect. While the effect runs, screen readers get the whole text once. The hook also returns `cursor`.

### Added

- `checkSiteMenu()` and `siteMenuFor()` with the types `SiteMenu` and `SiteMenuEntry`: one menu shared by several sites, kept as data. `checkSiteMenu` lists what is wrong with a menu read from a file (version, a front door with an absolute address, at most six top entries and three levels, absolute and safe addresses, no label twice in one level). `siteMenuFor` turns the entries on a site's own origin into paths, so its router opens them and `activeHref` matches. The entries fit `YolkNav` and `Rhizomorph` as they are.


## [0.62.3] - 2026-12-21

Patch: `Alert` puts its text beside the icon, and the icons of `Alert` and `Notification` sit in one dotted ring. Nothing to change on your side; expect both to look different. A wide `Alert` is lower than before; a narrow one with longer text, as on a phone, can be taller, because the icon and the close button stand beside the text.

### Changed

- `Alert` and `Notification`: the icon sits in one ring of square pixel dots in the colour of the message, in place of the two faint circles.

### Fixed

- `Alert`: the text is beside the icon at every width. It was under the icon, also in a wide alert, because the rule for the wide layout never applied. The close button is part of the row and no longer lies over the content.

## [0.62.2] - 2026-12-21

Patch: YolkNav's mini yolk is easier to press on a phone, where it stops under the last line of the text. Nothing to change on your side.

### Fixed

- `YolkNav`: where the text starts less than 26px from the screen's edge, as on most phones, the mini yolk stops under the last line instead of beside it, so its touch area there is at least 24px wide. It clears the whole of a link or button at the end of the text. Without 48px of free content under the last line it stays beside it, and on its way down the page its touch area is still as narrow as the margin.

## [0.62.1] - 2026-12-21

Patch: a link at the start of the last line can be pressed again beside YolkNav's mini yolk. Nothing to change on your side.

### Fixed

- `YolkNav`: the mini yolk's touch area no longer covers the start of the text beside it, so a link at the start of the last line opens again instead of pressing the yolk. It stops 2px before the text and at the screen's edge. Close to the text it reaches out on the free side instead, up to 24px where the screen's edge leaves room.

## [0.62.0] - 2026-12-21

Visible minor: the mini yolk of `YolkNav` stops by the last line of the text, and a press on it opens the options of a `RestingHand`; a fan opened by a press has a slice to touch for each option. Upgrade guide: [migrations/0.62.0.md](./migrations/0.62.0.md).

### Added

- `RestingHand` opens from YolkNav's mini yolk: a press on the mini yolk opens the options of the text beside it, out of the yolk (`onOpenChange` reason `'yolk'`). Opened that way or by a held finger, each option in the fan has a slice to touch, from a little way out from the middle to beyond its button: up to three share a quarter, four or five a half circle. The circle in the middle cancels, as a press beside the options does. The option about to be chosen lights up and its arm thickens.

### Changed

- `YolkNav`: the mini yolk stops level with the last line of the text instead of in the window's bottom corner. It has a ring in the border colour around its yellow middle, leans towards a pointer that comes near and grows to meet it, and takes a finger in a 48px area. When the options go without a choice, it nods.

## [0.61.3] - 2026-12-20

Patch: a Tailwind v4 app's own theme values win over eiDotter's, `TimelineContainer` drills down under a controlled `zoomLevel` again, and an open `Section` no longer widens a phone page. Nothing to change on your side.

### Fixed
- `TimelineContainer`: drilling into a month from the default month level showed the days of the whole year; it shows that month's days now. The period filter used the number of breadcrumbs as if every drill started at the year.
- `TimelineContainer` with a controlled `zoomLevel`: clicking a bucket drills in again. It asks for the next level through `onZoomChange`; set `zoomLevel` to it and the breadcrumb and the period filter follow. A level you set on your own drops the breadcrumbs that no longer fit. Before, a controlled `zoomLevel` turned drill-down off without a word.

### Fixed

- `Section` (Accordion): an open Section with a long truncated line no longer grows wider than its column, so a phone page no longer scrolls sideways. A site's own `min-width: 0` on `.eidotter-section__content-inner` can go.
- Tailwind v4 apps: your own `@theme` values for Tailwind's variables (`--spacing`, `--leading-tight`, `--ease-out` and the like) now win over the ones `eidotter/styles` ships, whichever stylesheet loads first. They used to put every `p-*` and `m-*` back on eiDotter's scale. Pages without Tailwind keep eiDotter's values.

### Changed

- The form in `guidelines/report-a-component.md` has the fields of a component contract: parts, properties, states, words on screen, where it lives.

## [0.61.2] - 2026-12-20

Patch: on phones the yolk writes the page's title in sight, on the first visit and after a page change. Nothing to change on your side; what can go is in [migrations/0.61.0.md](./migrations/0.61.0.md).

### Fixed
- `YolkNav`: the title is seen while the yolk writes it and carries it to its place, also under a sticky header with a background. On phones it used to appear only below the header. A site's own rule that lifts the title above its header can go.
- `YolkNav` on phones: the title of a page chosen in the menu is written beside the yolk too, at twice the pace. It used to jump into its place while the menu closed.
- `YolkNav`: the title also stays clear of the controls in `end` when its place is far down the page.
- `FeedbackForm` stands in the middle of a `Footer`, like the text there.
- `Input`: `defaultValue` shows in the field.
- `DisplayMenu` with `defaultOpen`: closing it returns focus to its button.
- The Tabs docs no longer suggest Tabs for moving between pages.

## [0.61.1] - 2026-12-20

Patch: a security fix for links. Nothing to change on a site.

### Fixed
- Links: a `javascript:` address that starts with invisible control characters no longer counts as a safe link. This covers every component that takes an `href`, through the shared `isSafeHref`.

## [0.61.0] - 2026-12-20

Visible minor: nine new components for lists, forms, uploads and code; `YolkNav` gets a pulse and a landing page; `Rhizomorph` takes the sizes of `YolkNav`; the number of a `Gauge` stands in the middle of its ring. Upgrade guide: [migrations/0.61.0.md](./migrations/0.61.0.md).

### Added
- **`YolkNav` `site`: the site's name, and a landing page.** `site={{ title, href }}` puts the name above the yolk's line as a link. With up to six items, `href` is the landing page: the frame closes, the name comes down and becomes the page's `<h1>`, and the menu hangs below it with each item's new `description`. Choosing an item goes back the same way. With more items it is a page like the others. `YolkPage` takes it too.
- **`YolkNav` `pulse`: a new page reaches the yolk.** When the current page changes while the menu is open, its label sends a drop of its colour home along its arm. The yolk swells and takes the colour for a moment, and then the colour runs round the frame. On by default; `pulse={false}` changes the frame at once, as do reduced motion and a phone. `--effect-web-yolk-pulse-speed` (1400 px a second) sets its pace. `YolkPage` takes it too.
- **`Table`: rows and columns, with sorting, selection and a menu of actions for each row.** Built on React Aria, so arrow keys and screen readers work. Columns marked `wideOnly` go on a narrow place.
- **`ActionMenu`: a button that opens a list of actions,** three dots or a button with text. Items can have a key beside them, a menu of their own, or be on or off. The options of a `RestingHand` are valid items.
- **`ActionBar`: a bar for what waits for a decision,** such as "2 selected" or "Unsaved changes", with up to three buttons.
- `Icon` `More`: three dots.
- **`CmdPalette` groups and recents:** `grouped` puts the items under headings drawn from their `type`; `recent` shows the items used last on top.
- **`Select` groups:** options with the same `group` stand under one heading, in every kind of Select.
- **`RadioGroup`:** one choice out of a few, all of them in sight.
- **`ThemePicker`:** pictures of the themes for a settings page, with "System" as a choice. `deviceIsLight()` and `onDeviceLightChange()` read and follow the setting of the device.
- **`UploadList`:** the files of a `Dropzone` and how far each one is, with cancel, remove and try again.
- **`DateRangeInput`:** from one date to another, with common ranges beside the calendar.
- **`TrendLine`:** one value over days, with a range that the site supplies. Missing days are dashed.
- **Chat:** `onStop` shows a stop button while an answer runs, and a message takes `below`, for its steps and sources.
- **`CodeBlock`:** code in a window, with a button that copies it.
- Stories and a guide for a search without results and for applied filters.
- **Storybook page "Yolk Tokens":** a slider for each of the eight yolk tokens, next to `YolkPage`, `Rhizomorph` and `RestingHand`, with the CSS for your own site. For eiDotter itself, `npm run tune-yolk -- size=48` opens a pull request with new defaults.
- `TimelinePage` `headingLevel` (2 to 5) for a page inside another section, and `emptyLabel`. `ChatHistory` and `ChatContainer` `emptyLabel`, to translate "Awaiting input...".

### Changed
- `Gauge`: the number stands alone in the middle of the ring. `secondary` moves under the ring at every size, as `sm` already had it.
- `FeedbackForm` stands at the left edge of its column, like the text around it, and no longer centres itself.
- `LabeledProgress` with a `valueSuffix` other than `%` shows `value`, not the percentage: "18/24" where it said "75/24". The same text is its `aria-valuetext`.
- **`Rhizomorph` takes its sizes from the yolk's tokens, as `YolkNav` does.** The node is `--effect-web-yolk-size` (44px, was 48px) and the first tag starts 1.6 nodes from the left (70px, was 78px). Tags, nested lines and the content's border are `--effect-web-yolk-line` wide (2px, was 1px), the arms follow `--effect-web-yolk-arm-weight` (1.2, a fifth thicker; more than five share the room), and the pulse and the yolk's body follow `--effect-web-yolk-pulse-speed` and `--effect-web-yolk-flow`. How to keep the old sizes: [migrations/0.61.0.md](migrations/0.61.0.md).

### Fixed
- `YolkNav`: on narrow phones the page title stays clear of the controls in `end` while the yolk pushes it to its place.
- `InlineLink` in AI-marked text: the label no longer disappears under the mouse or with keyboard focus, and the arrow shows in Safari.
- `YolkNav`: the arms' canvas no longer makes a phone page wider than the window while it loads or turns.
- `Checkbox`: the tick has no dark smear around it under `amber-paper` and `dos-86-light`.

## [0.60.0] - 2026-12-20

Visible minor: every label of `YolkNav` has an arm of its own, `YolkPage` has a frame, and `Tooltip` and `FeedbackForm` are new. Upgrade guide: [migrations/0.60.0.md](./migrations/0.60.0.md).

### Added
- **`FeedbackForm`: a way to give feedback at the end of a page.** One quiet line opens a small form: a message, its kind (idea, problem, other) and an optional mail address. `onSend` does the sending and returns a reference. If it fails, the form says so and keeps the text. All texts can be replaced with `labels`.
- **`YolkNav` `arms`: three kinds of arms.** `springy` (default) is thrown out of the yolk and swings into place, `loose` hangs like a rope, `comb` is thrown as ropes and then pulled straight side by side. `YolkPage` takes it too.
- **`YolkNav` has a third level.** `children` of an item can have `children` too, and the way to the current page is open from the start. The vertical menu is the clearer one for it.
- **`YolkNav` `neighbours`: what the items beside an opened one do.** `reinforce` (default): the opened item's arm gets heavier and theirs thinner. `fade`: their arms step back. `leave`: they go until it is closed. `stay`: nothing. Labels keep at least 85% of their brightness, and all of it with more contrast.
- **Arrow keys in the `YolkNav` menu.** They go along a level, into the next and out again; Home and End go to its ends. Escape closes one level, now also on the opened item itself. Tab works as before.
- **`YolkNav` `frame`: the yolk's arm becomes a frame around the page.** `corner`: the yolk is the frame's corner, with the menu and the content inside. `content`: round the content, held by the current label; beside a vertical menu `corner` is this too. `line`: the top or left edge of before. The frame has the colour of the current label. `YolkPage` starts with `corner`, `YolkNav` alone with `line`.
- **`--effect-web-yolk-size` (44px): one token for the scale of a `YolkNav` page.** The yolk, its arms, the gaps, the frame's corner, the side menu and the mini yolk are shares of it. The story `YolkNav/Frame` has a control for it.
- **Two more tokens for the feel of the yolk:** `--effect-web-yolk-slack` (how loose a `loose` arm hangs) and `--effect-web-yolk-flow` (how far the yolk's body runs into the arms). The story `YolkNav/Arms` has a control for each of the six.
- `guidelines/report-a-component.md`: what to do when no component fits (build your own, then report it). It replaces the lists in `COMPONENT_BACKLOG.md`.
- `guidelines/changelog-convention.md`: an optional changelog style for the people who use your app.
- **`Icon`: ten icons for music and sound.** `Microphone`, `Microphone Off`, `Microphone Recording`, `Drum`, `Music Keyboard`, `Guitar`, `Violin`, `Trumpet`, `Bass Clef` and `Waves`. The guitar, violin, trumpet, bass clef and the recording dot are our own drawings; the rest are pixelarticons.
- `Icon` `size="XS"`: 16 px, for an icon beside a line of text.
- `ICON_NAMES`: every icon's name, e.g. for a picker.
- Storybook shows all icons and sprites on one page (Content/Icon, Icons And Sprites), and the Icon guide says how to add an icon or a variation of one.
- `RestingHand` `layout="column"`: the options one under the other on one edge, for labels one has to read through. The fan stays the default; with too little room or more than five options it still becomes a column by itself.
- `RestingHand` options take an `icon`. With one on every option and labels of a word or two, the fan draws round buttons: the stem grows out of the fingertip and widens into the button in one outline, the icon in the middle and the label on the rim. A label too long for the rim, a column or a tight place keeps the boxes, with the icon before the label. Options without icons look as before.
- **`Tooltip` and `TooltipLayer`: a short text about a control, with the key that does the same.** Mount the layer once; any element with `data-tip` (and `data-tip-key`) then has a tooltip: after a short delay under the mouse, at once on keyboard focus, never on touch. It stays while the pointer is on it and Escape takes it away.
- `IconButton` and `Button` with `href` pass `data-*` attributes on to their element, as `Button` already did.

### Changed
- **Every label of `YolkNav` has an arm of its own.** It carries the label out of the yolk and runs into the label's outline, where one bundle of thin lines ran behind all of them. Labels in a row stand below the yolk's line, so the header is about 70px taller; a column stands to the right of the yolk and is 264px wide instead of 232px. The labels of a wrapped row have no arm.
- **New defaults of the yolk's tokens:** arm weight 1.2 (was 1), line 2px (1px), spring speed 3.5 (2.6), damping 0.6 (0.7). `RestingHand` gets the stronger outline and arms and keeps its pace: it moves at three quarters of the spring speed. A site that sets the speed or damping itself will see `RestingHand` and the mini yolk move a little slower and calmer.
- **`YolkPage` has a frame.** Its text stands one yolk and a gap from the left, where the labels start, and 0.6 yolks from the other sides. `frame="line"` is the page without one.
- The yolk of `YolkNav` is 44px wide (was 48px), and what belongs to it is as much smaller. `place({ scale })` counts from the new size.
- `YolkNav` `end` is centred on the yolk's line, and no longer fades while the options are open.
- `YolkNav` shows `neighbours="reinforce"` beside an opened item; `neighbours="stay"` is the look of before.
- The options of the yolk always close an open menu while they are there; it comes back afterwards.

### Fixed
- `RestingHand`: a column of options at the right edge opens to the left; it was pushed back over its own arms.

## [0.59.1] - 2026-12-20

### Changed
- **The options of `RestingHand` always grow from the pointer.** A small ring forms around the cursor, or a wider one around a finger, and the options grow out of it. The mini yolk of `YolkNav` no longer comes to the hand; it only follows the reading. Near an edge the labels move, never the place they grow from. The wink is the same ring.

## [0.59.0] - 2026-12-20

Visible minor: the resting hand opens like a hand, and a mini yolk follows the reading. Upgrade guide: [migrations/0.59.0.md](./migrations/0.59.0.md).

### Added
- **`YolkNav`: a mini yolk follows the reading.** It comes out of the yolk when the page is scrolled, goes down the left side of the content, and back into the yolk at the top. `readingMark={false}` leaves it out.
- **Four tokens for the feel of the yolk and its arms:** `--effect-web-yolk-arm-weight`, `-line`, `-spring-speed` and `-spring-damping`. They are read where the parts are drawn, so a theme, a site or one part of a page can set its own. The defaults keep the widths of 0.58.
- **`data-resting-hand-clear`** marks a site title that the options of `RestingHand` never cover.

### Changed
- **The options of `RestingHand` fan out up and to the right**, on a golden spiral, where they hung on a comb. The first option is the nearest. The fan turns, slides in or opens to the left near an edge, and stays clear of the menu and the site title. The arms are tapered and run into the outline of each label.
- **On a page with a `YolkNav`, its mini yolk comes to the resting hand**, and goes back afterwards. Anywhere else the plain dot stays.

## [0.58.1] - 2026-12-20

Patch: the page stays readable while the yolk's options are open, and `RestingHand` works inside AI-marked prose. No upgrade guide.

### Fixed
- **`YolkPage` no longer fades while the yolk's options are open.** The content dropped to 30% opacity; now it stays as it is. The header's end slot still steps back.
- **The options of `RestingHand` are readable inside AI-marked prose.** Inside `data-ai-block` their labels were invisible.

## [0.58.0] - 2026-12-20

Visible minor: the site title glows on hover, and the resting hand gesture draws a plain dot. Upgrade guide: [migrations/0.58.0.md](./migrations/0.58.0.md).

### Changed
- **The site title in the retro `Header` glows on hover and keyboard focus**, as well as taking the lighter colour. The glow follows the theme: none under `amber-paper` and `dos-86-light`, and none in high contrast. The rest of the header keeps its colour-only hover.
- **`RestingHand` draws a plain dot where it drew a small yolk**, also for the `wink`. A page has one yolk, and that is the site's. The dot takes the colour the arms start in, so it is amber in the dark themes and dark on a light ground. `.eidotter-resting-hand__yolk` and `.eidotter-resting-hand__wink` are now `.eidotter-resting-hand__dot` and `.eidotter-resting-hand__dot--wink`.

### Documentation
- The default `Header` brand is the standard site title: one per site, top left, the site's address, linking home, and never a page or section heading (`guidelines/components.md`).
- `RestingHand` has a Docs page in Storybook, with controls for `rest`, `delay` and `wink`.

## [0.57.0] - 2026-12-19

Visible minor: the resting hand gesture, a calmer `YolkNav`, landmark names that say what they show, and one CGA theme less. Upgrade guide: [migrations/0.57.0.md](./migrations/0.57.0.md).

### Added
- **`RestingHand`: options for any surface, for a hand that rests on it.** When the mouse lies still for about a second, the yolk comes with what can be done there. A right click, the keyboard's menu key (or Shift+F10) and a held finger open the same options. `options` is a list or a function of the place; surfaces nest, and the innermost one with options answers. `rest={false}` leaves out the resting mouse, `wink` shows where nothing is offered.
- **`YolkNav`: the mouse on the yolk or on the title brings a closed menu** (`onOpenChange` reports `'hover'`).

### Changed
- **`YolkNav`: on the next page the title comes out of the chosen item.** The label's text moves down from its tag and grows into the heading, and the menu stays. The yolk types the title only where a visitor lands, once per browser tab; `replayTitle()` still types it.
- **`YolkNav`: the title typed on landing stays clear of the `end` slot**, also on narrow phones.
- **`YolkNav`: the options come when the mouse rests on the yolk**, and look like the menu: tags on a comb of arms under the yolk. Right click, press and hold and the down arrow work as before.
- **The wordmark is readable in every theme**, at least 4.5:1 on the page and on a card: "ei" takes the secondary text colour (it was 2.1:1 to 3.7:1 in the amber themes), and `light` uses the darker amber.
- **Default names of landmarks say what they show**: `Pagination: March 2026` (when `position` is a string), `Breadcrumb: Rice`, `Timeline: 2024 to 2026`, also for the list and the detail in master-detail mode. Two on a page no longer share a name. A label you pass is used as it is; a test that looks for the old default names needs the new ones.
- **`cga-mode5` is now another name for `cga-mode4-p1`.** The two looked the same on a page. `data-theme="cga-mode5"`, `.theme-cga-mode5`, `eidotter/themes/cga-mode5.css` and `eidotter/terminal/cga-mode5.json` keep working and give Mode 4, palette 1: magenta where Mode 5 had red. The name is deprecated.

## [0.56.1] - 2026-12-19

Patch: types for `nodenext` projects, readable status colours under `cga-amber`, and more attributes on `Button`. No upgrade guide.

### Added
- **`Button` takes `id`, `aria-labelledby` and `aria-describedby`** in both modes, `aria-pressed`, `aria-expanded`, `aria-controls` and `aria-haspopup` as a button, and `aria-current` as a link. A button already passed them on, but TypeScript rejected them; a link dropped them.

### Changed
- **Status colours under `cga-amber` are readable on a card.** On `background.secondary`, success and info text take the bright DOS green and cyan (they were 3.7:1 and 4.0:1, now 8.7:1 and 9.4:1), and error text and `status.error` take a lighter red, `#FF8080` (was 3.7:1, now 4.8:1). The `Checkbox` mark has no glow there, because the glow dulled it. Other themes are unchanged.

### Fixed
- **TypeScript projects with `"moduleResolution": "nodenext"` (or `node16`) get the package's types.** Every import from `eidotter` was `any` there, without an error, so a missing or wrong prop was not reported. Such a project can see new type errors after the update, for places that were wrong before.

## [0.56.0] - 2026-12-19

Visible minor: the legal clauses need your own name and address, the modern light theme is in JetBrains Mono, and there are 12 DOS-game sprites. Upgrade guide: [migrations/0.56.0.md](./migrations/0.56.0.md).

### Added
- **`--typography-font-family-display`** (`font-dos-display`): the DOS face in every theme. The brand, `Terminal` and `CommandPrompt` read it.
- **`Sprite`: 12 pixel drawings in the style of DOS games.** `<Sprite name="hammer" />`, also `key`, `floppy-disk`, `magnifying-glass`, `coin`, `potion`, `chest`, `scroll`, `hourglass`, `wanderer`, `skull` and `door`. `size` is 48 by default, `animated` plays the frames (never under reduced motion), and `title` gives the sprite a name; without it, screen readers skip it. The colours follow the theme, amber shades only under `pure-amber` and `amber-paper`. `SPRITE_NAMES` lists the names.
- **Sprite colours**: `--color-sprite-*`, 12 colours and an outline, in every theme.

### Changed
- **BREAKING: the legal clauses have no built-in name and address.** `AddressBlock`, `ImpressumAddress`, `ImpressumResponsible` and `DatenschutzController` require `name` and `address`; `address` is new on the last two. Before updating, pass your own to each of them: `<ImpressumAddress name="Erika Mustermann" address={<>Musterstraße 1<br />12345 Musterstadt</>} />`. TypeScript reports every place that lacks them under `"moduleResolution": "bundler"`; under `nodenext`, and in plain JavaScript, the address block is empty without an error, so search for the four names. The Storybook examples show a made-up person.
- **`light` is in JetBrains Mono, text and headings.** `--typography-font-family-primary` and `--typography-font-family-heading` point at the body face there, so text widths change a little; a header no longer moves between `dos-86` and `light`, and now does between `pure-amber` and `light`; every DOS theme, `amber-paper` and `dos-86-light` included, keeps its typefaces. Display numbers (`Stat`, `Gauge`, `VitalsStrip`) follow the headings. To keep the DOS face: `[data-theme="light"] { --typography-font-family-primary: var(--typography-font-family-display); --typography-font-family-heading: var(--typography-font-family-display); }`.

## [0.55.0] - 2026-12-19

Visible minor: a header whose yolk is the menu, nested menus that show the way to the page, and themes that work on a part of a page. Upgrade guide: [migrations/0.55.0.md](./migrations/0.55.0.md).

### Added
- **`Rhizomorph` `layout="beside"`.** The second level is a column beside the content, hanging from the yolk; a third level is a row above the content, and a line runs from the current page's tag to the content. Under 720px it is the same as `"rows"`.
- **`YolkNav`: a site header with one yolk, and the yolk is the menu button.** The menu's labels stand in line with it, drawn as tags, and one bundle of arms runs through them and gets thinner from label to label, as in `Rhizomorph`; the current page is the filled one. In a row or in a column beside the page, on phones always in a column. The yolk types the page's title beside itself and an arm pushes it to its place, and the current item's line runs on as the edge of the content. A press answers at once, whatever is moving. Press and hold, a right click or the down arrow open three options: the other layout, sunglasses, a walk. An item with `children` opens a second level under it. The title and content are the page's own, found by `titleTarget` and `contentTarget`; the heading is visible without JavaScript. The `ref` offers `play()`, `place()` (the page draws the yolk elsewhere, for example along a scroll story), `comeHome()`, `setOpen()` and `replayTitle()`; `onOpenChange` says whether a press, the page or the yolk itself moved the menu. Under reduced motion everything is in its place at once. Two levels at most; `Rhizomorph` has more.
- **`YolkPage`**: `YolkNav` with its page. It renders the title and the content and moves them aside for a vertical menu.
- **Arm colours**: `--color-semantic-arm-root` and `--color-semantic-arm-1` to `-4`, in every theme, at least 4.5:1 on the page.

### Changed
- **`Rhizomorph` shows only the path on a phone.** Under 720px a level you have chosen from shows only the chosen tag, so three open levels take three short rows instead of up to six, and the header does the work of a breadcrumb. Pressing a tag shows its whole level; pressing it again goes one level up. `narrowPath={false}` keeps every open level in full.
- **`--terminal-*` variables are overrides only.** They were declared on `:root`, so a `Terminal` in a themed part of the page kept the page's colours. Setting them works as before; CSS that reads one needs a fallback.
- **Storybook has an introduction, groups and the DOS look.** Seven groups by purpose replace one long list, guides sit with their component, and the frame is drawn in the theme. Component addresses stay the same.

### Fixed
- **A theme on a part of a page is complete.** An element with its own `data-theme` inside a page with another theme kept the page's value for every token its theme does not declare, for example dark text on a dark card. Every `theme.*.css` now restates those tokens for that case. A theme on `<html>` or `<body>` is unchanged. A token that a site sets on `:root` no longer reaches into such a part. The AI marker follows too.
- **`Rhizomorph`: tags that open a level have the body size**, as the links beside them; they were fixed at 16px.
- **Size tables in six guides** name the sizes the components have.

## [0.54.0] - 2026-12-18

Visible minor: readable text under `light` and `cga-amber`, labels for sites in other languages, and fixes in the chat and prompt components. The first npm release after 0.52.0; it includes everything listed under 0.53.0. Upgrade guide: [migrations/0.54.0.md](./migrations/0.54.0.md).

### Added
- **`CommandPrompt` recalls earlier commands** with arrow up and down, as DOSKEY did, and returns to the line being typed. The history lives as long as the component; a command repeated in a row is kept once.
- **Labels for the fixed English strings in twelve components.** A German page can now name every control: `labels` on `Nav`, `Header`, `Terminal`, `Select`, `InlineExpand`, `TimelineContainer`, `TimelineFeed` and `TimelinePage`; `linksLabel` on `Footer`, `inputLabel` on `ChatInput` and `ChatContainer`, `progressLabel` on `HoldToComplete`, `aria-label` on `CommandPrompt` and `Breadcrumb`. Every default is the string used so far, so nothing changes without them. Timeline dates stay in US English.
- **`armWidth(t)` and `armColour(t, from, to)`**: the width and the colour of a Rhizomorph arm at a point along it, for a site that draws its own arms. Exported from `eidotter` and from `eidotter/components/Rhizomorph`; pure functions that also run on the server.
- **The accessibility gate runs under every theme.** `npm run test-a11y -- --theme <name>` loads every story under that theme, and CI runs all nine. One list of known failures serves all of them; it went from 17 stories to 8.
- **`eidotter/display-theme`: the theme helpers on their own** (`resolveDisplayTheme`, `displayMenuItems`, `syncThemeColor` and their types). They were only in the `.` barrel, so a site that imported its components one by one still shipped all of eidotter for these three functions. Without the barrel, dmnc.online went from 224 to 140 kB of gzipped JavaScript. The barrel exports are unchanged.

### Fixed
- **`AIText` showed its screen-reader prefix.** `AIText.css` was never imported, so the package shipped without it and "AI-assisted:" was visible before every marked phrase. A site that carries its own `.eidotter-ai-text__sr-only` rule can delete it. A test now fails when a component stylesheet is not imported by shipped code.
- **Enter during an IME composition.** In `ChatInput`, `CommandPrompt` and `CmdPalette`, the Enter that confirms a Japanese, Chinese or Korean candidate sent the unfinished text or opened a result. It now only confirms the candidate.
- **`ChatHistory` scrolls only itself and follows a streaming reply.** It called `scrollIntoView`, so loading a page with a chat further down scrolled the whole page to it, and a reply that grew while streaming ran out of view. The log now follows new messages and a growing reply, stops when the reader scrolls up, and resumes at the end or with the next user message. The scroll is not animated under reduced motion.
- **`npm run create-component <Name>` works again.** It crashed on every run (`require is not defined`). It now writes a component, styles on existing tokens, stories, a test and the index files in the current pattern, without prompts, and prints the lines to add elsewhere. Repository tooling only.
- **`Section` (Accordion) keeps its expanded and hover fills in a Tailwind v4 app** that loads eidotter in a cascade layer, the recommended setup. The header carried `bg-transparent` and `text-inherit`, which the app's own utilities layer applied over the fills. An override that puts the fills back can be deleted.
- **`Terminal` no longer adds a `main` landmark.** Its content had `role="main"`, so a page with a Terminal inside its own `<main>` had two, and one more for each further Terminal. A test that finds the Terminal content by that role needs another query.
- **Alert, Notification and DosFigure text is readable under the `light` theme.** Alert error and success text, the supporting text and the figure caption used CGA primitives meant for a dark ground (2.0 to 3.3:1 on the light page). They now use the theme's error, success and muted text colours, at least 4.5:1. Other themes are unchanged.
- **Resting tabs, filters and breadcrumb links are readable under the `light` theme.** They were brand text at 70% opacity (2.8 to 3.0:1); they are now muted text at full strength and take the brand colour on hover. Other themes are unchanged.
- **`CopyButton` says when a copy fails.** A refused copy left the button unchanged; it now shows `[!!]` with the name "Copy failed" for the same 1.5 seconds. `failedLabel` and `failedTitle` change the texts.
- **Muted text under `cga-amber` is readable.** `text.muted` was CGA brown `#AA5500`, 3.93:1 on the screen and 2.20:1 on a card; it is now `#D39E69`, the same hue lightened, at 8.70:1 and 4.88:1. Resting tabs, filters and breadcrumb links use it at full strength instead of amber at 70%.
- **More readable text under the `light` theme.** Text tags with a `color` mix it with the theme's ink (the CGA colours were 1.7 to 3.3:1 as text; the border keeps the colour), the checked mark in `Checkbox` has no glow, the resolution tag in `DosFigure` has a solid ground, and a stale value in `Gauge` and `VitalsStrip` is dimmed less.
- **`Nav`: the mobile panel's id is unique.** Every `MobileNav` used the id `eidotter-mobile-nav-panel`, so a page with two Headers repeated it and the second MENU button named the first panel. The id is generated now. If your CSS or scripts use the old id, select `.eidotter-nav__panel` instead.

## [0.53.0] - 2026-12-18

Not published to npm on its own; its changes are in 0.54.0. Visible minor: readable `Button` text under `light`, and timeline rail titles that wrap. Nothing is breaking. Upgrade guide: [migrations/0.53.0.md](./migrations/0.53.0.md).

### Added
- **`LegalPage` `titleLevel` (`1 | 2`, default `1`).** Pass `2` when the legal page is shown inside a page that already has its `<h1>`, so the page keeps one top-level heading. The title carries the class `eidotter-legal-page__title`, which the hero styles now target instead of `h1`.

### Changed
- **Storybook 11 (DMNC-1736).** `storybook` and the `@storybook/*` addons are on 11.0, `@storybook/addon-designs` on 13.0. The Storybook config needed no change.
- **The accessibility gate no longer uses `@storybook/test-runner` (DMNC-1736).** Storybook 11 does not support the test runner. `npm run test-a11y` now runs `scripts/test-a11y.mjs`, a Playwright script that reads the built Storybook's `index.json` and checks each story on its own page: the `noOverflowAt` / `noHeaderEndClip` layout guard, the `stable` guard, and the axe scan with the same tags, allowlist (`.storybook/a11y-known-failures.json`), environment variables and report lines as before. `.storybook/test-runner.ts` is gone. On the same build it visits the same 723 stories and reports the same violations as the old runner.

### Fixed
- **`Stat`: the trend's `aria-label` sat on a `<span>` with no role**, which ARIA does not allow (axe `aria-prohibited-attr`). The span now has `role="img"`; its accessible name is unchanged. This adds one attribute to the markup of a `Stat` with `trend` and neither `goodDirection` nor `trendLabels`; a consumer that snapshots that markup updates the snapshot.
- **`Button` secondary, tertiary and ghost text under `light`.** The label used the brand fill colour (`background.brand`), 1.55:1 on the button's own surface. It now uses the brand text colour (`text.brand`), which is darker under `light`. The two tokens have the same value in every other theme, so nothing else changes.
- **Timeline master-detail rail.** A long entry title wraps onto a second line instead of being cut off at 16rem with an ellipsis (a third line is still cut). The open entry now answers the pointer: its border thickens inward on hover. Found on eidotter.com, where "v0.52: Fluid body size" read "Fluid body …".

## [0.52.0] - 2026-12-08

Visible minor: body text grows with the viewport under every theme, from 16px on phones to 18px on wide screens. 0.51.0 did this under `dos-86` and `dos-86-light` only. Upgrade guide: [migrations/0.52.0.md](./migrations/0.52.0.md).

### Changed
- **Fluid body size under every theme (visible, DMNC-1739).** `--typography-font-size-text-base` is `clamp(1rem, 0.9rem + 0.35vw, 1.125rem)` on `:root` (16px up to about 460px viewport width, 18px from about 1030px) and `--typography-line-height-text-base` follows at the same ratio. Pure Amber, `amber-paper`, `light`, the CGA themes and a page with no `data-theme` now scale like `dos-86`. No theme file declares the two variables any more. Headings, display sizes and the Terminal and CommandPrompt bitmap sizing keep their fixed steps. Under the pixel-face themes the text is no longer on the 16px cell at wider viewports, so its edges are smoothed; opt out by setting the two variables back to `1rem` / `1.25rem` on `:root` or on one theme's selector.
- The Tailwind preset's fallback for `text-dos-text-base`, `text-xs`, `text-sm` and `leading-dos-text-base` stays `1rem` / `1.25rem` (the minimum of the clamp), and the Swift package keeps `fontSizeTextBase` at 16.

## [0.51.0] - 2026-12-08

Visible minor: under the `dos-86` theme (the default of the display helpers) and its light theme `dos-86-light`, body text grows with the viewport, from 16px on phones to 18px on wide screens. Every other theme, and a page that sets no `data-theme`, keeps 16px. Upgrade guide: [migrations/0.51.0.md](./migrations/0.51.0.md).

### Changed
- **Fluid body size under dos-86 and dos-86-light (visible).** `--typography-font-size-text-base` is `clamp(1rem, 0.9rem + 0.35vw, 1.125rem)` in those two themes: 16px up to about 460px viewport width, 18px from about 1030px, linear in between. Its line height `--typography-line-height-text-base` follows at the same ratio (`clamp(1.25rem, 1.125rem + 0.4375vw, 1.40625rem)`, 20px to 22.5px). The 16px floor stays, so phone inputs never zoom. Only these two themes change because their component text is the body face (JetBrains Mono), which renders cleanly at in-between sizes; under every other theme body text is the pixel display face, which softens between its steps, so `pure-amber`, `amber-paper`, `light`, the `cga-*` themes and the bare `:root` keep `1rem`. Headings and display sizes (`text-dos-text-xs` to `-xl`, `text-dos-display-*`) keep their fixed steps; Terminal and CommandPrompt keep their bitmap sizing. Controls keep their minimum heights and grow with the text (2 to 2.5px taller at 18px; Button `md` 36 to 38px, Input 40 to 42.5px); nothing clips.
- **`text-dos-text-base`, `text-xs`, `text-sm` and `leading-dos-text-base` read the CSS variables** (`var(--typography-font-size-text-base, 1rem)`, `var(--typography-line-height-text-base, 1.25rem)`) in the Tailwind preset and in `dist/eidotter.css`, so the theme value reaches every component. Without `tokens.css` the fallback is the old literal.
- **Desktop `Nav` links, the `DosWindow` body (and so `Card`, `DosFigure` and `Bench` bodies) and the expanded `TimelineContainer` card body set the body size** (`--typography-font-size-text-base`) instead of inheriting the page's font size, so they follow the fluid size with the rest of the component text. Under every other theme this is 16px, as before on a page with the browser default size; a page that sets another root font size sees these three at 16px now.
- `scripts/check-figma-tokens.mjs` reads a `clamp()` value as its minimum (Figma keeps the 16px floor).

## [0.50.0] - 2026-12-04

Minor, additive: nothing breaks and nothing an existing consumer shows changes. **Six form and flow components arrive: `Stepper`, `NumberInput`, `DateInput`, `Textarea`, `Dropzone` and `Slider`.** All take their labels as props (English defaults), share Input's frame, label, hint and error text, and are client components reachable through the `.` barrel and `eidotter/components/<Name>`. `Icon` gains `Upload` and `Calendar`; `@internationalized/date` is a new dependency (DateInput). Also: `dismissNotification(id)` plays the exit animation. No upgrade guide is needed; `^0.49.0` consumers bump to `^0.50.0` explicitly.

### Added
- **`Slider` (new, DMNC-1725).** One value (a number) or a range (a `[min, max]` pair, two thumbs) on React Aria's Slider: arrow keys, Page Up/Down, Home and End move by `step`, and a range keeps min at or below max. Square 24px thumbs on an 8px track; the selected part is a solid brand fill against the outlined, empty rest. `valueLabel` draws the formatted value under each thumb (default), in a box over it, or not at all; the first and last labels align inwards, and two range labels that would touch merge into one. `showOutput` prints the whole value at the end of the label row. `formatOptions` formats every value (currency, percent) in the app's locale. `thumbLabels` names the two thumbs of a range (default "Minimum", "Maximum"). `label`, `description`, `errorMessage` with `variant="error"`, `disabled` and `name` (a range submits two values under the same name) as on Input and Select. Each thumb carries a centre dot that marks the exact value under it; brackets appear around a thumb on hover and while it is dragged; the value label (or the output) inverts while its thumb is dragged, and a slider with neither shows the value over the thumb while it is dragged or focused by keyboard. The thumb's hit area grows to 44px under a touch pointer.

- **`Dropzone` (new): a file drop area with a browse button (DMNC-1725).** Built on React Aria `DropZone` and `FileTrigger` with the link `Button`: drop, paste or choose files; `accept` (MIME types, `image/*` wildcards, extensions), `maxSize` (bytes) and `maxFiles` are checked on every file, `onFiles` gets the accepted files and `onReject` the rejected ones with a reason (`type`, `size`, `count`), and the box shows one message per rejected file under it (`role="alert"`) until the next accepted selection. A 1px dashed border at rest, a 2px solid brand border and an inverted icon box with "Drop to add" while files are dragged over (the box does not change size), `error`, `disabled` and `loading` (indeterminate `Progress`, `aria-busy`). Every string is in `labels`. It uploads nothing and lists nothing: render the chosen files as `children`. Also the `Upload` name in `Icon`.

- **`DateInput` (new): one date in a form field (DMNC-1725).** Typed by segments in the locale's order (`I18nProvider`; de-DE shows `16.04.2028`, en-US `04/16/2028`), arrow keys step a segment, or chosen in a calendar popover from the `IconButton` at the end of the field ("Open calendar"; Alt+ArrowDown in the field). The value is an ISO date string: `value` / `defaultValue` / `onChange(value: string | null)`, `minValue`, `maxValue`, `isDateUnavailable(iso)`; `name` submits the ISO string. Choosing a day commits it and closes the calendar. The frame is Input's (`label`, `description`, `errorMessage`, `variant`, `disabled`, `isRequired`); `firstDayOfWeek` overrides the locale's first column; `labels` translates the three button names. Built on React Aria `DatePicker`; adds `@internationalized/date` to `dependencies`. No time and no range in this version. Also the `Calendar` name in `<Icon>`.

- **`NumberInput` (new): a number field with step buttons (DMNC-1725).** Built on React Aria `NumberField`: the locale formats and parses the value (`1,080.50` in en-US, `1.080,50` in de-DE through `I18nProvider`), `minValue` / `maxValue` / `step` clamp and snap it, and the arrow keys, Page Up/Down, Home/End and the wheel (while focused) step it. Input's frame, label, hint and error text; the step buttons sit inside the frame: `controls="sides"` (default, minus and plus), `"stacked"` (a chevron column at the end) or `"none"`. The buttons are IconButtons with the inverted hover, stay out of the Tab order, are disabled at a bound and are 44px wide unless the only pointer is a mouse. `formatOptions` (`Intl.NumberFormat`), `align="end"` for amounts in a column (tabular figures), `labels` for the buttons' names, `name` submits the raw number. Also `IconButton` `slot`, for a button a React Aria field fills in.

- **`Stepper` (new).** Progress steps for a multi-step flow, such as a checkout: a `group` (`label`, default "Progress") holding an ordered list, one 32px square marker per step joined by a connector, the label under it and an optional `description`. `current` (zero-based) makes earlier steps complete and later ones upcoming (`current >= steps.length`: all complete). Complete is a fill with a check glyph, current a solid border with the number and `aria-current="step"`, upcoming a dotted border; the connector is solid after a completed step and dotted towards an upcoming one, so colour never carries the state alone. Each item reads its status and position before its label ("Completed: Step 1 of 4, Cart"); `labels` translates the status words and the position text. Below a 480px container width the horizontal row keeps only the markers and shows one line under them ("2/4  Shipping", from `shortLabel` when given); the labels stay in the accessibility tree. `orientation="vertical"` is a list with the marker on the left. With `onStepPress`, completed steps are buttons (inverted hover, focus ring); current and upcoming steps are never interactive. Code contract `Stepper.contract.json` (code-only, no Figma set yet).

- **`Textarea` (new): the multiline form of Input (DMNC-1725).** Built on React Aria `TextField` + `TextArea`: Input's frame, label, hint, error text, focus ring and disabled look; only the height differs (`rows`, default 4). `value` / `defaultValue` / `onChange(value: string)`, `readOnly`, `name`, `isRequired` (asterisk after the label, as on NumberInput). `resize` is `vertical` (default, the native grip with a pixel corner mark that stays visible on the dark themes) or `none`; never horizontal. `maxLength` blocks further input and `showCount` adds a "120/500" counter at the end of the hint row (tabular figures, hidden from screen readers, which hear the limit in the description). `autoGrow` grows the box with its content up to `maxRows` (default 12) with CSS `field-sizing: content` and a scrollHeight fallback; the grip is off then. `labels.count` / `labels.limit` translate the counter and the limit. Long words and URLs wrap inside the box. Code contract `Textarea.contract.json` (code-only, no Figma set yet).

- **`Dropzone` (new): a file drop area with a browse button (DMNC-1725).** Built on React Aria `DropZone` and `FileTrigger` with the link `Button`: drop, paste or choose files; `accept` (MIME types, `image/*` wildcards, extensions), `maxSize` (bytes) and `maxFiles` are checked on every file, `onFiles` gets the accepted files and `onReject` the rejected ones with a reason (`type`, `size`, `count`), and the box shows one message per rejected file under it (`role="alert"`) until the next accepted selection. A 1px dashed border at rest, a 2px solid brand border and an inverted icon box with "Drop to add" while files are dragged over (the box does not change size), `error`, `disabled` and `loading` (indeterminate `Progress`, `aria-busy`). Every string is in `labels`. It uploads nothing and lists nothing: render the chosen files as `children`. Also the `Upload` name in `Icon`.

- **`DateInput` (new): one date in a form field (DMNC-1725).** Typed by segments in the locale's order (`I18nProvider`; de-DE shows `16.04.2028`, en-US `04/16/2028`), arrow keys step a segment, or chosen in a calendar popover from the `IconButton` at the end of the field ("Open calendar"; Alt+ArrowDown in the field). The value is an ISO date string: `value` / `defaultValue` / `onChange(value: string | null)`, `minValue`, `maxValue`, `isDateUnavailable(iso)`; `name` submits the ISO string. Choosing a day commits it and closes the calendar. The frame is Input's (`label`, `description`, `errorMessage`, `variant`, `disabled`, `isRequired`); `firstDayOfWeek` overrides the locale's first column; `labels` translates the three button names. Built on React Aria `DatePicker`; adds `@internationalized/date` to `dependencies`. No time and no range in this version. Also the `Calendar` name in `<Icon>`.

- **`NumberInput` (new): a number field with step buttons (DMNC-1725).** Built on React Aria `NumberField`: the locale formats and parses the value (`1,080.50` in en-US, `1.080,50` in de-DE through `I18nProvider`), `minValue` / `maxValue` / `step` clamp and snap it, and the arrow keys, Page Up/Down, Home/End and the wheel (while focused) step it. Input's frame, label, hint and error text; the step buttons sit inside the frame: `controls="sides"` (default, minus and plus), `"stacked"` (a chevron column at the end) or `"none"`. The buttons are IconButtons with the inverted hover, stay out of the Tab order, are disabled at a bound and are 44px wide unless the only pointer is a mouse. `formatOptions` (`Intl.NumberFormat`), `align="end"` for amounts in a column (tabular figures), `labels` for the buttons' names, `name` submits the raw number. Also `IconButton` `slot`, for a button a React Aria field fills in.

### Changed
- **`dismissNotification(id)` plays the exit animation.** A notice dismissed from code leaves like one closed by hand: the store marks it `leaving`, the host plays the exit, then removes it and calls `onClose`. A notice still waiting behind `max`, a page with reduced motion, and a store without a mounted host remove it at once. `NotificationStore` gains `remove(id)` (immediate), and `NotificationRecord` an optional `leaving`. `clearNotifications()` is unchanged (immediate).

## [0.49.0] - 2026-12-04

Minor, additive: nothing breaks and nothing an existing consumer shows changes. **The toast host arrives: `NotificationHost` mounted once, and `notify()` callable from anywhere.** Also the `fine:` Tailwind variant in the preset. No upgrade guide is needed; `^0.48.x` consumers bump to `^0.49.0` explicitly.

### Added
- **`NotificationHost` and `notify()`: the toast host (DMNC-1725).** Mount `<NotificationHost />` once in the app shell, after `<main>`, and raise notices from anywhere, also outside React render: `notify({ title, message, type })` returns an id; `dismissNotification(id)` and `clearNotifications()` remove them; the same `id` replaces a notice in place ("Saving" becomes "Saved"). The host renders the queue into `NotificationStack` (the labelled landmark with the polite live region; errors are alerts), oldest first, at most `max` at once (default 3); later notices wait, and their timer starts when they appear. A notice without an action leaves after 6 s (`DEFAULT_NOTIFY_DURATION_MS`; `duration` changes it); an error or a notice with an `action` stays until it is dismissed; `persist` keeps any notice. `action`, `confirmation`, `dismissLabel` and `onClose` pass through to `Notification`. `createNotificationStore()` gives a separate queue for a second host (`store` prop). `notify` does nothing on the server, and the host renders the empty region there. The default queue is shared between the `.` barrel and `eidotter/components/Notification`. An error never waits: it shows at once, over `max`. When a notice leaves while focus is inside it, focus moves to the next notice, else the one before, else back to the element it came from, never to `<body>`. Every timer in the host pauses while the pointer is over the notice or focus is inside it. `labels` on the host (`close`, `dismiss`, `icon` per type) names the controls in another language; a notice's own `closeLabel`, `dismissLabel` or `iconLabel` wins.
- **`Notification` `pausable`, `closeLabel` and `iconLabel`.** `pausable` gives a notice without an action the pausing timer that a notice with an action already has (off by default: the 0.47 timer is unchanged). `closeLabel` names the corner close button (default "Close notification") and `iconLabel` the featured icon (default "<type> notification"), so both can be translated. Without these props the markup is unchanged.
- **`fine:` Tailwind variant** in `eidotter/tailwind.preset`: compact density only with a mouse or trackpad and no touch pointer at all (`(hover: hover) and (pointer: fine) and (not (any-pointer: coarse))`). Write controls touch-first (`min-h-11 text-base`) and shrink them with `fine:min-h-0 fine:text-sm`; phones, tablets and touch laptops (which report a fine *primary* pointer) keep 44px targets and 16px inputs. Moved here from Yearclock so every consumer gets the same rule.

## [0.48.0] - 2026-12-01

Visible minor. **The eiDotter logo is new: the egg yolk replaces the pixel-ring logomark** in `Logo`, `Mark`, `BrandLockup`, the Header's lockup and `eidotter/favicon.svg`. Two breaking changes: PageShell's width cap is gone, and `NavProps['items']` / `HeaderProps['items']` widen to `NavEntry`. Hover and the current page read as the DOS inverted pair instead of a glow or an underline, the page column has no width cap by default, and Amount, Pager and link modes arrive. Apart from the logo's own `<svg>`, no component's markup changes unless a new prop is passed (each is pinned as exact 0.47.1 strings in a `*.markup.test.tsx`); what existing consumers see changes through CSS and the new logo, listed under Changed. Upgrade guide: [migrations/0.48.0.md](./migrations/0.48.0.md). `^0.47.x` consumers bump to `^0.48.0` explicitly.

### Added
- **`Amount` (new).** An inline amount in tabular figures that never wraps, with the true minus sign (U+2212), `--` for unknown values and no sign on zero. `display="magnitude"` drops the sign; `tone="sign"` colours negatives and positives with the error and success text roles (the sign stays in the text). `AmountMaskProvider` / `useAmountMask` give one app-level "hide amounts" switch: a masked amount is a fixed run of bullets with no trace of the value in the DOM, named by `maskedLabel` (on the Amount, or once on the provider; default "Amount hidden", exported as `DEFAULT_MASKED_LABEL`). `formatAmount` / `formatAmountMasked` give the same text for slots that take a string.
- **`Yolk` (new): the eiDotter brand mark.** An egg yolk drawn as inline SVG: three optical sizes chosen from `size` (small under 28px, medium to 55px, full from 56px), a one-colour `variant="mono"`, arm stubs in tag colours (`arms`), and animated states (`state`: rest, lean, bulge, pulse, swell, grow, breathe, reach) driven by one progress value, still under reduced motion. `title` names it, otherwise it is decorative. Minimum size 16px; its clear space is its own box. Under the light themes it draws an ink contour automatically (`keyline={false}` opts out). Forced colours draw it in one colour. `Logo`, `Mark`, the favicon and the files in `eidotter/brand/*` are drawn from it.
- **`Rhizomorph` (new): navigation with arms.** The brand mark as the node at the start of a straight row of Tags, threaded by one line; a branch (an item with `children`) opens the next level, which grows from the opened tag. A `nav` landmark of lists, links (`aria-current`) and disclosure buttons (`aria-expanded`); the lines are decorative. `activeHref`, `activeMatch`, `activeCue`, `linkComponent`, `homeHref`, `join` (`none` default), `motion` (defaults in `RHIZOMORPH_MOTION_DEFAULTS`), `reducedMotion`, `initialOpen`, `markClosedCurrent` (on: a closed branch that holds the current page says so), `junction` (`fluid` default).
- **`Header` `brand="yolk"` and `brand="none"`.** The brand mark alone with the name visually hidden as the link's accessible name, or no brand link at all (for a nav node that carries the home link, such as a Rhizomorph). The default lockup keeps the logo and the visible name.
- **`BrandLockup` `word`.** Shows the wordmark beside the mark again.
- **`eidotter/brand/*`: the brand mark as files.** SVGs (`eidotter-mark-sm.svg`, `-md.svg`, `-full.svg`, `-mono.svg`), app icons (`eidotter-mark-180.png`, `-192.png`, `-512.png`) and a 1200 × 630 link-preview image (`eidotter-og-1200x630.png`, with its SVG), generated by `npm run build-brand` from the component (a test keeps the SVGs current).
- **`Pager` (new).** Previous / position / next, optionally first and last, in a `nav` landmark. Each end is a link (`href`, `rel`, `linkComponent`) or a press (`onPress`). An end with no target keeps its box as a disabled control: a tab stop, `aria-disabled`, a dotted border and its `disabledReason` as the description, shown on hover and focus. `labels` localises the text; `compact` is the inline month stepper.
- **Link modes.** `Button` `href` (with `external` and `linkComponent`; `ButtonLinkProps`, `ButtonModeProps` exported); `Card` `href`, `external`, `linkComponent` (the whole card is one link); `Tag` `href` and `linkComponent` (a selected link sets `aria-current="page"`); `LedgerRow` `href` / `external` / `linkComponent` or `onPress` (the whole row is one target; copy button and `trailing` stay outside it), and `reserveCue` to line up static rows in a mixed list. An unsafe href renders the non-link form; a link Button, Card or Tag is never underlined, also under a page's own link rule.
- **`Tag` `dot` and `variant="bare"`.** A decorative leading dot in `currentColor`; a coloured word with no box.
- **`Stat` `goodDirection` and `trendLabels`.** The arrow keeps the direction of change; the colour role and a visible word ("better" / "worse") say whether it is good; screen readers hear one phrase ("up 12%, worse"). `trendPhrase`, `trendVerdict` and the types `StatGoodDirection`, `StatTrendLabels`, `StatVerdict` are exported.
- **`Notification` `action`, `persist`, `dismissLabel`, `confirmation` and `NotificationStack`.** One action (an Undo) that stays: no timer by default; `persist={false}` starts one of at least 15 s (`MIN_ACTION_TIMEOUT_MS`) that pauses on hover and focus and never fires while the action has focus. The action runs once, then the notice shows `confirmation` or closes; the notice never takes focus. `NotificationStack` is a minimal labelled landmark with a polite live region.
- **`Nav` and `Header`: `activeMatch`, action items, `activeCue`.** `activeMatch="prefix"` keeps a section marked on its detail pages (longest match; `resolveActiveHref` exported). `{ label, onAction }` in `items` renders a button with the link look (sign-out). `NavItem.children` (type only). Header adds a `nav` slot (a navigation node in place of the built-in Nav), a `controls` row under the brand row, and `items` is optional.
- **`PageShell` `chrome="none"` and `chromeWidth="full"`.** No header or footer, filling the viewport (sign-in, error pages); or header and footer in full-width bands, where a Header follows the shell's gutter and `maxWidth`.
- **Code contracts for `Amount`, `Pager` and `LedgerRow`** (`src/components/<Name>/<Name>.contract.json`, from `npm run extract-code-contract`). None of the three has a Figma component set yet, so they are declared code-only (`CODE_ONLY_COMPONENTS` in `scripts/contracts/extract-figma-contract.ts`, with a reason each): the contract test checks determinism and freshness and that the Figma snapshot really has no set of that name, instead of a parity diff; `npm run diff-contracts <Name>` reports CODE ONLY. `LedgerRow` gets a registry entry and `Amount` registry keys for `tone`. The contracts are repository files, not part of the npm package.

### Changed
- **The logo is the egg yolk (visible for every consumer).** `Logo` draws the brand mark at its `size` (same props and accessible name; it gains `keyline`); `Mark` draws it and keeps its breath, glow, label and arms (the arms now leave from the yolk's edge); `BrandLockup` shows the mark alone by default, still named "eiDotter" (`word` brings the wordmark back); the Header's default lockup shows the new logo beside the site's name; `eidotter/favicon.svg` is the yolk with an ink contour for light browser chrome. `Wordmark` is unchanged. The new mark is square in a 48-unit box with transparent space round the body; the previous drawing (a pixel ring round a lit yolk) is no longer in the package, and `LogoGeometry` (internal) is gone. Markup changes only inside the logo's own `<svg>`.

Visible for existing consumers without a code change (CSS only; markup unchanged):
- **`Button` hover has no glow.** No glow, text glow or warm-up on hover. Primary and destructive invert and thicken the border inward by `--eidotter-btn-hover-ring` (3px); secondary, ghost and tertiary keep their colours and thicken the border inward by 2px (tertiary no longer takes the secondary's fill); link changes colour and gets a 2px underline. 100ms ease-out (was 300 to 600ms with an overshoot), none under reduced motion. On primary and destructive the fill and label change together and the press is instant, so the label never meets a background of its own colour. Pressed and focus unchanged; in high contrast the inset hover border is kept.
- **`Tag`: `selected` is a fill; hover inverts; close is the right-hand segment.** `selected` draws the inverted pair (with `color`, that colour) on every selected tag, also without `onClick` (was a glow and a border colour); a double border in forced-colours mode. Hover and keyboard focus on an interactive tag show the same fill with no text glow, in 100ms; a tag resting as a fill inverts the other way on hover. The close control is the tag's right-hand segment (24px, full height, inside the border, inverts on hover) instead of a 36px square overhanging the tag. A static tag looks unchanged.
- **`Nav` (and `Header`) mark the current page with a fill.** A filled, inverted label instead of an underline (`activeCue="underline"` keeps the underline; forced colours fall back to it). Hover on links, action items and the MENU trigger inverts the same way, 100ms, no glow (was a colour lift; the modern MENU trigger had a text glow). Desktop links are padded inside an equal negative margin, so the row does not move.
- **BREAKING (visible): `PageShell` has no width cap by default.** The column runs the full width from the left gutter (was 1200px); text keeps the 45rem measure. To keep the old width, pass `maxWidth="1200px"`. `maxWidth` caps it on request (`"text"` = 45rem, or any CSS length). Templates built on PageShell (ReviewPage) run the full width too. `Header contained` keeps its own 1200px default outside a PageShell band.
- **`Alert` action labels stay on one line.** A label no longer breaks inside itself; in a narrow alert the whole action moves to the next line.

Type and runtime changes:
- **BREAKING (types): `NavProps['items']` is `NavEntry[]`** (`NavItem | NavActionItem`) and **`HeaderProps['items']` is `NavEntry[] | undefined`.** Passing `{ label, href }` arrays still compiles; code that types its own array as `NavProps['items']` (or `HeaderProps['items']`) reads `item.href` as `string | undefined` and fails to compile where a `string` is required. Narrow it (`if (item.href !== undefined)`, or keep only links with `items.filter((i): i is NavItem => i.href !== undefined)`), or type your own array as `NavItem[]`.
- **`Button`'s props are `ButtonModeProps`.** `ButtonProps` keeps its shape plus `href?: undefined`.
- **`LedgerRow` is a client component** (`'use client'`), because press mode uses `useId` and a React Aria Button. A server component can still render it as a client reference.

### Fixed
- **Code contracts keep a component's defaults when it destructures its props in the body** (`(props, ref) => { const { size = 'md' } = props; }`). Button's contract is unchanged by its link mode.

## [0.47.1] - 2026-11-21

### Changed
- **The Pure Amber switch in the display menu reads MONO.** `displayMenuItems` labels the `pure` row `'Mono'` by default (was `'Pure'`). It says what the switch gives: one colour. Only the default label changes: the option is still `pure`, the state key is still `state.pure`, the theme is still Pure Amber (`pure-amber`), and `labels.pure` still overrides the text. A site that passes its own `labels.pure` is unchanged. A site test that looks the switch up by the name "Pure" needs the new name.

### Fixed
- **The Storybook build no longer embeds the build machine's environment (DMNC-1652).** `process.env` in the bundle is an allowlist with `NODE_ENV` only, and `npm run build-storybook` fails when its output carries a machine path, a dumped environment or the value of a secret. Nothing in the published package changes.

## [0.47.0] - 2026-11-21

Visible minor. The default theme of the display helpers is now `dos-86`: amber with honest functional colours, component text in the body face with display-face headings, and the calmer long-reading monitor. Pure Amber (the old default) stays one prop away, `amber-mono` is a deprecated alias of `pure-amber`, and `dos-86-light` is the light theme of a `dos-86` site. Terminals get an official token output. Consumer lists name public sites only. Upgrade guide: [migrations/0.47.0.md](./migrations/0.47.0.md). `^0.46.x` consumers bump to `^0.47.0` explicitly.

### Added
- **`dos-86-light` theme variant (DMNC-1643).** The light theme of a `dos-86` site: `amber-paper` with the body face for non-heading text, so toggling LIGHT no longer changes the header width. Emitted into `theme.amber-paper.css` (amber-paper's rule lists both names; one extra rule sets `--typography-font-family-primary`), new export `eidotter/themes/dos-86-light.css`. `resolveDisplayTheme()` and `displayMenuItems()` default `dosLight` to `dos-86-light` when `dosDark` is `dos-86`, `amber-paper` otherwise; an explicit `dosLight` is respected. amber-paper itself is unchanged.
- **Terminal target (DMNC-1643).** Terminals are an official token output. `src/tokens/terminal.tokens.json` defines 15 roles (`screen`, `text`, `error`, ...) and the 16 ANSI slots as references into eiDotter's own colours, plus the tint and four lighter signal steps. A `terminal` Style Dictionary platform writes `dist/terminal/<theme>.json` (`{ name, roles, ansi, effects }`) for `cga-amber`, `cga-mode4-p0`, `cga-mode4-p1` and `cga-mode5` (not the monochrome `amber-mono` and `amber-paper`, whose collapsed palette does not fit the 16-slot mapping), and the new `eidotter/terminal/*` export serves them. A new DOS theme is picked up by adding it to the `themes` list. Nothing a consumer renders changes: the new tokens are not in `tokens.css`, the Tailwind preset or the Swift package. See `guidelines/terminal-target.md`.
- **`RetroEffects` `preset` and the long-reading preset (DMNC-1643).** `preset="long-reading"` sets `data-effects="long-reading"` on the overlay root, which redefines the effect tokens to the DOS-86 terminal theme's monitor, tuned for text read for hours: scanlines 0.20 at a 3px pitch and still, no flicker, aperture grille 0.06, vignette 0.22 at spread 0.20, bloom 0.22. The same attribute on any ancestor (for example the html element) applies it too; `preset="default"` (the default) sets no attribute. Values are the new `--effect-preset-long-reading-*` tokens (Swift: `EiDotterEffects.presetLongReading*`). Exported type `RetroEffectsPreset`.
- **`RetroEffects` aperture grille.** A fifth overlay of faint vertical red, green and blue stripes, rendered with `mask` (on by default under the long-reading preset). Its strength is the new `--effect-mask-intensity` token, 0 by default, so nothing shows unless a preset or the token raises it. Hidden under `prefers-contrast: more`.
- **Pure Amber (DMNC-1643).** The default theme `amber-mono` is now called Pure Amber, slug `pure-amber`, with every value unchanged: `data-theme="pure-amber"`, `.theme-pure-amber` and the new `eidotter/themes/pure-amber.css` export. The generated rule lists both names (`[data-theme="pure-amber"], [data-theme="amber-mono"], .theme-pure-amber, .theme-amber-mono`), so the old name selects exactly the same rule (see Deprecated). `eidotter/styles` still bundles this theme next to the new default `dos-86` (see Changed), and the bare `:root` is untouched.
- **`dos-86` theme (DMNC-1643).** Pure Amber with honest functional colours, the web counterpart of the DOS-86 terminal theme. Amber text, borders, links and focus ring as in Pure Amber, on the DOS-86 screen colour #050300 (Pure Amber: #020003); success, error, warning and info text, borders and status colours are honest green #55FF55, red #FF5555, yellow #FFFF55 and cyan #00AAAA, the alert grounds are the dark CGA tints (#122010, #430500, #352800, #0A1828), the destructive and critical fill is #D00000 with white text (5.7:1; see Changed) and the destructive glow is red. AI-provenance colours are unchanged. It also remaps the CGA hue primitives to their honest values, so component CSS that uses a primitive directly follows (Alert `error` and `success` turn red and green); DosFigure annotation pins keep Pure Amber's yellow under dos-86 through a dos-86-scoped rule. It is the new default and bundled in `eidotter/styles` (see Changed); `eidotter/themes/dos-86.css` is its standalone export. It gets a terminal file too (`eidotter/terminal/dos-86.json`); its 15 roles and 16 ANSI slots equal the DOS-86 terminal theme's, screen #050300 included. shadcn shim block included.
- **DisplayMenu PURE switch (DMNC-1643).** `displayMenuItems` adds a third row, PURE (label `labels.pure`, default `'Pure'`), on a site that passes `themes.dosPure` (for example `{ dosDark: 'dos-86', dosPure: 'pure-amber' }`). It shows only while DOS is on and LIGHT is off, and is hidden, never disabled, in every other state. `resolveDisplayTheme` returns `dosPure` when DOS is on, LIGHT is off and `state.pure` is true. `dosPure` defaults to `null`, so no existing site's menu changes; `DisplayState.pure` is optional (absent means off), so stored state keeps working; a `dosPure` that is the same theme as `dosDark` (`amber-mono` and `pure-amber` count as one) shows no row. The default dark theme is `dos-86` (see Changed). Two alternative menu directions are Storybook stories only, labelled as alternatives.
- **`RetroEffects` `glowMode="sampled"`: glow sampled from the picture, opt-in (DMNC-1643).** eiDotter's principle is that glow comes from the rendered picture wherever the platform allows, as in the DOS-86 terminal theme's shader. With `glowMode="sampled"` RetroEffects renders an SVG filter and sets `data-eidotter-glow="sampled"` on the html element after mount: the page is blurred at two radii (1.6px at 0.35, 4.5px at 0.22) and both are screened over the sharp picture, so every lit pixel glows in its own colour. The filter sits on the root element because that is the one element where a filter does not break `position: fixed` (dialogs, Lightbox, command palette, fixed bars keep working). The default `glowMode="element"` renders exactly as before. Falls back to the element path on the server and first client render, under `prefers-reduced-transparency: reduce` and `prefers-contrast: more`, without SVG filter support, on the light grounds (`light`, `amber-paper`) and while powered off. New tokens `--effect-phosphor-sampled-tight-radius` / `-tight-intensity` / `-halo-radius` / `-halo-intensity` (also in the long-reading preset; Swift `EiDotterEffects.phosphorSampled*`). Exported type `RetroEffectsGlowMode`. It costs scroll performance on long pages without GPU rasterisation; see the RetroEffects docs.
- **The typeface under `dos-86` (DMNC-1643): body face for everything except headings.** A new family token, `typography.fontFamily.heading` (`--typography-font-family-heading`, Tailwind `font-dos-heading`), always the display face (Perfect DOS VGA 437), carries the real headings and display numbers: `.dos-hero` and `.dos-h1` to `.dos-h5`, SectionHeading, the PageShell `<h1>` and PageSection titles, the DosWindow and DosDialog strip titles (so Card, Bench, DosFigure, Modal, Lightbox and CmdPalette titles too), LegalPage `<h1>`/`<h2>`, the TimelinePage year and entry headings, the Stat, Gauge and VitalsStrip values, the Wordmark (and BrandLockup) and the Header brand. Under `dos-86`, `--typography-font-family-primary`, the family all other component text reads through `font-dos`, points at the body face (JetBrains Mono Nerd Font). Pure Amber and every other theme resolve both families to the display face, so nothing changes there. Terminal and CommandPrompt keep the bitmap face in every theme, including Chat content inside a Terminal. A guard test (`src/styles/heading-family.test.ts`) lists every allowed use of the heading family.

### Deprecated
- **`amber-mono`** (DMNC-1643): use `pure-amber`. `data-theme="amber-mono"`, `.theme-amber-mono` and `eidotter/themes/amber-mono.css` keep working for at least two minors and select the same rule and file as `pure-amber`. No runtime warning. In the terminal target, neither name gets a file (monochrome palette).

### Changed
- **BREAKING (visible): the default theme is `dos-86` (DMNC-1643).** `resolveDisplayTheme()` and `displayMenuItems()` default `dosDark` to `'dos-86'` (was `'amber-mono'`), and `eidotter/styles` bundles the `dos-86` theme next to Pure Amber. A site that sets `data-theme` from the helpers without a `dosDark` turns `dos-86` on upgrade: amber text with honest functional colours, component text in the body face (JetBrains Mono Nerd Font, about 20% wider, so text wraps sooner in tight containers, and bold now renders bold) with headings in the display face, and the calmer long-reading monitor. Keep Pure Amber with `themes={{ dosDark: 'pure-amber' }}` plus `data-theme="pure-amber"` on first paint; Pure Amber resolves exactly as the 0.46 default, colours and font families (pinned by fixture tests), so it keeps the display face everywhere. A site that passes only `dosPure: 'pure-amber'` now gets the PURE row by default. A page that sets no `data-theme` is unchanged: the bare `:root` of `tokens.css` is untouched. Storybook's default theme is `dos-86`. Upgrade guide: [migrations/0.47.0.md](./migrations/0.47.0.md).
- **`dos-86` critical fill is `#D00000` (DMNC-1643).** `--color-semantic-background-error` under `dos-86` (Button `destructive`, the health family's critical tone) was CGA red `#AA0000`, 2.66:1 on the `#050300` screen, below the 3:1 a graphical object needs. It is now `#D00000`: 3.61:1 on the screen and 3.66:1 on the card surface, with white text on it at 5.70:1. A deliberate non-CGA value with margin (the minimum that passes, `#B90000`, is 3.00:1). Pure Amber's fill is unchanged.
- **Warnings are yellow under `dos-86` (DMNC-1643).** Alert and Notification `warning` used the brand amber in every theme; under `dos-86` they now take `--color-semantic-text-warning` (`#FFFF55`: 19.3:1 on the screen, 19.6:1 on the card, 13.5:1 on the warning alert ground), through a dos-86-scoped rule. Badge, Progress, Meter, Gauge, RangeBar, SeriesBars, DecayStrip, VitalsStrip, EmptyState and SectionHeading already used the warning roles. Every other theme's output is unchanged.
- **`RetroEffects` under `dos-86`: the long-reading values without a preset (DMNC-1643).** Under `data-theme="dos-86"` (or `.theme-dos-86`) on an ancestor, the effect tokens take the long-reading values: scanlines 0.20 at a 3px pitch and still, no flicker, aperture grille 0.06, vignette 0.22 at spread 0.20, bloom 0.22. The grille is drawn by the overlay root itself (`::after`), so the markup is unchanged; `mask={false}` turns it off. Effects still render only where a site mounts `RetroEffects`. Pure Amber and the other themes keep the default values. The glow stays per element; `glowMode="sampled"` stays opt-in.
- **Consumer lists name public sites only (DMNC-1643).** Registry `origin`, `consumers` and variant `usedBy`, the Storybook "Origin / Used by" banner, `llms.txt` and the docs no longer name private consumer projects; `ProjectId` is now `'eidotter' | 'rizomorf' | 'dmnctech' | 'eidotter-home' | 'dmnc-online'`. A component with no public consumer prints no "Used by" part. A guard test (`registry.public-names.test.ts`) enforces the permitted list.
- **`font-dos` reads `--typography-font-family-primary` (DMNC-1643).** The Tailwind preset's `fontFamily.dos` is now `var(--typography-font-family-primary, "Perfect DOS VGA 437", monospace)` instead of the literal stack, so the utility follows the theme (it is how `dos-86` moves component text to the body face). Without `tokens.css` the fallback is exactly the old stack; with it, every theme except `dos-86` resolves to the same face as before. A consumer that overrides `--typography-font-family-primary` now sees `font-dos` follow the override. `.dos-page`, `.dos-label` and `.dos-code` stay on the primary family; `.dos-hero` and `.dos-h1` to `.dos-h5` move to the heading family.
- **`RetroEffects` reads every value from the effect tokens.** The opacities, durations and lengths in `RetroEffects.css` (scanline 0.6 / 4px / 9s / 12px drift, flicker 0.04 / 0.5s, bloom 0.5 / 40px / 80px, vignette 200px glow and gradient stops, power and boot timings) now come from the `--effect-*` tokens in `effects-params.tokens.json`, which were emitted before but not used. New tokens hold the values that had none (`effect.web.vignette.inner-stop` / `glow-blur`, `effect.web.flicker.swing`, `effect.web.power.*` warm-up and reduced-motion fades, `effect.web.boot.*`, `effect.web.mask.*`). No visual change at the default preset. Redefining a token (for example `--effect-scanline-intensity: 0.3` on the overlay or an ancestor) now changes the overlay; a scroll period of `0s` holds the scanlines still. `--duration-power-on` / `--duration-power-off` still win when set. A guard test fails on a new literal in `RetroEffects.css`.

## [0.46.1] - 2026-11-02

Patch. `^0.46.0` consumers get it on a lockfile refresh.

### Changed
- **`DisplayMenu` is non-modal (DMNC-1629).** The theme panel no longer behaves like a modal: the page behind it scrolls, stays readable to assistive technology and clickable, and no scrim or scroll lock is applied. Opening it still focuses the first enabled switch; Escape, a click or tap outside, pressing the trigger again, Tab past the last switch (Shift+Tab before the first) and scrolling the page close it, and focus returns to the trigger. The panel is a labelled `role="group"` instead of a `role="dialog"` (a React Aria Dialog would contain focus); the trigger keeps `aria-expanded` and `aria-controls`. Classes unchanged (`eidotter-display-menu__popover`, `__panel`, `__row`, `__switch`, `__hint`).

## [0.46.0] - 2026-10-25

The last release before the DMNC-1623 interface planning. One body size: every component's non-heading text is 16px (it ran 18 to 26px). `HeaderButton` is the one shape for header controls, so a ⌘K launcher matches the theme button. The page column is flush left with an 80-column text measure, and a non-sticky Header shows the page's ground. Display theme helpers (`displayMenuItems`, `resolveDisplayTheme`, `syncThemeColor`) give every site the same DOS / LIGHT rules and phone status-bar colour. amber-paper polish (DMNC-1620). Upgrade guide: [migrations/0.46.0.md](./migrations/0.46.0.md). Consumers: `^0.46.0` (0.x caret, bump explicitly).

### Added
- **`HeaderButton` (new).** The one control shape for the Header `end` slot: a 36px outlined box (32px on phones) with an optional pixel glyph, text and chevron; hover and an open panel invert to the brand fill; 2px focus ring. `icon`, `children`, `aria-label` (defaults to string text), `labelDisplay` (`label` default, `responsive`, `icon`), `chevron`, plus React Aria Button props (`onPress`, `isDisabled`). A ⌘K launcher is `<HeaderButton aria-label="Open command palette">⌘K</HeaderButton>`; DisplayMenu's trigger is a HeaderButton, so header controls always match in height, border and states. Show a ⌘K launcher from 480px up: on a phone there is no ⌘ key, and at 320px a lockup brand, two controls and MENU do not fit.
- **Display theme helpers.** `displayMenuItems(state, setState, themes)` builds the DisplayMenu rows for the themes a site offers: DOS (style: DOS or modern) and LIGHT (brightness; under DOS the `amber-paper` theme, nicknamed Eggyolk). A DOS-only site gets just LIGHT; with DOS off and a modern style that has one brightness, LIGHT is hidden. `resolveDisplayTheme(state, themes)` returns the `data-theme` to set. `syncThemeColor()` writes `<meta name="theme-color">` from the current ground so the phone status bar matches the theme; call it on load and after every switch (it creates the meta in script; a meta rendered in JSX gets reset by React).
- **Storybook stability guard.** `parameters.stable = { watch, themes, click }` fails a story when a watched element moves or resizes across themes or after a click. DisplayMenu and HeaderButton stories use it: the trigger, the nav and the menu rows keep their boxes.

### Changed
- **One body size in every component (DMNC-1579).** Visible for all consumers: all non-heading text in every component now renders at 16px (`text-dos-text-base`). Size props keep their heights, padding and gaps; only the text size stopped changing with them. The only larger text is real headings (h1 to h6) and display numbers; Terminal and CommandPrompt keep their bitmap sizing. Under the DOS themes, keep the one size intact (see the guidelines). Text that got smaller, with its old size:
  - `Button`: xs 18px, sm 20px, md 22px, lg 24px, xl 26px. `Badge` and `Tag`: sm 18px, md 20px, lg 22px. `Checkbox`: sm 18px, md 20px.
  - `Select`: trigger sm 20px, md 22px, lg 24px; label, description and error 18px; options, search and empty text 20px.
  - `Progress`: md 20px, lg 22px. The bar is text, so `size` no longer changes the bar. `LabeledProgress` label and value 20px.
  - `Stat` label and trend: sm 18px, md 20px, lg 22px (values unchanged). `Gauge`, `Meter`, `RangeBar`, `SeriesBars`, `DecayStrip`, `VitalsStrip`: labels, legends, notes and secondary text 18 to 22px by size (values unchanged); the `VitalsStrip` state word 20px.
  - `Alert` and `Notification` 20px (the notification progress label 18px). `EmptyState` title 20px, description 18px. `ChecklistRow` and `LedgerRow` label 20px, note 18px. `CopyButton` 18px. `ChatMessage`, `ChatInput` and the `ChatHistory` placeholder 22px.
  - `Accordion` content, `Modal` body and `Lightbox` caption 20px. `CmdPalette` input 24px, items and empty text 20px, hints and footer 18px.
  - `DosWindow` strip title 18px (so also the `Card` and `DosFigure` strips). `DosFigure` resolution and pin 18px, caption 20px. `InlineExpand` source link 18px.
  - `FilterBar` items sm 18px, md 20px, lg 22px, counts 18 to 20px. `Tabs` sm and md 18px, lg 20px. `Nav` MENU trigger 20px, mobile panel links 24px. `PageShell` lead 18px. The `Header` context row return pill 18px.
  - `TimelineContainer`: empty text and LOAD MORE 22px; entry card type and tags 18px, title 22px, preview 20px; article body and READ MORE 20px; month/day/hour view types and timestamps 18px, previews and content 20px; master-detail rail 20px, rail dates 18px, empty detail 22px, back link 20px. `TimelineNode` labels 18px (large 20px); the below-480px label override is gone, labels are 16px at every width.
  - `TimelineFeed` chips, dates and kinds 18px, titles 20px (22px from 640px). `TimelinePage` chips, counts and dates 18px, descriptions and the preview title 20px.
  - `DosDialog` strip title (`Modal`, `Lightbox`, `CmdPalette`) 18px: it is an `<h2>`, but the strip is chrome, so it matches the `DosWindow` strip.
  - Unchanged: headings (`SectionHeading`, `PageSection` and `PageShell` titles, `LegalPage` h1/h2, `TimelinePage` year and entry titles) and display numbers (`Stat`, `Gauge` and `VitalsStrip` values).
- **New guard: `src/styles/one-body-size.test.ts`.** Fails on any larger body step (`text-dos-text-xs` to `-xl`, `--typography-font-size-text-xs` to `-xl`) in component source outside a short, reasoned allowlist of heading, display-number and Terminal/CommandPrompt lines.
- **Page layout is flush left (Dom: a DOS screen is not centred).** `PageShell`'s column starts at the left gutter and runs to a 1200px cap (was centred at 1240px); text inside keeps an 80-column measure (45rem: intro, paragraphs, lists, section titles, an embedded LegalPage), and wide blocks (Bench, tables, galleries, card grids) may use the full cap from the same left edge. `Header contained` follows: flush left, 1200px cap. One layout for every theme: themes restyle, never re-lay out.
- **A non-sticky `Header` paints no ground.** With `sticky={false}` the header is transparent, so a CRT tint, RetroEffects or the amber-paper ground shows through; a sticky header keeps its opaque ground (content scrolls under it).
- **`DisplayMenu`'s trigger is a `HeaderButton`.** Same look; the trigger styles moved to `HeaderButton.css` and the `eidotter-display-menu` class stays on the trigger.
- **amber-paper: secondary, muted and tertiary text are deeper (DMNC-1620).** `#3A1F07`, 8.3:1 on the ground (was 5.8:1, which read faint).
- **amber-paper: no glow on the Logo and Mark (DMNC-1620).** The brand amber glow read as an orange smudge on the amber ground; the Mark keeps its breath.
- **TimelineContainer card preview uses the secondary text role instead of 70% opacity (DMNC-1620),** which dropped below AA on amber-paper.

### Fixed
- **`Tabs` lists scroll inside themselves when wider than their container (DMNC-1620)** instead of widening the page.
- **`DosWindow` titles ellipsize inside a narrow card (DMNC-1620)** instead of running past it (DosFigure, Card).

## [0.45.1] - 2026-10-25

Patch. `^0.45.0` consumers get it on a lockfile refresh.

### Fixed
- **`DisplayMenu` focuses the first switch when it opens.** Focus landed on the panel, so a keyboard user needed Tab before Space could toggle anything. Opening the panel now focuses the first switch that is not disabled. `Switch` passes `autoFocus` through for this.

## [0.45.0] - 2026-10-25

One theme control and the brand rule from the 0.44 site reviews. `DisplayMenu` is a header control that opens a panel of switches (DOS mode, amber-paper, more later), so sites stop putting switches side by side. The `Header` brand title never wraps; on a tight row the logo icon drops first. Also: `Switch` labels follow the theme, headings inside marked list items keep their colour, and `LegalPage` links wrap long URLs. Upgrade guide: [migrations/0.45.0.md](./migrations/0.45.0.md). Consumers: `^0.45.0` (0.x caret, bump explicitly).

### Added
- **`DisplayMenu` (new, DMNC-1619).** One header control for display options, so sites stop putting switches side by side in the Header `end` slot. A trigger (pixel monitor glyph, label, chevron) opens a small panel with one row per option, each an eidotter `Switch`: `items: { id, label, checked, onChange, disabled?, hint? }[]`, `label` (default `'Display'`, also the panel's accessible name), `labelDisplay` (`responsive` default: icon only below 640px; `icon`; `label`), `placement`, `defaultOpen`. The panel is a React Aria popover dialog: it portals out of the header (the end slot's clip never cuts it), Escape and a click outside close it and return focus to the trigger, and a row's `hint` is linked as the switch's description. Consumers own the state. On phones the icon-only trigger is a 32px square.
- **`Switch` `aria-describedby`.** Passed through to the switch.
- **Storybook layout guard `noHeaderEndClip`.** With `noOverflowAt`, a story also fails if any Header `end` slot clips its content at those widths.

### Changed
- **`Header` brand title never wraps; the icon drops first.** Visible for long brands on narrow screens (reverses the 0.43 wrap). The title stays whole on one line, never wrapped or ellipsized. When the row is too tight, a lockup or mark brand drops its icon first (CSS only: the name comes first in the DOM, the link lays out row-reverse and wraps onto a clipped second row), then the `end` slot clips; MENU never shrinks. At 320px "DMNC.TECH" or "EIDOTTER" with a DisplayMenu and MENU keep the title and drop the icon. A title wider than the whole row overflows: shorten it, or use `brandCollapse="mark"`.
- **`Header` phone gaps.** Below 480px, the gaps before and inside the right-hand group (with an `end` slot) are 8px instead of 16px.
- **`Switch` label colour follows the theme (DMNC-1620).** The label used the raw amber primitive (`text-[var(--color-cga-amber)]`), which fails contrast on the light theme. It is now the `text-brand` role on a new `eidotter-switch__label` class: unchanged on amber, dark amber on light, ink on amber-paper.

### Fixed
- **`LegalPage` body links wrap long URLs.** A privacy-policy URL in the body widened the page at 320px (340px); links now break anywhere when they must (`overflow-wrap: anywhere`).
- **A heading inside a marked list item is no longer magenta.** 0.44.0 stopped painting headings, but in `data-ai-block` mode a marked `<li>` (or `<p>`, `<blockquote>`) clips its gradient to all the text inside it, so an `<h3>` in a card list of principles still showed it. Headings inside any marked element now get an opaque fill in their own colour.

## [0.44.0] - 2026-10-25

Findings from adopting 0.43.0 on the portfolio sites (DMNC-1617). `PageShell` now inherits the page's background and font and no longer scrolls sideways at phone widths; `LegalPage` gets `embedded`; a one-word `Header` brand never splits; headings are never painted as AI-drafted; `CmdPalette` raises the phone keyboard when it opens and loses its decorative cursor. Upgrade guide: [migrations/0.44.0.md](./migrations/0.44.0.md). Consumers: `^0.44.0` (0.x caret, bump explicitly).

### Added
- **`LegalPage` `embedded` (DMNC-1617).** Opt-in, default unchanged. Renders inside the site's own page column (for example `PageShell`): no own 720px column, centring, padding, min-height, background or font, and a start-aligned hero without the rule under it, so an Impressum shares the left edge of every other page. The type scale and body styles stay.
- **Storybook layout guard.** A story with `parameters.noOverflowAt: [320, 390]` fails the test run if the page scrolls sideways at those widths. `Templates/ReviewPage` Phone and the new `Site page, embedded LegalPage` story use it.

### Changed
- **`PageShell` inherits the page's ground and type (DMNC-1617).** It no longer paints `background-primary` or sets the font family, size and line-height, which covered CRT tints and RetroEffects backdrops and turned DOS-font sites into the body font. Put a class on the shell to paint a ground or set a font.
- **Headings are never marked as AI-drafted.** `provenance.css` no longer paints `h1` to `h6`: not in `data-ai-block` mode, and not with `data-provenance="ai-draft"` on the heading itself. Page, section and post titles keep the site's text colour; only prose (paragraphs, list items, quotes, emphasis) shows the magenta marker. A heading nested in a marked container gets its own colour back.
- **`Header` brand floor is the longest word (DMNC-1617).** 0.43.0 floored the brand at about 8 tracked characters and broke longer single words mid-word ("DMNC.TEC / H" at 320). The brand now shrinks to its longest word and no further, so a one-word brand never splits; past that point the `end` slot clips. Multi-word brands still wrap at spaces. A single word wider than the whole row (about 11 tracked characters beside the lockup icon and MENU at 320px) overflows: shorten it or use `brandCollapse="mark"`.
- **`CmdPalette` focuses its search input in the opening gesture.** The input is `autoFocus`ed, so phones raise the keyboard as soon as the palette opens (a focus call from a timer is outside the user gesture, and iOS ignores it for the keyboard). It also sets `enterKeyHint="go"` and turns off autocorrect, autocapitalise and spellcheck.

### Fixed
- **Icon imports resolve with pixelarticons 2.4.2.** pixelarticons 2.4.2 added an exports map (`"./react/*": "./react/*"`) that no longer resolves the extensionless `pixelarticons/react/<Name>` paths `Icon` imported, so a fresh install inside eidotter's `^2.1.0` range could fail to build in bundlers that honour the map. `Icon` now imports `pixelarticons/react/<Name>.js`, which resolves with and without the map.
- **`PageShell` no longer scrolls sideways at phone widths (DMNC-1617).** The column and content grids used the implicit `auto` track, which grows to the widest child's min-content (a Header row with an `end` slot, a Footer); they are now `minmax(0, 1fr)`. A site page measured 352px wide at 320 before.
- **`PageShell` skip link moves focus.** With `contentId`, the content element gets `tabIndex={-1}`, so following a skip link to it moves keyboard focus there, not only the scroll position.

### Removed
- **`CmdPalette` blinking cursor in the `JUMP TO` strip.** It was decorative and looked like an input that did nothing; the search field's own caret is the cursor. The `eidotter-cmdpal__blink` class is gone.

## [0.43.0] - 2026-10-24

The "one block" page template (DMNC-1613). Two new server-safe components, `PageShell` (+ `PageSection`) and `Bench`, and four opt-in `Header` props (`layout="stacked"`, `rule`, `contained`, `brandCollapse="mark"`) that put the brand, nav and content on one left edge with no header rule. One visible change for every consumer: a long `Header` brand now wraps onto a second line instead of ending in an ellipsis. Upgrade guide: [migrations/0.43.0.md](./migrations/0.43.0.md). Consumers: `^0.43.0` (0.x caret, bump explicitly).

### Added
- **`PageShell` + `PageSection` (new).** The "one block" page layout from the review-page template: one centred column (`maxWidth`, default 1240px) with a `max(16px, safe-area)` gutter and 24px / 64px block padding; `header`, structured `intro` (eyebrow, `<h1>` in the display face at `clamp(2.4rem, 5cqi, 3.6rem)`, lead, meta row, TOC chips in a labelled `<nav>`), sections and `footer` share one left edge with a 40px gap and no dividers. `contentAs` (`main` default, or `div` for layouts that already render `<main>`) and `contentId` (skip-link target). `PageSection` renders a `<section>` with an h2 (display face, accent, no rule; `headingLevel` 2 to 4) 16px above its content, labelled by its heading when it has an `id`. A `Header` in the `header` slot drops its inline padding so its brand sits on the column edge. Server-safe.
- **`Bench` (new).** Compare unit on `DosWindow`: the title is a heading after DosWindow's `▸` marker (`headingLevel`, default 3), `chips` wrap in the strip's end slot, an optional muted `note`, then `panes` (`{ label, content, tone: before | after | neutral, frame: desktop | phone, frameLabel }`) side by side with a 1px gap painted by the grid background, no divider elements. Pane frames scroll (`maxHeight`, default 640px; 520px when stacked), are keyboard-focusable named groups, and phone frames centre at 390px with 12px padding. Panes stack below 760px of bench width (container query). Server-safe.
- **`Header` `layout`, `rule`, `contained`, `brandCollapse` (opt-in).** `layout="stacked"` puts the desktop nav on its own row under the brand (end slot and MENU stay on the brand row); `rule={false}` drops the bottom line and its glow; `contained` (`true` = 1240px, or any CSS length) centres the content in a column with the PageShell gutter while the band stays full width; `brandCollapse="mark"` shows only the icon below 480px of header width (container query) with the name kept as the accessible name. Defaults render as before.
- **Story `Templates/ReviewPage`.** PageShell + stacked Header without a rule + intro + findings grid + metrics table + two Benches + sign-off list, with placeholder screens (FIXTURE ONLY, illustrative).

### Changed
- **`Header` brand wraps instead of ellipsizing.** Visible to every consumer with a long brand on a narrow screen: the name moves onto further lines instead of ending in an ellipsis. The brand link shrinks first, so the end slot clips only after the brand reaches its floor (icon + about 8 tracked characters); words break at spaces, and only a single word longer than the floor breaks mid-word. The icon top-aligns beside a wrapped name; a one-line lockup renders as before.

## [0.42.0] - 2026-10-24

Fixes from the portfolio-wide 0.41 adoption (DMNC-1612) plus two additive props. `Lightbox` no longer clips tall portrait images at phone width and hides prev/next for a single image; `RangeBar` legend names stay whole in narrow containers; `CmdPalette` and `CommandPrompt` stay legible at 390px; `Nav` `linkComponent` accepts `next/link` under @types/react 18 (`NavLinkProps`/`NavLinkComponent` exported); `IconButton` gains `size="touch"` (44px) and `tone="inherit"`. The guide documents how to keep the body-tier fonts out of a build that never uses them. Also carries last night's dependency updates (vite 8.3, storybook 10.6, chromatic 18, axios, joi, js-yaml, postcss and friends; dependabot alerts 44 → 0). Consumers: `^0.42.0` (0.x caret, bump explicitly).

### Added
- **`IconButton` `size="touch"` and `tone` (DMNC-1612).** Additive, defaults unchanged. `touch` is a 44×44 target with a 24px glyph for stage and kiosk shells. `tone="inherit"` makes the glyph, the outline and the focus ring follow the surrounding text colour (`currentColor`), and hover/press tint the button with that colour instead of the amber invert, so the control reads on a coloured status bar (set the bar's `color`). `tone="accent"` is the default look. `IconButtonTone` type exported from the barrel.
- **`NavLinkProps` and `NavLinkComponent` types (DMNC-1612).** Exported from the barrel; `NavLinkComponent` is the type of `linkComponent` on `Nav`, `Header`, `TimelineFeed` and `TimelinePage`.

### Fixed
- **`Lightbox` no longer clips the top of tall images at phone width (DMNC-1612).** 0.41 regression: the dialog body scrolls, but the figure was centred with `justify-content: center`, so when a portrait image plus the phone prev/next row and caption was taller than the body, its top sat above the scroll origin and could not be reached (about 100px at 390px wide). The figure is now centred with auto block margins, which collapse to 0 when it overflows, so the body scrolls from the figure's top edge. Short figures stay centred.
- **A one-image `Lightbox` renders no prev/next (DMNC-1612).** Two permanently disabled IconButtons were noise. The `[ 1 / 1 ]` counter stays as the strip title; arrow keys and swipes already did nothing.
- **`RangeBar` legend names no longer break mid-word next to a long duration (DMNC-1612).** The name column shrank to fit the duration ("Zielbe/reich" next to "… min/Tag" at 390px). Each legend row is now the swatch plus one wrapping line holding the name and a percent/duration group: when they do not fit side by side, percent and duration move under the name, right-aligned, before the name wraps, and a word breaks only when it alone is wider than the row. Rows without a `duration` no longer render an empty cell. New hooks `eidotter-range-bar__text`, `__meta`, `__duration`; the row is no longer a CSS grid.
- **`CmdPalette` labels keep every character at phone width (DMNC-1612).** The hint column did not shrink, so labels lost their last character. The label now holds its width and the hint gives way first, truncating with an ellipsis; a label wider than the whole row truncates its own text (new `eidotter-cmdpal__item-text` span). The default footer wraps between key hints and never inside "ESC CLOSE" (`eidotter-cmdpal__key-hint`). Narrow-palette spacing is a container query on the palette (`eidotter-cmdpal`, below 30rem), not a media query.
- **`CommandPrompt` placeholder truncates with an ellipsis (DMNC-1612).** A placeholder wider than the input was cut mid-glyph; it now ends in "…" (also an unfocused value). A `min-width` you set on the input that is wider than the line still clips at the prompt's edge; that width is yours to choose.
- **`Nav` `linkComponent` accepts `next/link` under @types/react 18 (DMNC-1612).** The prop was `React.ComponentType<…>`, and @types/react 18 compares `propTypes`, where Link's `href: string | UrlObject` validator does not match `string`, so Next apps needed a wrapper. It is now `ComponentType | ExoticComponent` of `NavLinkProps`, which accepts `next/link` directly under @types/react 18 and 19 and still rejects components that cannot take a string `href`. Type-only change; `Header`, `TimelineFeed` and `TimelinePage` share it.
- **Two-tier typography is dated 0.37.2 in the CHANGELOG and the upgrade guide (DMNC-1612).** The CHANGELOG described it under 0.38.0 while the guide said 0.37.2; the npm package first ships the JetBrains Mono woff2 files in 0.37.2, so the entry moved to a new 0.37.2 section and the guide's "Jumping from older versions" line drops its caveat.
- **Body-tier font files in your build output documented (DMNC-1612).** Bundlers copy all four JetBrains Mono Nerd Font woff2 files (about 4 MB) into the build even when no page uses the body tier. By design: browsers download only the faces a page uses, so the cost is deploy size, not page weight. `guidelines/README.md` "Fonts: what your build emits" shows a Vite step that drops the four `@font-face` rules (a test pins the pattern to the shipped CSS); `eidotter/styles` is unchanged.

## [0.41.3] - 2026-10-23

Patch with the fixes found while bumping the six portfolio sites to 0.41.x: `Header items={[]}` renders no nav, Header brand focus ring and end-slot glow clipping, `DosDialog` `head.headingLevel`, `Terminal` is no longer a `dialog`, and upgrade-guide corrections including the recommended Tailwind v4 layered import. Use `^0.41.3`.

### Added
- **`DosDialog` `head.headingLevel` (DMNC-1611).** Additive: `2` (default, unchanged) to `6` sets the heading level of a structured, non-decorative `head.title` in both modal and `inline` mode, so an inline preview inside a card whose own title is an `<h3>` can keep the heading order (pass `4`). Out-of-range values fall back to `<h2>`; ignored when `decorative` is set. `DosDialogHeadingLevel` type exported.

### Changed
- **`Terminal` is a named group, not a dialog (DMNC-1611).** Visible to assistive tech: the window root is `role="group"` with the same `aria-label` ("`<title>` terminal window") instead of `role="dialog"`. Terminal is in-page chrome with no focus trap or `aria-modal`, so screen readers no longer announce a dialog. Tests that query `getByRole('dialog')` for a Terminal must query `getByRole('group', { name: /terminal window/ })`.

### Fixed
- **`Header` `items={[]}` renders no nav (DMNC-1611).** An empty `items` array rendered an empty `<nav>` landmark and, below 768px, a MENU trigger that opened an empty panel. Both are skipped now; the `end` slot still renders. Workarounds that hide `.eidotter-nav` can go.
- **`Header` brand link has the house focus ring (DMNC-1611).** `:focus-visible` draws the 2px `border-focus` outline at a 2px offset in both variants, instead of the browser's default `outline: auto`. Added to the CSS focus-ring contract test.
- **`Header` `end` slot no longer clips focus rings and glows (DMNC-1611).** The slot was `overflow: hidden` with a 4px inset, so a checked Switch's 12px phosphor glow (and taller rings) were cut, visibly at 390px. Where `overflow: clip` is supported it now clips the inline axis only, with a 12px inline bleed (padding plus an equal negative margin, layout unchanged); it still shrinks before the brand name does. Older browsers keep the previous behaviour.
- **`CmdPalette` `maxResults` documented (DMNC-1611).** The default of 20 also caps the empty query, so a site with more than 20 items hides the rest until the user types; the JSDoc and the guide's CmdPalette recipe say so (pass `maxResults={items.length}`). No behaviour change.
- **Tailwind v4 setup documented: load eidotter's CSS in a cascade layer (DMNC-1611).** `dist/eidotter.css` ships about 200 component-used stock utilities (`.flex`, `.flex-col`, `.hidden`, …) unlayered, so in a Tailwind v4 app they beat the app's layered utilities (an app `md:flex-row` lost to eidotter's `.flex-col`). The recommended consumer setup is `@layer theme, base, components, eidotter, utilities;` then `@import "tailwindcss";` then `@import "eidotter/styles" layer(eidotter);`, with the JS `import 'eidotter/styles'` removed. Trade-off: inside the layer, eidotter loses to the app's unlayered global rules and its reset beats the app's `@layer base` element defaults, so apps keep resets layered. In the guide, README, CLAUDE.md and llms.txt; the dist build is unchanged (DMNC-1607).
- **Guide favicon recipe for Next.js on Vercel (DMNC-1611).** npm `prebuild` does not run when the host calls `next build` directly (`vercel.json` `buildCommand`); the guide adds a copy from `next.config` at load.
- **Upgrade guide `migrations/0.41.0.md` (DMNC-1611).** Install line and banner say the latest 0.41.x (0.41.2 or later); "How to bump" saves the old `dist/eidotter.css` before `npm install`; the section 7 keyframe search names the retired `cmdpal-*` keyframes in full so it no longer matches consumer classes like `.cmdpal-demo__*`; the CmdPalette steps say Ctrl+K on Linux and Windows, ⌘K on macOS; two-tier typography is listed under 0.37.2, where it shipped (the 0.38.0 section below describes it).
- **Correction to 0.41.1 (DMNC-1611).** The 0.41.1 "16px floor wording" bullet appears twice; the copy that still names LegalPage's 12–14px scale as an exception is wrong. LegalPage sits on the 16px floor since 0.41.1 (DMNC-1610); the only named exceptions are the em-relative secondary glyphs.
- **`TimelineContainer` `article` content with block elements (DMNC-1611).** Regression test only, no code change: the `content` slot is already wrapped in a `<div>`, so `<p>`/`<ul>` in consumer content produce no `<p>`-in-`<p>` nesting error. The error seen on dmnc.tech comes from MDX source that writes `<p data-provenance="ai-draft">` with the text on its own lines, which MDX compiles to a `<p>` inside a `<p>` (fix on the consumer side).

## [0.41.2] - 2026-10-23

Patch: `TextScramble` and `Stat scramble` no longer ship random glyphs in server HTML. Use `^0.41.2`.

### Fixed
- **`TextScramble` and `Stat` `scramble` render the real text on the server** (DMNC-1609). `useTextScramble` used to pick random glyphs in its initial state, so server HTML shipped glyphs instead of the text and hydration failed with React error 418. The server render and the first client render now output the target text, byte-identical; the scramble (and the `prefers-reduced-motion` check) starts in an effect after mount. A layout effect on the client swaps in the first scrambled frame before paint, so client-only mounts still open on glyphs, not a flash of the final text. Public API unchanged.

## [0.41.1] - 2026-10-23

Patch on top of 0.41.0, which was published before the post-merge review fixes landed. **Use `^0.41.1`, not 0.41.0:** 0.41.0's `dist/eidotter.css` lacks the eidotter token utilities the 0.41.0 upgrade guide promises, still lets the unlayered reset cancel Tailwind v4 consumer utilities, drops Stat's colours through `cn()`, and has unreadable chart and pressed-button colours in some themes. No API changes; the [0.41.0 upgrade guide](migrations/0.41.0.md) applies unchanged.

### Added
- Code↔Figma contracts for the health family (Gauge, Meter, MeterGroup, RangeBar + RangeBar Segment, SeriesBars + SeriesBars Bar, DecayStrip, VitalsStrip) (DMNC-1572)
- **`SeriesBars` `unit` and `format` props (DMNC-1610).** Additive. `format` takes the family's `formatValue` options (`digits`, `percent`, `signed`), `unit` is appended to every value and the goal, so the accessible summary, the hidden value table and the bar titles read "70 %" instead of "70". A goal label that already contains the formatted goal value is not repeated in the summary ("Ziel 70 %", not "Ziel 70 % 70").
- **Health value-model types from the barrel (DMNC-1610).** `Tone`, `ValueStatus`, `Provenance`, `Band` and `HealthLabels` are exported from `eidotter`, types only; consumers no longer derive them from `RangeBarProps`.
- **`DosDialog` `inline` prop (DMNC-1605).** Renders the same frame, strip, head, body, footer and end control in place, with no `ModalOverlay`, portal, scrim, focus trap or Escape/backdrop dismissal, so docs pages and static previews show the chrome without hydration (the modal path renders nothing on the server). The container is a `role="group"` named like the dialog, with no `aria-modal`; `open` still gates rendering. Additive; the default is unchanged. `Icon` gains an additive `decorative` prop (default `false`): `aria-hidden="true"` with no `role` or `aria-label`.

### Fixed
- **`cn()` no longer drops a colour next to a dos text size.** tailwind-merge read `text-dos-text-sm` / `text-dos-display-*` as a text colour, so `cn('text-dos-text-brand', 'text-dos-text-sm')` kept only the size. Stat lost its label and value colour at every size, and ChatInput, ChecklistRow, CopyButton, EmptyState, SectionHeading and AccordionFill lost their size while Input and Select lost their colour. `cn()` now registers the dos sizes (generated from the preset) as a font-size group of their own, so colour and size both survive and an earlier `leading-*` class is kept. Gauge and DecayStrip go back to `cn()`.
- **Consumer Tailwind v4 utilities beat eidotter's reset again.** The universal `margin`/`padding`/`border`/`box-sizing` reset and the h1–h6, list and img resets shipped unlayered, so a consumer's `@layer utilities` `p-7`, `mt-3`, `list-disc` or `text-2xl` did nothing. The preflight now ships in `@layer base.eidotter` after a `@layer properties, theme, base, components, utilities;` statement: consumer utilities win in either load order, consumers without Tailwind keep the resets, and Tailwind v3 still accepts the file.
- **Every eidotter token utility ships in `dist/eidotter.css` again.** `text-`/`bg-`/`border-` for each `dos-*`/`cga-*` colour, `shadow-dos-*`, `font-dos-*` (incl. the bold/semibold/regular aliases) and the `text-dos-text-*`/`text-dos-display-*` sizes come from a safelist generated from the preset by `build-tokens`, so consumers without Tailwind can use them whether or not a component does. The ones no component uses ship in `@layer utilities.eidotter`, so a Tailwind v4 consumer's `hover:`/`md:` variant of the same class still wins. Stock Tailwind utilities stay out.
- **shadcn shim chart colours read on every theme.** `--chart-1`…`--chart-5` are chosen per theme: each is at least 3:1 on `--background` and the five are pairwise distinct (light `--chart-5` was 1.08:1, cga-amber repeated `--chart-1`, the CGA mode themes collapsed to two colours).
- **The 16px floor wording names its exceptions:** em-relative secondary glyphs (CalendarHeatmap, ProgressRing, the Stat/VitalsStrip unit suffix).
- **`LegalPage` text on the 16px floor (DMNC-1610).** Visible change: body copy, the "Stand" date, the intro, the back-link and the attribution lines go from 12–14px to 16px (`text-base`), h2 from 16px to 20px (`text-sm`) so it stays above the body, h1 stays 24px (`text-lg` token). Sizes now come from the font-size tokens instead of hardcoded px. CSS only; the 720px page and 640px body column are unchanged. LegalPage is no longer an exception to the floor.
- **`SeriesBars` ticks readable with `tickEvery` (DMNC-1610).** Every tick was clamped to its bar's column and truncated, so labels collapsed to "2…" whatever `tickEvery` was. With `tickEvery` > 1 a label now overflows into its empty neighbour columns; the first and last labels are pinned to the plot edges. With `tickEvery` 1 (every column labelled) ticks still truncate.
- **Health print on a dark-scheme page (DMNC-1610).** Print fills used `Canvas`/`CanvasText`, which follow `color-scheme`, so a `color-scheme: dark` page printed a dark box. Every `.eidotter-health` root now sets `color-scheme: light` in print. `SeriesBars`' goal tag drops its screen background in print (`Canvas`), and `SeriesBars` ticks and `RangeBar` lane and legend text print in `CanvasText` instead of the screen accent/brand/muted tokens. RangeBar segment dividers and the unfilled-track dashed outline in both components print black too (they had kept the screen border colour, the print rule was less specific).
- **`RangeBar` legend in narrow containers (DMNC-1610).** The vertical layout wraps, so the legend moves under the bar when both do not fit side by side (at `size="lg"` on a phone the names had disappeared); legend names wrap instead of truncating and a bound moves to the next line whole (`eidotter-range-bar__name`, `eidotter-range-bar__bound` hooks). The inline percent and the target label have an 8px gap and a space between them ("61 % Ziel", was "61 %Ziel").
- **`Stat` unit wraps in narrow cards (DMNC-1610).** The value and `unit` had no break opportunity and overflowed narrow cards; a space before the unit now lets it drop under the value. The gap before the unit is that space at the unit's size (was a 4px margin).
- **The 16px floor wording names its exceptions:** LegalPage's 12–14px legal scale and em-relative secondary glyphs (CalendarHeatmap, ProgressRing, the Stat/VitalsStrip unit suffix).
- **Dialog and window end control sits square in the corner (DMNC-1605).** The last `IconButton` in `DosDialog`'s `head.end` and in `DosWindow`'s `controls` was 0px from the top border but 4px from the right border. It now overhangs the strip's full 12px inline-end padding as well as its 4px block padding, so it docks flush: 0px from the top, 0px from the right, 0px to the rule. Strip height is unchanged (36px + the 1px rule). Modal, Lightbox, Card and DosFigure inherit it. DosWindow's inline-end overhang moved from the controls container to the last IconButton, so non-IconButton controls keep the strip padding.
- **`IconButton` glyph is decorative (DMNC-1605).** The inner `Icon` rendered `role="img"` with `aria-label="Close icon"` inside the `aria-hidden` wrapper; it now renders `aria-hidden="true"` with no role or label. The button's own `aria-label` is the only name.
- **`npm run diff-contracts <Name>` resolves contract paths from the extractor configs** (`outputPath`), so it can diff `MeterGroup`, `RangeBarSegment` and `SeriesBarsBar`, whose contracts live in the parent component's folder. Unknown names exit 1 with the list of configured pairs.


- **Focus rings visible in every theme.** `TimelineContainer`'s LOAD MORE button and the master-detail back button now draw a 2px `border-focus` outline (offset 2px) on keyboard focus. They used only a glow, which is transparent under `amber-paper` and removed in high contrast. `IconButton`'s focus ring moves from `border-brand` (2.75:1 on the light page) to `border-focus` (4.77:1 or better on page and card in every theme); this restores the ring Tag remove and the Nav close had before 0.41.0.
- **Pressed primary `Button` text** is `text-on-brand` on the brand-bright fill (was `text-on-accent`: 1.45:1 in `cga-amber`, now 7.17:1 or better in every theme).
- **Coloured `Tag` (filled) and active `FilterBar` items** draw `text-on-brand` on a consumer `color` fill (was `text-on-accent`: 1.04 to 1.79:1 in `cga-amber`). On the documented fills (`--color-cga-bright-cyan`, `-bright-green`, `-yellow`, `-light-gray`, `--color-semantic-background-brand`) every theme reaches 4.84:1 or better. Text roles such as `text-accent` are dark in the light theme and reach only about 3:1 as a fill; the `color` JSDoc now says so, and FilterBar no longer suggests `text-accent`.
- **shadcn shim:** `--accent-foreground` maps to `text-on-accent` (was `text-on-brand`, 1.55:1 on `cga-amber`'s blue accent).
- **AI provenance marker** uses the light-theme gradient under the `.theme-light` class form as well as `[data-theme="light"]` and `.light`.
- **High contrast:** every `@media (prefers-contrast: high)` rule in the stylesheets also matches `(prefers-contrast: more)`, the value current browsers report (DMNC-1598). 46 stylesheets named only `high`; Brand, Mark, DosWindow, Header and IconButton already matched both.
- **`MeterGroup` grid with `columns`** gives way to auto-fit under a 30rem-wide group, as documented. The rule never applied because it styled its own container. The group's children now sit in an inner `eidotter-meter-group__layout` element, which carries the flex/grid layout and the gap; the outer element keeps `role="group"`, the ref, `className` and the modifier classes. A consumer `className` that set layout (`gap-*`, `grid-*`) on the group no longer reaches the children.
- **Registry:** Alert `size:lg` and `size:large` descriptions say they map to floating, which is what renders.
- `eidotter-modal__close`, `eidotter-lightbox__close` and `eidotter-nav__close` are documented as stable consumer hooks; they carry no eidotter CSS.
- **Contract tooling test gaps (post-merge review of DMNC-1459/1465).** The code-contract extractor now reads defaults only from the exported component's own props parameter (and throws if it cannot identify exactly one) and throws on non-string-literal class-map values; `diff-contracts` warns when only one side declares a default (Alert `color`, pinned); the registry drift test follows imported type aliases (health `Tone`/`ValueStatus` no longer allowlisted) and fails on stale allowlist entries that now resolve; the favicon test compares the root `viewBox` and the gradient each fill points at, so swapped fills fail.

## [0.41.0] - 2026-10-23

The 16px body-size floor lands (Tailwind `text-xs`/`text-sm` alias to 1rem in the preset), keyboard focus is now a visible amber ring on Button, Input, Select and Accordion, and the retro `Header` is consolidated into one quiet line with the lockup as its default brand. `Logo` and `Mark` now share one egg-yolk SVG geometry, and the `amber-paper` reverse-video theme joins the dark default and `light`.
Overlays and windows move onto shared chrome: new `DosDialog` (Modal, Lightbox and CmdPalette are rebuilt on it), `IconButton` (every close, prev/next and remove control) and `DosWindow` (DosFigure and Card are built on it), with a shared motion vocabulary in `keyframes.css`.
`text-on-accent`, `text-on-brand` and `text-on-light` tokens make text-on-fill explicit, and `text-secondary` now means visible, de-emphasised text. Contracts wave 2 covers Badge, Tag and Alert plus a registry drift test, `eidotter/styles` no longer leaks its CSS reset into consumers, and the axe allowlist drops from 54 to 15 entries.

Upgrade guide: `migrations/0.41.0.md` (also in the package at `node_modules/eidotter/migrations/0.41.0.md`).

**Breaking/visible changes for consumers:**
- **16px floor.** The preset aliases Tailwind's `text-xs` and `text-sm` to 1rem; `Breadcrumb`, `Footer`, `Input` and the `Header` brand link render at body size. Consumers on `^0.40.x` need an explicit bump to `^0.41.0`.
- **Generic utilities removed from `dist/eidotter.css`.** Stock Tailwind utilities that only appeared in docs/stories (e.g. `.mt-4`, `.grid-cols-2`, `.min-h-screen`, the stock `.text-xs`/`.text-sm` sizes) are no longer in the bundle; add your own if you relied on them without Tailwind. eidotter's token utilities (`text-dos-*`, `bg-dos-*`, `border-dos-*`, `shadow-dos-*`, `font-dos-*`, `bg-cga-*`, `text-cga-*`) remain available.
- **`text-secondary` changed meaning.** It is now a visible tone; if you used it for dark text on an amber or light fill, migrate to `text-on-accent` (`--color-semantic-text-on-accent`).
- **`eidotter/styles` no longer sets link colours or fonts.** Bare text with no font of its own shows the browser default font, and unstyled `<a>` outside eidotter components shows the browser link colour.
- **`Header` default brand is the lockup** when `brandName` is passed without `children`; pass `brand="text"` for the old plain text.
- **Removed classes** (CSS targeting them silently no-ops): Modal `eidotter-modal`, `eidotter-modal--entering`, `eidotter-modal--exiting`, `eidotter-modal-overlay`, `eidotter-modal-overlay--entering`, `eidotter-modal-overlay--exiting`, `eidotter-modal__header`, `eidotter-modal__title`; Lightbox `eidotter-lightbox`, `eidotter-lightbox--entering`, `eidotter-lightbox--exiting`, `eidotter-lightbox-overlay`, `eidotter-lightbox-overlay--entering`, `eidotter-lightbox-overlay--exiting`; CmdPalette `eidotter-cmdpal`, `eidotter-cmdpal--entering`, `eidotter-cmdpal--exiting`, `eidotter-cmdpal-overlay`, `eidotter-cmdpal-overlay--entering`, `eidotter-cmdpal-overlay--exiting`, `eidotter-cmdpal__head` (all three rebuilt on `DosDialog`; target `eidotter-dialog*`); Card `eidotter-card__header`, `eidotter-card__footer` (use `eidotter-window__strip` / `__footer`); DosFigure `eidotter-dos-figure__title` (use `eidotter-window__strip` / `__title`); Mark `eidotter-mark__blob`, `eidotter-mark__blob--morph` (Mark is an SVG now; target `eidotter-mark`). The internal keyframes `eidotter-mark-morph`, `eidotter-card-enter`, `eidotter-inline-expand-fade`, `eidotter-timeline-node-enter`, `eidotter-skeleton-breathe` and `eidotter-health-breathe` are gone too (see Fixed).
- **Visible restyles:** Modal, Lightbox, CmdPalette, Card, DosFigure, Alert, Notification, `Logo`, `Mark` (CSS blob becomes the Logo's SVG; `morph` now drives a breath) and every close/prev/next control (now `IconButton`); `Header` and `Nav` brand-amber styling; `Progress` `sm`/`md`/`lg` render 16/20/22px (were 16/16/18px); the amber-mono focus ring is amber `#FFB000` (was amber-bright) and the Accordion header's box-shadow focus ring is now a 2px outline.

### Added
- **`IconButton`: one icon-only control (DMNC-1592 step 2).** New public client component on React Aria `Button`: an `<Icon>` glyph in a 1px `border-default` square outline, transparent fill, `text-accent` glyph; hover inverts (amber `background-brand` fill, `text-on-brand` glyph); focus-visible is a 2px `border-brand` outline offset 2px; disabled is opacity 0.5. Props: `icon`, `label` (required, the `aria-label`), `size` (`md` 36×36 with a 20px glyph, default; `window` 28×28 with a 16px glyph, for dense chrome; every built-in control uses `md`), `variant` (`outline` default, `bare` without the resting outline), `isDisabled`, `onPress`, `excludeFromTabOrder`, `className`. High contrast (`more`/`high`): glyph `text-primary`, 3px focus outline. Stable classes `eidotter-icon-button`, `--window`, `--bare`. Exported from the barrel and `eidotter/components/IconButton`.
- **`DosWindow`: in-page window chrome (DMNC-1592 step 2).** New server-safe presentational component: the DosDialog strip (dark, uppercase xs title with 0.15em tracking, `▸` marker, 1px `border-brand-dim` rule) on a 2px brand border with `--shadow-drop` (no glow, no backdrop). Props: `title`, `marker` (default `true`), `active` (default `true`; inactive dims the strip title to `text-muted`), `controls` (consumer-supplied 36px IconButtons in the strip end slot, overhanging the strip padding so the strip keeps its height), `footer` (1px dim-amber rule), `className`, plus pass-through div attributes. Without a title or controls there is no strip. Stable classes `eidotter-window`, `__strip`, `__title`, `__controls`, `__body`, `__footer`. Exported from the barrel and `eidotter/components/DosWindow`.
- **Icon: `Chevron Left` and `Chevron Right`** (pixelarticons `ChevronLeft`/`ChevronRight`), for IconButton prev/next.
- **`DosDialog`: one overlay shell (DMNC-1592 step 1).** New public component on React Aria `ModalOverlay > Modal > Dialog`, carrying the CmdPalette chrome: `--border-width-medium` brand border, amber phosphor glow plus drop shadow, square corners, `--effects-overlay` scrim with a 2px blur, `--z-index-modal`, and a title strip as the head of every dialog: dark background, yellow (`text-accent`) title, `▸` marker, xs uppercase, 0.15em tracking, 1px `border-brand-dim` rule below. Props: `open`, `onOpenChange`, `placement` (`center` | `top`, top is CmdPalette's ~18vh anchor), `size` (`sm` 24rem, `md` 30rem default, `lg` 40rem, `full` = viewport minus 2 × spacing-4; every step capped at viewport minus 32px), `head` (`{ title, end?, marker?, decorative? }` or any ReactNode), `footer` (1px top rule; a plain `<div>`, so the shell adds no `contentinfo` landmark; Modal still renders its own `<footer>` inside it), `isDismissable` (default `true`), `aria-label` / `aria-labelledby`, `className`. A non-decorative `head.title` renders as the `<h2>` and names the dialog when no `aria-label` is given. Stable classes `eidotter-dialog`, `__overlay`, `__container`, `__head`, `__title`, `__end`, `__body`, `__footer`. Exported from the barrel and from `eidotter/components/DosDialog` (client component).
- **Shared motion vocabulary in `src/styles/keyframes.css`.** `eidotter-fade-in/out`, `eidotter-pop-in/out` and `eidotter-breathe` (floor `--eidotter-breathe-min`, default 0.7), next to the existing `blink` and phosphor keyframes. A new contract test fails the build when a `@keyframes` name is declared twice anywhere in `src/` or when an `animation` references an undeclared name.
- **`Header`: `brand`, `end` and `skipLinkTarget` props (DMNC-1584).** `brand?: 'lockup' | 'mark' | 'text'` (default `'lockup'`) picks how `brandName` renders when no `children` are passed: the decorative Logo (28px, glow) or the morphing `Mark` (28px) next to the name in uppercase wide-tracked DOS, or the plain text of earlier versions. `end?: ReactNode` is a trailing slot (theme toggle, ⌘K hint) rendered once, after the desktop nav on wide screens and between the brand and the MENU trigger on mobile; without it the DOM is unchanged. `skipLinkTarget?: string` (e.g. `'#main'`) renders a visually-hidden-until-focused "SKIP TO CONTENT" pill as the header's first child (WCAG 2.4.1); off by default, unsafe schemes render nothing.

### Changed
- **Every close, prev/next and remove control is an IconButton (visible).** One glyph (the pixel X `Icon Close`) and one set of states everywhere. Modal and Lightbox close: md (36×36) with the outline, in the strip end slot, overhanging the strip padding so the strip height is unchanged (was a 36×36 borderless light-gray glyph). Lightbox prev/next: md IconButtons with pixel chevrons instead of the `◀ ▶` text glyphs; disabled opacity 0.5 (was 0.3); keyboard and swipe unchanged. Notification and Alert close: md (36×36) with the outline, same placement (was a borderless 70% opacity glyph). Tag remove: md, `bare` (negative margins keep the tag height; the hover fill overhangs the tag edge), pixel X instead of the `[x]` text (accessible name `Remove <label>` and tab-order rules unchanged). Nav mobile panel close: md with the outline. The hand-rolled `.eidotter-modal__close`, `.eidotter-lightbox__close`, `.eidotter-lightbox__nav`, `.eidotter-notification__close`, `.eidotter-alert__close`, `.eidotter-tag__close` and `.eidotter-nav__close` styles are removed or reduced to placement; the classes stay on the buttons as hooks.
- **DosFigure is built on DosWindow (visible).** The amber-filled title bar with dark text becomes the dark window strip (yellow title, `▸` marker, dim-amber rule); the brand border and drop shadow move from the frame to the window. Scanline, flicker, pins, resolution tag and caption are unchanged; props unchanged. The `eidotter-dos-figure__title` class is gone (the strip is `eidotter-window__strip` / `__title`).
- **Card is built on DosWindow (visible).** The header (brand-dim fill, dark md text) becomes the window strip: dark, yellow xs uppercase title with the `▸` marker and a dim-amber rule. The footer becomes the window footer (dim-amber rule, no secondary fill). `elevated` is the plain window frame (brand border + `--shadow-drop`) instead of the near-black border with a 4px offset shadow; `glow` keeps its glow; the other variants stay flat with their existing border colours. Props unchanged; the internal `eidotter-card__header` / `__footer` classes are gone (use `eidotter-window__strip` / `__footer`).
- **Modal is rebuilt on DosDialog (visible).** Yellow 2px frame becomes the brand border with the amber glow; the header becomes the title strip (yellow title, xs uppercase, dim-amber rule, with the same Close icon at its end); the footer keeps its 1px top rule. Enter/exit move from `modal-crt-*` (scale 0.95, 400ms) to the shared CRT turn-on pop (`eidotter-pop-in/out`, scale 0.8 to 1, 150ms) over a fading scrim. z-index rises from 50 to `--z-index-modal` (1040). Width is unchanged (480px = `md`). New additive props `size` and `isDismissable`. No prop removed; `role="dialog"`, the accessible name (`aria-label={title}`), the `<h2>` title and the `Close modal` button are unchanged. Removed classes: `eidotter-modal-overlay`, `eidotter-modal-overlay--entering`, `eidotter-modal-overlay--exiting`, `eidotter-modal`, `eidotter-modal--entering`, `eidotter-modal--exiting`, `eidotter-modal__header` and `eidotter-modal__title` (target the shell's `eidotter-dialog*` classes instead); `eidotter-modal__container`, `__body`, `__footer` and `__close` remain.
- **Lightbox is rebuilt on DosDialog and gains the title strip (visible).** The `[ n / N ]` counter is now the strip title and the Close icon sits at the strip end; the panel pops in/out (150ms); prev/next arrows, caption, keyboard and swipe are unchanged. The container is `size="full"` (viewport width minus 32px) instead of shrink-wrapping the image; image max-height is now `100vh - 200px` (was `- 160px`) to make room for the strip. z-index changes from 60 to `--z-index-modal`, the same as Modal: opening a Lightbox over an open Modal is not a supported case. Removed classes: `eidotter-lightbox-overlay`, `eidotter-lightbox-overlay--entering`, `eidotter-lightbox-overlay--exiting`, `eidotter-lightbox`, `eidotter-lightbox--entering` and `eidotter-lightbox--exiting`; `eidotter-lightbox__container`, `__counter`, `__close`, `__figure`, `__image`, `__caption` and `__nav` remain.
- **CmdPalette is rebuilt on DosDialog.** Top placement and `lg` = 640px as before. Visible change: the `▸ JUMP TO` head (with the blinking `_`) loses its amber fill and becomes the shared dark strip with yellow text, and the enter/exit is the shared pop (scale 0.8 to 1, 150ms) instead of the 8px drop. The search placeholder and the row hints now use `text-muted`; the selected row's label and hint use `text-brand` (bright) over the subtle row fill, as `eidotter-cmdpal__text--bright` / `--muted` classes. Its own `cmdpal-enter/exit` and backdrop keyframes are gone. Hotkey, search, options, `renderItem` and `footerHint` are unchanged. At phone widths the box is now capped at viewport minus 32px (was minus 48px). Removed classes: `eidotter-cmdpal-overlay`, `eidotter-cmdpal-overlay--entering`, `eidotter-cmdpal-overlay--exiting`, `eidotter-cmdpal`, `eidotter-cmdpal--entering`, `eidotter-cmdpal--exiting` and `eidotter-cmdpal__head` (the strip is `eidotter-dialog__head`); `eidotter-cmdpal__container`, `__input`, `__results`, `__item*`, `__empty`, `__footer` and `__blink` remain.
- **Alert and Notification are square (visible).** The 4px radius is removed (Alert container; Notification container and top image corners), matching every other surface. Their 36×36 close buttons are unchanged. Both now enter/exit with the shared pop (`eidotter-pop-in/out`, durations unchanged).
- **Overlay and content-swap motion (visible, subtle).** Select's popover pops in/out (`eidotter-pop-in/out`, 150ms) instead of a 4px drop; the TimelineContainer zoom views and the master-detail pane fade in (`eidotter-fade-in`) instead of rising 4px.
- **Keyframe swaps (no visual change intended):** Badge, Tag and TimelineNode use `eidotter-pop-in/out`; Card and InlineExpand use `eidotter-fade-in`; Button's loading indicator uses the stepped `blink`; Skeleton's and the health pulse's reduced-motion breathing and DosFigure's pin pulse use `eidotter-breathe` (DosFigure keeps its 0.5 floor).
- **`useAnimatedDismiss` ignores bubbled `animationend` events.** Keyframe names are now shared, so only an `animationend` fired by the element itself (target equals currentTarget) completes a dismiss.
- **16px body-size floor (DMNC-1579, DMNC-1577).** New `typography.fontSize.text-base` token (`--typography-font-size-text-base`, 1rem; line height 1.25rem), exposed as `text-dos-text-base`. The generated Tailwind preset now aliases Tailwind's `text-xs` and `text-sm` to the same 1rem, so neither eidotter nor preset consumers drop below body size by accident (the DOS VGA cell is natively 9x16). `Breadcrumb` (was 12px, tracking 0.35em, now `text-dos-text-base`, tracking 0.1em, current page in `text-dos-text-primary`), `Footer` (was 14px), `Input` (label, description and error were 12px) and `Header` brand link now use `text-dos-text-base`. Wrong px fallbacks in Nav, InlineExpand and FilterBar CSS corrected to the real token values. Visible change; minor release planned as 0.41.0. **Caret gotcha:** consumers on `^0.40.x` need an explicit bump to `^0.41.0`; consumers can drop per-element `text-base` overrides.
- **One egg-yolk mark: `Logo` and `Mark` share one SVG geometry (DMNC-1586) — visible change to both.** The drawing now lives in an internal `LogoGeometry` (halo discs, pixel ring, yolk, viewBox `8 7 22 22`). **`Logo`**: the flat amber yolk becomes a lit yolk (the Mark's radial gradient `#FFD97A` → `#FFB000` → `#B87C00`, lit from the upper left) with two pale pixel highlights and a white specular dot; the glow drops from 6px to 5px. Props unchanged. **`Mark`**: renders that same SVG instead of the CSS border-radius blob, so it reads as the same drawing as the Logo. The `morph` keyframes are retired: `morph` now drives a **breath** (scale 1 → 1.045 with the glow swelling to 1.8×, 4.3s ease-in-out; off under `prefers-reduced-motion`, glow removed under `prefers-contrast: more`/`high`). The `morph` prop name stays as an alias. New `glow` prop (default `true`, 5px like Logo). The root class `eidotter-mark`, `size`, `label`, `arms` and the ref are unchanged; the `eidotter-mark__blob` / `eidotter-mark__blob--morph` classes and the `eidotter-mark-morph` keyframes are removed; arms now leave from the ring's outer edge instead of the centre (Mark passes the new additive `computeArmPaths` option `startRadius`, its ring radius `width × 9.25/22`; the ratio constant is not part of the package API). **`eidotter/favicon.svg`** is regenerated from the new geometry (static, 32×32, no animation). **Caret gotcha:** a 0.x minor, so consumers pinned to `^0.40.x` must bump explicitly.
- **One portfolio header: quiet line, brand-amber text, uppercase nav (DMNC-1584) — visible change.** The retro `Header` swaps the strong amber glow for a soft glow under a 1px dim-amber line (`border-brand-dim`); the branding link and the context-row return pill paint in the brand amber (`text-brand`, was the yellower `text-accent`) and lift to `text-brand-bright` on hover instead of a phosphor text-shadow; the return pill renders uppercase. Retro `Nav` desktop links, mobile panel links and the MENU trigger use the same brand-amber/bright pair, and desktop and panel link labels render uppercase DOS like the MENU trigger. The modern variant is unchanged. **Default brand is now the lockup** when `brandName` is given without `children`; pass `brand="text"` for the old plain-text brand. Consumers that pass their own branding `children` render their brand unchanged. **Caret gotcha:** 0.x minor — consumers on `^0.40.x` need an explicit bump to `^0.41.0`.
- **`amber-paper` theme (DMNC-1591).** A third theme next to the dark default and `light`: reverse video, the amber monitor with the picture inverted. Amber (`#FFB000`) is the page ground, a slightly darker amber shade (`#E6A000`) the raised surface, and everything that is amber in the default (text, borders, fills) becomes near-black ink (`#020003`); muted/secondary text is dark brown `#5F340E` (5.8:1), disabled `#7A4500` (4.3:1). Text on black fills (`text-on-accent`, `text-on-brand`) is amber. Functional colour stays monochrome (ink and dark browns, never honest red/green) and there is no phosphor bloom: glow shadows, `amber-glow` and the bloom/phosphor effect colours are transparent; vignette and screen tint darken with ink at low alpha. Like the CGA mode themes it remaps the `--color-cga-*` primitives inside its selector, so component CSS that reads raw primitives flips too. `text-on-light` is ink (`#020003`, 11.4:1). Accent text is `#1A1000` and the dim brand fill `#4A2808`, so the shadcn shim's five chart colours stay distinct under amber-paper too. The AI-draft provenance gradient gets its own deep-magenta to violet stops (`#7A0F55` to `#4E1A80`, each at least 4.6:1 on both amber surfaces), and the mobile Nav panel border now uses the opaque `border-brand-dim` token in every theme instead of the translucent amber-glow primitive. Opt in with `import 'eidotter/themes/amber-paper.css'` and `data-theme="amber-paper"`; no existing theme changes. Storybook gains a Theme toolbar (default unchanged) and an `AmberPaper` Color Tokens story.
- **`text-secondary` is now visible (DMNC-1494).** `--color-semantic-text-secondary` used to alias `cga-black`, the same primitive as `background-primary`, so consumers who reached for it for de-emphasised copy rendered invisible text. It now resolves to a visible tone on dark themes (the `light-gray` primitive; warm tan `#b87c1a` under amber-mono, the primary text colour in the CGA mode themes; near-black on the light theme, whose page background is light).
- **New token `text-on-accent` (`--color-semantic-text-on-accent`, Tailwind `text-dos-text-on-accent`)** carries the old `text-secondary` value: dark text/icons sitting on an amber accent fill. Internal on-fill usages moved off `text-secondary` so their rendering is unchanged: on an accent fill to `text-on-accent` (Button primary label, Badge accent, Tag filled, Tabs pills, FilterBar active, Switch thumb, Accordion header, Terminal title bar); on a brand fill to `text-on-brand` (InlineLink hover/active, Button secondary hover border; the CmdPalette head, DosFigure title and Card header title also moved to it in this release, then became the dark DosDialog/DosWindow strip, which uses neither). Nav modern links and the modern MENU trigger (unfilled, on a light surface) moved to `text-on-light`. Accordion expanded border and Terminal active border use `text-secondary` as a plain tone on dark surfaces and are now visible.
- `text-on-accent` = text on a `background-accent` fill; `text-on-brand` = text on a brand-amber fill; `text-on-light` = an unfilled element on a light surface (near-black in every theme). On-accent and on-brand are identical under amber-mono and differ in cga-amber (accent fill is blue there, so on-accent is light).
- **Migration note:** if your app used `text-secondary` / `--color-semantic-text-secondary` for dark text on an amber or light fill, switch it to `text-on-accent` / `--color-semantic-text-on-accent`. If you used it for de-emphasised text on a dark background it now works as intended. `scripts/check-contrast.mjs` reports the new token.
- **Component registry corrected and now validated (DMNC-1459).** `registry.ts` variant keys for Button, Badge, Tag, Alert and a dozen others now match the code (`sm/md/lg` canonical, `xs/xl` for Button, `small/medium/large` kept and flagged `deprecated`). Code contracts extended to Badge, Tag and Alert, and a new `registry.contract.test.ts` fails the build when registry variants drift from the code. Internal tooling only; no runtime change.

### Fixed
- **IconButton placement follow-ups (DMNC-1592 step 2).** A dialog's end control (Modal and Lightbox close) now overhangs the strip's inline-end padding by 8px like DosWindow's controls, so both strips place the close the same distance from the frame. DosFigure's window title is `aria-hidden` again (decorative chrome; the figure is named by its `aria-label`). A closeable Tag is now exactly as tall as a plain one at every size (the close's block margins are -10px, was -8px, which made a closeable `sm` tag 26px instead of 24px). Tag and Notification close margins use compound selectors (`.eidotter-tag__close.eidotter-icon-button`, `.eidotter-notification__close.eidotter-icon-button`), so they beat IconButton's `margin: 0` on specificity instead of stylesheet order.
- **Long Modal titles wrap (DMNC-1592).** The shared title strip clips its title to one line with an ellipsis, which cut off long Modal titles (the old Modal header wrapped). Inside Modal the title now wraps (`white-space: normal; overflow-wrap: anywhere`); CmdPalette and Lightbox keep the one-line strip.
- **DosDialog warns when it has no accessible name (DMNC-1592).** A ReactNode head, a `decorative` head or no head does not name the dialog; outside production builds an open DosDialog without `aria-label`/`aria-labelledby` and without a titled head logs a `console.warn`.
- **Duplicate keyframes removed.** `backdrop-open/close`, `cmdpal-backdrop-open/close`, `eidotter-card-enter`, `eidotter-inline-expand-fade`, `badge-enter`, `tag-enter/exit`, `eidotter-timeline-node-enter`, `modal-crt-enter/exit`, `cmdpal-enter/exit`, `select-pop-in/out`, `notification-enter/exit`, `alert-enter/exit`, `master-detail-fade`, `timeline-fade-in`, `blink-loading`, `eidotter-skeleton-breathe`, `eidotter-health-breathe` and `dos-figure-pin-pulse` collapse into the shared vocabulary above.
- **Alert's enter/exit animation is compositor-only.** It animated `filter: blur() brightness()`; it now uses `eidotter-pop-in/out` (opacity + scale).
- **VitalsStrip: no value overflow at phone width (DMNC-1573).** Under a 30rem container tiles go two-up and the value drops one display size; the value never wraps or widens its tile (it truncates as a last resort), and offline/unknown state words render at body size in their own span. Accessible names unchanged.
- **Meter: vertical meters in a MeterGroup row no longer collapse to their min-width (DMNC-1573).** The size container moved from the meter root to its caption (horizontal meters keep it on the root), the readout never wraps, and in a narrow group the unit stacks under the number. `MeterGroup` rows now wrap instead of overflowing (the old wrap rule targeted its own container and never applied). `aria-valuetext` and names unchanged.
- **Meter and Gauge: label no longer vanishes without `shortLabel` (DMNC-1573).** The root carries `data-has-short`; the narrow-container rule hides the full label only when a short label exists.
- **DecayStrip: the whole window fits at phone width (DMNC-1573).** Cells are shrinkable flex items, and under a 30rem container the from/to labels move under the cells, so no cell is clipped off; the accessible summary still covers the full window. The root's `text-dos-text-brand` colour is no longer dropped by the size class.
- **Gauge: md secondary no longer overflows the ring (DMNC-1573).** The centre text is inset by the ring thickness; the secondary is one truncating line, at md the part after the first space (the unit) takes its own line, and at sm the secondary sits under the ring. The value keeps its `text-dos-text-accent` colour (twMerge had been dropping it as a conflicting `text-*` class; VitalsStrip had the same bug).
- **SeriesBars: goal label no longer paints over a bar (DMNC-1573).** The tag sits right-aligned in a band reserved above the plot, on the page background; the goal line still spans the plot at the same height.
- **`eidotter/styles` no longer overrides consumer link colours and fonts (DMNC-1434).** The bundle ships without `@layer` (so Tailwind v3 consumers can load it), which left Tailwind's preflight unlayered, and unlayered CSS beats a consumer's layered Tailwind v4 utilities whatever their specificity. The bare `a { color: inherit; text-decoration: inherit }` reset turned consumer links (such as `a.text-primary` CTAs) the surrounding text colour on every page, and the `html,:host` `font-family` plus Tailwind's default `--font-sans`/`--font-mono`/`--default-font-family`/`--default-mono-font-family` vars beat a consumer's own `@theme` font. `scripts/flatten-css-layers.mjs` now strips those from the preflight before flattening and fails the build if Tailwind's preflight changes shape. Eidotter components style their own anchors and fonts and render unchanged. **Visible to consumers:** a page that sets no font of its own and has no preflight of its own now shows the browser default font on bare text, and unstyled `<a>` outside eidotter components shows the browser's link colour.
- **Keyboard focus ring on `Button` and `CmdPalette` input (DMNC-1436).** Under Tailwind v4, `outline-none` cancelled the `focus-visible:outline-2` ring so `Button` showed no keyboard focus indicator (WCAG 2.4.7). `Button` now sets `focus-visible:outline-solid`; the `CmdPalette` input gets the house 2px focus outline. The focus ring is amber: `amber-mono` `border.focus` now aliases `color.cga.amber` (#FFB000, 11.4:1 on background-primary) instead of amber-bright. A new contract test guards against the `outline-none` + `focus-visible:outline-2` pairing recurring.
- **Axe allowlist burn-down, 54 to 15 entries (DMNC-1012).** `TimelineEntryCard` tags and the `Tag` close button now clear WCAG AA in amber-mono (tags use `text-muted` instead of `text-disabled`; close button no longer dimmed at rest, since replaced by `IconButton`). `Wordmark` gets `role="img"` so its `aria-label` is valid. Story demo labels in RetroEffects, Breadcrumb, TimelineNode, Switch, Button, Footer, Tag and TimelineContainer moved off `text-disabled` and brown fills to `text-muted`. 39 entries removed from `.storybook/a11y-known-failures.json`; the file only shrank.
- **16px floor no longer leaks into consumers (DMNC-1579).** `dist/eidotter.css` shipped unlayered `.text-xs`/`.text-sm{font-size:1rem}` (plus `.text-base/.text-lg/.text-xl`), overriding every consumer's own Tailwind sizes. Tailwind's automatic source detection is now off (`source(none)`) and only shipped component source is scanned (no stories, tests, MDX, markdown or JSON snapshots); Storybook adds its stories via `.storybook/tailwind.css`. A dist test asserts no stock `text-xs … text-9xl` rule ships. Side effect: stock Tailwind utilities that only appeared in docs/stories (e.g. `.mt-4`, `.grid-cols-2`, `.min-h-screen`) are no longer in the bundle (eidotter's own token utilities remain); consumers that relied on them without their own Tailwind need to add them. The `text-xs`/`text-sm` alias stays in the published preset.
- **Body-floor line-height (DMNC-1579).** `text-dos-text-base` and the preset's `text-xs`/`text-sm` aliases are now `[1rem, { lineHeight: 1.25rem }]` tuples, so the utility sets its line-height (the `Header` brand link had lost it); the dead `lineHeight.xs/sm` preset keys are gone.
- **Progress sizes distinct again (DMNC-1579).** `sm`/`md`/`lg` render 16/20/22px (`text-dos-text-base`/`-sm`/`-md`) instead of 16/16/18px from stock Tailwind classes.
- **Visible keyboard focus on `Input`, `Select` and `Accordion` (DMNC-1436).** With `border.focus` equal to `border.default` in amber-mono, their focus border/ring was invisible. All three now draw a 2px amber outline at 2px offset on `:focus-visible`, like Button/Checkbox/Tabs (existing glows kept; the Accordion header's flush box-shadow ring is replaced by the outline).
- **shadcn shim chart colours distinct in amber-mono (DMNC-1436).** `--chart-3/4/5` now map to `background.brand-bright`, `text.accent` and `background.brand-dim`; in amber-mono chart-1/3/4/5 had all resolved to the same amber.
- **Stricter focus-visible contract test (DMNC-1436).** Checked per class string rather than per file, and covers `data-[focus-visible]:` and bare `outline` widths.

### Docs
- **CmdPalette: "Mount once, at layout level" section (DMNC-1578).** One palette per site in the root layout, items limited to public routes, with Astro, Next.js App Router and Vite/react-router examples, so the ⌘K shortcut works on every page.

## [0.40.2] - 2026-10-22

### Added
- **`eidotter/favicon.svg` export (DMNC-1585).** The logomark favicon is now a published package asset (`public/favicon.svg`, added to `files` and `exports`) so consumer sites can use the shared SVG instead of copying it. A test pins the export and keeps the Storybook copy identical.

## [0.40.1] - 2026-10-22

### Changed
- **DOS underscore cursor in every prompt component.** `CommandPrompt`, `ChatInput`, `ChatMessage` (streaming) and `Terminal` now blink the 80s DOS underline cursor (`_`) instead of a `█` block; Terminal's cursor is a 2px baseline bar. Visible change; no API change. `Button` `loading` is unchanged. **Caret gotcha:** a 0.x patch, so `^0.40.0` consumers pick it up via lockfile refresh.
- **eiDotter logomark favicon** for Storybook (previously none) and the landing page.

## [0.40.0] - 2026-10-22

### Added
- **Health and metabolism component family (DMNC-1572).** Six presentational, hook-free (RSC server-safe) components for showing what a body is doing with the last meal, dose or hour of effort, modelled on SCUM's metabolism screen and on diabetes-app conventions (AGP time-in-range, COB/IOB decay): **`Gauge`** (quantised ring with a dominant percent, optional secondary value + unit, tone, status, provenance tag, overflow marker; `role="meter"` semantics), **`Meter`** + **`MeterGroup`** (single fill bar, vertical or horizontal, optional optimal tick or range, four pattern fills; row/grid layout with a shared-scale option), **`RangeBar`** (ordered segments summing to the whole as a stacked bar with legend, target tick and a synthesized remainder), **`SeriesBars`** (short series of bars with a goal line and consumer-supplied threshold tones), **`DecayStrip`** (items in progress over a time strip from consumer-precomputed samples, now marker, dimmed future, stepped block fill, provenance required at the type level, optional `timeZone`), and **`VitalsStrip`** (monitor-style tiles with per-tile tone, status and paired values such as 124/78). Shared primitives ship in `eidotter/utils/health` (`formatValue` on `Intl.NumberFormat` with a capped formatter cache, `resolveBand`, `isKnown`, `labels`, `provenanceLabel`) and `src/styles/health-patterns.css` (tone fills, dither/hatch/dotted/solid pattern fills, print, `prefers-contrast`, `prefers-reduced-motion` and `forced-colors` paths). Rules baked in: **no medical defaults** (bands, targets, thresholds and clinical copy are consumer props), colour is never the only signal (every filled tone pairs a pattern with a text label), `null`/`NaN`/`Infinity` render as "unknown" and never as "NaN", fills clamp at max while the true value is displayed, and nothing raises `role="alert"`/`aria-live` or animates on state change unless the consumer passes `announce`. Registry entries carry `since: 0.40.0` with new private consumer ids; a dosing-language guard test fails the build on bolus/units/correction advice in family code, stories, fixtures or docs; stories use only synthetic fixtures (`Compositions/HealthDashboard`, `Compositions/GlanceStrip`). Pattern catalogue: `guidelines/health-metabolism-patterns.md`. **Caret gotcha:** 0.x minor — consumers pinned to `^0.39.x` must bump to `^0.40.0` explicitly.

### Changed
- **`Stat`: additive `unit`, `note` and `target` slots.** Optional secondary text next to the value, a note line beneath, and a target line; existing consumers render unchanged. `VitalsStrip` mirrors Stat's size and text tokens without importing it, so it stays hook-free.
- **`ProgressRing`: additive `decorative` prop.** Renders the ring `aria-hidden` with no `progressbar` role so a wrapping component (Gauge) can own the meter semantics.
- **InlineExpand: expanded state is now true inline flow (DMNC-1316) — visible redesign.** The old expanded state rendered as a rectangular block beneath the trigger (a `display: grid` `0fr→1fr` height reveal with a left-bordered `__inner` aside and a `border-top` sources row). It now continues the trigger's own line and wraps at the host paragraph's width, with a **marker-pen highlight painted on every wrapped fragment** (`box-decoration-break: clone`), a trailing inline `[-]` collapse control after the last word, and a compact **favicon-only** sources cluster after that (titles moved to the link `title` + `aria-label`). Reveal is an in-place opacity fade; collapse is an instant unmount. Mechanically: content switched from always-in-DOM (`visibility: hidden` + `inert`) to **conditional render** (an inline `visibility: hidden` span would still reserve paragraph-width space), `role="region"` was dropped (a phrase-level disclosure is not a landmark), `aria-live="polite"` moved to the persistent outer span, and the content span now renders `data-ai-skip="true"` so it stays readable inside `data-provenance="ai-draft"` prose (pairs with the provenance.css fix below, DMNC-1314). The trigger word + `[+]`/`[-]` indicator pin `-webkit-text-fill-color: currentColor` so they stay legible inside ai-draft / ai-block prose too. Keyboard, controlled/uncontrolled modes, `isSafeUrl` guards, and the 3-stage favicon fallback are unchanged; focus returns to the trigger on both trailing-control and Escape collapse. New stories: `MarkerPenWrap`, `InlineCodeContent`, `InsideAiDraft`. **Caret gotcha:** this is a 0.x minor — consumers pinned to `^0.39.x` will not auto-pull it and must bump their range explicitly.

### Fixed
- **Provenance: nested `data-ai-skip` inside an ai-draft paragraph is now readable (DMNC-1314).** A `data-ai-skip="true"` element nested *inside* a `<p data-provenance="ai-draft">` rendered with invisible glyphs: `color`/`-webkit-text-fill-color: transparent` inherit into descendants, but the gradient `background-image` does not, so skipped descendants inherited transparent text with nothing behind it. The existing opt-out block couldn't cover this case — its `color: inherit` resolves to the ai-draft ancestor's own `transparent`. A dedicated reset block now sets a concrete body colour (`--color-semantic-text-primary`) for `[data-provenance="ai-draft"] [data-ai-skip="true"]`, which its descendants inherit. This is the CSS half of the InlineExpand `data-ai-skip` change above; together they let an InlineExpand expansion sit inside AI-drafted prose and stay legible.

## [0.39.0] - 2026-07-13

### Added
- **Connector system — nav-as-course (DMNC-1388 / 1326 / 1325).** The Timeline-OS navigation model lands as reusable primitives:
  - **`Header` `context` prop (DMNC-1326).** An additive, optional second row below brand+nav: a measurable category badge row + an optional "← back" returnTo pill (same-tab via `linkComponent`, or `reuseTab` named-tab reuse via `window.open`). Emits the stable measurement contract `.eidotter-header__context` / `.eidotter-header__categories` / `.eidotter-header__category` + `li[data-category-key]`. Absent/empty `context` ⇒ DOM identical to before. Interactivity lives in an internal `'use client'` leaf so `Header` stays server-safe. New exported `isIconName()` guard renders unknown category icon strings label-only. Category + returnTo hrefs are sanitized via `isSafeHref`.
  - **`Mark` (DMNC-1325).** Fourth Brand component — a small organic blob that morphs its silhouette via a ~6s `border-radius` loop (soft-radial amber "egg-yolk" fill; disabled under reduced motion), with an optional `arms` mode drawing runtime-measured quadratic-bezier SVG connectors to nav badges (default selector `.eidotter-header__category`). Arms redraw on resize + badge-set change, are `aria-hidden`, and never intercept pointer events; coordinates are mark-local (portal-free, scroll-invariant). `computeArmPaths` exported for reuse.
  - **`Connector` (DMNC-1388).** Organic tapered-ribbon SVG overlay — filled variable-width `<path>`s from a source node (the Mark) to N anchors, amber→category gradient (solid amber when no colour), stop-at-edge attach geometry, `ResizeObserver` + `MutationObserver` re-flow and a compositor-friendly rAF idle sway (disabled under reduced motion). Decorative (`aria-hidden`); navigation lives in the real DOM underneath.
  - **`TimelineFeed` + `TimelinePage` (DMNC-1388).** Two presentational timeline surfaces sharing TimelineContainer's `TimelineEntryData` model. `TimelineFeed` is a dense category-dot · date · title · kind-tag feed with a category filter that culls the list; `TimelinePage` is a Bret-Victor-style blog timeline — year-grouped, amber-only spine + dots, big titles + description, an optional Mark brand slot + category filter, and a right-hand hover-preview panel.
- **Storybook: `article` unsafe-`href` story (DMNC-1281 follow-up).** New `ArticleUnsafeHref` story pins the read-more sanitization contract visually: an entry whose `href` uses an unsafe scheme (`javascript:` etc.) fails `isSafeHref` and renders **no anchor at all** — not a disabled link, not a `#` fallback — shown expanded next to a safe-`href` entry for contrast. Completes the story matrix for the `article` entry kind shipped in 0.38.0 (thumbnail overflow / expanded / no-images / unsafe-href).

### Fixed
- **URL-safety hardening at every nav link boundary (todos 001–003 + Breadcrumb follow-up).** `<Breadcrumb>`, `<Nav>`, `<Footer>`, and `<Header brandHref>` previously rendered author-supplied `href`s verbatim — an `href: 'javascript:…'` (or `data:`/`vbscript:`) in a consumer's nav data became a live `<a href>`. All four now sanitize through the shared **`isSafeHref`** util: an unsafe scheme renders the label as a plain span (no anchor), and Header's structural brand link falls back to `'/'`. Internal/relative routes (`/path`, `#hash`, `?query`) are unaffected. Consolidates three sanitizers that had drifted (`isSafeUrl`, `isSafeHref`, InlineLink's private `sanitizeHref`) into a coherent pair: `isSafeHref` (relative-allowing, for anchor hrefs) is now **publicly exported** alongside `isSafeUrl` (absolute-only, for image/favicon srcs), with a new `extraSchemes` option (e.g. `tel`/`ftp`/`sms`). `InlineLink`'s private sanitizer now delegates to it with behavior unchanged.
- **Provenance block-mode gradient no longer paints navigation chrome (DMNC-1193).** `data-ai-block` whole-section marking applied its magenta gradient to every prose descendant — including `<nav>`/`[role="navigation"]` chrome like Breadcrumb (`<nav><ol><li>`) and Nav. Because `-webkit-text-fill-color: transparent` inherits into child `<a>`/`<span>` glyphs while the gradient `background-image` does not, nav links rendered as **invisible** (transparent fill, no gradient behind) — a live defect on ~9 rizomorf pages. The block-mode gradient (and the block-mode `code`/`kbd`/`samp`/`pre` reset) now carry a zero-specificity `:not(:where(nav *, [role="navigation"] *))` exclusion, so nav chrome keeps its own colour; per-element `data-provenance="ai-draft"` still works everywhere, navs included. Additionally, the `data-ai-skip` opt-out no longer forces `color: inherit` on **every** descendant (`[data-ai-block] [data-ai-skip="true"] *`) — it now resets only the gradient-targeted prose tags, so a skip wrapper stops clobbering a component's own colours. rizomorf's `data-ai-skip` breadcrumb wrappers become unnecessary (removal is a consumer-side follow-up) and are harmless until removed. CSS-only; no API change.

## [0.38.1] - 2026-07-10

### Fixed
- **Fonts are no longer inlined into `dist/eidotter.css` (DMNC-1373).** Vite lib-mode force-inlines every CSS `url()` asset as a base64 `data:` URI (verified to ignore `assetsInlineLimit: 0` on Vite 8/Rolldown). Since the v0.37 two-tier typography added four ~1MB JetBrains Mono Nerd Font woff2s, the `eidotter/styles` bundle ballooned from ~250KB to **~5.7MB of render-blocking CSS** for every consumer — and consumers with a `font-src 'self'` CSP (eidotter.com) silently lost the fonts entirely, since `data:` URIs are blocked by that directive and the browser falls back to bare `monospace` with only a console warning. A new post-build step (`scripts/externalize-fonts.mjs`, in the build chain after `flatten-css-layers.mjs`) replaces the inlined `@font-face` rules with the source `fonts.css` rules pointing at the real font files already shipped in the package (`src/styles/fonts/`). Consumer bundlers (Vite, Astro, Next.js) resolve the relative `url()`s and emit the fonts as ordinary per-weight assets — downloaded on demand, CSP-clean. **No consumer action needed beyond bumping**; locked in by new `dist-bundle.test.ts` assertions (no `data:font`, < 300KB, 5 file-referencing `@font-face` rules).
- **`version` export unstuck.** `import { version } from 'eidotter'` reported `0.30.0` since v0.30 — eight releases stale. Now `0.38.1`, with a sync note at the definition; treat `npm view eidotter version` as ground truth.

## [0.38.0] - 2026-07-04

### Added
- **`article` timeline entry kind (DMNC-1281).** A fourth `TimelineEntryData` kind for devlog-style entries — additive to the discriminated union, so it ships as a semver-minor (**0.38.0**). Collapsed, it shows a decorative thumbnail strip (up to 4 thumbs + a `+N` overflow cell) and an 80-char `summary` preview, all inside the single expand/collapse trigger. Expanded, it renders an interactive image gallery (→ Lightbox), a rich `content` body, and a sanitized `href` "READ MORE →" link (`hrefLabel` overrides the label; unsafe schemes like `javascript:` render no anchor). The read-more/gallery live in the always-in-DOM `inert` body, so they are unreachable while collapsed. Works unchanged in all four container modes (interactive / feed / static / master-detail). New `article`-member fields: `summary`, `content`, `images`, `href`, `hrefLabel`.
  - **Internal refactor:** the gallery grid→focused→lightbox state machine (plus its Lightbox mount) was extracted from `TimelineEntryCardGallery` into a shared internal `GalleryGrid` (`{ images, isExpanded }`), reused by both the `gallery` and `article` variants. No public API change; existing gallery behavior and tests are unchanged.
  - Consumer driver: dmnc.tech `/log` (33 devlog entries).

### Removed
- **Flexi IBM VGA True font files removed (DMNC-889).** `src/styles/fonts/Flexi_IBM_VGA_True.ttf` and `src/styles/fonts/Flexi_IBM_VGA_LICENSE.txt` were retained after the v0.22.0 font swap so legacy consumers could override `--typography-font-family-primary`. All consumers have since migrated. Tarball shrinks by ~145 KB.

### Fixed
- **RetroEffects `boot` no longer flashes the page before the turn-on (DMNC-1184).** Two defects let content paint before the CRT "monitor turn-on" reveal: (1) the two boot panels were `height: 50%`, so the middle band of the viewport was never fully blacked out and content showed through the center during the open; (2) the boot cover was client-only — with `bootOnce` (the recommended once-per-session gate) `booting` started `false` in SSR, so the server HTML painted bare content and the panels only appeared after hydration. Fix: panels are now full-height and opaque (overlapping into a complete blackout at rest, then collapsing to their own edges so the raster opens from the center outward), and the cover renders in the server HTML for **both** the gated and non-gated paths (`booting` starts from `boot`). The open is pure CSS, so it works before hydration and with JS disabled (the cover self-resolves to `scaleY(0)`; nothing stays hidden), and `prefers-reduced-motion` still skips the boot (cover is `display: none`, content shows immediately). No API change. Consumers on SSR (e.g. rizomorf, Next.js App Router) get a flash-free first paint after bumping the dep.
  - **`bootOnce` SSR trade:** the server can't read `sessionStorage`, so for a gated boot the cover ships unconditionally and the skip is decided post-hydration. A *returning* visitor's full-reload/hard-refresh therefore briefly shows the blackout before JS suppresses it — a brief blackout on a fast host (the panels' 140 ms open delay means the turn-on usually isn't reached before teardown), never a flash of bare content, and only a visible turn-on replay if hydration is slow. SPA route changes keep the overlay mounted in the layout and never show it. This is the deliberate trade for a flash-free first paint; removing the brief returning-visitor blackout entirely needs server-visible session state (a cookie or a pre-paint inline script), which is consumer-side.

## [0.37.2] - 2026-06-26

_This entry was listed under 0.38.0 until DMNC-1612; the npm package first ships the body-tier fonts in 0.37.2 (0.37.0 and 0.37.1 do not contain them)._

### Added
- **Two-tier typography split (DMNC-885).** Previously all `.dos-*` utilities shared Perfect DOS VGA 437 as the single font family. 0.37.2 introduces a second font family for the body/prose tier, matching the Figma V.37 split (`Font family/font-family-display` → Perfect DOS VGA 437, `Font family/font-family-body` → JetBrains Mono Nerd Font):
  - **JetBrains Mono Nerd Font** (OFL-1.1) — multi-weight monospace with Nerd Font glyph extensions (powerline, devicons, language logos). Ships as four per-weight woff2 files: `JetBrainsMonoNerdFont-{Regular,Medium,SemiBold,Bold}.woff2` (~988 KB each) converted from Nerd Fonts v3.4.0 TTFs.
  - **New token `--typography-font-family-body`** / `font-dos-body` Tailwind utility → `'JetBrains Mono Nerd Font', monospace`.
  - **New body-weight tokens**: `--typography-font-weight-body-regular` (400), `--typography-font-weight-body-medium` (500), `--typography-font-weight-body-semibold` (600), `--typography-font-weight-body-bold` (700). Existing `regular/semibold/bold` (all → 400) unchanged — they remain as display-tier single-weight aliases.
  - **`dos-utilities.css` rewired**: display classes (`.dos-hero`, `.dos-h1`–`.dos-h5`, `.dos-label`, `.dos-code`) continue using `--typography-font-family-primary`; body classes (`.dos-body`, `.dos-body-lg`, `.dos-caption`, `.dos-micro`) now use `--typography-font-family-body`.
  - **New Storybook story**: `Design System/Typography — Two Tiers` — three stories (`Two Tiers Side-by-Side`, `Nerd Font Glyphs`, `Body Font Weights`) showing both families and the full weight range.
  - **License**: OFL-1.1 license file included at `src/styles/fonts/JetBrainsMonoNerdFont_OFL.txt`; attribution added to `LICENSE.md`.
- No renames — `--typography-font-family-primary` is unchanged. Phase B (renaming to Figma slash-names) is a separate follow-up.

## [0.37.1] - 2026-06-21

### Fixed
- **`tailwind-merge` is now a runtime `dependency` (was devDependency).** The per-component subpath exports from 0.37.0 (`eidotter/components/<Name>`) are unbundled ESM, so their transitive `import { twMerge } from 'tailwind-merge'` (via `dist/utils/cn.js`) must resolve in the **consumer's** `node_modules`. It was only a devDependency, which the `.` barrel bundled but the per-component exports don't — so a consumer deep-importing a component hit `Module not found: Can't resolve 'tailwind-merge'` (caught by a consumer's `next build` during DMNC-854 part 3). Moved to `dependencies`; the `.` barrel still bundles it, so existing barrel consumers are unaffected. CI now asserts every external specifier in the per-component emit is a declared `dependencies`/`peerDependencies` entry, so this class of gap can't recur.

### Added
- **Per-component subpath exports preserving `'use client'` — RSC-safe deep imports (DMNC-1130).** New `eidotter/components/<Name>` import path (PascalCase, matching the component) lets Next.js **server components** deep-import a single component without the DMNC-864 SSR crash: presentational primitives (SectionHeading, EmptyState, LabeledProgress, …) render on the server, while interactive components (Button, Tabs, Modal, …) carry `'use client'` and resolve as client references. CSS still ships once via `eidotter/styles`; the `.` barrel is unchanged (still the default for client apps). Backed by an additive per-component ESM build pass (`tsconfig.components.json` + `scripts/finalize-component-emit.mjs`, mirroring the icons pipeline) that leaves the Vite `.` bundle untouched. `'use client'` is now **source-of-truth** on interactive component sources (classifier-driven via `scripts/sync-client-directives.mjs`; CI-guarded). Import-only (no `require`), like `./icons/*`. Unblocks a consumer dropping its local server-primitive copies (DMNC-854 part 3).

## [0.36.1] - 2026-06-18

### Fixed
- **Inline code stays legible inside AI-marked regions.** The AI-draft marker (`data-provenance="ai-draft"` / `data-ai-block`) paints prose with a magenta text-clip gradient using `-webkit-text-fill-color: transparent` + `color: transparent`. Both inherit into descendants, but the `background-image`/`background-clip: text` that fills the glyphs does **not** — so a `<code>` inside an AI-marked paragraph inherited transparent text with no gradient to show, rendering its glyphs invisible and leaving any code-box background (`.dos-code`) as an empty rectangle (observed on dmnc.tech: `SKShapeNode`, `SKNode.copy()` shown as blank boxes). `code`/`kbd`/`samp`/`pre` are now excluded from the gradient and reset to the accent colour inside AI regions.

## [0.36.0] - 2026-06-18

The consumer → eidotter primitive ports (DMNC-854), part 2: five new components.

### Added
- **`<LabeledProgress>` — DOS labelled progress bar (DMNC-861).** Optional leading label, a width-accurate amber fill, and a trailing value with a custom `valueSuffix` (`'%'`, `' EUR'`, `/24`, …). Ported from a private consumer as a standalone div-bar (not the block-fill `<Progress>`, whose `█`/`░` fill is wider than the track in some fonts); the fill animates via `transform: scaleX` (compositor-only, reduced-motion-safe). Clamps to 0–100 and guards `max=0`.
- **`<LedgerRow>` — DOS value-row primitive (DMNC-857).** Label/note on the left, a right-aligned `value` (accent + `tabular-nums`) with optional `copyValue` (→ `<CopyButton>`) and a `trailing` slot. Generalised from a private consumer's money-specific row — currency/locale formatting, document links, and verify/source badges are intentionally **not** built in: pass a pre-formatted `value` and compose domain chrome via `trailing`, keeping the DS locale-agnostic and themeable.
- **`<Select>` — DOS styled native select, MVP (DMNC-860).** `{ value, options, onChange, id?, aria-label?, disabled? }` over a native `<select>` (keyboard/a11y-correct for free); amber-on-black with focus/hover accent border. Ported from a private consumer; font-size set inline (token-driven) to beat the Tailwind v4 Preflight form reset. A filterable DOS Combobox is a separate follow-up.
- **`<CopyButton>` — DOS copy-to-clipboard button (DMNC-858).** Shows `[cp]`, flips to `[OK]` for ~1.5s after a successful copy. Async Clipboard API with a `execCommand` textarea fallback for non-HTTPS/older contexts. Ported from a private consumer; English default labels (was German), `text-dos-link` semantic roles, `aria-label` reflects state.
- **`<ChecklistRow>` — DOS checklist-row primitive (DMNC-856).** A `[x]`/`[ ]` toggle (real `role="checkbox"` button, keyboard-operable) plus label, optional note, and leading/trailing slots; `labelTone` `default`/`muted`(strikethrough)/`error`. Ported from a private consumer; tones + note route through `text-dos-*` semantic roles (AA-safe under amber-mono). English default aria-labels (was German in the source).

## [0.35.0] - 2026-06-18

### Added
- **`<EmptyState>` — DOS zero-state primitive (DMNC-859).** Centred title + optional description + optional action slot, with tone-driven title colour (`default`/`error`/`warning`/`info`). Ported from a private consumer; tones + description route through `text-dos-*` semantic roles (description → AA-safe `text-muted`). `role="status"`.
- **`<SectionHeading>` — DOS section-label primitive (DMNC-855).** Uppercase `<h3>` with an optional trailing `(count)` and tone-driven colour (`default`/`error`/`warning`/`info`). Ported from a private consumer; tones route through `text-dos-*` semantic roles (not raw `cga-*`) so the heading re-themes and stays AA-safe under amber-mono.

### Fixed
- **Timeline master-detail rail flows instead of inner-scrolling.** The rail-list imposed `max-height: 70vh; overflow-y: auto`, painting a scrollbar over the timeline axis. Removed it so the rail flows with the page; consumers needing a fixed-height, independently-scrolling rail can set `max-height` + `overflow` on the container themselves.

## [0.34.0] - 2026-06-18

### Added
- **`<TimelineContainer mode="master-detail">` — level-3 split view (DMNC-878).** Completes the timeline's three-level expansion model (hover → card-expand → full content). A new layout mode where the timeline collapses to a navigable rail and the selected entry fills a detail pane (Apple-Mail-style split); switching entries swaps the pane without losing rail position. The open entry is the existing controlled `selectedEntryId`/`onSelectEntry`, so it is **deep-linkable** (wire it to your router). Rail uses navigation semantics (`aria-current`); arrow keys walk entries, Escape/BACK returns to the rail, focus moves into the pane on open and back on close (no focus trap). Responsive via container queries — side-by-side ≥480px, full-screen detail + BACK button below. Compositor-only cross-fade (reduced-motion + high-contrast safe). Detail body reuses `TimelineEntryCard`/`renderEntry`, so custom renderers work in the pane.
- **`<Button>` now emits a stable `eidotter-btn` base class (DMNC-1112).** Post-V.37 the Button rendered only `eidotter-btn--{variant}` modifier classes (no block class), so consumer CSS targeting `.eidotter-button` — or even `.eidotter-btn` — silently no-op'd. It now carries the variant-agnostic `eidotter-btn` block class (matching `<Badge>`'s `eidotter-badge` and `<Tag>`'s `eidotter-tag`), giving consumers a reliable override hook. Additive and a visual no-op — eidotter ships no bare `.eidotter-btn` rule. Note: `.eidotter-button` was never a real class and remains unsupported; target `.eidotter-btn` (or the element / a specific `eidotter-btn--*` variant).

### Fixed
- **Badge `info` variant uses the honest `text-info` role, not `status-info` (DMNC-1111).** `info`'s colour/border/dot wired to `--color-semantic-status-info` (the status ramp), so it could never render honest cyan under colour themes / the honest `:root` baseline — inconsistent with `success`/`error`, which use the `text-*`/`border-*` roles. Now consumes `--color-semantic-text-info` (honest CGA cyan `#00AAAA` at `:root`); a new `text-info` amber-mono override → `lightGray` (`#B87C1A`) keeps amber-mono a visual no-op (info stays tan-amber there). Surfaced by a consumer (the honest-functional-colour consumer). `warning` still uses `status-warning` by design.

## [0.33.0] - 2026-06-17

### Added
- **Light theme (`eidotter/themes/light.css`, DMNC-1058 — palette slice).** A clean light palette for the existing semantic roles: warm-white surfaces, warm near-black text, amber brand kept (fills `#FFB000` with dark on-brand text; brand/accent **text** darkens to `#9A5700` for AA on white), honest functional hues darkened for AA (green `#007A00`, red `#AA0000`, info `#006688`). Palette-only — contemporary typography/corners/font are the broader Modern-theme follow-up. The shim (`eidotter/shadcn.css`) now emits a `[data-theme="light"]` block, so shadcn consumers get a real light mode. `aiDraft` stays brand-locked pink in light too.

## [0.32.0] - 2026-06-17

### Added
- **`eidotter/shadcn.css` — shadcn/ui token shim (DMNC-922).** Maps shadcn var names (`--background`/`--foreground`/`--card`/`--popover`/`--primary`/`--secondary`/`--muted`/`--accent`/`--destructive`/`--border`/`--input`/`--ring` + best-effort `--sidebar-*`/`--chart-*`) → eidotter's semantic roles as **HSL channels**, theme-aware (`:root` + one block per `[data-theme]`). A shadcn consumer imports it after `eidotter/styles`, deletes its own palette, and its existing `hsl(var(--background))` usages consume eidotter's themeable colours (e.g. `--destructive` = honest red at `:root`, amber-dim under amber-mono). **Opt-in subpath export — not bundled into `eidotter/styles`.** Generated by `scripts/generate-shadcn-shim.mjs` (in `build-tokens`, freshness-checked); `sidebar`/`chart` are amber-family aliases to override per surface.

## [0.31.0] - 2026-06-17

The colour-system rationalization (DMNC-922 / DMNC-1059), the timeline-marker fixes, and a restyled AI-provenance marker. **Visual no-op under the default amber-mono theme** — the headline change is that components now *re-theme*.

### Added
- **UTI-tier semantic colour roles (DMNC-922).** Honest, themeable roles in `web.tokens.json`: `text.{brand,tertiary,onBrand,error,warning,success,info,white}`, `background.{tertiary,brand,brandBright,brandDim,error,success}`, `border.{brand,brandBright,brandDim,error,success}`, plus `semantic.glow.error` (themeable hover-glow). Emitted as `--color-semantic-*` vars + `dos-*` utilities. `brand`/`brandBright`/`brandDim` are the amber emphasis ramp; functional roles are theme-aware.
- Theme-invariant primitives `cga-true.{white,redBright}` (`#FFFFFF` / `#FF5555`).
- **The default amber-mono theme is now bundled into `eidotter/styles`** so `data-theme="amber-mono"` works out of the box — previously theme overrides shipped only as separate `eidotter/themes/*.css` subpath imports, so consumers got the `:root` baseline and couldn't theme-switch (DMNC-1079).

### Changed
- **All component colour now routes through semantic roles (DMNC-1059 sweep).** Every raw `--color-cga-*` / `text-cga-*` / `bg-cga-*` / hardcoded hex across ~39 components migrated onto `--color-semantic-*` roles so they re-theme — visual no-op under amber-mono (Chromatic-verified). Spans: 92 `cga-amber` refs → brand roles (31 components), `text-cga-*` → semantic (9), amber-bright/dim → `brand-bright`/`brand-dim` + `text.tertiary` (8 incl. Card header & timeline axis), Badge `warning`/`info` → `status` roles, destructive Button, and the AI-shimmer + wordmark glow tokenized. No raw `cga-*`/hex remains in component/style code.
- **Functional colour is theme-aware: amber-mono by default, honest opt-in (DMNC-922/1059).** `success`/`error`/`warning`/`info` and the destructive Button render amber-mono under the default theme; honest red/green/cyan appear only under colour themes (`cga-amber`, the CGA modes, future light). `theme.amber-mono` now overrides the functional + `glow` roles so honest colour no longer leaks into the default view.
- **AI-provenance marker restyled to a static, theme-aware gradient (DMNC-946).** Was an animated `magenta→white→cyan` shimmer whose white midpoint vanished on light backgrounds; now a static "AI writer" magenta gradient — `#FF1A8C→#FF55FF` on amber/dark, `#C0228A→#7A3CC0` under light themes (`[data-theme="light"]`/`.light`). No animation. Tokens `aiShimmer{From,Mid,To}` → `aiGradient{From,To,FromLight,ToLight}`.

### Fixed
- **Timeline dots stay on the axis (DMNC-1090 / DMNC-1091).** `TimelineNode` markers pin `box-sizing: content-box` so the dot stays centred on the spine under consumer `border-box` resets (e.g. Tailwind preflight, used by eidotter.com) — previously they sat ~2px off the line. Markers now paint on top of the axis line (z-index); the dim resting colour and the dim→hover→active brighten ramp are preserved.

## [0.30.0] - 2026-06-16

Component compliance & a11y cluster from the 2026-06-16 audit (DMNC-1060/1063/1061/1070/1059).

### Fixed
- **Keyboard & focus a11y across five components (DMNC-1060).** From the 2026-06-16 compliance audit:
  - **Icon** — a `role="button"` icon is now keyboard-operable: focusable (`tabIndex=0`) with Enter/Space activation. Previously it had a click handler but no tab stop, so its shipped `:focus-visible` style could never fire. Added a normal-contrast focus ring (was high-contrast only).
  - **Tag** — interactive tags and the close button now have a visible `:focus-visible` ring. A `closeable` but non-interactive tag keeps its close button in the tab order (it's the only keyboard dismiss path); interactive tags still exclude it (the body offers Delete/Backspace).
  - **Terminal** — focus is now visible at normal contrast via a `:focus-visible` outline (was `outline: none` outside `prefers-contrast: high`); composes with the drop shadow.
  - **CommandPrompt** — removed a redundant `role="textbox"` + `aria-label` from the non-focusable wrapper around the real `<input>` (which carries its own label) — it exposed a duplicate, non-operable textbox.
  - **Accordion** — header focus ring keys off `:focus-visible` instead of `:focus`, so it no longer shows on pointer press.
- **Behavioral bug fixes across three components (DMNC-1063).** From the 2026-06-16 compliance audit:
  - **InlineExpand** — expand/collapse animated `max-height: 500px`, which clipped content taller than 500px. Switched to the `grid-template-rows: 0fr → 1fr` + `overflow: clip` pattern (same as Accordion) — animates to the natural height with no cap and is compositor-friendly. Content + sources are now wrapped in a single grid-clip child.
  - **TimelineContainer** — the `[+]` zoom-in button rendered enabled but was wired to a no-op (`onZoomIn={() => {}}`), and the documented `Ctrl/Cmd+=` shortcut was unimplemented. Both now drill into the first bucket of the current view (the most recent period under the default `desc` sort). Bucket clicks still drill into that specific period.
  - **Lightbox** — depended on `modal-crt-enter/exit` + `backdrop-open/close` keyframes that were defined only in `Modal.css`, so it broke if Modal's stylesheet wasn't loaded. Those keyframes now live in the shared `src/styles/keyframes.css`, imported from each overlay's TSX (Modal, Lightbox, CmdPalette) — every overlay is self-contained.
- **Mobile Nav overlay a11y (DMNC-1061).** From the 2026-06-16 compliance audit:
  - The off-screen panel (`translateX(100%)`, always in the DOM) now gets `inert` while closed, so its links are no longer keyboard-focusable behind the visually-closed menu.
  - Focus moves into the panel (close button) on open and is restored to the MENU trigger on close.
  - Added a focus trap so Tab/Shift+Tab cycle within the open panel.
  - Active route now carries `aria-current="page"` and an underline — no longer signalled by colour alone (WCAG 1.4.1).
  - The MENU-trigger hover glow `text-shadow` is neutralized under `prefers-contrast: high`.

### Changed
- **Token-discipline cleanup (DMNC-1059, partial).** Removed 49 dead hardcoded-hex fallbacks from `var(--color-cga-*, #hex)` references across 19 component stylesheets — every referenced token resolves (enforced by `lint-tokens`), so the fallbacks never fired; this is a visual no-op that drops the misleading hex (e.g. the destructive Button's `#AA0000` fallback, which already rendered the amber-mono primitive). `FilterBarItem.color` JSDoc now steers consumers toward semantic role tokens. The full primitive→semantic re-theming sweep is deferred pending the color-system rationalization (DMNC-922/1001).
- Dependency batch since 0.29.0: esbuild + storybook (#388), the minor-and-patch group (#389), form-data 4.0.6 (#387), storybook group (#384).

### Internal
- Added a **Component compliance** reviewer checklist to the PR template (DMNC-1070, partial). The axe a11y gate was already enforced in CI; the token-discipline lint is deferred with the DMNC-1059 sweep.

## [0.29.0] - 2026-06-15

### Added
- **`bootOnce` on `<RetroEffects>` (DMNC-1047).** Gates the `boot` turn-on to once per browser tab/session via `sessionStorage`. The sequence plays on the first load of a tab and is suppressed on every later mount within the same tab — both SPA route changes and MPA full-reload navigation — so opening a blog post or switching pages within a site no longer replays it. A new tab/visit replays it; a hard refresh does not. Optional `bootStorageKey` (default `'eidotter:retro-boot'`) scopes the flag or forces a replay. The gated path is effect-driven (SSR-safe; no hydration mismatch on reload) and falls back to playing normally if storage is unavailable. `boot` alone is unchanged (plays on every mount).

## [0.28.0] - 2026-06-12

### Added
- **CGA boot sequence (DMNC-1047).** New `boot` prop on `<RetroEffects>` plays a ~650ms monitor turn-on once on mount: a bright amber ignition line stretches across the center over black, the raster opens from it (panels retract to the edges), and a warm radial phosphor wash peaks and settles. The portfolio-wide first-load signature — consumers already mounting RetroEffects add one prop. Server-rendered panels make the first paint black (no content flash); compositor-only; skipped entirely under `prefers-reduced-motion`; `onBootComplete` callback for sequencing boot text after the turn-on.

## [0.27.1] - 2026-06-11

### Fixed
- **Sticky retro Header let content scroll through it.** `.eidotter-header--retro` set `background-color: transparent`, which outranks the sticky default's `bg-dos-bg-primary` utility under the Tailwind v4 layer order. Retro now paints `--color-semantic-background-primary` — identical on primary-bg pages, opaque when sticky. (#378, caught on dmnc.tech)

### Changed
- **`<Logo>` is now the Foundation Logomark** (Figma node 16-610, DMNC-1031): the amber yolk wrapped in a pixel-dotted ring — the "dotter" — with pixel specular highlights and a radial phosphor halo. Replaces the smooth "V2 yolk". Mark-only on transparent (the app-icon squircle in the Figma component is an app-icon artifact). API unchanged; gradient ids namespaced via `useId`. (#379)

## [0.27.0] - 2026-06-11

### Added
- **`<Skeleton>` — DOS/CGA loading placeholder (DMNC-1018).** Pending content renders as rows of shade characters (░ ▒ ▓) instead of a smooth gray shimmer, with a CRT hum-bar glow band rolling top→bottom over the field (asymmetric gradient: bright leading edge where the beam is, phosphor-decay tail fading upward — the refresh beat rolling down a CGA monitor). Variants: `text` (lines, last shortened), `card` (bordered surface + dense heading line), `figure` (contiguous dense shade field, pairs with `DosFigure`), `timeline` (marker square + entry column). Props: `variant`, `lines` (per-variant defaults), `animated`, `label`, `className`. Compositor-only animation at a research-backed 1.6s cycle; under `prefers-reduced-motion` the band becomes a gentle opacity breathing (Carbon's accessible-skeleton pattern); `prefers-contrast: high` disables all animation. Wrapper announces via `role="status"`; glyph rows stay `aria-hidden`.

### Changed
- Dependency batch (#374): storybook 10.4.3, chromatic CLI 17.4.0 + chromaui/action v17, actions/upload-artifact v7, react-aria 3.49 family, vite 8.0.16, style-dictionary 5.4.4 (zero-valued dimension tokens now emit `0px` — semantically identical; preset gains `dos-0`/`dos-none` keys, Swift tokens gain `sp0`), qs 6.15.2, and the rest of the minor-and-patch group.

## [0.26.1] - 2026-06-10

### Fixed
- **Tailwind v3 consumers broke on the v4-built stylesheet.** Tailwind v4 wraps `dist/eidotter.css` in native `@layer theme/base/utilities` blocks; Tailwind **v3** hijacks the `@layer` at-rule as its own directive grammar, so v3 apps whose bundler pipes vendor CSS through postcss (Next.js) failed with ``"`@layer base` is used but no matching `@tailwind base` directive"``. A post-build step (`scripts/flatten-css-layers.mjs`) now unwraps the layer blocks in document order — restoring exactly the unlayered cascade the v3-built dist always had. Verified against betamorf (Next + Tailwind 3).

## [0.26.0] - 2026-06-10

### Changed
- **Tailwind v4 migration (DMNC-866).** The library now builds with `tailwindcss@4` + `@tailwindcss/postcss` (Oxide engine). The generated JS preset keeps working in legacy mode via `@config` in the entry CSS — **consumers are unaffected**: `dist/eidotter.css` still ships all precompiled utilities (none missing vs the v3 build; Oxide even picks up a few utilities v3's scanner missed), and `eidotter/tailwind.preset` still works on Tailwind 3 **and** 4 (peer range unchanged).
- `autoprefixer` removed (v4 handles vendor prefixing natively).
- `tailwindcss-animate` removed from devDependencies — eidotter uses no `animate-*` utilities. The preset still auto-registers it for v3 consumers that have it installed (unchanged try/catch behavior).
- Dependabot's tailwindcss major-version ignore rule removed — no longer needed.

## [0.25.0] - 2026-06-10

### Removed
- **`eidotter/tailwind.preset.enhanced`** — the deprecated shim (alias of `eidotter/tailwind.preset` since 0.19.2) is gone, completing the deprecation cycle it announced. No portfolio consumer still imported it. Migration, if you do:

  ```diff
  // tailwind.config.js
  - presets: [require('eidotter/tailwind.preset.enhanced')],
  + presets: [require('eidotter/tailwind.preset')],
  ```

### Fixed
- **`version` export** updated to `0.25.0` (was `0.24.1` — the 0.24.2 release bumped `package.json` but not the constant).

## [0.24.2] - 2026-05-24

### Fixed
- **`version` export** now reflects current release (was stuck at `'0.21.0'` for three minor versions — consumers reading `import { version } from 'eidotter'` got stale values).
- **`data-ai-skip="true"` opt-out** now covers both `data-provenance="ai-draft"` (per-paragraph) and `data-ai-block` (whole-section) paths. Previously, a bare `[data-provenance="ai-draft"]` span inside a `data-ai-skip` wrapper was still painted.

### Changed
- Storybook stories for `<AIText>` and provenance rewritten to reflect the DMNC-946 gradient+shimmer visual (replacing leftover copy from the Phase 1 hot-pink+halo treatment). Added `BlockModeWrapper` and `OptOut` stories.

## [0.24.1] - 2026-05-24

### Added
- **`<AIText>` primitive** — inline text component rendering a shimmering CGA gradient to mark AI-generated content. Closes [DMNC-946](https://linear.app/lizomorf/issue/DMNC-946).
- **`data-provenance` API** — components opt into provenance styling via `data-provenance="ai"`; styling lives in `src/styles/provenance.css`. `<AIText>` delegates to this API. Closes [DMNC-884](https://linear.app/lizomorf/issue/DMNC-884).

## [0.23.0] - 2026-05-05

### Added
- **`<Footer>` `linkComponent` prop** — accepts a custom link component (e.g. react-router's `<Link>`) so internal links can do SPA-style navigation instead of triggering full-page reloads. Matches the shape already used by `<Header>`, `<Nav>`, and `<Breadcrumb>`. External links (`external: true`) still render as plain `<a target="_blank">` regardless. Default behavior (plain `<a href>`) is unchanged when the prop is omitted, so this is backward-compatible. Closes [DMNC-872](https://linear.app/lizomorf/issue/DMNC-872).

## [0.22.2] - 2026-05-03

### Fixed
- **Perfect DOS VGA 437 now renders Latin-1 accented characters correctly.** 0.22.0 bundled the CP437-codepage variant of the font (`Perfect_DOS_VGA_437.ttf`), which the bundled author license documents as "faithful to the original DOS codes [so it] won't accent correctly in windows" — i.e. it lacks Unicode/Latin-1 glyph mappings for ä, ö, ü, ß, and friends. German/French/Spanish content rendered as wrong glyphs across every consumer surface (e.g. `gemäß § 5 DDG` → `gemΣ█ ° 5 DDG`, `Düsseldorf` → `D"sseldorf`). Now ships the **Win variant** (`Perfect_DOS_VGA_437_Win.ttf`) — same author, same visual style for ASCII, but with the windows-codepage glyph mappings the web actually needs. ASCII rendering is byte-identical; non-ASCII text now renders as intended. ([#328](https://github.com/CinimoDY/eiDotter/issues/328))

## [0.22.1] - 2026-05-03

### Fixed
- **Bundler externalises `use-sync-external-store` shim chain.** 0.22.0 inlined the CJS `use-sync-external-store-shim.production.js` into the ESM `dist/index.es.js`, breaking consumer Vite builds (the duplicated React-export wrapper made consumer bundlers refuse the module). The shim is a transitive dep of `react-aria` / `react-stately`. `vite.config.ts` now externalises any path matching `use-sync-external-store` (bare package and Rolldown-resolved subpaths), and adds UMD globals mapping each subpath to the host `React` global (React 18+ exposes `useSyncExternalStore` natively). ESM bundle drops from 349KB → 345KB; consumer interop restored.

## [0.22.0] - 2026-05-02

AI-content provenance primitive (phase 1 of DMNC-884), font swap to Perfect DOS VGA 437, and a small TimelineContainer convention fix.

### Added
- **`--color-semantic-text-ai-draft`** (Tailwind: `text-dos-text-ai-draft`) — Signalnoise hot pink (`#FF1A8C`). Brand-locked: identical across amber-mono / cga-amber / cga-mode4-p0 / cga-mode4-p1 / cga-mode5 themes so the AI-draft signal is unmissable regardless of palette.
- **`--color-semantic-text-ai-draft-glow`** — 50% rgba of the same hex. Used in `text-shadow` only; no Tailwind utility. Single source of truth for the magenta phosphor halo (no duplicate rgba in CSS).
- **`src/styles/provenance.css`** — `[data-provenance="ai-draft"]` selector applying colour + halo, neutralised under `prefers-contrast: high`. Imported via the default `eidotter/styles` bundle so consumers get the rule for free. Visual primitive only — downstream consumers (devjournal first, then public surfaces) compute the per-paragraph diff and emit the attribute. See [DMNC-884](https://linear.app/lizomorf/issue/DMNC-884/phase-1-ai-content-provenance-marker-eidotter-token-utility-css).
- **Storybook section `Design System / Content Provenance`** — six stories: Default, MixedDraftAndRevised, OnLightBackdrop, Variants (`<p>`/`<li>`/`<blockquote>`), WallOfPink (six consecutive AI paragraphs as a fatigue check), HighContrastNeutralizesGlow.

### Changed
- **Primary font swapped to Perfect DOS VGA 437** by Zeh Fernando — pixel-perfect-vector TTF where every glyph outline is axis-aligned (no curves, no bezier easing). Replaces Flexi IBM VGA True v2, which was aspect-corrected but still drew bezier outlines that "resembled" rather than rendered authentic DOS pixel-art shapes. Free to redistribute per the bundled author license (`src/styles/fonts/Perfect_DOS_VGA_437_LICENSE.txt`); single-weight by design. `--typography-font-family-primary` resolves to `'Perfect DOS VGA 437', monospace`. Flexi files remain bundled under `src/styles/fonts/` so legacy consumers can still set `font-family: 'Flexi IBM VGA True', monospace` if needed; `@font-face` only loads Perfect DOS VGA 437 by default.
- **`<TimelineContainer>` no longer paints its own background.** The root `<div>` previously applied `bg-dos-bg-primary` unconditionally, forcing the page-background colour onto every host. It now inherits from its parent — consumers who relied on the implicit dark backdrop should wrap the timeline in a host element that sets the desired background. Aligns with the convention enforced by `<Alert>` and `<Notification>` (verified via regression test).

### Notes
- **Specificity (0,1,0).** The provenance attribute selector is intentionally weak — component CSS at class specificity overrides it without `!important`. Provenance is a cross-cutting hint, not a guaranteed visual lock.
- **Link affordance preserved.** `<a>` descendants of an `[data-provenance="ai-draft"]` element keep their own link colour by design — affordance ("this is clickable") outranks the AI-draft signal. Inline code, em/strong, and `::marker` inherit the pink.
- **API contract.** Only `data-provenance="ai-draft"` is supported. Revised paragraphs should carry no attribute at all rather than a `"revised"` value.
- **Font behaviour parity.** Both Perfect DOS VGA 437 and Flexi IBM VGA True are single-weight; existing `font-synthesis: none` and the `font-dos-bold/semibold/regular` aliases (all → 400) keep working unchanged. Visual letterform is different — pixel-aligned vs bezier-resembling.
- **Tests added/updated.** Source-token brand-lock invariant (per-theme parity), source ↔ generated cross-check, glow-token contract, selector + cascade, prefers-contrast neutralization, `src/index.ts` import pin, Tailwind preset spot-check, post-build `dist/eidotter.css` smoke check, font-family contract assertions updated to Perfect DOS VGA 437, German legal-clause text + test updated.

## [0.21.0] - 2026-04-29

Timeline overhaul Phase 2. Two new TimelineContainer capabilities for pluggable content + paginated reads. Purely additive — no breaking changes.

### Added
- **`renderEntry` prop on `<TimelineContainer>`** — pluggable entry renderer. Lets consumers swap the default `TimelineEntryCard` for any custom node (blog posts, photos, financial records, anything domain-specific). Render context exposes `defaultRender()` so consumers can opt in per-entry while letting the rest fall through to the default card. `isSelected` and `isExpanded` flow through unchanged so custom cards stay in sync with selection state. Threads through MonthView, DayView, HourView, and static-mode rendering. YearView is intentionally unaffected (renders bucket counts, not entries). New types `TimelineEntryRenderContext` and `TimelineRenderEntry` exported from the package surface and the `eidotter/components/TimelineContainer` subpath.
- **`mode="feed"` on `<TimelineContainer>`** — paginated, expandable vertical-list mode for changelogs, devlogs, and notification feeds. Distinct from `static` (always-expanded, no pagination) and from `interactive` (multi-zoom, drill-down). Entries are collapsed by default; click-to-expand via selection. New props:
  - `pageSize` (default `10`, clamped to ≥1) — initial slice + LOAD MORE step size.
  - `onLoadMore(visibleCount)` — fires once per LOAD MORE click after a real advance; safe under React StrictMode.
  - DOS-styled `LOAD MORE...` button with amber phosphor glow on hover/focus, with `prefers-reduced-motion` and `prefers-contrast: high` handling.
  - Pagination clamps when entries shrink below the current visible count, but **preserves visibleCount when entries grow** — the documented backend-pagination append flow works correctly. Composes with `renderEntry`.
- **Storybook stories**: `CustomRenderEntry` (milestone-as-special-card pattern), `FeedMode`, `FeedModeWithOnLoadMore` (analytics callback example).

### Changed
- `tailwindcss-animate` is currently incompatible with Tailwind v4. Dependabot is configured to ignore Tailwind major-version bumps until a deliberate v4 migration is planned (see `.github/dependabot.yml`).
- Vite bumped from `^6.4.2` to `^8.0.10`. Verified `dist/*` parity against published `0.20.1`: 54 named exports identical; ES bundle ~16% smaller from Rolldown's tree-shaking; CSS and UMD output near-identical (±1%). Default browser baseline raised to Chrome 107+ / Safari 16+ / Firefox 104+.
- PostCSS bumped from `8.5.10` to `8.5.12` (patch).

### Fixed
- Several feed-mode correctness issues caught in adversarial review before initial release:
  - Append flow no longer hidden by reset-on-length-change.
  - `onLoadMore` no longer fires inside the `setState` updater (was double-firing under StrictMode).
  - `pageSize=0` clamped to 1 to avoid the LOAD MORE button advancing forever with no progress.
  - LOAD MORE border now reads amber, not gray (was using a semantic token that resolved to light-gray).

### Notes
- 942 → 958 Jest tests (47 suites). 16 new tests across renderEntry (custom render replacement, context propagation, defaultRender fallthrough, all applicable views) and feed-mode pagination (append flow, pageSize=0 clamp, no-fire-at-cap, sortOrder, shrink-clamp).
- No new top-level component exports — both features are extensions of the existing `<TimelineContainer>`. Component count remains 36.

## [0.20.1] - 2026-04-24

First-class brand-mark components. Purely additive.

### Added
- **`<Logo>`** (`src/components/Brand/`) — V2 yolk (pure, no legs). Three nested circles (amber base / highlight / specular). Brand-locked hexes so the mark reads identically across themes. Props: `size` (number | string, default 32), `glow` (default true), `title` (defaults to "eiDotter"; empty string → `aria-hidden` for decorative use). `forwardRef`.
- **`<Wordmark>`** (`src/components/Brand/`) — "eiDotter" wordmark. "ei" prefix in dim amber, "Dotter" in full amber. Uses the DOS font (`font-dos`). Inherits host `font-size`; no default size so it composes into any type scale. Phosphor text-shadow glow can be disabled.
- **`<BrandLockup>`** (`src/components/Brand/`) — horizontal Logo + Wordmark composition. `logoSize`, `iconOnly`, `wordmarkOnly`, `glow` props. Default lockup for public brand surfaces.
- **`eidotter/brand` subpath export** — consumers can `import { Logo, Wordmark, BrandLockup } from 'eidotter/brand'` for semantic clarity. Resolves to the main bundle; tree-shaking handles the pull-through.

### Notes
- `prefers-contrast: high` neutralizes glow layers on all three components.
- Logo fills are brand-locked hexes (`#FFB000`, `#FFD97A`, `#FFE8A8`) rather than CSS variables — the logo is a visual-identity primitive that should not theme-shift across amber-mono / cga-amber / cga-mode4 / cga-mode5. Consumers who need a non-amber treatment can override via the SVG `style` prop or a CSS selector on the child `<circle>` elements.

## [0.20.0] - 2026-04-23

Three new components imported from the April 2026 design handoff — all built to the V.37 pattern (React Aria + Tailwind + CSS for phosphor). Purely additive: no existing component source was touched.

### Added
- **`<InlineLink>`** (`src/components/InlineLink/`) — in-flow navigational anchor. Dotted amber underline, phosphor-invert hover, trailing `▸` (internal) or `↗` (external). Distinct from `<InlineExpand>` (destination vs disclosure). External variant adds safe `rel="noopener noreferrer"` + `target="_blank"`; consumer-supplied `target="_blank"` without `external={true}` also auto-applies safe rel (tabnabbing guard). `href` is sanitized against `javascript:`/`data:`/unknown-scheme URLs. Closes rizomorf parity gap #03.
- **`<DosFigure>`** (`src/components/DosFigure/`) — demoscene-style painted-screen placeholder for media (Sierra / LucasArts title-card aesthetic). 4:3 amber chrome, 6s scanline sweep (container-query based, crosses the full frame at any size), phosphor flicker, optional annotation pins at `{x, y}` percentages with NaN-safe clamping, resolution tag. Animations are compositor-only (transform + opacity) and honor `prefers-reduced-motion` / `prefers-contrast`. Closes rizomorf parity gap #02.
- **`<CmdPalette>`** (`src/components/CmdPalette/`) — ⌘K / Ctrl+K command palette overlay built on React Aria `ModalOverlay` + `Modal` + `Dialog` (same primitives as `<Modal>`). Generic `items` with `keywords`, scored search, arrow-key navigation, optional `renderItem`, configurable hotkey (`"mod+k"` default, `false` to disable). Per-instance DOM ids via `useId()`. `selected` auto-clamps when `items` shrinks. Hotkey listener uses ref-based indirection so inline `onOpenChange` handlers don't rebind on every render.

All three components ship with `.tsx` + `.css` + `.stories.tsx` + `.test.tsx` + `Docs.mdx` + `index.ts`. `src/components/registry.ts` has new entries; `src/index.ts` exports the runtime + types.

### Changed
- Package version `0.19.4` → `0.20.0` (minor bump for new public components).
- CLAUDE.md + `llms.txt` + `README.md` + `guidelines/README.md` component lists updated (33 → 36).

### Notes
- No visual regression risk to existing components — these additions don't modify any shared CSS or token.
- Follows the same V.37 conventions as Button, Modal, etc.: React Aria where interactive, Tailwind for layout, component CSS only for phosphor effects and keyframes.

## [0.19.4] - 2026-04-23

Completes the April 2026 design-handoff token adoption by shipping the remaining two items — a dedicated muted-text semantic token and an opt-in `.dos-*` typography utility sheet.

### Added
- **`--color-semantic-text-muted`** (+ `text-dos-text-muted` Tailwind class) with per-theme hexes:
  - `amber-mono` → `{color.cga.lightGray}` (#B87C1A) — mid-ramp between amber primary and amberDim disabled
  - `cga-amber` → `{color.cga.brown}` (#AA5500) — warmth against the grey-heavy CGA palette
  - `cga-mode4-p0` → `rgba(255, 255, 0, 0.65)` — primary-at-65%-opacity (strict 4-color palette has no 5th hue)
  - `cga-mode4-p1` + `cga-mode5` → `rgba(255, 252, 247, 0.65)` — same strategy
  Dedicated hex per theme, not an opacity trick on amber — renders consistently over every surface and doesn't compound with phosphor filter effects.
- **`eidotter/utilities` subpath export** — opt-in CSS file shipping 12 `.dos-*` classes for raw HTML / MDX / prose surfaces: `.dos-page`, `.dos-hero`, `.dos-h1`–`.dos-h5`, `.dos-body`, `.dos-body-lg`, `.dos-caption`, `.dos-micro`, `.dos-label`, `.dos-code`, `.dos-scanlines`. All classes resolve through the existing `--color-semantic-*` and `--typography-*` tokens so they track the active theme. Not bundled into the default `eidotter/styles` — component-only consumers pay zero bytes.

### Changed
- CLAUDE.md Token Quick Reference muted row updated to `var(--color-semantic-text-muted)` / `text-dos-text-muted`.
- Component CSS + TSX files that previously referenced `--color-cga-brown` / `text-cga-brown` for muted text migrated to the new semantic token (landed in #295).

## [0.19.3] - 2026-04-20

### Fixed
- **Tailwind preset:** Restored the `monospace` fallback on the `font-dos` utility. PR #282 consolidated the Tailwind presets and began emitting `fontFamily.dos` verbatim from the source token, which had only `["Flexi IBM VGA True"]`. Consumers whose `@font-face` loading failed (strict CSP, web-fonts disabled, reader mode) would render in the browser default serif instead of monospace, breaking the DOS terminal aesthetic. The source `fontFamily.primary` token is now `["Flexi IBM VGA True", "monospace"]`, matching the pre-#282 runtime behavior. The separate `fontFamily.fallback` token remains intentionally bare (`["monospace"]`) — it's the fail-loud diagnostic escape hatch for surfaces that want to surface font-loading issues explicitly via `font-dos-fallback`.

### Internal
- Added contract tests asserting the exact `fontFamily.dos` and `fontFamily.dos-fallback` stacks, so future generator drift fails loudly in CI.

## [0.19.2] - 2026-04-18

### Deprecated
- **Tailwind preset:** `eidotter/tailwind.preset.enhanced` is now a deprecated alias for `eidotter/tailwind.preset` and will be removed in 0.21.0. Consumers should migrate to the single preset import:
  ```diff
  - presets: [require('eidotter/tailwind.preset.enhanced')]
  + presets: [require('eidotter/tailwind.preset')]
  ```
  The shim logs a one-time `console.warn` on load. No behavior change — the merged preset already carries the React Aria state variants and animate plugin that the enhanced preset used to add.

### Fixed
- **Docs:** `ADOPTION_STRATEGY.md` consumer file-layout diagram still named `tailwind.preset.js`; updated to `tailwind.preset.cjs` to match the post-#282 generated artifact.

## [0.19.1] - 2026-04-14

### Changed
- **Nav/MobileNav:** Replace hamburger icon with "MENU" text trigger — DOS font, uppercase, amber phosphor glow on hover (#265)
- **Nav/MobileNav:** Right-aligned, uppercase nav items in flyout panel with generous spacing (#265)
- **Nav/MobileNav:** Use `<Icon name="Close" size="S" />` (pixel-art X) for panel close button (#265)

### Added
- **Nav/MobileNav:** Escape key closes mobile panel (#265)
- **Nav/MobileNav:** `aria-controls` / `id` linkage between MENU trigger and panel (#265)

## [0.19.0] - 2026-04-13

### Added
- Header component: sticky site header with branding + Nav, retro/modern variants (#246)

### Changed
- Warm-tint all pure neutrals across design tokens (#259)
- **Icons:** Replaced @untitledui-pro/icons with pixelarticons (MIT) — DOS pixel art style (#257)
- **Fonts:** Upgraded to Flexi IBM VGA True v2; collapsed weight tokens to single 400 weight (#246, #250)
- Custom pixel-art X mark for Close icon (#261)

### Fixed
- Replace hardcoded font-size pixels with V.37 DOS tokens (#256)
- Declare Flexi IBM VGA True @font-face across weight range 100-900 (#249)
- Load Flexi IBM VGA True font in Storybook preview iframe (#248)
- Scale featured icons to 20px to prevent ring overlap (#263)
- Bump vite 6.4.1 → 6.4.2 security patches (#262)
- Bump axios 1.14.0 → 1.15.0
- Fix lint errors in Chat stories and Icon tests

## [0.8.0] through [0.18.0]

> Releases 0.8.0–0.18.0 were published before changelog entries were maintained here.
> See git history for details.

## [0.7.0] - 2026-02-09

### Added
- Tag and TagGroup components — interactive labels with variants (default, outlined, filled), custom CGA colors via `--tag-color`, selected/closeable/disabled states, keyboard interaction (#111)
- `<ComponentOrigin>` helper — surfaces component origin metadata in all Storybook MDX docs (#112)
- MDX documentation for Tag and FilterBar components (#112)

### Changed
- Origin sections added to all 20 component MDX docs pages (#112)

## [0.6.0] - 2026-02-08

### Added
- FilterBar component with multi-select, roving tabindex keyboard navigation, and 8 stories (#101)
- `useThemePortal` internal hook — propagates `data-theme` to portal containers via MutationObserver (#106)
- Global `prefers-reduced-motion` safety net in `accessibility.css` (#104)
- Button phosphor warmup/energize keyframes extended to all variants (#103)
- Modal close animation with `animationend`-driven exit transition (#100)
- Token validation script `scripts/validate-tokens.cjs` (#97)
- Component origin metadata registry with `getComponentsByOrigin`/`getComponentsByConsumer` (#91)
- TokenPlayground Storybook story with Leva controls (#84)
- MDX documentation for all 18 components (#96, #98)
- Tier 1 CSS animation polish across 8 components (#85)
- Solution docs: portal theme propagation, icon token fix, agent-native architecture

### Changed
- Storybook upgraded to v10.2.7 (#86)
- Button font size and weight increased for readability (#105)
- RetroEffects CRT animation values aligned with design-craft spec (#99)
- Storybook theme now driven by token pipeline, not hand-written overrides (#93)

### Fixed
- Modal portal now inherits `data-theme` from ancestor scope (#106, DMNC-364)
- Icon component: replaced non-existent `--color-system-*` tokens with semantic tokens (#87)
- Reduced-motion gaps patched across 4 components (#88)
- Alert: removed placeholder defaults for title and children (#82)
- Progress: DOS-style bar with visible track and shadow depth (#79)
- TokenPlayground Leva onChange wiring (#94, #95)
- ESLint setup and lint errors resolved (#89)

## [0.5.1] - 2026-02-01

### Added
- Progress: `fullWidth` prop to fill container width

### Fixed
- Alert: removed placeholder defaults for title and children

## [0.5.0] - 2026-01-31

### Added
- RetroEffects: Phosphor bloom effect (opt-in via `bloom` prop)
- RetroEffects: Power on/off animations with `powered` prop
- New design tokens: `--duration-power-off`, `--duration-power-on`, `--effects-phosphor-glow`, `--effects-crt-background`

### Changed
- RetroEffects: Flicker animation now WCAG 2.3.1 compliant (2Hz, under 3Hz threshold)
- RetroEffects: Added `will-change` hints for GPU compositing performance

### Fixed
- Badge text vertical alignment for pixel fonts (1px nudge)
- Version constant now matches package.json

## [0.4.2] - 2026-01-28

### Fixed
- Button: Secondary variant label now visible in pressed state

## [0.4.1] - 2026-01-25

### Fixed
- Documentation: Corrected component counts

## [0.4.0] - 2026-01-20

### Added
- Modal component for dialogs and overlays
- Stat component for displaying metrics
- Figma Make compatibility guidelines

### Changed
- Storybook docs rebuilt with latest component updates

## [0.3.0] - 2026-01-03

### Added
- Badge component with variant support
- Breadcrumb component for navigation
- RetroEffects component (scanlines, noise, CRT effects)
- Switch component for toggle states
- Tabs component for tabbed interfaces
- TimelineNode component (extracted from a private consumer)
- Storybook accessibility addon integration
- Custom domain: storybook.eidotter.com
- JetBrains Mono as primary font

### Changed
- Token pipeline upgraded to DTCG format
- Amber theme unified to single color value
- Improved inactive tab contrast for WCAG AA compliance

### Fixed
- Tabs ARIA attributes (removed invalid aria-controls)
- Tabs color contrast for WCAG AA (4.5:1 minimum)
- Checkbox onChange when disabled
- Alert semantic tokens
- Component amber theme color consistency

## [0.2.1] - 2025-02-03

### Fixed
- Shadow transform in token pipeline
- Minor component styling issues

## [0.2.0] - 2025-02-03

### Added
- Proper type extraction from Figma components
- Component-specific variants, states, and types
- Improved Storybook documentation
- GitHub Actions workflow for CI/CD
- Issue templates for bug reports and feature requests
- Comprehensive contributing guidelines
- Detailed README with badges and examples

### Fixed
- TypeScript configuration for JSX compilation
- Story file generation with correct variants
- Component type definitions
- Media component variants and types

### Changed
- Updated package.json for better npm publishing
- Improved documentation structure
- Enhanced component organization

## [0.1.0] - 2025-02-02

### Added
- Initial release
- Basic component structure
- Figma integration
- Storybook setup
- Basic TypeScript support 