# Component Guide

Detailed usage guide for each eidotter component.

---

## Button

User action trigger with multiple visual styles.

### When to Use

- **primary**: Main call-to-action (submit, save, confirm)
- **secondary**: Alternative actions alongside primary
- **ghost**: Low-emphasis actions (cancel, dismiss)
- **link**: Inline text actions that navigate

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | `'primary' \| 'secondary' \| 'ghost' \| 'link'` | `'primary'` | Visual style |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | Button size |
| disabled | `boolean` | `false` | Disable interaction |
| loading | `boolean` | `false` | Show loading indicator |
| fullWidth | `boolean` | `false` | Stretch to container width |
| type | `'button' \| 'submit' \| 'reset'` | `'button'` | HTML button type |

### Examples

```tsx
// Primary action
<Button variant="primary">Save Changes</Button>

// Form submission
<Button type="submit" loading={isSubmitting}>Submit</Button>

// Cancel action
<Button variant="ghost" onClick={onCancel}>Cancel</Button>

// Full-width button
<Button fullWidth variant="primary">Continue</Button>
```

---

## Alert

Dismissible notification messages with contextual styling.

### When to Use

- **info**: General information or tips
- **success**: Successful operations
- **warning**: Cautionary messages
- **error**: Error states requiring attention

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| type | `'info' \| 'success' \| 'warning' \| 'error'` | `'info'` | Alert style |
| size | `'small' \| 'large'` | `'large'` | Alert size |
| title | `string` | `'Notification Title'` | Header text |
| children | `ReactNode` | - | Message content |
| onClose | `() => void` | - | Show close button when provided |
| onClickHere | `() => void` | - | Show "Click here" link when provided |

### Examples

```tsx
// Success message
<Alert type="success" title="Saved">
  Your changes have been saved successfully.
</Alert>

// Dismissible warning
<Alert type="warning" title="Low Storage" onClose={() => setShow(false)}>
  You have less than 10% storage remaining.
</Alert>

// Error with action
<Alert type="error" title="Connection Lost" onClickHere={handleRetry}>
  Unable to connect to the server.
</Alert>
```

---

## Card

Content container with optional header and footer.

### When to Use

- Group related content visually
- Create distinct content sections
- Display item summaries in grids

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| title | `string` | - | Optional header title |
| children | `ReactNode` | - | Card body content |
| footer | `ReactNode` | - | Optional footer content |
| variant | `'default' \| 'elevated' \| 'bordered' \| 'glow'` | `'default'` | Visual style |

### Examples

```tsx
// Simple card
<Card title="User Profile">
  <p>Welcome back, Commander.</p>
</Card>

// Card with footer actions
<Card
  title="Settings"
  footer={
    <Button variant="primary">Save</Button>
  }
>
  <label className="block text-dos-text-primary mb-1">Username</label>
  <Input placeholder="Enter username..." />
</Card>

// Glow variant for emphasis
<Card variant="glow" title="Featured">
  Highlighted content here.
</Card>
```

---

## Input

Text entry field with validation state.

### When to Use

- Text input in forms
- Search fields
- Any single-line text entry

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | `'default' \| 'error'` | `'default'` | Visual state |
| disabled | `boolean` | `false` | Disable input |
| ...rest | `InputHTMLAttributes` | - | All standard input props |

### Examples

```tsx
// Basic input
<Input placeholder="Enter filename..." />

// With error state
<Input variant="error" value={email} placeholder="Email" />

// Disabled input
<Input disabled value="Read-only value" />
```

---

## Checkbox

Boolean toggle with optional label.

### When to Use

- Toggle settings on/off
- Multi-select options
- Agreement/consent checkboxes

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| checked | `boolean` | - | Controlled checked state |
| defaultChecked | `boolean` | - | Initial state (uncontrolled) |
| onChange | `(checked: boolean) => void` | - | Change callback |
| label | `string` | - | Label text |
| disabled | `boolean` | `false` | Disable interaction |
| name | `string` | - | Form field name |

### Examples

```tsx
// With label
<Checkbox label="Remember me" onChange={setRemember} />

// Controlled
<Checkbox checked={agreed} onChange={setAgreed} label="I agree to terms" />

// In a list
{options.map(opt => (
  <Checkbox key={opt.id} label={opt.name} />
))}
```

