/**
 * Projects the registry may name. This file ships in the public package and the
 * public Storybook, so only eiDotter itself and the public sites appear here.
 * A private project must never be added (guarded by registry.public-names.test.ts).
 */
export type ProjectId = 'eidotter' | 'rizomorf' | 'dmnctech' | 'eidotter-home' | 'dmnc-online';

export interface ProjectInfo {
  displayName: string;
  url?: string;
}

export const projects: Record<ProjectId, ProjectInfo> = {
  eidotter:        { displayName: 'eiDotter' },
  rizomorf:        { displayName: 'rizomorf' },
  dmnctech:        { displayName: 'dmnc.tech', url: 'https://dmnc.tech' },
  'eidotter-home': { displayName: 'eidotter.com', url: 'https://eidotter.com' },
  'dmnc-online':   { displayName: 'dmnc.online' },
};

// ---------------------------------------------------------------------------
// Variant metadata
// ---------------------------------------------------------------------------

export interface VariantMeta {
  /** Human-readable description of this variant */
  description?: string;
  /** Version when this variant was introduced */
  since?: string;
  /** Version when this variant was deprecated (still functional) */
  deprecated?: string;
  /** Which consumers actively use this variant (best-effort) */
  usedBy?: ProjectId[];
}

// ---------------------------------------------------------------------------
// Platform support
// ---------------------------------------------------------------------------

export type PlatformId = 'react' | 'swiftui' | 'spritekit';

export interface PlatformMeta {
  /** Relative path from repo root to the platform implementation */
  path?: string;
  /** Implementation status on this platform */
  status: 'canonical' | 'native' | 'token-only' | 'planned';
  note?: string;
}

// ---------------------------------------------------------------------------
// Per-component changelog
// ---------------------------------------------------------------------------

export interface ChangelogEntry {
  version: string;
  type: 'added' | 'changed' | 'deprecated' | 'removed';
  description: string;
}

// ---------------------------------------------------------------------------
// Component metadata
// ---------------------------------------------------------------------------

export interface ComponentMeta {
  origin: ProjectId;
  consumers: ProjectId[];
  since?: string;
  originNote?: string;
  /** Variant metadata. Keys use "prop:value" format, e.g. "variant:primary", "size:small" */
  variants?: Record<string, VariantMeta>;
  platforms?: Partial<Record<PlatformId, PlatformMeta>>;
  changelog?: ChangelogEntry[];
}

// ---------------------------------------------------------------------------
// Registry data
// ---------------------------------------------------------------------------

