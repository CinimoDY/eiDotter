/**
 * Static SVG files of the Yolk, from the same tree the component renders
 * (`markTree.ts`). Used by `scripts/build-brand.mjs`; a test checks that the
 * component's markup and these strings are the same drawing.
 */
import { markTree, serialise } from './markTree';
import type { OpticalTier } from './markTree';
import { stillFrame } from './morphs';

export interface StaticMarkOptions {
  /** Rendered size in px (the 48-unit box). */
  size: number;
  tier: OpticalTier;
  variant?: 'full' | 'mono';
  monoColour?: string;
  keyline?: string;
  /** Accessible name; default "eiDotter". */
  title?: string;
}

/** The inner markup (no `<svg>` wrapper, no title): what the component renders inside its svg. */
export function markInner(o: StaticMarkOptions): { viewBox: string; inner: string } {
  const tree = markTree({
    frame: stillFrame('rest'),
    tier: o.tier,
    variant: o.variant ?? 'full',
    idPrefix: 'bm',
    monoColour: o.monoColour ?? (o.variant === 'mono' ? '#020003' : undefined),
    keyline: o.keyline,
    sizePx: o.size,
  });
  return { viewBox: tree.viewBox.join(' '), inner: serialise(tree.children) };
}

/** A standalone SVG file of the mark at rest. */
export function markSvg(o: StaticMarkOptions): string {
  const { viewBox, inner } = markInner(o);
  const title = o.title ?? 'eiDotter';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${o.size}" height="${o.size}" role="img">` +
    `<title>${title}</title>${inner}</svg>\n`
  );
}

/**
 * The favicon: the small optical size, plus a contour for light browser
 * chrome (`prefers-color-scheme: light`), where plain amber on near-white
 * falls under 3:1. The contour colour is the light theme's ink.
 */
export function faviconSvg(): string {
  const { viewBox, inner } = markInner({ size: 16, tier: 'sm' });
  const style =
    '<style>@media (prefers-color-scheme: light){.eidotter-yolk__body{stroke:#2c1203;stroke-width:3;paint-order:stroke;stroke-linejoin:round}}</style>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="32" height="32">${style}${inner}</svg>\n`;
}

/** The link-preview image (1200 × 630): the full mark, centred on the dos-86 ground. */
export function ogImageSvg(): string {
  const { viewBox, inner } = markInner({ size: 360, tier: 'full' });
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" role="img">' +
    '<title>eiDotter</title><rect width="1200" height="630" fill="#050300"></rect>' +
    `<svg x="420" y="135" width="360" height="360" viewBox="${viewBox}">${inner}</svg></svg>\n`
  );
}

/**
 * Every generated SVG file, keyed by its path from the repository root. The
 * favicon is written twice: `public/favicon.svg` ships in the package as
 * `eidotter/favicon.svg`, `src/assets/favicon.svg` is Storybook's copy.
 */
export function brandSvgFiles(): Record<string, string> {
  const favicon = faviconSvg();
  return {
    'public/favicon.svg': favicon,
    'src/assets/favicon.svg': favicon,
    // One SVG per optical size, at the size it is drawn for.
    'public/brand/eidotter-mark-sm.svg': markSvg({ size: 24, tier: 'sm' }),
    'public/brand/eidotter-mark-md.svg': markSvg({ size: 48, tier: 'md' }),
    'public/brand/eidotter-mark-full.svg': markSvg({ size: 256, tier: 'full' }),
    'public/brand/eidotter-mark-mono.svg': markSvg({ size: 256, tier: 'full', variant: 'mono' }),
    'public/brand/eidotter-og-1200x630.svg': ogImageSvg(),
  };
}