---

## Switch

Toggle control for binary settings.

### When to Use

- Settings that apply immediately
- Feature toggles
- On/off states (prefer over Checkbox when toggle metaphor fits)

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| checked | `boolean` | - | Controlled state |
| defaultChecked | `boolean` | `false` | Initial state |
| onCheckedChange | `(checked: boolean) => void` | - | Change callback |
| disabled | `boolean` | `false` | Disable interaction |
| name | `string` | - | Form field name |

### Examples

```tsx
// Basic toggle
<Switch onCheckedChange={setEnabled} />

// Controlled
<Switch checked={darkMode} onCheckedChange={setDarkMode} />

// With external label
<label>
  Enable notifications
  <Switch checked={notify} onCheckedChange={setNotify} />
</label>
```

---

## Modal

Dialog overlay for focused interactions.

### When to Use

- Confirmations requiring user attention
- Forms that need focused context
- Detail views without navigation

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| isOpen | `boolean` | - | **Required.** Show/hide modal |
| onClose | `() => void` | - | **Required.** Close callback |
| title | `string` | - | **Required.** Modal title |
| children | `ReactNode` | - | Modal body |
| footer | `ReactNode` | - | Footer actions |

### Examples

```tsx
// Confirmation dialog
<Modal
  isOpen={showConfirm}
  onClose={() => setShowConfirm(false)}
  title="Delete File?"
  footer={
    <>
      <Button variant="ghost" onClick={() => setShowConfirm(false)}>
        Cancel
      </Button>
      <Button variant="primary" onClick={handleDelete}>
        Delete
      </Button>
    </>
  }
>
  <p>This action cannot be undone.</p>
</Modal>

// Form modal
<Modal isOpen={showForm} onClose={closeForm} title="New File">
  <Input placeholder="Filename" />
</Modal>
```

---

## Tabs

Tab-based navigation for switching views.

### When to Use

- Content organized into distinct sections
- Settings with multiple categories
- Dashboard views

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| tabs | `TabItem[]` | - | **Required.** Array of `{ id, label, disabled? }` |
| variant | `'underline' \| 'pills'` | `'underline'` | Tab style |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | Tab size |
| activeTab | `string` | - | Controlled active tab ID |
| defaultActiveTab | `string` | - | Initial active tab |
| onTabChange | `(tabId: string) => void` | - | Tab change callback |

### Examples

```tsx
// Basic tabs
<Tabs
  tabs={[
    { id: 'files', label: 'Files' },
    { id: 'settings', label: 'Settings' },
  ]}
  onTabChange={setActiveTab}
/>

// Pills variant
<Tabs
  variant="pills"
  tabs={[
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'archived', label: 'Archived', disabled: true },
  ]}
/>
```

---

## Badge

Status indicators, labels, and tags.

### When to Use

- Status indicators (online, offline, pending)
- Labels for categorization
- Notification counts

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | `'default' \| 'success' \| 'warning' \| 'error' \| 'info' \| 'accent'` | `'default'` | Color scheme |
| size | `'small' \| 'medium'` | `'medium'` | Badge size |
| dot | `boolean` | `false` | Show dot indicator |
| children | `ReactNode` | - | Badge content |

### Examples

```tsx
// Status badge
<Badge variant="success" dot>Online</Badge>

// Label
<Badge variant="info">New</Badge>

// Small notification count
<Badge size="small" variant="error">3</Badge>
```

---

## Progress

Visual indicator for completion or loading.

### When to Use

- File upload progress
- Task completion
- Loading states

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| value | `number` | - | **Required.** Current value (0-100) |
| max | `number` | `100` | Maximum value |
| variant | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | Color scheme |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | Bar height |
| showLabel | `boolean` | `false` | Show percentage text |

### Examples

```tsx
// Basic progress
<Progress value={65} />

// With label
<Progress value={80} showLabel />

// Success variant when complete
<Progress value={100} variant="success" showLabel />
```

---

## Skeleton

DOS/CGA loading placeholder — shade-character rows (░ ▒ ▓) with a CRT hum-bar glow band rolling top→bottom.

### When to Use