export const componentRegistry: Record<string, ComponentMeta> = {
  Alert: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.2.0',
    variants: {
      'color:brand': { description: 'Brand-accent message' },
      'color:gray': { description: 'Neutral gray message' },
      'color:default': { description: 'Default informational message' },
      'color:error': { description: 'Error message' },
      'color:warning': { description: 'Warning notice' },
      'color:success': { description: 'Success confirmation' },
      'type:info':    { description: 'Informational message', deprecated: '0.16.0', since: '0.2.0', usedBy: ['rizomorf'] },
      'type:success': { description: 'Success confirmation', deprecated: '0.16.0', since: '0.2.0' },
      'type:warning': { description: 'Warning notice', deprecated: '0.16.0', since: '0.2.0', usedBy: ['rizomorf'] },
      'type:error':   { description: 'Error message', deprecated: '0.16.0', since: '0.2.0' },
      'type:default': { description: 'Deprecated: neutral message (use color)', deprecated: '0.16.0' },
      'type:brand':   { description: 'Deprecated: brand message (use color)', deprecated: '0.16.0' },
      'size:floating':   { description: 'Card-style floating alert (default)' },
      'size:full-width': { description: 'Banner-style full-width alert' },
      'size:sm':         { description: 'Compact alert (maps to floating)' },
      'size:lg':         { description: 'Large alert (maps to floating)' },
      'size:small':   { description: 'Compact alert for inline contexts', deprecated: '0.16.0', since: '0.2.0' },
      'size:large':   { description: 'Large alert (maps to floating)', deprecated: '0.16.0', since: '0.2.0' },
    },
    platforms: {
      react:    { path: 'src/components/Alert', status: 'canonical' },
      swiftui:  { status: 'planned' },
    },
    changelog: [
      { version: '0.56.1', type: 'changed', description: 'Success, info and error text readable on a card under cga-amber' },
      { version: '0.48.0', type: 'changed', description: 'Action labels stay on one line (white-space: nowrap, no shrink); the action row wraps, so in a narrow alert a whole action moves to the next line' },
      { version: '0.41.0', type: 'changed', description: 'Dismiss control is the shared IconButton (md 36x36, pixel X, outline at rest, hover invert); hand-rolled .eidotter-alert__close styles reduced to placement (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Square corners (4px radius removed); enter/exit use the shared compositor-only eidotter-pop-in/out instead of filter-based alert-enter/exit (DMNC-1592)' },
      { version: '0.8.0', type: 'changed', description: 'Design-craft animation polish with phosphor enter effects' },
      { version: '0.7.0', type: 'changed', description: 'Replace text-primary with cga-amber for theme consistency' },
      { version: '0.6.0', type: 'changed', description: 'Fix icon alignment and add prefers-contrast support' },
      { version: '0.4.0', type: 'changed', description: 'Add phosphor glow effects' },
      { version: '0.2.0', type: 'added', description: 'Initial Alert component with info/success/warning/error types' },
    ],
  },

  Accordion: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.2.0',
    originNote: 'Collapsible section with CSS grid expand/collapse — always-in-DOM, transitions grid-template-rows',
    platforms: {
      react:   { path: 'src/components/Accordion', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.61.3', type: 'changed', description: 'An open Section with a long truncated line stays as wide as its column (DMNC-1867)' },
      { version: '0.41.0', type: 'changed', description: 'Keyboard focus ring is a 2px amber outline at 2px offset (was a flush box-shadow invisible on the amber expanded header in amber-mono); title uses the text-dos-text-base token (DMNC-1436, DMNC-1579)' },
      { version: '0.30.0', type: 'changed', description: 'A11y keyboard focus fixes for accordion trigger' },
      { version: '0.19.0', type: 'changed', description: 'Remove 500px expand cap — animate grid-template-rows to natural height' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 3 — Accordion, Footer, Tabs, FilterBar)' },
      { version: '0.9.0',  type: 'changed', description: 'Replace text-primary with cga-amber for theme consistency' },
      { version: '0.8.0',  type: 'changed', description: 'Design-craft animation polish with phosphor enter effects' },
      { version: '0.2.0',  type: 'added',   description: 'Initial Accordion (Section) — collapsible section, inert attribute, reduced-motion safe' },
    ],
  },

  AccordionFill: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.4.0',
    originNote: 'Convenience wrapper around Section — renders a list of sections from a data array',
    platforms: {
      react:   { path: 'src/components/Accordion', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Root size uses the text-dos-text-base token instead of a stock Tailwind size (DMNC-1579)' },
      { version: '0.16.0', type: 'changed', description: 'Tailwind-first pass alongside Accordion migration' },
      { version: '0.4.0',  type: 'added',   description: 'Initial AccordionFill — array-driven Section list' },
    ],
  },

  Badge: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.3.0',
    variants: {
      'variant:default': { description: 'Neutral badge with muted styling', since: '0.3.0', usedBy: ['rizomorf'] },
      'variant:success': { description: 'Green success indicator', since: '0.3.0' },
      'variant:warning': { description: 'Amber warning indicator', since: '0.3.0' },
      'variant:error':   { description: 'Red error/critical indicator', since: '0.3.0' },
      'variant:info':    { description: 'Blue informational indicator', since: '0.3.0' },
      'variant:accent':  { description: 'Theme accent color badge', since: '0.3.0', usedBy: ['rizomorf'] },
      'variant:brand':   { description: 'Alias of accent' },
      'variant:gray':    { description: 'Alias of default' },
      'variant:blue':    { description: 'Alias of info' },
      'variant:indigo':  { description: 'Alias of info' },
      'variant:purple':  { description: 'Alias of info' },
      'variant:pink':    { description: 'Alias of error' },
      'variant:orange':  { description: 'Alias of warning' },
      'size:sm':         { description: 'Compact inline badge' },
      'size:md':         { description: 'Standard badge size' },
      'size:lg':         { description: 'Large badge' },
      'size:small':      { description: 'Compact inline badge', deprecated: '0.16.0', since: '0.3.0' },
      'size:medium':     { description: 'Standard badge size', deprecated: '0.16.0', since: '0.3.0' },
    },
    platforms: {
      react:    { path: 'src/components/Badge', status: 'canonical' },
      swiftui:  { status: 'planned' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Enter animation uses the shared eidotter-pop-in keyframe (badge-enter removed, DMNC-1592)' },
      { version: '0.8.0', type: 'changed', description: 'Design-craft animation polish with phosphor enter keyframes' },
      { version: '0.7.0', type: 'changed', description: 'Replace text-primary with cga-amber' },
      { version: '0.5.0', type: 'changed', description: 'Fix text vertical alignment for pixel fonts' },
      { version: '0.3.0', type: 'added', description: 'Initial Badge component for status indicators' },
    ],
  },

  Breadcrumb: {
    origin: 'rizomorf',
    consumers: ['rizomorf'],
    since: '0.3.0',
    originNote: 'Trail navigation with configurable separator and optional back-arrow',
    platforms: {
      react:   { path: 'src/components/Breadcrumb', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.57.0', type: 'changed', description: 'The default name holds the current label' },
      { version: '0.41.0', type: 'changed', description: '16px body floor (text-dos-text-base), tracking 0.1em, no wide-container size override; current page item uses text-dos-text-primary so it is distinguishable from links (DMNC-1579)' },
      { version: '0.39.0', type: 'changed', description: 'Sanitize href via shared isSafeHref — unsafe schemes (javascript:, data:, …) render the label without an anchor' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 2 — Separator, Stat, Breadcrumb, Progress)' },
      { version: '0.9.0',  type: 'changed', description: 'Fix trail links invisible on dark backgrounds' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Breadcrumb — trail array, currentLabel, separator, showBackArrow' },
    ],
  },

  Button: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.2.0',
    variants: {
      'variant:primary':   { description: 'Primary CTA with amber background', since: '0.2.0', usedBy: ['rizomorf'] },
      'variant:secondary': { description: 'Secondary action with border only', since: '0.2.0', usedBy: ['rizomorf'] },
      'variant:tertiary':  { description: 'Lower-emphasis action between secondary and ghost' },
      'variant:destructive': { description: 'Destructive action; honest red under dos-86 (the default, fill #D00000) and the colour themes, amber under Pure Amber (pure-amber, formerly amber-mono)' },
      'variant:ghost':     { description: 'Minimal button with hover reveal', since: '0.2.0', usedBy: ['rizomorf'] },
      'variant:link':      { description: 'Inline link-style button', since: '0.2.0', usedBy: ['rizomorf'] },
      'size:xs':           { description: 'Extra-compact 1.5rem min-height (24px)' },
      'size:sm':           { description: 'Compact 28px min-height' },
      'size:md':           { description: 'Standard 32px min-height' },
      'size:lg':           { description: 'Prominent 40px min-height' },
      'size:xl':           { description: 'Extra-large 44px min-height' },
      'size:small':        { description: 'Compact 1.5rem min-height', deprecated: '0.16.0', since: '0.2.0' },
      'size:medium':       { description: 'Standard 2rem min-height', deprecated: '0.16.0', since: '0.2.0' },
      'size:large':        { description: 'Prominent 2.5rem min-height', deprecated: '0.16.0', since: '0.2.0' },
    },
    platforms: {
      react:    { path: 'src/components/Button', status: 'canonical' },
      swiftui:  { path: 'platforms/swiftui/Sources/EiDotterUI/DOSButton.swift', status: 'planned', note: 'POC with primary variant only — not yet production-ready' },
      spritekit: { status: 'token-only', note: 'A native consumer uses tokens only, no UIKit/SwiftUI button' },
    },
    changelog: [
      { version: '0.56.1', type: 'added', description: 'id, aria-labelledby and aria-describedby in both modes; aria-pressed, aria-expanded, aria-controls and aria-haspopup as a button; aria-current as a link' },
      { version: '0.48.0', type: 'changed', description: 'Hover without glow, text glow or warm-up, 100ms ease-out: primary and destructive invert and thicken the border inward by --eidotter-btn-hover-ring (3px); secondary, ghost and tertiary keep their colours and thicken it by 2px; link gets a 2px underline. Fill and label of primary and destructive swap at once on press. Pressed and focus unchanged' },
      { version: '0.48.0', type: 'added', description: 'Link mode: href, external and linkComponent render an anchor with the button classes; disabled or unsafe links render an aria-disabled span; no href = unchanged markup. ButtonLinkProps and ButtonModeProps exported' },
      { version: '0.41.0', type: 'changed', description: 'Loading indicator uses the shared stepped blink keyframe (blink-loading removed, DMNC-1592)' },
      { version: '0.11.0', type: 'changed', description: 'Convert font-size to rem tokens for WCAG SC 1.4.4' },
      { version: '0.8.0', type: 'changed', description: 'Design-craft animation polish across all variants' },
      { version: '0.7.0', type: 'changed', description: 'Increase font size and weight for readability' },
      { version: '0.6.0', type: 'changed', description: 'Add phosphor warmup/energize keyframes to all variants' },
      { version: '0.5.0', type: 'changed', description: 'Fix secondary label visibility in pressed state' },
      { version: '0.4.0', type: 'changed', description: 'Add CRT phosphor interaction states for primary variant' },
      { version: '0.2.0', type: 'added', description: 'Initial Button with primary/secondary/ghost/link variants' },
      { version: '0.41.0', type: 'changed', description: 'Fix: keyboard focus-visible ring now renders (explicit outline-solid; outline-none had cancelled it under Tailwind v4) (DMNC-1436)' },
    ],
  },

  Card: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.3.0',
    variants: {
      'variant:default':     { description: 'Standard card with subtle border', since: '0.3.0', usedBy: ['rizomorf'] },
      'variant:elevated':    { description: 'Raised card with drop shadow', since: '0.3.0' },
      'variant:bordered':    { description: 'Strong border emphasis', since: '0.3.0' },
      'variant:glow':        { description: 'Phosphor glow border effect', since: '0.4.0', usedBy: ['rizomorf'] },
      'variant:interactive': { description: 'Hover-reactive card for clickable surfaces', since: '0.4.0', usedBy: ['rizomorf'] },
      'variant:minimal':     { description: 'Borderless content container', since: '0.4.0' },
      'variant:callout':     { description: 'Highlighted callout with accent border', since: '0.4.0' },
    },
    platforms: {
      react:   { path: 'src/components/Card', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.48.0', type: 'added', description: 'Link mode: href, external and linkComponent make the whole card one link (one tab stop, focus ring on the link, interactive border on keyboard focus, no underline); unsafe hrefs render the plain card; no href = unchanged markup' },
      { version: '0.41.0', type: 'changed', description: 'Built on DosWindow: the title header becomes the window strip (dark, yellow xs uppercase title with ▸ marker, dim-amber rule; was a brand-dim bar with dark md text) and the footer the window footer (dim-amber rule, no secondary fill); elevated is the plain window frame (brand border + --shadow-drop) instead of the near-black border and 4px offset shadow; glow keeps its glow; props unchanged (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Enter animation uses the shared eidotter-fade-in keyframe (eidotter-card-enter removed, DMNC-1592)' },
      { version: '0.11.0', type: 'changed', description: 'Convert font-size to rem tokens for WCAG SC 1.4.4' },
      { version: '0.8.0', type: 'changed', description: 'Design-craft animation polish with phosphor enter effects' },
      { version: '0.7.0', type: 'changed', description: 'Replace text-primary with cga-amber' },
      { version: '0.4.0', type: 'added', description: 'Add glow, interactive, minimal, callout variants' },
      { version: '0.4.0', type: 'changed', description: 'Add phosphor glow effects and amber dim header background' },
      { version: '0.3.0', type: 'added', description: 'Initial Card with default/elevated/bordered variants' },
    ],
  },

  Checkbox: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    variants: {
      'size:sm': { description: 'Compact 16px checkbox for dense forms', since: '0.16.0' },
      'size:md': { description: 'Standard 20px checkbox', since: '0.3.0' },
    },
    platforms: {
      react:   { path: 'src/components/Checkbox', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.61.0', type: 'changed', description: 'No glow on the mark under amber-paper and dos-86-light' },
      { version: '0.61.0', type: 'added', description: 'slot, so it can be the checkbox of a table row' },
      { version: '0.56.1', type: 'changed', description: 'No glow on the mark under cga-amber' },
      { version: '0.30.0', type: 'changed', description: 'A11y: remediate Phase 1 audit defects + high-contrast glow gaps' },
      { version: '0.19.0', type: 'changed', description: 'Replace hardcoded font-size pixels with V.37 dos tokens' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to React Aria + Tailwind-first (Wave 1); add size:sm variant' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Checkbox — controlled/uncontrolled, indeterminate; BEM CSS implementation' },
    ],
  },

  CommandPrompt: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.3.0',
    originNote: 'DOS command-line input — blinking cursor, configurable prompt string, onCommand callback',
    platforms: {
      react: { path: 'src/components/CommandPrompt', status: 'canonical' },
    },
    changelog: [
      { version: '0.42.0', type: 'changed', description: 'A placeholder (or unfocused value) wider than the input ends in an ellipsis instead of being cut mid-glyph; a consumer min-width wider than the line still clips (DMNC-1612)' },
      { version: '0.30.0', type: 'changed', description: 'A11y keyboard focus fixes' },
      { version: '0.18.0', type: 'changed', description: 'Migrate BEM to Tailwind-first; switch to Flexi IBM VGA font' },
      { version: '0.3.0',  type: 'added',   description: 'Initial CommandPrompt — prompt prop, onCommand, autoFocus, disabled' },
    ],
  },

  Icon: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.13.0',
    originNote: 'Thin wrapper around pixelarticons (MIT), plus our own drawings on the same grid for glyphs it lacks (drawings.tsx)',
    variants: {
      'name:Info':        { description: 'Informational circle-i', since: '0.13.0', usedBy: ['rizomorf'] },
      'name:Warning':     { description: 'Warning triangle', since: '0.13.0', usedBy: ['rizomorf'] },
      'name:Error':       { description: 'Error octagon', since: '0.13.0' },
      'name:Done':        { description: 'Checkmark (shares Check glyph)', since: '0.13.0' },
      'name:Check':       { description: 'Checkmark', since: '0.13.0' },
      'name:Close':       { description: 'Custom pixel-art X mark (no pixelarticons glyph)', since: '0.19.0', usedBy: ['rizomorf'] },
      'name:Chevron Up':  { description: 'Up caret', since: '0.13.0' },
      'name:Chevron Down':{ description: 'Down caret', since: '0.13.0' },
      'name:Chevron Left':{ description: 'Left caret (IconButton prev)', since: '0.41.0' },
      'name:Chevron Right':{ description: 'Right caret (IconButton next)', since: '0.41.0' },
      'name:App':         { description: 'Grid/app launcher', since: '0.13.0' },
      'name:Cancel':      { description: 'Minus glyph — window minimize control', since: '0.13.0' },
      'name:Fullscreen':  { description: 'Expand to fullscreen', since: '0.13.0' },
      'name:Add':         { description: 'Plus / add action', since: '0.13.0' },
      'name:Microphone':  { description: 'Microphone; the base of its variations', since: '0.60.0' },
      'name:Microphone Off': { description: 'The microphone, crossed out', since: '0.60.0' },
      'name:Microphone Recording': { description: 'The microphone with a recording dot (own drawing on the base)', since: '0.60.0' },
      'name:Drum':        { description: 'Drum with sticks', since: '0.60.0' },
      'name:Music Keyboard': { description: 'Keys of a keyboard instrument', since: '0.60.0' },
      'name:Guitar':      { description: 'Acoustic guitar (own drawing)', since: '0.60.0' },
      'name:Violin':      { description: 'Violin with its bow (own drawing)', since: '0.60.0' },
      'name:Trumpet':     { description: 'Trumpet from the side (own drawing)', since: '0.60.0' },
      'name:Bass Clef':   { description: 'Bass clef (own drawing)', since: '0.60.0' },
      'name:Waves':       { description: 'Three rows of waves', since: '0.60.0' },
      'name:More':        { description: 'Three dots, for a menu of actions', since: '0.61.0' },
      'size:L':           { description: 'Large — 56 × 56 px', since: '0.13.0', usedBy: ['rizomorf'] },
      'size:S':           { description: 'Small — 24 × 24 px', since: '0.13.0' },
      'size:XS':          { description: 'Extra small — 16 × 16 px, beside a line of text', since: '0.60.0' },
    },
    platforms: {
      react: { path: 'src/components/Icon', status: 'canonical' },
    },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Icon More (three dots)' },
      { version: '0.60.0', type: 'added', description: 'Ten music and sound icons, size XS (16 px), ICON_NAMES' },
      { version: '0.41.0', type: 'added', description: 'Chevron Left and Chevron Right added (pixelarticons ChevronLeft/ChevronRight) for IconButton prev/next (DMNC-1592)' },
      { version: '0.30.0', type: 'changed', description: 'A11y: fix aria-prohibited-attr on Icon (Phase 1 audit defect)' },
      { version: '0.30.0', type: 'changed', description: 'Icon inherits color from context instead of hardcoding amber' },
      { version: '0.19.0', type: 'added',   description: 'Custom pixel-art X mark for Close (pixelarticons v2 has no standalone X glyph)' },
      { version: '0.18.0', type: 'changed', description: 'Swap @untitledui-pro/icons for pixelarticons (MIT) — license compliance' },
      { version: '0.13.0', type: 'added',   description: 'Initial Icon component — ICON_MAP with 12 public names, size L/S' },
    ],
  },

  Input: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    variants: {
      'variant:default': { description: 'Standard text input with amber focus border', since: '0.3.0' },
      'variant:error':   { description: 'Error state — red border, errorMessage slot', since: '0.3.0' },
    },
    platforms: {
      react:   { path: 'src/components/Input', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Keyboard focus ring: 2px amber outline at 2px offset on focus-visible; amber-mono border.focus equals border.default so the border swap alone was invisible (DMNC-1436)' },
      { version: '0.41.0', type: 'changed', description: 'Label, field, description and error text use text-dos-text-base (16px body floor) instead of 12px/text-base (DMNC-1579)' },
      { version: '0.17.0', type: 'changed', description: 'Migrate to React Aria TextField (Wave 5)' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 4 — Input, Modal, Nav)' },
      { version: '0.9.0',  type: 'changed', description: 'Replace text-primary with cga-amber' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Input — label, description, errorMessage, isRequired' },
    ],
  },
  Lightbox: {
    origin: 'eidotter',
    consumers: ['dmnctech'],
    since: '0.22.0',
    originNote: 'Fullscreen image viewer on the DosDialog shell. Keyboard nav, prev/next, counter, swipe.',
    changelog: [
      { version: '0.42.0', type: 'changed', description: 'A figure taller than the body (portrait image at phone width) scrolls from its top edge: the figure is centred with auto block margins instead of justify-content center; a single-image lightbox renders no prev/next, the [ 1 / 1 ] counter stays (DMNC-1612)' },
      { version: '0.41.0', type: 'changed', description: 'Close and prev/next (md 36px; pixel chevrons replacing the text arrows) are IconButtons; disabled nav opacity 0.5 (was 0.3); keyboard and swipe unchanged (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Rebuilt on DosDialog (size full): gains the title strip (dark, yellow title, dim-amber rule) with the [ n / N ] counter as its title and the Close icon at its end; z-index now --z-index-modal (was 60); panel pops in/out (150ms) (DMNC-1592)' },
    ],
  },
  Modal: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    originNote: 'DOS-styled dialog built on React Aria ModalOverlay/Modal/Dialog — focus trap, Esc to close, backdrop',
    platforms: {
      react:   { path: 'src/components/Modal', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Close control is the shared IconButton (md 36x36, outline at rest, hover invert) in the strip end slot, overhanging the strip padding so the strip height is unchanged; .eidotter-modal__close styles removed (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Rebuilt on DosDialog: CmdPalette chrome (brand border + amber glow), title in the dark strip (yellow, dim-amber rule) with the Close icon at its end, z-index --z-index-modal, panel pops in/out (150ms); additive size and isDismissable props (DMNC-1592)' },
      { version: '0.18.0', type: 'changed', description: 'Normalize event handlers; replace raw <button> with AriaButton for close control' },
      { version: '0.17.0', type: 'changed', description: 'Migrate to React Aria ModalOverlay/Modal/Dialog (Wave 5)' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 4 — Input, Modal, Nav)' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Modal — isOpen, onOpenChange, title, footer slot' },
    ],
  },

  Progress: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    variants: {
      'variant:default': { description: 'Amber progress bar', since: '0.3.0' },
      'variant:success': { description: 'Green completion indicator', since: '0.3.0' },
      'variant:warning': { description: 'Amber warning progress', since: '0.3.0' },
      'variant:error':   { description: 'Red error/failed progress', since: '0.3.0' },
      'size:sm':         { description: 'Compact single-row bar', since: '0.16.0' },
      'size:md':         { description: 'Standard bar height', since: '0.3.0' },
      'size:lg':         { description: 'Tall bar for prominent display', since: '0.16.0' },
      'trackStyle:block':    { description: 'Solid block fill (default)', since: '0.3.0' },
      'trackStyle:bordered': { description: 'Outline bar with fill inside', since: '0.3.0' },
      'trackStyle:gradient': { description: 'Gradient fill for smooth visual', since: '0.3.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react:   { path: 'src/components/Progress', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'sm/md/lg render 16/20/22px via text-dos-text-base/-sm/-md tokens (were 16/16/18px from stock Tailwind sizes) (DMNC-1579)' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 2); deprecate size aliases small/medium/large → sm/md/lg' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Progress — blocks character cells, indeterminate, showLabel, glow prop' },
    ],
  },

  RetroEffects: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.3.0',
    originNote: 'CRT scanline/glow effects — compositor-only, prefers-reduced-motion safe',
    platforms: {
      react:     { path: 'src/components/RetroEffects', status: 'canonical' },
      spritekit: { status: 'planned', note: 'Native consumers use a CRT shader natively; component is React-web-only' },
    },
    changelog: [
      { version: '0.30.0', type: 'added',   description: 'bootOnce — gate CGA turn-on to once per browser tab/session via sessionStorage' },
      { version: '0.28.0', type: 'added',   description: 'boot prop — CGA monitor turn-on sequence on mount (~650ms); onBootComplete callback' },
      { version: '0.18.0', type: 'changed', description: 'Migrate BEM to Tailwind-first' },
      { version: '0.8.0',  type: 'changed', description: 'Align CRT animation values with design-craft spec' },
      { version: '0.3.0',  type: 'added',   description: 'Initial RetroEffects — scanlines, glow, flicker, bloom, intensity, powered' },
    ],
  },
  Select: {
    origin: 'eidotter',
    consumers: [],
    since: '0.36.0',
    originNote: 'DOS-styled dropdown. MVP was a native <select> ported from a private consumer; rebuilt on React Aria Select/ComboBox in DMNC-593 with default/searchable/multi modes',
    variants: {
      'mode:default':    { description: 'Single-select — React Aria Select (button + popover + listbox)', since: '0.38.0' },
      'searchable:true': { description: 'Type-to-filter ComboBox single-select', since: '0.38.0' },
      'multiple:true':   { description: 'Multi-select listbox; value/onChange use string arrays', since: '0.38.0' },
      'variant:default': { description: 'Standard (valid) state' },
      'variant:error':   { description: 'Invalid state — red border + errorMessage slot', since: '0.38.0' },
      'size:sm':         { description: 'Compact trigger (28px min-height)', since: '0.38.0' },
      'size:md':         { description: 'Standard trigger (32px min-height)', since: '0.38.0' },
      'size:lg':         { description: 'Tall trigger (40px min-height)', since: '0.38.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react:   { path: 'src/components/Select', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'group on an option: options stand under headings' },
      { version: '0.41.0', type: 'changed', description: 'Popover enter/exit use the shared eidotter-pop-in/out at 150ms (select-pop-in/out removed, DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Keyboard focus ring: 2px amber outline at 2px offset on the trigger (searchable: when its input has focus-visible) (DMNC-1436)' },
      { version: '0.38.0', type: 'changed', description: 'Rebuild on React Aria (Select/ComboBox/ListBox) with phosphor glow; add searchable + multiple modes, label/description/error chrome, sizes. Backward-compatible value/options/onChange API (DMNC-593)' },
      { version: '0.36.0', type: 'added',   description: 'Initial Select — native <select> MVP ported from a private consumer (DMNC-860)' },
    ],
  },
  Skeleton: {
    origin: 'eidotter',
    consumers: ['dmnctech'],
    variants: { 'variant:text': { description: 'Text rows' }, 'variant:card': { description: 'Card placeholder' }, 'variant:figure': { description: 'Figure/media placeholder' }, 'variant:timeline': { description: 'Timeline placeholder' } },
    originNote: 'DOS/CGA loading placeholder — shade-character rows (\u2591\u2592\u2593) with CRT hum-bar band rolling top\u2192bottom (DMNC-1018)',
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Reduced-motion breathing uses the shared eidotter-breathe keyframe (eidotter-skeleton-breathe removed, DMNC-1592)' },
    ],
  },
  RestingHand: {
    origin: 'eidotter',
    consumers: [],
    since: '0.57.0',
    originNote: 'The resting hand gesture: options for a surface when the mouse lies still on it, on a right click, with the menu key or with a held finger; they fan out up and to the right on tapered arms. Surfaces nest',
    variants: {
      'layout:fan': { description: 'Each option in its own direction, like fingers; a column when there is no room (default)', since: '0.60.0' },
      'layout:column': { description: 'One option under the other on one edge, for long or similar labels', since: '0.60.0' },
    },
    platforms: { react: { path: 'src/components/RestingHand', status: 'canonical' } },
    changelog: [
      { version: '0.62.0', type: 'added', description: 'Opens from YolkNav\'s mini yolk (onOpenChange reason yolk). Opened by a press or a held finger, each option has a slice to touch, out to beyond its button (three in a quarter, five in a half circle); the centre cancels. The option about to be chosen lights up and its arm thickens (DMNC-1873)' },
      { version: '0.60.0', type: 'added', description: 'layout (fan, column); an icon on every option draws round buttons' },
      { version: '0.60.0', type: 'changed', description: 'Stronger arms and outline, from the new defaults of the yolk tokens' },
      { version: '0.59.1', type: 'changed', description: 'The options always grow from the pointer, out of a ring around it (eidotter-resting-hand__ring); the wink is that ring' },
      { version: '0.59.0', type: 'changed', description: 'The options fan out up and to the right, the first one nearest, clear of the menu and the site title (data-resting-hand-clear)' },
      { version: '0.58.1', type: 'changed', description: 'Option labels visible inside AI-marked prose' },
      { version: '0.58.0', type: 'changed', description: 'A plain dot in place of the small yolk, also for the wink; classes eidotter-resting-hand__dot and __dot--wink' },
      { version: '0.57.0', type: 'added', description: 'Initial RestingHand: options (list or function of the place), label, rest, delay, wink, onOpenChange, as' },
    ],
  },
  Tooltip: {
    origin: 'eidotter',
    consumers: [],
    since: '0.60.0',
    originNote: 'A short text about a control, with the key that does the same. TooltipLayer, mounted once, serves every element with data-tip',
    platforms: { react: { path: 'src/components/Tooltip', status: 'canonical' } },
    changelog: [
      { version: '0.60.0', type: 'added', description: 'Initial Tooltip and TooltipLayer: data-tip, data-tip-key; delay, gap, side, staysUnderPointer, keys, maxWidth' },
    ],
  },
  Sprite: {
    origin: 'eidotter',
    consumers: [],
    since: '0.56.0',
    originNote: 'Original 16 by 16 pixel drawings in the style of DOS games (hammer, key, floppy disk, magnifying glass, coin, potion, chest, scroll, hourglass, wanderer, skull, door); colours per theme from color.sprite.*',
    platforms: { react: { path: 'src/components/Sprite', status: 'canonical' } },
    changelog: [
      { version: '0.56.0', type: 'added', description: 'Initial Sprite: name (12 drawings), size, animated, title; SPRITE_NAMES' },
    ],
  },
  Stat: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    originNote: 'Key-value metric display created for tax dashboard — optional trend arrow and TextScramble animation',
    variants: {
      'size:sm':      { description: 'Compact metric for dense dashboards', since: '0.16.0' },
      'size:md':      { description: 'Standard metric display', since: '0.3.0' },
      'size:lg':      { description: 'Hero metric for prominent KPIs', since: '0.16.0' },
      'trend:up':     { description: 'Upward trend indicator (green arrow)', since: '0.3.0' },
      'trend:down':   { description: 'Downward trend indicator (red arrow)', since: '0.3.0' },
      'trend:neutral':{ description: 'No change indicator (muted dash)', since: '0.3.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react:   { path: 'src/components/Stat', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.48.0', type: 'added', description: 'goodDirection (up | down | none) and trendLabels: the colour role plus a visible verdict word ("better" / "worse") show whether the change is good, and screen readers hear one phrase ("up 12%, worse"); trendPhrase, trendVerdict and the types StatGoodDirection, StatTrendLabels, StatVerdict exported. No new props = unchanged markup' },
      { version: '0.41.1', type: 'changed', description: 'The unit can drop under the value in a narrow card (a space before the unit is the break opportunity; was a 4px margin with no break) (DMNC-1610)' },
      { version: '0.41.2', type: 'changed', description: 'scramble: server HTML and first client render show the final value; scramble starts after mount (no hydration mismatch, DMNC-1609)' },
      { version: '0.40.0', type: 'changed', description: 'Add optional unit, note and target slots (additive; existing consumers unchanged)' },
      { version: '0.19.0', type: 'changed', description: 'Replace hardcoded font-size pixels with V.37 dos tokens' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 2); deprecate size aliases; add size:sm/lg' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Stat — label, value, trend, trendValue, scramble prop' },
    ],
  },

  Switch: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    variants: {
      'size:sm':       { description: 'Compact 20px toggle for dense layouts', since: '0.16.0' },
      'size:md':       { description: 'Standard 24px toggle', since: '0.3.0' },
      'type:default':  { description: 'Full-width thumb track', since: '0.3.0' },
      'type:slim':     { description: 'Narrow pill track for inline use', since: '0.3.0' },
    },
    platforms: {
      react:   { path: 'src/components/Switch', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.45.0', type: 'added', description: 'aria-describedby prop (DisplayMenu links row hints with it); label colour is the semantic text-brand role (class eidotter-switch__label), so it re-themes on light and amber-paper (DMNC-1620)' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to React Aria + Tailwind-first (Wave 1); add size:sm variant' },
      { version: '0.9.0',  type: 'changed', description: 'Replace text-primary with cga-amber' },
      { version: '0.8.0',  type: 'changed', description: 'Design-craft animation polish — toggle glow transition' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Switch — controlled/uncontrolled, label, type:default/slim' },
    ],
  },

  FilterBar: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.7.0',
    originNote: 'Multi-select toggle group for faceted filtering — keyboard nav, showAll, per-item color',
    variants: {
      'mode:multi':  { description: 'Multiple filters selectable simultaneously', since: '0.7.0', usedBy: ['rizomorf'] },
      'mode:single': { description: 'Single active filter (radio behavior)', since: '0.7.0' },
      'size:sm':     { description: 'Compact filter chips', since: '0.16.0' },
      'size:md':     { description: 'Standard filter chips', since: '0.7.0', usedBy: ['rizomorf'] },
      'size:lg':     { description: 'Large filter chips for touch targets', since: '0.16.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react: { path: 'src/components/FilterBar', status: 'canonical' },
    },
    changelog: [
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 3); deprecate size aliases' },
      { version: '0.13.0', type: 'changed', description: 'Replace raw <button> with AriaButton for filter chips' },
      { version: '0.7.0',  type: 'added',   description: 'Initial FilterBar — multi/single mode, items array, showAll, keyboard nav' },
    ],
  },

  Tag: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.7.0',
    originNote: 'Interactive labels for tags, categories, and filter chips',
    variants: {
      'variant:default':  { description: 'Standard tag with subtle background', since: '0.7.0', usedBy: ['rizomorf'] },
      'variant:outlined': { description: 'Border-only tag', since: '0.7.0' },
      'variant:filled':   { description: 'Solid background tag', since: '0.7.0', usedBy: ['rizomorf'] },
      'variant:bare':     { description: 'A coloured word with no border, background, padding or min-height', since: '0.48.0' },
      'size:sm':          { description: 'Compact tag for dense layouts' },
      'size:md':          { description: 'Standard tag size' },
      'size:lg':          { description: 'Large tag' },
      'size:small':       { description: 'Compact tag for dense layouts', deprecated: '0.16.0', since: '0.7.0' },
      'size:medium':      { description: 'Standard tag size', deprecated: '0.16.0', since: '0.7.0' },
    },
    platforms: {
      react:   { path: 'src/components/Tag', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.48.0', type: 'added', description: 'Link mode (href, linkComponent; a selected link sets aria-current="page"), dot, variant="bare"; never underlined, also under a page link rule. Without href, dot or bare the markup is unchanged' },
      { version: '0.48.0', type: 'changed', description: 'selected is a fill (the inverted pair; double border in forced colours), on every selected tag; hover and keyboard focus on an interactive or link tag show the same fill with no glow in 100ms (none under reduced motion); a tag resting as a fill inverts the other way on hover; the close control is the right-hand segment of the tag (24px, full height, inverts on hover) instead of an overhanging 36px square. A static tag looks unchanged' },
      { version: '0.41.0', type: 'changed', description: 'Remove control is the shared IconButton (md 36px, bare, pixel X) instead of the [x] text button; accessible name Remove <label> and tab-order rules unchanged (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Enter/dismiss use the shared eidotter-pop-in/out keyframes (tag-enter/exit removed, DMNC-1592)' },
      { version: '0.11.0', type: 'changed', description: 'Convert font-size to rem tokens for WCAG SC 1.4.4' },
      { version: '0.8.0', type: 'changed', description: 'Design-craft animation polish' },
      { version: '0.7.0', type: 'added', description: 'Initial Tag and TagGroup components' },
    ],
  },

  Tabs: {
    origin: 'eidotter',
    consumers: [],
    since: '0.3.0',
    variants: {
      'variant:underline': { description: 'Underline indicator tab bar (default)', since: '0.3.0' },
      'variant:pills':     { description: 'Filled pill tabs', since: '0.3.0' },
      'size:sm':           { description: 'Compact tabs for dense layouts', since: '0.16.0' },
      'size:md':           { description: 'Standard tab height', since: '0.3.0' },
      'size:lg':           { description: 'Large touch-friendly tabs', since: '0.16.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react:   { path: 'src/components/Tabs', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.17.0', type: 'changed', description: 'Migrate to React Aria TabList/Tab/TabPanel (Wave 5)' },
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 3); deprecate size aliases; JS-measured indicator via ResizeObserver' },
      { version: '0.11.0', type: 'changed', description: 'Dynamic text scaling — rem tokens for WCAG SC 1.4.4' },
      { version: '0.9.0',  type: 'changed', description: 'Replace text-primary with cga-amber' },
      { version: '0.3.0',  type: 'added',   description: 'Initial Tabs — tabs array, activeTab, onSelectionChange, animated indicator' },
    ],
  },

  Terminal: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.2.0',
    originNote: 'DOS window frame with px-based bitmap font sizing — legacy BEM, not migrated to Tailwind-first',
    variants: {
      'size:sm':           { description: 'Compact 320px window', since: '0.2.0' },
      'size:md':           { description: 'Standard 480px window', since: '0.2.0', usedBy: ['rizomorf'] },
      'size:lg':           { description: 'Full-width window', since: '0.2.0' },
      'state:active':      { description: 'Focused window with amber title bar', since: '0.2.0', usedBy: ['rizomorf'] },
      'state:inactive':    { description: 'Unfocused window with dimmed title bar', since: '0.2.0' },
      'state:minimized':   { description: 'Collapsed to title bar only', since: '0.2.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react: { path: 'src/components/Terminal', status: 'canonical' },
    },
    changelog: [
      { version: '0.41.3', type: 'changed', description: 'Window root is role=group (named "<title> terminal window"), not role=dialog: it is in-page chrome with no focus trap or aria-modal (DMNC-1611)' },
      { version: '0.30.0', type: 'changed', description: 'A11y keyboard focus fixes for window controls' },
      { version: '0.18.0', type: 'changed', description: 'Migrate BEM to Tailwind-first; switch to Flexi IBM VGA font' },
      { version: '0.14.0', type: 'changed', description: 'Breaking: minimizable/maximizable/closeable default to false — consumers must opt in' },
      { version: '0.13.0', type: 'changed', description: 'Replace raw <button> with AriaButton for window controls' },
      { version: '0.2.0',  type: 'added',   description: 'Initial Terminal — title bar, window controls, resizable, autoFocus, size/state variants' },
    ],
  },

  TimelineNode: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.4.0',
    originNote: 'Timeline markers extracted from a private consumer — sits on the axis line, content-box sizing',
    variants: {
      'shape:circle':        { description: 'Circular node marker (default)', since: '0.4.0', usedBy: ['rizomorf'] },
      'shape:square':        { description: 'Square node marker', since: '0.4.0' },
      'shape:diamond':       { description: 'Diamond (rotated square) node marker', since: '0.4.0' },
      'variant:default':     { description: 'Muted amber node', since: '0.4.0', usedBy: ['rizomorf'] },
      'variant:primary':     { description: 'Full-brightness amber node with phosphor glow', since: '0.4.0' },
      'variant:secondary':   { description: 'Dimmed node for secondary events', since: '0.4.0' },
      'variant:accent':      { description: 'CGA accent color node', since: '0.4.0' },
      'labelPosition:right': { description: 'Label to the right of the node (default)', since: '0.4.0', usedBy: ['rizomorf'] },
      'labelPosition:left':  { description: 'Label to the left of the node', since: '0.4.0' },
      'labelPosition:top':   { description: 'Label above the node', since: '0.4.0' },
      'labelPosition:bottom':{ description: 'Label below the node', since: '0.4.0' },
      'size:sm':             { description: 'Compact 8px node', since: '0.16.0' },
      'size:md':             { description: 'Standard 12px node', since: '0.4.0', usedBy: ['rizomorf'] },
      'size:lg':             { description: 'Large 16px node for emphasis', since: '0.16.0' },
      'size:small': { description: 'Deprecated alias of size:sm', deprecated: '0.16.0' },
      'size:medium': { description: 'Deprecated alias of size:md', deprecated: '0.16.0' },
      'size:large': { description: 'Deprecated alias of size:lg', deprecated: '0.16.0' },
    },
    platforms: {
      react: { path: 'src/components/TimelineNode', status: 'canonical' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Marker enter uses the shared eidotter-pop-in keyframe (eidotter-timeline-node-enter removed, DMNC-1592)' },
      { version: '0.35.0', type: 'changed', description: 'Pin marker box-sizing to content-box so dots stay on the axis line (DMNC-1090)' },
      { version: '0.30.0', type: 'changed', description: 'A11y: high-contrast glow gap remediation' },
      { version: '0.18.0', type: 'changed', description: 'Migrate BEM to Tailwind-first; switch to Flexi IBM VGA font' },
      { version: '0.4.0',  type: 'added',   description: 'Initial TimelineNode — shape, variant, labelPosition, size, isActive, onClick' },
    ],
  },

  InlineExpand: {
    origin: 'rizomorf',
    consumers: ['rizomorf'],
    since: '0.7.0',
    originNote: 'Inline disclosure widget for expanding context within prose — sources with favicon fallback',
    platforms: {
      react: { path: 'src/components/InlineExpand', status: 'canonical' },
    },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Reveal fade uses the shared eidotter-fade-in keyframe (eidotter-inline-expand-fade removed, DMNC-1592)' },
      { version: '0.40.0', type: 'changed', description: 'True inline-flow expanded state — marker-pen wrap, trailing collapse control, inline favicon-only sources; conditional render; data-ai-skip on content + legible trigger inside AI-marked prose (DMNC-1316)' },
      { version: '0.30.0', type: 'changed', description: 'Fix behavioral bugs — double-toggle edge case (DMNC-1063)' },
      { version: '0.18.0', type: 'changed', description: 'Migrate BEM to Tailwind-first' },
      { version: '0.8.0',  type: 'added',   description: 'sources prop — citation links with Google Favicons API fallback' },
      { version: '0.7.0',  type: 'added',   description: 'Initial InlineExpand — expanded, defaultExpanded, onToggle, content slot' },
    ],
  },

  Separator: {
    origin: 'rizomorf',
    consumers: ['rizomorf'],
    since: '0.8.0',
    originNote: 'Horizontal/vertical divider for content separation — ported from rizomorf',
    variants: {
      'orientation:horizontal': { description: 'Full-width horizontal rule (default)', since: '0.8.0', usedBy: ['rizomorf'] },
      'orientation:vertical':   { description: 'Inline vertical divider for flex/grid rows', since: '0.8.0' },
    },
    platforms: {
      react: { path: 'src/components/Separator', status: 'canonical' },
    },
    changelog: [
      { version: '0.16.0', type: 'changed', description: 'Migrate to Tailwind-first (Wave 2)' },
      { version: '0.9.0',  type: 'changed', description: 'Replace text-primary with cga-amber' },
      { version: '0.8.0',  type: 'added',   description: 'Initial Separator — horizontal/vertical orientation, ported from rizomorf' },
    ],
  },

  TimelineContainer: {
    origin: 'eidotter',
    consumers: [],
    since: '0.8.0',
    originNote: 'Multi-zoom timeline with year/month/day/hour views. Supports interactive, static, feed, and master-detail modes.',
    variants: {
      'mode:interactive':    { description: 'Full drill-down with keyboard shortcuts and Ctrl+scroll zoom', since: '0.8.0' },
      'mode:static':         { description: 'Read-only snapshot — no zoom or selection controls', since: '0.8.0' },
      'mode:feed':           { description: 'Paginated vertical list with LOAD MORE — append-safe', since: '0.21.0' },
      'mode:master-detail':  { description: 'Split-pane with list rail + detail panel', since: '0.34.0' },
      'sortOrder:asc':       { description: 'Oldest entries first', since: '0.8.0' },
      'sortOrder:desc':      { description: 'Newest entries first (default)', since: '0.8.0' },
    },
    platforms: {
      react: { path: 'src/components/TimelineContainer', status: 'canonical' },
    },
    changelog: [
      { version: '0.61.3', type: 'changed', description: 'Drill-down also under a controlled zoomLevel (through onZoomChange); from the month level it filters to the chosen month' },
      { version: '0.57.0', type: 'changed', description: 'The default names hold the years of the entries' },
      { version: '0.34.0', type: 'added',   description: 'master-detail layout mode — split-pane list rail + detail panel (DMNC-878)' },
      { version: '0.21.0', type: 'added',   description: 'feed mode — pageSize, onLoadMore, DOS-styled LOAD MORE button' },
      { version: '0.21.0', type: 'added',   description: 'renderEntry prop — pluggable entry renderer with defaultRender() opt-in' },
      { version: '0.9.0',  type: 'changed', description: 'Responsive layout with CSS container queries' },
      { version: '0.8.0',  type: 'added',   description: 'Initial TimelineContainer — year/month/day/hour drill-down, migrated from a private consumer' },
    ],
  },

  TextScramble: {
    origin: 'eidotter',
    consumers: [],
    since: '0.10.0',
    originNote: 'DOS text effect that writes one cell at a time (variants phosphor, typed, count, beam, random); used by Stat (scramble prop) and standalone',
    platforms: {
      react: { path: 'src/components/TextScramble', status: 'canonical' },
    },
    changelog: [
      { version: '0.63.0', type: 'changed', description: 'variant: phosphor (default), typed, count, beam; the earlier random glyphs are variant random. Screen readers get the whole text once while it runs' },
      { version: '0.41.2', type: 'changed', description: 'SSR-safe: server HTML and first client render show the final text; scramble and reduced-motion check run after mount (no hydration mismatch, DMNC-1609)' },
      { version: '0.18.0', type: 'changed', description: 'Migrate BEM to Tailwind-first; adopt cn() and forwardRef' },
      { version: '0.10.0', type: 'added',   description: 'Initial TextScramble — children string, speed, characters, delay; rAF-based reveal' },
    ],
  },

  // Chat components
  ChatMessage:   { origin: 'eidotter', consumers: [], originNote: 'Single chat message with role-based DOS styling and streaming cursor',
    changelog: [{ version: '0.61.0', type: 'added', description: 'below: steps, sources or a button under the text' }] },
  ChatHistory:   { origin: 'eidotter', consumers: [], originNote: 'Scrollable message list with auto-scroll and role="log" accessibility',
    changelog: [{ version: '0.61.0', type: 'added', description: 'emptyLabel' }, { version: '0.61.0', type: 'added', description: 'below on a message entry' }] },
  ChatInput:     { origin: 'eidotter', consumers: [], originNote: 'Multiline DOS-styled textarea with Enter-to-send',
    changelog: [{ version: '0.61.0', type: 'added', description: 'onStop and stopLabel: a stop button while an answer runs' }] },
  ChatContainer: { origin: 'eidotter', consumers: [], originNote: 'Composes ChatHistory + ChatInput into a complete chat interface',
    changelog: [{ version: '0.61.0', type: 'added', description: 'emptyLabel' }, { version: '0.61.0', type: 'added', description: 'onStop and stopLabel; below on a message entry' }] },

  // Layout components
  Header: {
    origin: 'eidotter',
    consumers: [],
    originNote: 'Sticky site header composing branding link + Nav — retro/modern variants; optional context row (category badge row + returnTo pill) for cross-site shells (DMNC-1326)',
    variants: {
      'variant:retro':  { description: 'Retro header with amber phosphor glow on the bottom border' },
      'variant:modern': { description: 'Modern header without phosphor glow' },
      'context:categories': { description: 'Category badge row below the main row — measurable DOM target (stable eidotter-header__categories / __category classes + data-category-key) for the Mark arm-connector (DMNC-1325)', since: '0.39.0' },
      'context:returnTo':   { description: 'Breadcrumb return pill — same-tab via linkComponent by default; reuseTab navigates via window.open(href, "rizomorf-shell") named-tab reuse', since: '0.39.0' },
      'layout:inline':      { description: 'Brand left, nav (+ end) right, one row (default)', since: '0.43.0' },
      'layout:stacked':     { description: 'Brand row on top (end + MENU on its right), desktop nav on its own row below, left-aligned on the brand edge', since: '0.43.0' },
      'brandCollapse:none': { description: 'Icon brands always show the name, wrapping when short of room (default)', since: '0.43.0' },
      'brandCollapse:mark': { description: 'Below 480px of header width (container query) only the icon shows; the name stays the accessible name', since: '0.43.0' },
    },
    changelog: [
      { version: '0.58.0', type: 'changed', description: 'The brand link of the retro header glows on hover and keyboard focus; none in high contrast' },
      { version: '0.48.0', type: 'added', description: '`brand="yolk"`: the brand mark (28px) alone, the name visually hidden as the link\'s accessible name; `brand="none"`: no brand link, for a nav node that carries the home link itself (a Rhizomorph). The default lockup keeps the logo and the visible name; its logo is now the brand mark' },
      { version: '0.48.0', type: 'added', description: '`nav` slot (a navigation node in place of the built-in Nav, desktop row and MENU trigger both; stacked: its own row), `controls` row (under the brand row at every width, wraps), `activeMatch` and `activeCue` passed to Nav, action items in `items` (sign-out as a button); `items` optional. Router recipe (Next.js, react-router) in the Docs description. No new props = unchanged markup, including useId values' },
      { version: '0.48.0', type: 'changed', description: 'The current page in the nav is a filled, inverted label and nav hover inverts (from Nav); brand link, context row and returnTo pill keep their hover' },
      { version: '0.46.0', type: 'changed', description: 'sticky={false} paints no ground (transparent, class eidotter-header--static), so the page ground shows through; sticky headers keep the opaque ground' },
      { version: '0.45.0', type: 'changed', description: 'Brand title never wraps or ellipsizes; on a tight row a lockup/mark brand drops its icon first (name first in the DOM, row-reverse wrap onto a clipped second row), then the end slot clips. Phone gaps (below 480px) 8px with an end slot (DMNC-1619)' },
      { version: '0.43.0', type: 'added', description: '`layout` (inline | stacked), `rule` (false drops the bottom line and its glow), `contained` (true = 1240px column, or a CSS length, with the PageShell gutter, so the brand lines up with a page column) and `brandCollapse` (none | mark) props; all default to the previous rendering' },
      { version: '0.43.0', type: 'changed', description: 'The brand name wraps instead of ellipsizing: the brand link shrinks first (the end slot clips only after the brand reaches its floor of icon + about 8 tracked characters), words break at spaces, a single over-long word breaks mid-word as a last resort; the icon top-aligns beside a two-line name' },
      { version: '0.41.3', type: 'changed', description: 'end slot clips the inline axis only (overflow-x: clip) with a 12px inline bleed, so focus rings and phosphor glows of controls in it are no longer cut; overflow: hidden fallback without clip support (DMNC-1611)' },
      { version: '0.41.3', type: 'changed', description: 'items={[]} renders no nav: no empty <nav> and no MENU trigger below 768px; the brand link gets the house focus ring (2px border-focus outline, 2px offset) in both variants (DMNC-1611)' },
      { version: '0.41.0', type: 'changed', description: 'Mobile Nav panel close is the shared IconButton (md 36x36, outline, hover invert) (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'One portfolio header (DMNC-1584): retro variant now has a 1px dim-amber bottom line with a soft glow under it, brand-amber text (branding + returnTo pill, hover to bright brand amber, no text-shadow), uppercase returnTo pill; brandName without children renders the lockup by default' },
      { version: '0.41.0', type: 'added', description: '`brand` prop (lockup | mark | text, default lockup), `end` trailing slot (rendered once; after the desktop nav / before MENU on mobile), `skipLinkTarget` skip link (WCAG 2.4.1, off by default) (DMNC-1584)' },
      { version: '0.41.0', type: 'changed', description: 'Brand link uses text-dos-text-base (16px body floor) (DMNC-1579)' },
      { version: '0.39.0', type: 'added', description: 'Optional `context` prop — category badge row + returnTo breadcrumb pill with reuseTab named-tab navigation (DMNC-1326)' },
      { version: '0.39.0', type: 'changed', description: 'Sanitize brandHref via shared isSafeHref — unsafe schemes fall back to "/" (nav-item links guarded in Nav)' },
    ],
  },
  Nav: {
    origin: 'eidotter',
    consumers: [],
    originNote: 'DesktopNav + MobileNav (MENU trigger + slide-out panel) — retro/modern variants; composed by Header',
    changelog: [
      { version: '0.48.0', type: 'changed', description: 'The current page is a filled, inverted label (brand ground, on-brand text), as a selected Tag, not an underline; activeCue="underline" keeps the underline; forced colours fall back to the underline. Hover on links, action items and the MENU trigger inverts the same way, 100ms ease-out, no glow, none under reduced motion. Desktop links padded inside an equal negative margin, so the row does not move. Markup unchanged' },
      { version: '0.48.0', type: 'added', description: 'activeMatch ("exact" default | "prefix": a section stays marked on its detail pages, longest match only), action items ({ label, onAction } render a button with the link look), NavItem.children (type only), activeCue; NavEntry, NavActionItem and resolveActiveHref exported. items is typed NavEntry[]' },
      { version: '0.42.0', type: 'changed', description: 'linkComponent is typed NavLinkComponent (ComponentType or ExoticComponent of NavLinkProps), so next/link is accepted directly under @types/react 18 and 19; NavLinkProps and NavLinkComponent exported (DMNC-1612)' },
      { version: '0.41.0', type: 'changed', description: 'Retro variant: desktop links, mobile panel links and the MENU trigger in brand amber with bright-brand-amber hover (no glow on the trigger); desktop and panel link labels render uppercase DOS. Modern variant unchanged (DMNC-1584)' },
    ],
  },
  Footer: {
    origin: 'eidotter',
    consumers: [],
    originNote: 'DOS-themed footer with default legal links (Impressum + Datenschutz) for German compliance',
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Root text 14px (text-sm) to text-dos-text-base (16px body floor); copyright and legal links inherit (DMNC-1579)' },
      { version: '0.39.0', type: 'changed', description: 'Sanitize link hrefs via shared isSafeHref — unsafe schemes (javascript:, data:, …) render the label without an anchor' },
    ],
  },

  // Imported from April 2026 design handoff (v0.20.0)
  InlineLink: {
    origin: 'rizomorf',
    consumers: ['rizomorf'],
    since: '0.20.0',
    originNote: 'In-flow navigational anchor — dotted amber underline, phosphor-invert hover, trailing `▸` / `↗`. Distinct from InlineExpand (destination vs disclosure). Closes rizomorf parity gap #03.',
    platforms: { react: { path: 'src/components/InlineLink', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'changed', description: 'In AI-marked text the label stays visible on hover and focus, and the arrow shows in Safari' },
      { version: '0.39.0', type: 'changed', description: 'sanitizeHref now delegates to the shared isSafeHref util (extraSchemes tel/ftp/sms); behavior unchanged' },
      { version: '0.20.0', type: 'added', description: 'Initial InlineLink — internal + external variants, tabnabbing guard when consumer passes target="_blank"' },
    ],
  },
  DosFigure: {
    origin: 'eidotter',
    consumers: ['rizomorf'],
    since: '0.20.0',
    originNote: 'Demoscene-style painted-screen placeholder (Sierra / LucasArts title-card aesthetic). Amber chrome, 6s scanline sweep, optional annotation pins. Closes rizomorf parity gap #02.',
    platforms: { react: { path: 'src/components/DosFigure', status: 'canonical' } },
    changelog: [
      { version: '0.41.0', type: 'changed', description: 'Built on DosWindow: the amber-filled title bar becomes the dark window strip (yellow title, ▸ marker, dim-amber rule); brand border and drop shadow move from the frame to the window; scanline, flicker, pins and resolution tag unchanged (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Pin pulse uses the shared eidotter-breathe keyframe with --eidotter-breathe-min: 0.5 (dos-figure-pin-pulse removed, DMNC-1592)' },
      { version: '0.20.0', type: 'added', description: 'Initial DosFigure — scanline sweep, phosphor flicker, pin pulse; all animations compositor-only and reduced-motion safe' },
    ],
  },
  DosDialog: {
    origin: 'eidotter',
    consumers: [],
    since: '0.41.0',
    originNote: 'The one overlay shell: CmdPalette chrome (brand border, amber glow, square corners, blurred scrim) plus a dark title strip (yellow title, dim-amber rule). React Aria ModalOverlay/Modal/Dialog. Modal, Lightbox and CmdPalette are built on it (DMNC-1592).',
    variants: {
      'placement:center': { description: 'Vertically centred (default)', since: '0.41.0' },
      'placement:top':    { description: 'About 18vh top anchor (CmdPalette)', since: '0.41.0' },
      'size:sm':          { description: '24rem', since: '0.41.0' },
      'size:md':          { description: '30rem, default (Modal historical 480px)', since: '0.41.0' },
      'size:lg':          { description: '40rem (CmdPalette historical 640px)', since: '0.41.0' },
      'size:full':        { description: 'Viewport width minus 2x spacing-4 (Lightbox)', since: '0.41.0' },
      'inline:false':     { description: 'Modal overlay: React Aria ModalOverlay, portal, scrim, focus trap (default)', since: '0.41.0' },
      'inline:true':      { description: 'Same chrome in document flow: no overlay, portal or focus trap; role=group, no aria-modal (docs, static previews)', since: '0.41.1' },
    },
    platforms: { react: { path: 'src/components/DosDialog', status: 'canonical' } },
    changelog: [
      { version: '0.41.3', type: 'added', description: 'head.headingLevel (2-6, default 2) sets the title heading level in modal and inline mode, e.g. an inline preview under a card h3; ignored on a decorative head (DMNC-1611)' },
      { version: '0.41.1', type: 'added', description: 'inline prop: renders the same frame, strip, head, body, footer and end control in place without ModalOverlay, portal or focus trap, as a role=group with no aria-modal; server HTML carries the chrome (DMNC-1605)' },
      { version: '0.41.1', type: 'changed', description: 'Last end IconButton docks flush in the frame corner (0px top, 0px right, was 0px top, 4px right), the same rule as DosWindow controls (DMNC-1605)' },
      { version: '0.41.0', type: 'added', description: 'Initial DosDialog: open/onOpenChange, placement, size, head strip (title/end/marker/decorative or ReactNode), footer, isDismissable, pop-in/out panel (150ms) over a fading scrim, reduced-motion bypass' },
    ],
  },
  IconButton: {
    origin: 'eidotter',
    consumers: [],
    since: '0.41.0',
    originNote: 'The one icon-only control: a pixel Icon glyph in a thin square outline, hover inverts (amber fill, dark glyph), 2px border-focus outline. React Aria Button. Every close, prev/next and window control uses it (DMNC-1592).',
    variants: {
      'size:md':          { description: '36x36 hit area, 20px glyph (default)', since: '0.41.0' },
      'size:window':      { description: '28x28, 16px glyph, for dense chrome (no built-in adopter)', since: '0.41.0' },
      'variant:outline':  { description: '1px border-default outline at rest (default)', since: '0.41.0' },
      'variant:bare':     { description: 'No resting outline (Tag remove)', since: '0.41.0' },
      'size:touch':       { description: '44x44 touch target, 24px glyph, for stage and kiosk shells', since: '0.42.0' },
      'tone:accent':      { description: 'text-accent glyph, amber hover invert (default)', since: '0.42.0' },
      'tone:inherit':     { description: 'Glyph, outline and focus ring take the surrounding currentColor; hover tints with it, for coloured bars', since: '0.42.0' },
    },
    platforms: { react: { path: 'src/components/IconButton', status: 'canonical' } },
    changelog: [
      { version: '0.42.0', type: 'added', description: 'size touch (44x44, 24px glyph) and tone prop: accent (default, unchanged) or inherit (currentColor glyph, outline and focus ring; hover tints with currentColor) for coloured bars (DMNC-1612)' },
      { version: '0.41.0', type: 'added', description: 'Initial IconButton: icon, required label (aria-label), size md/window, variant outline/bare, isDisabled, onPress, excludeFromTabOrder; adopted by Modal, Lightbox, Notification, Alert, Tag and Nav (DMNC-1592)' },
    ],
  },
  HeaderButton: {
    origin: 'eidotter',
    consumers: [],
    since: '0.46.0',
    originNote: 'The one control shape for the Header end slot: a 36px outlined box (32px on phones) with an optional pixel glyph, text and chevron; hover and an open panel invert to the brand fill. DisplayMenu\'s trigger and a ⌘K launcher are both HeaderButtons, so header controls always match. React Aria Button.',
    variants: {
      'labelDisplay:label':      { description: 'Glyph and text always (default)', since: '0.46.0' },
      'labelDisplay:responsive': { description: 'Glyph only below 640px (a text-only button keeps its text)', since: '0.46.0' },
      'labelDisplay:icon':       { description: 'Always glyph only, square', since: '0.46.0' },
    },
    platforms: { react: { path: 'src/components/HeaderButton', status: 'canonical' } },
    changelog: [
      { version: '0.46.0', type: 'added', description: 'Initial HeaderButton: icon, children, aria-label (defaults to string text), labelDisplay, chevron, className, plus React Aria Button props (onPress, isDisabled); stable classes eidotter-header-button, __icon, __label, __chevron' },
    ],
  },
  DisplayMenu: {
    origin: 'eidotter',
    consumers: [],
    since: '0.45.0',
    originNote: 'One header control for display options (DMNC-1619): a trigger (pixel monitor glyph, label, chevron; icon only below 640px) opens a non-modal React Aria popover (a labelled group, DMNC-1629) with one row per option, each an eidotter Switch. Replaces switches side by side in Header end slots; consumers own the state. Rows come from displayMenuItems: DOS, LIGHT and, on a site that passes dosPure (DMNC-1643), PURE (DOS on and LIGHT off only; hidden, never disabled).',
    variants: {
      'labelDisplay:responsive': { description: 'Icon only below 640px, icon + label above (default)', since: '0.45.0' },
      'labelDisplay:icon':       { description: 'Always icon only (36px square)', since: '0.45.0' },
      'labelDisplay:label':      { description: 'Always icon + label + chevron', since: '0.45.0' },
    },
    platforms: { react: { path: 'src/components/DisplayMenu', status: 'canonical' } },
    changelog: [
      { version: '0.46.1', type: 'changed', description: 'Non-modal panel (DMNC-1629): no scroll lock, scrim or aria-hiding of the page; Escape, outside press, the trigger, Tab out and page scroll close it, focus returns to the trigger; the panel is a labelled role=group, not a dialog' },
      { version: '0.46.0', type: 'changed', description: 'Trigger is a HeaderButton (same geometry, states and phone size as every header control); trigger styles moved to HeaderButton.css, the eidotter-display-menu class stays on the trigger' },
      { version: '0.45.1', type: 'changed', description: 'Opening the panel focuses the first enabled switch, so Space toggles it without a Tab' },
      { version: '0.45.0', type: 'added', description: 'Initial DisplayMenu: items ({ id, label, checked, onChange, disabled, hint }), label, labelDisplay, placement, className; stable classes eidotter-display-menu, __popover, __panel, __row, __switch, __hint (DMNC-1619)' },
    ],
  },
  DosWindow: {
    origin: 'eidotter',
    consumers: [],
    since: '0.41.0',
    originNote: 'In-page window chrome: the DosDialog strip (dark, uppercase xs title, ▸ marker, dim-amber rule) on a brand border with --shadow-drop, no glow or backdrop. Server-safe; consumer-supplied IconButton controls. DosFigure and Card are built on it (DMNC-1592).',
    variants: {
      'active:true':  { description: 'Active window: strip title in the active colour (default)', since: '0.41.0' },
      'active:false': { description: 'Inactive window: strip title text-muted', since: '0.41.0' },
    },
    platforms: { react: { path: 'src/components/DosWindow', status: 'canonical' } },
    changelog: [
      { version: '0.41.1', type: 'changed', description: 'Last control IconButton docks flush in the frame corner (0px top, 0px right, was 0px top, 4px right); the inline-end overhang moved from the controls container to the last IconButton, so non-IconButton controls keep the strip padding (DMNC-1605)' },
      { version: '0.41.0', type: 'added', description: 'Initial DosWindow: title, marker, active, controls, footer, className; stable classes eidotter-window, __strip, __title, __controls, __body, __footer (DMNC-1592)' },
    ],
  },
  Bench: {
    origin: 'eidotter',
    consumers: [],
    since: '0.43.0',
    originNote: 'Compare unit on DosWindow: title strip (heading after the ▸ marker) with wrapping status chips and an optional note, then before | after panes split by a 1px gap the grid background paints (no divider elements). Pane label row + keyboard-scrollable frame (max 640px, phone frame 390px); stacks below 760px of bench width (container query). From the review-page template (page-template-review-bench).',
    platforms: { react: { path: 'src/components/Bench', status: 'canonical' } },
    changelog: [
      { version: '0.43.0', type: 'added', description: 'Initial Bench: title, headingLevel, chips, note, panes ({ label, content, tone, frame, frameLabel }), maxHeight; stable classes eidotter-bench, __panes, __pane, __label, __frame, __note' },
    ],
  },
  PageShell: {
    origin: 'eidotter',
    consumers: [],
    since: '0.43.0',
    originNote: 'The "one block" page layout: one centred column (1240px default) with a max(16px, safe-area) gutter, 24/64px block padding, header/intro/sections/footer on one left edge with a 40px gap and no dividers. Structured intro (eyebrow, h1, lead, meta, TOC chips). PageSection (h2 in the display face, accent, no rule; 16px gap) ships alongside. Server-safe.',
    variants: {
      'contentAs:main': { description: 'Content is the page main landmark (default)', since: '0.43.0' },
      'contentAs:div':  { description: 'Content is a div, for app layouts that already render <main>', since: '0.43.0' },
    },
    platforms: { react: { path: 'src/components/PageShell', status: 'canonical' } },
    changelog: [
      { version: '0.48.0', type: 'changed', description: 'No width cap by default: the column runs the whole width (was 1200px); text keeps the 45rem measure. maxWidth caps it on request ("text" = 45rem, or any CSS length). Markup unchanged' },
      { version: '0.48.0', type: 'added', description: 'chrome="none" (no header or footer, fills the viewport: sign-in, perform, error pages) and chromeWidth="full" (header and footer in full-width bands; a Header in the band follows the gutter and maxWidth without contained)' },
      { version: '0.43.0', type: 'added', description: 'Initial PageShell (header, intro, footer, maxWidth, contentAs, contentId) and PageSection (title, headingLevel, id); a Header in the header slot drops its inline padding so its brand sits on the column edge' },
    ],
  },
  Notification: {
    origin: 'eidotter',
    consumers: [],
    since: '0.17.0',
    originNote: 'Toast: five colour types, featured icon in a dotted ring, layered amber glow, auto-dismiss. Purely presentational; consumers own positioning.',
    changelog: [
      { version: '0.49.0', type: 'added', description: 'NotificationHost and notify() (DMNC-1725): a host mounted once that renders a queue into NotificationStack, raised from anywhere with notify({ title, message, type }); dismissNotification, clearNotifications, createNotificationStore, DEFAULT_NOTIFY_DURATION_MS; max (default 3) with later notices waiting; errors and notices with an action stay; host timers pause on hover and focus; host labels (close, dismiss, icon). Notification gains pausable, closeLabel and iconLabel (defaults keep the 0.48 markup and timer)' },
      { version: '0.48.0', type: 'added', description: 'action (one Button, runs once), persist (default true with an action; a timer is at least 15 s and pauses on hover and focus, never firing while the action has focus), dismissLabel, confirmation, and a minimal NotificationStack landmark; MIN_ACTION_TIMEOUT_MS and CONFIRMATION_TIMEOUT_MS exported. Without an action the markup and timer are unchanged' },
      { version: '0.41.0', type: 'changed', description: 'Close control is the shared IconButton (md 36x36, pixel X, outline at rest, hover invert); .eidotter-notification__close reduced to placement (DMNC-1592)' },
      { version: '0.41.0', type: 'changed', description: 'Square corners (4px radius removed from container and image; close button unchanged); enter/exit use the shared eidotter-pop-in/out keyframes (DMNC-1592)' },
    ],
  },
  CmdPalette: {
    origin: 'eidotter',
    consumers: [],
    since: '0.20.0',
    originNote: '⌘K / Ctrl+K command palette overlay. Built on React Aria ModalOverlay/Modal/Dialog (same primitives as Modal). Generic items + scored search + keyboard navigation.',
    platforms: { react: { path: 'src/components/CmdPalette', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'grouped puts items under headings drawn from type; recent shows the items used last on top' },
      { version: '0.42.0', type: 'changed', description: 'Row label keeps every character (label text in eidotter-cmdpal__item-text); the hint shrinks first and truncates with an ellipsis; default footer wraps between key hints, never inside ESC CLOSE; narrow rules are a container query on the palette (DMNC-1612)' },
      { version: '0.41.0', type: 'changed', description: 'Rebuilt on DosDialog (top placement, lg width, decorative strip); the JUMP TO head loses its amber fill (dark strip, yellow text); placeholder and row hints use text-muted, the selected row label and hint text-brand; the panel pops in/out (150ms) instead of the 8px drop; own cmdpal-enter/exit and backdrop keyframes removed (DMNC-1592)' },
      { version: '0.20.0', type: 'added', description: 'Initial CmdPalette — generic items with keywords, mod+k global hotkey, custom renderItem, useId() per-instance DOM ids, selected-clamp on items mutation' },
      { version: '0.41.0', type: 'changed', description: 'Fix: search input shows the 2px focus-visible ring instead of only a faint background tint (DMNC-1436)' },
    ],
  },

  // Ported from a private habit app (DMNC-1040)
  ProgressRing: {
    origin: 'eidotter',
    consumers: [],
    since: '0.37.0',
    originNote: '16-segment quantized progress ring (SVG). Powers the hold-to-complete feedback ring.',
    platforms: { react: { path: 'src/components/ProgressRing', status: 'canonical' } },
    changelog: [
      { version: '0.40.0', type: 'changed', description: 'Add additive decorative prop (aria-hidden, no progressbar role) so Gauge owns meter semantics' },
      { version: '0.37.0', type: 'added', description: 'Initial ProgressRing — discrete quantized segment arcs, phosphor glow, centre label, currentColor theming' },
    ],
  },
  CalendarHeatmap: {
    origin: 'eidotter',
    consumers: [],
    since: '0.37.0',
    originNote: 'Block-character month calendar heatmap (█ ░ · ▒). Domain-agnostic — takes a date→status map, not a domain object.',
    variants: {
      'size:sm': { description: 'Compact heatmap cells' },
      'size:md': { description: 'Standard heatmap cells' },
      'size:lg': { description: 'Large heatmap cells' },
    },
    platforms: { react: { path: 'src/components/CalendarHeatmap', status: 'canonical' } },
    changelog: [
      { version: '0.37.0', type: 'added', description: 'Initial CalendarHeatmap — UTC date maths, Monday/Sunday week start, legend, successColor override, glyph overrides' },
    ],
  },
  HoldToComplete: {
    origin: 'eidotter',
    consumers: [],
    since: '0.37.0',
    originNote: 'Press-and-hold-to-complete interaction with ProgressRing feedback. Pointer + keyboard, reduced-motion aware.',
    platforms: { react: { path: 'src/components/HoldToComplete', status: 'canonical' } },
    changelog: [
      { version: '0.37.0', type: 'added', description: 'Initial HoldToComplete — rAF hold animation with accelerating ease, onHoldProgress hook, Enter/Space to complete' },
    ],
  },
  Mark: {
    origin: 'rizomorf',
    consumers: ['rizomorf'],
    since: '0.39.0',
    originNote: 'Animated eiDotter mark: the brand mark (the egg yolk, Yolk at rest) breathing, with runtime-measured quadratic-bezier arm connectors to Header nav badges (DMNC-1325; Header badge row: DMNC-1326).',
    variants: {
      'morph:true':  { description: 'Breath loop (scale 1 to 1.045 + glow swell, 4.3s ease-in-out), disabled under prefers-reduced-motion. Was the border-radius morph until 0.41.0', since: '0.39.0' },
      'morph:false': { description: 'Still mark, identical to <Logo>', since: '0.39.0' },
      'glow:true':   { description: '5px amber drop-shadow glow, removed under prefers-contrast: high', since: '0.41.0' },
      'glow:false':  { description: 'No glow', since: '0.41.0' },
    },
    platforms: { react: { path: 'src/components/Brand', status: 'canonical' } },
    changelog: [
      { version: '0.48.0', type: 'changed', description: 'Draws the new brand mark, the egg yolk (Yolk at rest), instead of the pixel ring; keeps the breath (CSS scale), glow, label and arms (now leaving from the yolk\'s edge); keyline for light grounds (automatic under the light themes, `false` opts out)' },
      { version: '0.41.0', type: 'changed', description: 'Renders the Logo SVG geometry (pixel ring + lit yolk) instead of the CSS border-radius blob (DMNC-1586). morph now drives the breath animation (alias kept); new glow prop (5px, default true). Root class eidotter-mark unchanged; arms now start on the ring\'s outer edge (computeArmPaths startRadius option, additive)' },
      { version: '0.39.0', type: 'added', description: 'Initial Mark — soft-radial egg-yolk fill + CSS border-radius morph + SVG arm connectors with alternating control-point offsets' },
    ],
  },
  Logo: {
    origin: 'eidotter',
    consumers: [],
    since: '0.20.1',
    originNote: 'The eiDotter logo: the brand mark (the egg yolk, Yolk at rest). Static counterpart of Mark; the same drawing is the source of public/favicon.svg and the files in public/brand. Until 0.47 it was the Foundation Logomark (a pixel-dotted ring round a lit yolk).',
    variants: {
      'glow:true':  { description: '5px amber drop-shadow glow (was 6px until 0.41.0)', since: '0.20.1' },
      'glow:false': { description: 'No glow (print, email)', since: '0.20.1' },
    },
    platforms: { react: { path: 'src/components/Brand', status: 'canonical' } },
    changelog: [
      { version: '0.48.0', type: 'changed', description: 'Draws the new brand mark, the egg yolk (Yolk at rest), at `size`, with three optical sizes (small under 28px, medium to 55px, full from 56px); same props and accessible name; keyline for light grounds (automatic under the light themes, `false` opts out). eidotter/favicon.svg is the same drawing' },
      { version: '0.41.0', type: 'changed', description: 'Lit yolk (radial #FFD97A/#FFB000/#B87C00 gradient) replaces the flat amber yolk, two pixel highlights + white specular; glow 6px to 5px. Geometry extracted to the shared LogoGeometry so Logo, Mark and the favicon are one drawing (DMNC-1586)' },
      { version: '0.27.1', type: 'changed', description: 'Foundation Logomark: pixel-dotted ring + yolk + halo replaces the V2 yolk (DMNC-1031)' },
      { version: '0.20.1', type: 'added', description: 'Initial Logo (V2 yolk), with Wordmark and BrandLockup' },
    ],
  },
  Connector: {
    origin: 'eidotter',
    consumers: [],
    since: '0.39.0',
    originNote: 'Organic tapered-ribbon SVG overlay (DMNC-1388) — filled variable-width paths from a source node (the Mark) to N anchors, amber→category gradient, stop-at-edge attach, ResizeObserver/MutationObserver re-flow + rAF idle sway (reduced-motion safe). Decorative/aria-hidden; content lives in the DOM underneath.',
    variants: {
      'weight:delicate': { description: 'Thin near-straight product-chrome thread (default)', since: '0.39.0' },
      'weight:medium':   { description: 'Bolder ribbon for large surfaces', since: '0.39.0' },
    },
    platforms: { react: { path: 'src/components/Connector', status: 'canonical' } },
    changelog: [
      { version: '0.39.0', type: 'added', description: 'Initial Connector — tapered filled-path ribbons, per-target amber→category gradient, attach-at-edge geometry, idle sway' },
      { version: '0.63.1', type: 'deprecated', description: 'Deprecated: every site uses the whole menu (YolkNav or Rhizomorph, fed by a SiteMenu), not arms alone. Removed in a later minor.' },
    ],
  },
  TimelineFeed: {
    origin: 'eidotter',
    consumers: [],
    since: '0.39.0',
    originNote: 'Dense product-grade feed (the "J" layout) — category dot · date · title · outlined kind-tag rows threaded by a thin amber spine, with a category chip row that culls the list. Shares the TimelineEntryData model with TimelineContainer.',
    platforms: { react: { path: 'src/components/TimelineFeed', status: 'canonical' } },
    changelog: [
      { version: '0.39.0', type: 'added', description: 'Initial TimelineFeed — dense category-dotted rows, amber-mono, controllable category filter' },
    ],
  },
  TimelinePage: {
    origin: 'eidotter',
    consumers: [],
    since: '0.39.0',
    originNote: 'Bret-Victor-style blog timeline (the "K2" layout) — year-grouped, amber-only spine + dots, neutral dates, big titles + description, right-hand hover preview panel, optional Mark brand slot + category filter. Shares the TimelineEntryData model with TimelineContainer.',
    platforms: { react: { path: 'src/components/TimelinePage', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'headingLevel and emptyLabel' },
      { version: '0.39.0', type: 'added', description: 'Initial TimelinePage — grouped blog timeline with hover-preview panel and category filter' },
    ],
  },

  Gauge: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Ring gauge for one metabolic value. Carries the SCUM metabolism-screen dial pattern (value, target, provenance) as used in diabetes apps. Figma: Web DS / Health.',
    variants: {
      'size:sm': { description: 'Compact gauge', since: '0.40.0' },
      'size:md': { description: 'Standard gauge', since: '0.40.0' },
      'size:lg': { description: 'Hero gauge', since: '0.40.0' },
      'tone:neutral': { description: 'Unfilled/neutral reading with no judgement', since: '0.40.0' },
      'tone:info': { description: 'Informational reading (solid fill)', since: '0.40.0' },
      'tone:success': { description: 'In-target reading (dither fill)', since: '0.40.0' },
      'tone:warning': { description: 'Needs attention (hatch fill)', since: '0.40.0' },
      'tone:critical': { description: 'Out-of-range reading (dotted fill)', since: '0.40.0' },
      'status:ok': { description: 'Live value rendered normally', since: '0.40.0' },
      'status:loading': { description: 'Value is being fetched', since: '0.40.0' },
      'status:empty': { description: 'No data available', since: '0.40.0' },
      'status:stale': { description: 'Value is older than expected', since: '0.40.0' },
      'status:unknown': { description: 'Value could not be determined', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/Gauge', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.61.0', type: 'changed', description: 'The number stands in the middle of the ring; secondary is under the ring at every size' },
      { version: '0.40.0', type: 'added', description: 'Initial Gauge (health metabolism family)' },
      { version: '0.41.0', type: 'changed', description: 'Centre text inset by the ring thickness so it stays in the hole; md secondary drops its unit onto a second line, sm secondary sits under the ring; full label stays when no shortLabel (data-has-short); value keeps its accent colour (DMNC-1573)' },
    ],
  },

  Meter: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Single labelled meter bar with tick and tone/pattern pairing. Carries the SCUM stat-bar pattern (food, water, energy) for diabetes values such as carbs on board. Figma: Web DS / Health.',
    variants: {
      'orientation:vertical': { description: 'Vertical bar with label beneath', since: '0.40.0' },
      'orientation:horizontal': { description: 'Horizontal bar with label alongside', since: '0.40.0' },
      'size:xs': { description: 'Extra-compact meter', since: '0.40.0' },
      'size:sm': { description: 'Compact meter', since: '0.40.0' },
      'size:md': { description: 'Standard meter', since: '0.40.0' },
      'tone:neutral': { description: 'Unfilled/neutral reading with no judgement', since: '0.40.0' },
      'tone:info': { description: 'Informational reading (solid fill)', since: '0.40.0' },
      'tone:success': { description: 'In-target reading (dither fill)', since: '0.40.0' },
      'tone:warning': { description: 'Needs attention (hatch fill)', since: '0.40.0' },
      'tone:critical': { description: 'Out-of-range reading (dotted fill)', since: '0.40.0' },
      'pattern:solid': { description: 'Solid fill', since: '0.40.0' },
      'pattern:dither': { description: 'Dither fill', since: '0.40.0' },
      'pattern:hatch': { description: 'Hatch fill', since: '0.40.0' },
      'pattern:dotted': { description: 'Dotted fill', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/Meter', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.40.0', type: 'added', description: 'Initial Meter (health metabolism family)' },
      { version: '0.41.0', type: 'changed', description: 'Vertical meters size to their reading in a MeterGroup row (container moved to the caption), readout no longer wraps, the unit stacks under the number in a narrow group; full label stays when no shortLabel (data-has-short) (DMNC-1573)' },
    ],
  },

  MeterGroup: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Layout wrapper for several Meters. Carries the SCUM metabolism-screen stat cluster pattern. Figma: Web DS / Health.',
    variants: {
      'layout:row': { description: 'Meters in a single row', since: '0.40.0' },
      'layout:grid': { description: 'Meters in a wrapping grid', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/Meter', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.40.0', type: 'added', description: 'Initial MeterGroup (health metabolism family)' },
      { version: '0.41.0', type: 'changed', description: 'Row layout wraps instead of overflowing (the old 30rem wrap rule targeted its own container and never applied) (DMNC-1573)' },
    ],
  },

  RangeBar: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Banded range bar showing where a value sits against target segments, as in diabetes time-in-range displays. Carries the SCUM condition-bar pattern. Figma: Web DS / Health.',
    variants: {
      'orientation:vertical': { description: 'Vertical track', since: '0.40.0' },
      'orientation:horizontal': { description: 'Horizontal track', since: '0.40.0' },
      'size:sm': { description: 'Compact track', since: '0.40.0' },
      'size:md': { description: 'Standard track', since: '0.40.0' },
      'size:lg': { description: 'Large track', since: '0.40.0' },
      'tone:neutral': { description: 'Unfilled/neutral reading with no judgement', since: '0.40.0' },
      'tone:info': { description: 'Informational reading (solid fill)', since: '0.40.0' },
      'tone:success': { description: 'In-target reading (dither fill)', since: '0.40.0' },
      'tone:warning': { description: 'Needs attention (hatch fill)', since: '0.40.0' },
      'tone:critical': { description: 'Out-of-range reading (dotted fill)', since: '0.40.0' },
      'pattern:none': { description: 'No fill pattern', since: '0.40.0' },
      'pattern:solid': { description: 'Solid fill', since: '0.40.0' },
      'pattern:dither': { description: 'Dither fill', since: '0.40.0' },
      'pattern:hatch': { description: 'Hatch fill', since: '0.40.0' },
      'pattern:dotted': { description: 'Dotted fill', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/RangeBar', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.40.0', type: 'added', description: 'Initial RangeBar (health metabolism family)' },
      { version: '0.41.1', type: 'changed', description: 'Vertical legend wraps under the bar in a narrow container; legend names wrap instead of truncating and a bound moves to the next line whole; percent and target label separated by a gap and a space; lane and legend text print black on white (DMNC-1610)' },
      { version: '0.42.0', type: 'changed', description: 'Legend name wins width: name and the percent/duration group share a wrapping line, so percent and duration move under the name (right-aligned) before the name wraps, and a word breaks only when it alone is wider than the row; no empty duration cell; eidotter-range-bar__text, __meta and __duration hooks (DMNC-1612)' },
    ],
  },

  SeriesBars: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Bar series for per-period values such as daily carbs or time-in-range, as in diabetes reports. Carries the SCUM history-chart pattern. Figma: Web DS / Health.',
    variants: {
      'size:sm': { description: 'Short plot', since: '0.40.0' },
      'size:md': { description: 'Standard plot', since: '0.40.0' },
      'size:lg': { description: 'Tall plot', since: '0.40.0' },
      'tone:neutral': { description: 'Unfilled/neutral reading with no judgement', since: '0.40.0' },
      'tone:info': { description: 'Informational reading (solid fill)', since: '0.40.0' },
      'tone:success': { description: 'In-target reading (dither fill)', since: '0.40.0' },
      'tone:warning': { description: 'Needs attention (hatch fill)', since: '0.40.0' },
      'tone:critical': { description: 'Out-of-range reading (dotted fill)', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/SeriesBars', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.40.0', type: 'added', description: 'Initial SeriesBars (health metabolism family)' },
      { version: '0.41.0', type: 'changed', description: 'Goal label moved into a reserved band above the plot so it never paints over a bar (DMNC-1573)' },
      { version: '0.41.1', type: 'added', description: 'Additive unit and format (formatValue digits/percent/signed) props: values and the goal carry the unit in the summary, value table and bar titles; a goal label that already holds the goal value is not repeated (DMNC-1610)' },
      { version: '0.41.1', type: 'changed', description: 'Sparse ticks (tickEvery > 1) overflow into empty neighbour columns instead of truncating; first and last labels pinned to the plot edges; goal tag and ticks print black on white (DMNC-1610)' },
    ],
  },

  DecayStrip: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Stepped block strip of consumer-supplied remaining-amount samples with a now marker (active-on-board curve in diabetes apps). Carries the SCUM timed-effect pattern; no absorption math. Figma: Web DS / Health.',
    variants: {
      'size:sm': { description: 'Compact strip', since: '0.40.0' },
      'size:md': { description: 'Standard strip', since: '0.40.0' },
      'size:lg': { description: 'Large strip', since: '0.40.0' },
      'tone:neutral': { description: 'Unfilled/neutral reading with no judgement', since: '0.40.0' },
      'tone:info': { description: 'Informational reading', since: '0.40.0' },
      'tone:success': { description: 'In-target reading', since: '0.40.0' },
      'tone:warning': { description: 'Needs attention', since: '0.40.0' },
      'tone:critical': { description: 'Out-of-range reading', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/DecayStrip', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.40.0', type: 'added', description: 'Initial DecayStrip (health metabolism family)' },
      { version: '0.41.0', type: 'changed', description: 'Cells shrink evenly and the from/to labels move under the cells in a narrow container, so the whole window fits at phone width; brand colour no longer dropped by the size class (DMNC-1573)' },
    ],
  },

  VitalsStrip: {
    origin: 'eidotter',
    consumers: [],
    since: '0.40.0',
    originNote: 'Server-safe row of vitals tiles with value, unit, secondary text and bands, and status. Carries the SCUM vitals header pattern for diabetes summaries. Figma: Web DS / Health.',
    variants: {
      'size:sm': { description: 'Compact tiles', since: '0.40.0' },
      'size:md': { description: 'Standard tiles', since: '0.40.0' },
      'size:lg': { description: 'Large tiles', since: '0.40.0' },
      'tone:neutral': { description: 'Unfilled/neutral reading with no judgement', since: '0.40.0' },
      'tone:info': { description: 'Informational reading', since: '0.40.0' },
      'tone:success': { description: 'In-target reading', since: '0.40.0' },
      'tone:warning': { description: 'Needs attention', since: '0.40.0' },
      'tone:critical': { description: 'Out-of-range reading', since: '0.40.0' },
      'status:ok': { description: 'Live value rendered normally', since: '0.40.0' },
      'status:loading': { description: 'Value is being fetched', since: '0.40.0' },
      'status:empty': { description: 'No data available', since: '0.40.0' },
      'status:stale': { description: 'Value is older than expected', since: '0.40.0' },
      'status:unknown': { description: 'Value could not be determined', since: '0.40.0' },
    },
    platforms: {
      react:   { path: 'src/components/VitalsStrip', status: 'canonical' },
      swiftui: { status: 'planned' },
    },
    changelog: [
      { version: '0.40.0', type: 'added', description: 'Initial VitalsStrip (health metabolism family)' },
      { version: '0.41.0', type: 'changed', description: 'No value overflow at phone width: two columns and a one-step-smaller value under 30rem, value never wraps or widens its tile, state words at body size; value keeps its accent colour (DMNC-1573)' },
    ],
  },
  LedgerRow: {
    origin: 'eidotter',
    consumers: [],
    since: '0.36.0',
    originNote: 'Value row: label and note on the left, a right-aligned pre-formatted value, optional copy button and trailing slot; link and press modes',
    platforms: { react: { path: 'src/components/LedgerRow', status: 'canonical' } },
    changelog: [
      { version: '0.48.0', type: 'added', description: 'Link mode (href, external, linkComponent) and press mode (onPress): the whole row is one target, copy button and trailing stay outside it; reserveCue lines up static rows in a mixed list. LedgerRow is a client component. No new props = unchanged markup' },
      { version: '0.36.0', type: 'added', description: 'Initial LedgerRow' },
    ],
  },
  Amount: {
    origin: 'eidotter',
    consumers: [],
    since: '0.48.0',
    originNote: 'Inline money amount in tabular figures with a true minus sign, plus formatAmount for text slots; app-level masking',
    variants: {
      'tone:none': { description: 'Text colour only; the sign carries the meaning', since: '0.48.0' },
      'tone:sign': { description: 'Negatives in the error text role, positives in the success role (no colour on zero, magnitude or masked)', since: '0.48.0' },
    },
    platforms: { react: { path: 'src/components/Amount', status: 'canonical' } },
    changelog: [
      { version: '0.48.0', type: 'added', description: 'Initial Amount, AmountMaskProvider, useAmountMask, formatAmount and formatAmountMasked; maskedLabel (on Amount, or once on AmountMaskProvider) names a masked amount, default "Amount hidden"' },
    ],
  },
  Yolk: {
    origin: 'eidotter',
    consumers: [],
    since: '0.48.0',
    originNote: 'The eiDotter brand mark, the egg yolk: three optical sizes, a one-colour variant, arm stubs in tag colours, animated states driven by one progress value; Logo, Mark, the favicon and public/brand are drawn from it',
    variants: {
      'variant:full': { description: 'The coloured yolk (body, dome, shine)', since: '0.48.0' },
      'variant:mono': { description: 'One colour (currentColor by default) for stamps and single-colour print; forced colours use it too', since: '0.48.0' },
    },
    platforms: { react: { path: 'src/components/Yolk', status: 'canonical' } },
    changelog: [
      { version: '0.48.0', type: 'added', description: 'Initial Yolk: size, state (rest and seven animated states), title, variant, monoColour, arms, animated, progress, optical, keyline (automatic ink contour under the light themes), junction' },
    ],
  },
  AIText: {
    origin: 'eidotter',
    consumers: [],
    since: '0.24.1',
    originNote: 'Inline marker for AI-drafted text: a magenta gradient from provenance.css and a screen-reader prefix',
    platforms: { react: { path: 'src/components/AIText', status: 'canonical' } },
    changelog: [
      { version: '0.24.1', type: 'added', description: 'Initial AIText' },
    ],
  },
  LegalPage: {
    origin: 'eidotter',
    consumers: [],
    since: '0.22.0',
    originNote: 'Layout for legal pages (title, date, intro, back link, body) with reusable German clause components',
    platforms: { react: { path: 'src/components/LegalPage', status: 'canonical' } },
    changelog: [
      { version: '0.56.0', type: 'changed', description: 'The clauses with an address require name and address; nothing is built in' },
      { version: '0.53.0', type: 'added', description: 'titleLevel: an h2 title on a page that has its own h1' },
      { version: '0.44.0', type: 'added', description: 'embedded: renders inside the page column of the site' },
      { version: '0.22.0', type: 'added', description: 'Initial LegalPage' },
    ],
  },
  SectionHeading: {
    origin: 'eidotter',
    consumers: [],
    since: '0.35.0',
    originNote: 'Section label: an uppercase h3 with an optional count',
    variants: {
      'tone:default': { description: 'Accent text', since: '0.35.0' },
      'tone:error': { description: 'Error text role', since: '0.35.0' },
      'tone:warning': { description: 'Warning text role', since: '0.35.0' },
      'tone:info': { description: 'Info text role', since: '0.35.0' },
    },
    platforms: { react: { path: 'src/components/SectionHeading', status: 'canonical' } },
    changelog: [
      { version: '0.35.0', type: 'added', description: 'Initial SectionHeading' },
    ],
  },
  EmptyState: {
    origin: 'eidotter',
    consumers: [],
    since: '0.35.0',
    originNote: 'Zero state: title, optional description and action',
    variants: {
      'tone:default': { description: 'Accent text', since: '0.35.0' },
      'tone:error': { description: 'Error text role', since: '0.35.0' },
      'tone:warning': { description: 'Warning text role', since: '0.35.0' },
      'tone:info': { description: 'Info text role', since: '0.35.0' },
    },
    platforms: { react: { path: 'src/components/EmptyState', status: 'canonical' } },
    changelog: [
      { version: '0.35.0', type: 'added', description: 'Initial EmptyState' },
    ],
  },
  ChecklistRow: {
    origin: 'eidotter',
    consumers: [],
    since: '0.36.0',
    originNote: 'Checklist row: a [x] toggle with label, note, leading and trailing slots',
    variants: {
      'labelTone:default': { description: 'Primary text', since: '0.36.0' },
      'labelTone:muted': { description: 'Muted text, struck through', since: '0.36.0' },
      'labelTone:error': { description: 'Error text role', since: '0.36.0' },
    },
    platforms: { react: { path: 'src/components/ChecklistRow', status: 'canonical' } },
    changelog: [
      { version: '0.36.0', type: 'added', description: 'Initial ChecklistRow' },
    ],
  },
  CopyButton: {
    origin: 'eidotter',
    consumers: [],
    since: '0.36.0',
    originNote: 'Copies a string and shows [OK]',
    platforms: { react: { path: 'src/components/CopyButton', status: 'canonical' } },
    changelog: [
      { version: '0.36.0', type: 'added', description: 'Initial CopyButton' },
    ],
  },
  LabeledProgress: {
    origin: 'eidotter',
    consumers: [],
    since: '0.36.0',
    originNote: 'Progress bar with a leading label and a trailing value with its own suffix',
    platforms: { react: { path: 'src/components/LabeledProgress', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'changed', description: 'A valueSuffix other than % stands behind value, not behind the percentage' },
      { version: '0.36.0', type: 'added', description: 'Initial LabeledProgress' },
    ],
  },
  Rhizomorph: {
    origin: 'eidotter',
    consumers: [],
    since: '0.48.0',
    originNote: 'Navigation with arms: the brand mark as the node, a straight row of Tags threaded by one line, nested levels that grow from the opened tag; nav landmark, aria-current, aria-expanded; the lines are decorative',
    variants: {
      'activeMatch:exact': { description: 'Marks the link whose href equals activeHref', since: '0.48.0' },
      'activeMatch:prefix': { description: 'Keeps a section marked on its detail pages', since: '0.48.0' },
      'activeCue:fill': { description: 'Current page as a filled tag (default)', since: '0.48.0' },
      'activeCue:underline': { description: 'Current page underlined', since: '0.48.0' },
      'layout:rows': { description: 'Each level in a row of its own under its opened tag (default)', since: '0.48.0' },
      'layout:beside': { description: 'The second level is a column beside the content; as rows on a phone', since: '0.55.0' },
      'join:none': { description: 'Page content stands apart from the menu (default)', since: '0.48.0' },
      'join:line': { description: 'A line joins the opened item to the page content', since: '0.48.0' },
      'initialOpen:current': { description: 'Opens along the path to the current page (default)', since: '0.48.0' },
      'initialOpen:none': { description: 'Starts with every branch closed', since: '0.48.0' },
      'junction:fluid': { description: 'The yolk drawn out into the arm as one outline (default)', since: '0.48.0' },
      'junction:neck': { description: 'The plain neck where the arm leaves the yolk', since: '0.48.0' },
    },
    platforms: { react: { path: 'src/components/Rhizomorph', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'changed', description: 'Sizes come from the yolk tokens, as YolkNav\'s do: 44px node, 2px outlines and lines, arm weight 1.2; pulse speed and flow too' },
      { version: '0.55.0', type: 'changed', description: 'On a phone only the path to the page shows (`narrowPath`, default true); `layout="beside"` puts the second level beside the content; tags that open a level have the body size' },
      { version: '0.48.0', type: 'added', description: 'Initial Rhizomorph: items (links and branches, NavItem fits), activeHref, activeMatch, activeCue, linkComponent, label, homeHref/homeLabel, join (none default), motion (defaults RHIZOMORPH_MOTION_DEFAULTS), reducedMotion, initialOpen, markClosedCurrent (on), junction (fluid default)' },
    ],
  },
  YolkNav: {
    origin: 'eidotter',
    consumers: [],
    since: '0.55.0',
    originNote: 'A site header with one yolk that is the menu button: its arms put the labels in their places and draw back, the yolk brings in the page title, the yolk\'s arm runs on into a frame around the page. YolkPage renders title and content too. One or two levels; Rhizomorph has more',
    variants: {
      'orientation:horizontal': { description: 'A row of labels; the default where they fit in one row. Given as a prop it stays a row and wraps' },
      'orientation:vertical': { description: 'A column beside the page; the default where the labels do not fit in one row, always on phones (under 720px)' },
      'activeMatch:exact': { description: 'Marks the link whose href equals activeHref (default)' },
      'activeMatch:prefix': { description: 'Keeps a section marked on its detail pages' },
    },
    platforms: { react: { path: 'src/components/YolkNav', status: 'canonical' } },
    changelog: [
      { version: '0.68.0', type: 'added', description: 'parentSite: the site above this one. The mouse on the yolk, or the focus, brings a stem with its name; on a phone it is the first line of the menu' },
      { version: '0.68.0', type: 'changed', description: 'The yolk stands at the same height on every page: the line for a name above it is kept without site and on the landing page too' },
      { version: '0.68.0', type: 'changed', description: 'Without orientation the room decides: a row where the labels fit, a column where they do not. The yolk has no options any more; defaultOrientation, onOrientationChange and the labels help, options, horizontal and vertical are deprecated' },
      { version: '0.67.0', type: 'changed', description: 'arms is letgo by default: the arms put the labels in their places, in one row with end, and draw back into the yolk; closed, the yolk is three bars. springy, loose and comb keep the menu before' },
      { version: '0.67.0', type: 'added', description: 'arms approach and stay; character (quiet, everyday, minimum) and values set how much the arms move; back makes the open menu\'s yolk an arrow that leads back' },
      { version: '0.61.0', type: 'changed', description: 'The title stays clear of the controls in end on narrow phones' },
      { version: '0.61.0', type: 'added', description: 'site: the name of the site above the line, and with up to six items a landing page with the name as its heading and the description of each item' },
      { version: '0.62.1', type: 'changed', description: 'The mini yolk\'s touch area stops 2px before the text and at the screen\'s edge, so a link at the start of the last line can be pressed' },
      { version: '0.62.0', type: 'changed', description: 'The mini yolk stops level with the last line of the text, has a ring in the border colour, leans and grows when the pointer comes near, and a press on it (48px) opens the RestingHand of the text beside it; it nods when nothing was chosen (DMNC-1873)' },
      { version: '0.61.0', type: 'added', description: 'pulse: a new current page sends a drop of its colour along its arm to the yolk, and the frame takes the colour after it' },
      { version: '0.60.0', type: 'added', description: 'arms (springy, loose, comb), frame (line, corner, content) and neighbours (reinforce, fade, leave, stay); a third level; arrow keys, Home and End; --effect-web-yolk-size, -slack and -flow' },
      { version: '0.60.0', type: 'changed', description: 'An arm for every label: taller header, wider side menu; YolkPage has a frame; new defaults of the yolk tokens' },
      { version: '0.59.0', type: 'added', description: 'A mini yolk follows the reading beside the content; prop readingMark' },
      { version: '0.58.1', type: 'changed', description: 'YolkPage content keeps its full opacity while the options are open' },
      { version: '0.57.0', type: 'changed', description: 'On the next page the title moves out of the chosen item; it is typed only on landing, once per tab, and stays clear of the end slot. The options open when the mouse rests on the yolk, on a comb of arms' },
      { version: '0.57.0', type: 'added', description: 'The mouse on the yolk or the title brings a closed menu (onOpenChange reason hover)' },
      { version: '0.55.0', type: 'added', description: 'Initial YolkNav and YolkPage: items (one or two levels), activeHref, activeMatch, linkComponent, titleTarget, contentTarget, orientation, defaultOpen, lively, end, labels, and play / place / setOpen / comeHome / replayTitle through ref' },
    ],
  },
  ActionBar: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'A bar that appears when something waits for a decision: selected rows, unsaved changes',
    platforms: { react: { path: 'src/components/ActionBar', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial ActionBar: open, children, actions, position, label' },
    ],
  },
  ActionMenu: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'A button that opens a list of actions; takes the same list as a RestingHand',
    platforms: { react: { path: 'src/components/ActionMenu', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial ActionMenu: items (keyHint, destructive, disabled, checked, items), label, children, variant, iconVariant, disabled' },
    ],
  },
  Table: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'Rows and columns with sorting, selection and a menu of actions for each row, on React Aria Table',
    platforms: { react: { path: 'src/components/Table', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial Table: columns, rows, sort, defaultSort, selectable, selected, rowActions, empty, labels' },
    ],
  },
  UploadList: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'The state of files on their way, for a Dropzone; composes LabeledProgress, IconButton and Button',
    platforms: { react: { path: 'src/components/UploadList', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial UploadList: files, onCancel, onRemove, onRetry, labels' },
    ],
  },
  DateRangeInput: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'Two dates with presets, on React Aria DateRangePicker; shares field and calendar with DateInput',
    platforms: { react: { path: 'src/components/DateRangeInput', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial DateRangeInput: value, presets, minValue, maxValue, startName, endName; lastDays() and thisMonth()' },
    ],
  },
  TrendLine: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'One value over days with a range the site supplies; health family, no medical defaults',
    platforms: { react: { path: 'src/components/TrendLine', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial TrendLine: points, band, unit, provenance; read-out by pointer and arrow keys' },
    ],
  },
  CodeBlock: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'Code in a DosWindow with a CopyButton in its strip; brings no highlighter',
    platforms: { react: { path: 'src/components/CodeBlock', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial CodeBlock: code, title, children, copy, wrap' },
    ],
  },
  RadioGroup: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'One choice out of a few, all in sight, on React Aria RadioGroup in the look of Checkbox',
    platforms: { react: { path: 'src/components/RadioGroup', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial RadioGroup: options with descriptions, orientation, errorMessage' },
    ],
  },
  ThemePicker: {
    origin: 'eidotter',
    consumers: [],
    since: '0.61.0',
    originNote: 'Pictures of the themes for a settings page, with "System" as a choice',
    platforms: { react: { path: 'src/components/ThemePicker', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'added', description: 'Initial ThemePicker: choices, value, onChange, label' },
    ],
  },
  Pager: {
    origin: 'eidotter',
    consumers: [],
    since: '0.48.0',
    originNote: 'Previous / position / next (optional first and last) in a nav landmark; links or presses; a disabled end keeps its box and says why',
    platforms: { react: { path: 'src/components/Pager', status: 'canonical' } },
    changelog: [
      { version: '0.57.0', type: 'changed', description: 'The default name holds the position, when that is a string' },
      { version: '0.48.0', type: 'added', description: 'Initial Pager: previous, next, optional first and last (showFirstLast), position, labels, disabledReason, compact, linkComponent' },
    ],
  },
  Slider: {
    origin: 'eidotter',
    consumers: [],
    since: '0.50.0',
    originNote: 'One value or a range on React Aria Slider; square track and thumbs, the selected part a solid brand fill against the outlined empty track',
    variants: {
      'valueLabel:below': { description: 'The formatted value under each thumb (default)', since: '0.50.0' },
      'valueLabel:above': { description: 'The formatted value in a small box over each thumb', since: '0.50.0' },
      'valueLabel:none': { description: 'No value text at the thumbs', since: '0.50.0' },
      'variant:default': { description: 'Default field', since: '0.50.0' },
      'variant:error': { description: 'Error outline on the track and the error message below', since: '0.50.0' },
    },
    platforms: { react: { path: 'src/components/Slider', status: 'canonical' } },
    changelog: [
      { version: '0.50.0', type: 'added', description: 'Initial Slider: single value or [min, max] range, label, minValue, maxValue, step, formatOptions, valueLabel (below, above, none), showOutput, thumbLabels, description, errorMessage, variant, disabled, name, onChange, onChangeEnd' },
    ],
  },
  Dropzone: {
    origin: 'eidotter',
    consumers: [],
    since: '0.50.0',
    originNote: 'File drop area with a browse button (React Aria DropZone + FileTrigger): checks type, size and count, reports accepted and rejected files, uploads nothing. States (default, drop target, error, disabled, loading) are boolean props or internal, so there are no prop:value variants',
    platforms: { react: { path: 'src/components/Dropzone', status: 'canonical' } },
    changelog: [
      { version: '0.50.0', type: 'added', description: 'Initial Dropzone: label, hint, accept, multiple, maxSize, maxFiles, disabled, loading, error, onFiles, onReject, labels, name, children, className' },
    ],
  },
  DateInput: {
    origin: 'eidotter',
    consumers: [],
    since: '0.50.0',
    originNote: 'One date in a form field: React Aria DatePicker segments (locale order, keyboard entry) and a calendar popover; ISO YYYY-MM-DD value; Input frame',
    variants: {
      'variant:default': { description: 'Standard (valid) state', since: '0.50.0' },
      'variant:error': { description: 'Invalid state: error border + errorMessage', since: '0.50.0' },
    },
    platforms: { react: { path: 'src/components/DateInput', status: 'canonical' } },
    changelog: [
      { version: '0.50.0', type: 'added', description: 'Initial DateInput: label, description, errorMessage, variant, value/defaultValue/onChange as ISO strings, minValue, maxValue, isDateUnavailable, firstDayOfWeek, name, labels; choosing a day commits and closes' },
    ],
  },
  NumberInput: {
    origin: 'eidotter',
    consumers: [],
    since: '0.50.0',
    originNote: 'Number field on React Aria NumberField: locale formatting, min/max/step, keyboard and wheel stepping; Input frame with step buttons inside it',
    platforms: { react: { path: 'src/components/NumberInput', status: 'canonical' } },
    variants: {
      'controls:sides': { description: 'Minus button at the start, plus at the end (default)', since: '0.50.0' },
      'controls:stacked': { description: 'Chevron column at the end, up over down; two 44px halves side by side under touch', since: '0.50.0' },
      'controls:none': { description: 'Plain number field; arrow keys and wheel still step', since: '0.50.0' },
      'variant:default': { description: 'Default frame', since: '0.50.0' },
      'variant:error': { description: 'Error border and error text', since: '0.50.0' },
      'align:start': { description: 'Value left-aligned, as Input (default)', since: '0.50.0' },
      'align:end': { description: 'Value right-aligned, for amounts in a column', since: '0.50.0' },
    },
    changelog: [
      { version: '0.50.0', type: 'added', description: 'Initial NumberInput: controls (sides, stacked, none), value/defaultValue/onChange, minValue, maxValue, step, formatOptions, align, labels, name, label, description, errorMessage, variant, isRequired, disabled' },
    ],
  },
  FeedbackForm: {
    origin: 'eidotter',
    consumers: [],
    since: '0.60.0',
    originNote: 'One quiet line at the end of a page that opens a small form (message, kind, optional mail) and hands it to the site',
    platforms: { react: { path: 'src/components/FeedbackForm', status: 'canonical' } },
    changelog: [
      { version: '0.61.0', type: 'changed', description: 'Stands at the left edge of its column instead of centring itself' },
      { version: '0.60.0', type: 'added', description: 'Initial FeedbackForm: onSend, timeout, defaultOpen, labels, className; FeedbackError picks the error text' },
    ],
  },
  Stepper: {
    origin: 'eidotter',
    consumers: [],
    since: '0.50.0',
    originNote: 'Progress steps for a multi-step flow (a multi-step checkout): numbered square markers joined by a connector; complete, current and upcoming by fill, border style and glyph; one compact line below 480px',
    variants: {
      'orientation:horizontal': { description: 'A row of steps, labels under the markers; compact line below 480px (default)', since: '0.50.0' },
      'orientation:vertical': { description: 'A vertical list, marker left, label and description right', since: '0.50.0' },
    },
    platforms: { react: { path: 'src/components/Stepper', status: 'canonical' } },
    changelog: [
      { version: '0.50.0', type: 'added', description: 'Initial Stepper: steps (label, shortLabel, description), current, onStepPress (completed steps only), orientation, label, labels (status words, position)' },
    ],
  },
  Textarea: {
    origin: 'eidotter',
    consumers: [],
    since: '0.50.0',
    originNote: 'The multiline form of Input on React Aria TextField + TextArea: Input frame, label, hint and error text; rows, vertical resize, character limit and counter, autoGrow',
    platforms: { react: { path: 'src/components/Textarea', status: 'canonical' } },
    variants: {
      'variant:default': { description: 'Default frame', since: '0.50.0' },
      'variant:error': { description: 'Error border and error text', since: '0.50.0' },
      'resize:vertical': { description: 'Vertical resize grip with a pixel corner mark (default)', since: '0.50.0' },
      'resize:none': { description: 'Fixed height; also the case with autoGrow', since: '0.50.0' },
    },
    changelog: [
      { version: '0.50.0', type: 'added', description: 'Initial Textarea: label, description, errorMessage, variant, isRequired, disabled, readOnly, name, value/defaultValue/onChange, rows, resize, maxLength, showCount, autoGrow, maxRows, labels (count, limit)' },
    ],
  },
};

