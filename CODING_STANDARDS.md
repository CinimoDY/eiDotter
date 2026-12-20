# Coding standards

Rules for code in this repository. Read them before writing or reviewing code.
Each rule names a kind of defect that happened here and that no check catches
completely. The pull requests in brackets are where it happened.

## Styling

- **Class names and their selectors change together.** When a component's class
  name changes, every selector that uses it changes too, including those in
  high-contrast, forced-colours and container-query blocks. A selector that
  matches nothing fails silently. (#202)
- **A container query cannot style its own container.** Layout that depends on a
  component's width goes on an element inside the container. (#520, #537)
- **A component that wraps page content leaves the ground and the font to the
  page.** It sets no background, font family or text size on its root. (#323,
  #564)
- **Clipping leaves room for focus rings and glows.** Where an element clips,
  clip one axis only or add a clip margin, and look at a focused control at the
  edge. (#551, #666)
- **High contrast removes the glow and keeps a cue.** A state that shows as a
  glow also needs a border, an outline or an underline there. (#202, #203, #537)
- **Text is readable in every theme, on every ground it can stand on.** That
  includes the card ground, and text on a fill uses the ink token of that fill.
  A colour pair that a component draws for the first time gets a case in
  `src/styles/component-contrast.test.ts`. (#518, #537, #646, #663)
- **Layouts hold at 320px and with long words.** Nothing scrolls sideways, and
  no value or label is cut off without another way to read it. A story for a
  layout sets `parameters.noOverflowAt`. (#520, #560, #564)

## Behaviour

- **Disabled and selected styles follow what React Aria sets.** A React Aria
  element may carry `aria-disabled` or a `data-*` attribute where a native one
  has `:disabled`, so `:not(:disabled)` can always match. (#206)
- **Focus never falls to the page body.** When an element that holds focus goes
  away, focus moves to its neighbour or back to where it came from. (#617)
- **Ids are unique for each instance, and references resolve.** Two of the same
  component on a page share no id, and `aria-controls` names an element that
  exists. (#206, #587, #651)
- **The first client render equals the server's HTML.** Random values, storage,
  media queries and the clock are read after mount. (#544)
- **A stored position stays inside its list.** When a list passed as a prop gets
  shorter, an index kept in state is brought back into range. (#321)
- **A URL from a prop goes through `isSafeHref` or `isSafeUrl`** before it
  becomes a link or a source. (#321, #470)
- **Enter does not submit during text composition.** A key handler that submits
  or chooses checks `isComposing` from `src/utils/isComposing.ts`. (#649)

## The public package

- **A removed or renamed export, prop or theme keeps a deprecated alias** for a
  while, and the change has a line in the changelog. A narrower props type is a
  removal too. The pattern is in
  `solutions/developer-experience/deprecation-shim-pattern-2026-04-18.md`.
  (#206, #283, #321)
- **Text that a component adds by itself can be replaced.** One string is its
  own prop with an English default; several are a `labels` prop. (#652)
- **No handwritten file goes into `docs/`**, which every Storybook build wipes,
  **and no private project is named** in code, comments, stories, docs or the
  changelog. (#284, #321, #599)

## Maintaining this file

A kind of defect enters this file only when it appeared in a review finding the
author fixed, a fix commit, a cleanup that removed it across the codebase, or a
solution record, and no check covers it. State it as a condition, in a few
sentences that stay true without volatile numbers or names. When a check starts
to cover a rule, or the code it guards is gone, take the rule out.