- Content placeholder while data loads (use `Progress` when completion is measurable)
- Pending timeline entries, cards, or media blocks
- Anywhere a modern app would show a gray shimmer skeleton

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| variant | `'text' \| 'card' \| 'figure' \| 'timeline'` | `'text'` | Placeholder shape |
| lines | `number` | per variant | Line/row count (text 3, card 3, figure 4, timeline 2) |
| animated | `boolean` | `true` | Raster band; gentle opacity breathing under `prefers-reduced-motion` |
| label | `string` | `'Loading'` | Screen-reader announcement (`role="status"`) |

### Examples

```tsx
// Pending paragraph
<Skeleton lines={4} />

// Pending card with heading line
<Skeleton variant="card" />

// Pending media block (pairs with DosFigure)
<Skeleton variant="figure" lines={6} />

// Pending timeline entry
<Skeleton variant="timeline" label="Loading entries" />
```

---

## RestingHand

Options for a surface, for a hand that rests on it: the mouse lies still for about a second, a right click, the keyboard's menu key (or Shift+F10), or a finger held down.

### When to Use

- A card, a row or a page area with a few actions that need no room of their own
- The options are a shortcut. Everything in them needs a visible way elsewhere too
- On a surface people read on, set `rest={false}`: a resting mouse would keep opening the options
- Links and text fields keep the browser's own menu on a right click
- Put the likeliest option first: it is the nearest one to the hand. Three or four options fan out best; more than five stand in a column
- `layout="fan"` (default) for two to four short options: each has its own direction. `layout="column"` for long labels, or labels that look alike: they share one edge and read like a list
- Round buttons: give every option an `icon` (24px, from `eidotter/icons`) and a label of a word or two, about ten letters. The icon stands in the middle and the label on the rim. If one label is too long, or the place too tight, all options are boxes with the icon before the label, so nothing is cut off
- The options stay clear of `nav` links and buttons and of the `Header` brand. Mark a site title of your own with `data-resting-hand-clear`
- The options grow out of a ring around the pointer, never out of a yolk: a page has one yolk, and that is the site's

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| options | `RestingHandOption[]` or `(place) => RestingHandOption[]` | required | `label` with `onSelect` or `href`, and optionally `icon` and `color`; none: the surface around it is asked |
| layout | `'fan' \| 'column'` | `'fan'` | How the options stand |
| label | `string` | `'Options'` | Name of the group of options |
| rest | `boolean` | `true` | Whether a resting mouse opens them |
| delay | `number` | `900` | How long the mouse lies still, in ms |
| wink | `boolean` | `false` | Where there are no options, the dot winks; for building a page |
| onOpenChange | `(open, reason) => void` | none | `reason`: `'rest'`, `'menu'` or `'hold'` |
| as | `'div' \| 'span' \| 'section' \| 'article' \| 'li'` | `'div'` | Element of the surface |

### Examples

```tsx
<RestingHand label="Card options" options={[{ label: 'Open', href: '/a' }, { label: 'Compare', onSelect: compare }]}>
  <Card title="Principles">…</Card>
</RestingHand>
```

---

## Tooltip

A short text about a control, with the key that does the same. `TooltipLayer` is mounted once and serves the whole page.

### When to Use

- To say in a few words what a control does, or why it is disabled, and to teach its key
- Never the only place for something a person must know: touch shows no tooltip
- It does not name a control. `IconButton` keeps its `label`
- Mount one `TooltipLayer`, anywhere in the app. The tooltip itself is drawn at the end of the page, so it also works over a `Modal`
- Screen readers hear the text, not the key: list the keys of your app somewhere else too

### On the control

| Attribute | Description |
|------|-------------|
| `data-tip` | The text. `Button` and `IconButton` pass it on; for a control that does not, put it on an element around it |
| `data-tip-key` | The key, its parts split by a space: `"S"`, `"⌘ ⇧ S"` |

### Props of `TooltipLayer`

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| delay | `number` | `450` | How long the mouse rests on a control first, in ms; keyboard focus shows it at once |
| gap | `number` | `6` | Space between the control and the tooltip, in px |
| side | `'bottom' \| 'top'` | `'bottom'` | With no room there it takes the other side |
| staysUnderPointer | `boolean` | `true` | It stays while the pointer is on it (WCAG 1.4.13) |
| keys | `'each' \| 'one'` | `'each'` | A box for each part of the key, or one for the whole key |
| maxWidth | `number` | `24` | The widest it gets, in rem |