// ---------------------------------------------------------------------------
// Utility functions
// ---------------------------------------------------------------------------

export function getComponentMeta(name: string): ComponentMeta | undefined {
  return componentRegistry[name];
}

export function getComponentsByOrigin(projectId: ProjectId): string[] {
  return Object.entries(componentRegistry)
    .filter(([, meta]) => meta.origin === projectId)
    .map(([name]) => name);
}

export function getComponentsByConsumer(projectId: ProjectId): string[] {
  return Object.entries(componentRegistry)
    .filter(([, meta]) => meta.consumers.includes(projectId))
    .map(([name]) => name);
}

/** Returns variant names used by a specific consumer for a component */
export function getVariantsUsedBy(componentName: string, projectId: ProjectId): string[] {
  const meta = componentRegistry[componentName];
  if (!meta?.variants) return [];

  return Object.entries(meta.variants)
    .filter(([, v]) => v.usedBy?.includes(projectId))
    .map(([name]) => name);
}

/** Returns a map of variant name → consumers[] for a component */
export function getVariantConsumerMap(componentName: string): Record<string, ProjectId[]> {
  const meta = componentRegistry[componentName];
  if (!meta?.variants) return {};

  const map: Record<string, ProjectId[]> = {};
  for (const [name, v] of Object.entries(meta.variants)) {
    map[name] = v.usedBy ?? [];
  }
  return map;
}

/**
 * The provenance line printed above every Storybook story. Only names the registry
 * is allowed to carry reach it, and an empty consumer list drops the "Used by" part
 * instead of printing a dangling label.
 */
export function formatProvenanceLine(meta: ComponentMeta): string {
  const origin = `Origin: ${meta.origin}${meta.originNote ? ` — ${meta.originNote}` : ''}`;
  const consumers = meta.consumers.filter((id) => id in projects);
  return consumers.length ? `${origin} | Used by: ${consumers.join(', ')}` : origin;
}