### Examples

```tsx
<IconButton icon="Fullscreen" label="Full screen" data-tip="Fill the screen" data-tip-key="F" />
<Button data-tip="Keep a copy of this page" data-tip-key="⌘ ⇧ S">Save</Button>

<TooltipLayer />
```

---

## Table, ActionMenu and ActionBar

The parts for working with a list: rows and columns, the actions of one row, and what to do with the selected ones.

### When to Use

- `Table`: the same facts about many things, to compare or to act on. For a list of amounts use `LedgerRow`, for events `TimelineFeed`
- `ActionMenu`: more actions than fit beside a thing. One or two actions stay visible as buttons
- `ActionBar`: rows are selected, or a form has changes. Keep it mounted and switch `open`
- Not for choosing a value: that is `Select`

### Behaviour

- The table sorts by itself. With rows sorted elsewhere, give `sort` and `onSortChange`
- Columns with `wideOnly` go below 480px of table width: show what they held in another way too
- `rowActions` and a `RestingHand` around the table can share one list. Every row has `data-row-id`
- Put the action that takes something away last, after a `'separator'`, with `destructive: true`

### Examples

```tsx
<Table
  label="Files"
  columns={[
    { id: 'name', label: 'Name', sortable: true },
    { id: 'kind', label: 'Kind', wideOnly: true },
    { id: 'size', label: 'Size', sortable: true, align: 'end' },
  ]}
  rows={files}
  defaultSort={{ column: 'name', direction: 'ascending' }}
  selectable
  selected={selected}
  onSelectedChange={setSelected}
  rowActions={(file) => [
    { label: 'Rename', onSelect: () => rename(file) },
    'separator',
    { label: 'Delete', onSelect: () => remove([file.id]), destructive: true },
  ]}
/>
<ActionBar
  open={selected.length > 0}
  actions={[
    { label: 'Clear', onPress: () => setSelected([]) },
    { label: 'Delete', onPress: () => remove(selected), variant: 'destructive' },
  ]}
>
  {selected.length} selected
</ActionBar>
```

---

## Choosing from a few: RadioGroup and ThemePicker

- `RadioGroup`: two to six options that are worth comparing. With more, or little room, use `Select`, whose options can stand under headings (`group`). On and off is a `Switch`, several at once are `Checkbox`es
- `ThemePicker`: the same choice with pictures of the themes, on a settings page. The header keeps the `DisplayMenu`

**"System".** Store the word, not the theme it led to, and ask the device each time:

```tsx
import { ThemePicker, deviceIsLight, onDeviceLightChange, resolveDisplayTheme, syncThemeColor } from 'eidotter';

const show = (choice, deviceLight) => {
  const light = choice === 'system' ? deviceLight : choice === 'light';
  document.documentElement.dataset.theme = resolveDisplayTheme({ dos: true, light });
  syncThemeColor();
};

useEffect(() => {
  show(choice, deviceIsLight());
  return onDeviceLightChange((light) => show(choice, light));
}, [choice]);
```

Set the theme once more in a small script in the page's `head`, so that the first paint is right. Import the stylesheet of every theme you offer: the pictures use the real colours.

---

## Searching and filtering: what to show

- **No results.** Say what was searched for, and give one button that clears it: `EmptyState` with the title `No files for "zork"`. Story: Status/EmptyState, No Results
- **Applied filters.** Show them as closeable `Tag`s under the `FilterBar`, with one "Clear all". A changed filter goes back to the first page of the `Pager`. When the pressed button goes away, move the focus to the count. Story: Navigation and search/FilterBar, Applied Filters
- **A command palette** with more than one kind of item has headings: `<CmdPalette grouped>`. `recent` takes the ids used last; the site keeps them

---

## UploadList

The files of a `Dropzone` and how far each one is: waiting, loading, done, or failed with the reason. It uploads nothing: the site does, and passes the state.

- Say why a file failed, in words the person can act on: "Larger than 10 MB", not "Error 413".
- Pass only the actions that work: without `onCancel`, `onRemove` or `onRetry` there is no such button.
- A screen reader hears when a file is done or failed, not every percent.

```tsx
<Dropzone label="Files" multiple onFiles={start}>
  <UploadList files={files} onCancel={stop} onRemove={takeOut} onRetry={again} />
</Dropzone>
```

---

## DateRangeInput

From one date to another, typed or chosen in a calendar. Both days belong to the range. For one date use `DateInput`.

- Offer presets wherever people look at the last days or weeks: one press instead of two dates.
- The site writes the presets. `lastDays(7)` and `thisMonth()` cover the usual ones; they are asked each time the calendar opens.

```tsx
<DateRangeInput
  label="Period"
  value={range}
  onChange={setRange}
  presets={[{ label: 'Last 7 days', range: () => lastDays(7) }, { label: 'This month', range: thisMonth }]}
/>
```

---

## CodeBlock

Code in a `DosWindow`, with a `CopyButton` in its strip. It brings no highlighter: pass the coloured code as `children` and the plain text as `code`, which is what the button copies.

```tsx
<CodeBlock title="autoexec.bat" code={text} />
```

---

## Sprite

Small pixel drawings in the style of DOS games, 16 by 16 pixels.

### When to Use

- An illustration for a short message: under construction, an empty page, a 404
- One sprite per message; keep animated ones rare, they draw the eye away from the text
- Not for a control's glyph: use `Icon`

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| name | `SpriteName` | required | `hammer`, `key`, `floppy-disk`, `magnifying-glass`, `coin`, `potion`, `chest`, `scroll`, `hourglass`, `wanderer`, `skull`, `door` |
| size | `number` | `48` | Width and height in px; multiples of 16 keep the pixels even |
| animated | `boolean` | `false` | Plays the frames in a loop; still under `prefers-reduced-motion` |
| title | `string` | none | Accessible name; without it the sprite is decorative |

### Examples

```tsx
// Beside text that says it already
<Sprite name="hammer" animated />

// On its own
<Sprite name="wanderer" size={96} title="A wanderer with a staff" />
```

---

## Breadcrumb

Navigation path showing location hierarchy.

### When to Use

- Multi-level navigation
- File system paths
- Showing current location in hierarchy

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| trail | `BreadcrumbItem[]` | `[]` | Array of `{ href, label }` |
| currentLabel | `string` | - | **Required.** Current page label |
| showBackArrow | `boolean` | `true` | Show < on last trail item |
| separator | `string` | `'/'` | Custom separator |
| linkComponent | `NavLinkComponent` | - | Custom link (e.g., Next.js `Link`, passed directly with @types/react 18 or 19) |

### Examples

```tsx
// Basic breadcrumb
<Breadcrumb
  trail={[
    { href: '/', label: 'Home' },
    { href: '/files', label: 'Files' },
  ]}
  currentLabel="document.txt"
/>

// With Next.js Link
import Link from 'next/link';

<Breadcrumb
  linkComponent={Link}
  trail={[{ href: '/', label: 'Dashboard' }]}
  currentLabel="Settings"
/>
```

---

## Section / AccordionFill

Collapsible content sections.

### When to Use

- FAQ sections
- Settings groups
- Long content that can be collapsed

### Section Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| title | `string` | - | **Required.** Section header |
| children | `ReactNode` | - | **Required.** Collapsible content |
| defaultExpanded | `boolean` | `false` | Start expanded |
| onToggle | `(isExpanded: boolean) => void` | - | Toggle callback |

### AccordionFill Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| sections | `{ title, content }[]` | - | **Required.** Section data |
| defaultExpandedIndex | `number` | `-1` | Initially expanded section |

### Examples

```tsx
// Single collapsible section
<Section title="Advanced Options">
  <Input placeholder="Custom setting" />
</Section>

// Accordion group (one open at a time)
<AccordionFill
  sections={[
    { title: 'General', content: 'General settings...' },
    { title: 'Security', content: 'Security options...' },
  ]}
/>
```

---

## Terminal

DOS-style window container with title bar.

### When to Use

- Wrap application content in DOS window aesthetic
- Command output display
- Standalone terminal window effects

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| title | `string` | `'MS-DOS Terminal'` | Window title |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | Window size |
| state | `'active' \| 'inactive' \| 'minimized'` | `'active'` | Window state |
| minimizable | `boolean` | `true` | Show minimize button |
| maximizable | `boolean` | `true` | Show maximize button |
| closeable | `boolean` | `true` | Show close button |
| children | `ReactNode` | - | Window content |
| onMinimize | `() => void` | - | Minimize callback |
| onMaximize | `() => void` | - | Maximize callback |
| onClose | `() => void` | - | Close callback |

### Examples

```tsx
// Basic terminal
<Terminal title="C:\WINDOWS\system32">
  <p>Directory listing...</p>
</Terminal>

// Non-closeable terminal
<Terminal
  title="Output"
  closeable={false}
  minimizable={false}
>
  <pre>{output}</pre>
</Terminal>
```

---

## Stat

Metric display with optional trend indicator.

### When to Use

- Dashboard metrics
- KPI displays
- Numeric summaries

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| label | `string` | - | **Required.** Metric label |
| value | `string \| number` | - | **Required.** Metric value |
| trend | `'up' \| 'down' \| 'neutral'` | - | Trend direction |
| trendValue | `string` | - | Trend change (e.g., "+5%") |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | Stat size |

### Examples

```tsx
// Basic stat
<Stat label="Files" value={42} />

// With trend
<Stat label="Downloads" value="1,234" trend="up" trendValue="+12%" />

// Down trend
<Stat label="Errors" value={3} trend="down" trendValue="-2" />
```

---

## CommandPrompt

DOS-style command line input with blinking cursor.

### When to Use

- Interactive command entry interfaces
- Terminal emulation
- Chat or REPL-style inputs

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| prompt | `string` | `'C:\\>'` | Prompt text before cursor |
| onCommand | `(command: string) => void` | - | **Required.** Called when Enter pressed |
| autoFocus | `boolean` | `false` | Focus input on mount |
| placeholder | `string` | - | Placeholder text |
| disabled | `boolean` | `false` | Disable input |

### Examples

```tsx
// Basic command prompt
<CommandPrompt onCommand={(cmd) => console.log(cmd)} />

// Custom prompt
<CommandPrompt
  prompt="$ "
  onCommand={handleCommand}
  autoFocus
/>

// With placeholder
<CommandPrompt
  prompt=">"
  placeholder="Type a command..."
  onCommand={executeCommand}
/>
```

---

## RetroEffects

CRT monitor visual effects overlay.

### When to Use

- Add authentic CRT aesthetics to pages
- Overlay on Terminal or full-page containers
- Visual enhancement for DOS theme

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| scanlines | `boolean` | `true` | Show horizontal scanlines |
| glow | `boolean` | `true` | Show edge vignette glow |
| flicker | `boolean` | `true` | Subtle CRT flicker animation; none under `dos-86` and `pure-amber` |
| boot | `boolean` | `false` | Play the ~650ms CGA monitor turn-on once on mount (ignition line → raster opens → warm glow). Skipped under reduced motion |
| intensity | `number` | `1` | Effect intensity (0-1) |
| preset | `'default' \| 'long-reading'` | `'default'` | Effect value set. `long-reading` is the DOS-86 monitor for long reading: still, faint scanlines, no flicker, faint aperture grille |
| mask | `boolean` | on under `long-reading` | Aperture grille layer; strength from `--effect-mask-intensity` (0 by default) |
| glowMode | `'element' \| 'sampled'` | `'element'` | `sampled` (opt-in) takes the glow from the rendered page with an SVG filter on the html element; falls back to the element path under reduced transparency, high contrast, the light grounds and without SVG filter support. Costly on long pages without GPU rasterisation |

### Examples

```tsx
// Full effects
<div className="relative">
  <Terminal>Content</Terminal>
  <RetroEffects />
</div>

// Scanlines only
<RetroEffects glow={false} flicker={false} />

// Subtle effects
<RetroEffects intensity={0.5} />

// Site launch: the monitor turns on (portfolio-wide pattern)
<RetroEffects boot onBootComplete={() => startBootText()} />

// Text read for hours: the long-reading preset (or data-effects="long-reading" on an ancestor)
<RetroEffects preset="long-reading" />

// Glow sampled from the picture (opt-in; one per page)
<RetroEffects preset="long-reading" glowMode="sampled" />
```

---

## TimelineNode

Marker for timeline and stepper interfaces.

### When to Use

- Timeline visualizations
- Step indicators
- Progress markers
- Historical event markers

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| shape | `'circle' \| 'square' \| 'diamond'` | `'circle'` | Node shape |
| variant | `'default' \| 'primary' \| 'secondary' \| 'accent'` | `'default'` | Color variant |
| size | `'small' \| 'medium' \| 'large'` | `'medium'` | Node size |
| isActive | `boolean` | `false` | Active/selected state |
| label | `string` | - | Optional label text |
| labelPosition | `'left' \| 'right' \| 'top' \| 'bottom'` | `'left'` | Label position |
| onClick | `() => void` | - | Click handler (makes interactive) |

### Examples

```tsx
// Basic timeline node
<TimelineNode label="2024" />

// Active state with different shape
<TimelineNode shape="diamond" isActive label="Current" />

// Interactive nodes
<TimelineNode
  shape="square"
  variant="accent"
  label="Step 1"
  onClick={() => goToStep(1)}
/>

// Vertical timeline
<div className="flex flex-col gap-4">
  <TimelineNode label="Start" labelPosition="right" />
  <TimelineNode label="Middle" labelPosition="right" isActive />
  <TimelineNode label="End" labelPosition="right" />
</div>
```

---

## Header

Sticky site header composing branding link + Nav. Supports retro/modern variants and custom link components for framework routing.

### The site title

The default brand, the yolk with the name beside it, is the standard site title for every site that uses `Header`.

- One site title per site, top left, on every page.
- It reads as the site's address, for example `brandName="games.example.com"`, and links to the site's home page.
- On hover and keyboard focus it glows like a neon sign. Nothing else in the header does.
- Never use this look for a page title or a section heading. Those are `h1` to `h6`, or `SectionHeading`.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| brandName | `string` | — | Site brand name displayed in the header |
| brandHref | `string` | `'/'` | Href for the brand link |
| items | `NavItem[]` | — | Navigation items passed through to Nav |
| activeHref | `string` | — | Currently active href (highlights matching nav link) |
| variant | `'retro' \| 'modern'` | `'retro'` | Visual variant applied to both header and nav |
| sticky | `boolean` | `true` | Whether the header sticks to viewport top |
| linkComponent | `NavLinkComponent` | `'a'` | Custom link component for framework routing (e.g., Next.js `Link`, no wrapper) |
| children | `ReactNode` | — | Custom branding content (replaces brandName) |
| className | `string` | — | Additional CSS class name |

### Examples

```tsx
// Basic retro header
<Header brandName="DMNC.TECH" items={navItems} />

// Modern variant with active page
<Header brandName="MY-APP" items={navItems} variant="modern" activeHref="/about" />

// With custom link component (Next.js)
import Link from 'next/link';
<Header brandName="MY-APP" items={navItems} linkComponent={Link} />

// Custom branding via children
<Header items={navItems}>
  <img src="/logo.png" alt="Logo" />
</Header>
```

---

## Icon

DOS-styled icons: pixelarticons (MIT), and our own drawings on the same 24 grid where it has none. All of them, with the sprites, are on one page in Storybook: Content/Icon, Icons And Sprites.

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| name | `IconName` | - | **Required.** Icon name |
| size | `'L' \| 'S' \| 'XS'` | `'L'` | 56, 24 or 16 px |

### Names

- Interface: `Info`, `Warning`, `Error`, `Done`, `Check`, `Close`, `Chevron Up`, `Chevron Down`, `Chevron Left`, `Chevron Right`, `App`, `Cancel`, `Fullscreen`, `Add`, `Upload`, `More`, `Calendar`
- Music and sound: `Microphone`, `Microphone Off`, `Microphone Recording`, `Drum`, `Music Keyboard`, `Guitar`, `Violin`, `Trumpet`, `Bass Clef`, `Waves`

`ICON_NAMES` holds them all.

### Examples

```tsx
<Icon name="Check" size="S" />
<Icon name="Warning" size="L" />
<Icon name="Drum" size="XS" decorative /> Drums
```

---

## Lightbox

Fullscreen image viewer built on Modal's React Aria primitives — prev/next navigation, counter, caption, keyboard nav, touch swipe.

### When to Use

- Viewing images from a gallery or timeline entry at full size
- Any "click thumbnail to expand" interaction
- Used internally by `TimelineContainer`'s image/gallery entry variants

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| images | `TimelineImage[]` | - | **Required.** Images to navigate between |
| isOpen | `boolean` | - | **Required.** Whether the lightbox is open |
| onClose | `() => void` | - | **Required.** Called on close button, backdrop click, or Esc |
| initialIndex | `number` | `0` | Index to start on when opened |
| onIndexChange | `(index: number) => void` | - | Fired when navigation moves to a new image |

### Examples

```tsx
const [open, setOpen] = useState(false);

<Lightbox
  images={entry.images}
  isOpen={open}
  onClose={() => setOpen(false)}
  initialIndex={2}
/>
```

---

## AIText

Inline marker for AI-drafted prose. Renders a `<span data-provenance="ai-draft">` with the magenta→white→cyan shimmer gradient from the eidotter provenance system.

### When to Use

- Marking a single AI-drafted phrase inside otherwise-human prose
- Hand-authored MDX where `<AIText>…</AIText>` reads more naturally than the raw attribute
- For whole paragraphs in MDX, prefer `<p data-provenance="ai-draft">` directly — the diff pipeline unwraps it once the text drifts ≥40% from its AI baseline

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| children | `ReactNode` | - | **Required.** The AI-drafted text |
| title | `string` | `'AI-assisted text — being rewritten'` | Tooltip text |
| className | `string` | - | Additional CSS classes |

### Examples

```tsx
<p>
  The release notes were <AIText>drafted with Claude and are being rewritten</AIText> by hand.
</p>
```

---

## Logo, Mark and Yolk (the brand mark)

The eiDotter logo is the egg yolk. `Logo` is the static mark, `Mark` the breathing one (with optional arms to header badges), `BrandLockup` the mark named "eiDotter" (add `word` to show the wordmark), and `Yolk` the mark itself with its optical sizes, mono variant, arm stubs and animated states.

### Rules

- **Minimum size 16px.** Smaller values still render, but do not use the mark below 16px (the shine and dome stop reading).
- **Clear space is the yolk's own box** (the 48-unit box at any size): keep other content outside it.
- **Light grounds:** under the light, amber-paper and dos-86-light themes the mark draws an ink contour automatically; do not remove it there (`keyline={false}`) unless the ground is dark.
- **One colour:** use `variant="mono"` for stamps and single-colour print; forced-colours mode switches to it by itself.
- **Static files:** `eidotter/favicon.svg` and `eidotter/brand/*` (SVGs, app icons, link-preview image) are the same drawing; use them instead of redrawing or screenshotting the mark.

### Examples

```tsx
<Logo size={32} />
<BrandLockup word />
<Yolk size={96} title="eiDotter" />
```

## Health and Metabolism Family

`Gauge`, `Meter` (with `MeterGroup`), `RangeBar`, `SeriesBars`, `DecayStrip`, and `VitalsStrip` show how far a value sits from a target the consumer defines.

### When to Use

- **Gauge:** one value as a percent ring, with an optional secondary value under it.
- **Meter / MeterGroup:** reserves against an optimal tick or range, vertical or horizontal.
- **RangeBar:** how a total splits across consumer-defined bands.
- **SeriesBars:** a short series (about a week) with a goal line.
- **TrendLine:** one value over days or weeks, with a range the site supplies and names. Missing days are dashed, never filled in. A value outside the range has a hollow mark, and the read-out says it in words.
- **DecayStrip:** what is still active over a time window, with required provenance.
- **VitalsStrip:** a row of monitor-style tiles.

### Rules

- Bands, targets, thresholds, and clinical copy are props. eidotter ships no medical defaults and no dosing language.
- Components receive `status` (`ok`, `loading`, `empty`, `stale`, `unknown`), never timestamps. Own one "as of" line in the page.
- Tone is never the only signal: each pairs with a fill pattern and text.
- Nothing announces itself or animates on change unless the consumer passes `announce`.
- Stories use only `src/fixtures/health.ts` (labelled "FIXTURE ONLY, illustrative"). See `Compositions/HealthDashboard` and `Compositions/GlanceStrip` in Storybook.

Pattern rationale, prior art, and per-pattern states: [health-metabolism-patterns.md](./health-metabolism-patterns.md).
