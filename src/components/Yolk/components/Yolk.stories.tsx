import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Yolk } from './Yolk';
import { MORPH_IDS } from './morphs';
import { opticalTier } from './markTree';
import type { OpticalTier } from './markTree';
import { Wordmark } from '../../Brand/components/Wordmark';
import { BusyGround, GROUNDS, H, ImageZoom, Label, MorphViewer, Note, PixelZoom } from '../../../fixtures/yolkStories';
import { contrast, YOLK_COLOURS } from '../../../utils/yolkGeometry';
import faviconRaw from '../../../../public/favicon.svg?raw';
import smRaw from '../../../../public/brand/eidotter-mark-sm.svg?raw';
import mdRaw from '../../../../public/brand/eidotter-mark-md.svg?raw';
import fullRaw from '../../../../public/brand/eidotter-mark-full.svg?raw';
import monoRaw from '../../../../public/brand/eidotter-mark-mono.svg?raw';
import previousRaw from '../../../../brand/previous/eidotter-logo-0.47.svg?raw';
import png180 from '../../../../public/brand/eidotter-mark-180.png';
import png192 from '../../../../public/brand/eidotter-mark-192.png';
import png512 from '../../../../public/brand/eidotter-mark-512.png';
import pngOg from '../../../../public/brand/eidotter-og-1200x630.png';

/** The system's tag colours (dos-86 values of the CGA tokens Tag takes). */
const TAG_COLOURS: Array<[string, string]> = [
  ['amber', '#ffb000'],
  ['bright cyan', '#55ffff'],
  ['bright green', '#55ff55'],
  ['bright magenta', '#ff55ff'],
  ['yellow', '#ffff55'],
  ['bright red', '#ff5555'],
  ['bright blue', '#5555ff'],
  ['light gray (tan)', '#b87c1a'],
  ['white', '#fffcf7'],
];
const FOUR = ['#55ffff', '#55ff55', '#ff55ff', '#ffff55'];
const SIZES = [16, 20, 24, 32, 48, 64, 128, 256, 512];
const INK = '#1f1b16';

const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-end' };
const cell: React.CSSProperties = { display: 'grid', justifyItems: 'center', alignContent: 'end', minWidth: 0 };
const pad = (node: React.ReactNode) => <div style={{ padding: 24, maxWidth: '100%', overflowX: 'hidden' }}>{node}</div>;
const tierLabel = (t: OpticalTier) => ({ sm: 'small (16–24)', md: 'medium (32–48)', full: 'full (64+)' })[t];

const meta = {
  title: 'Brand/Yolk',
  component: Yolk,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The egg yolk as eiDotter\'s brand mark. Its colouring and shapes are drawn from the same source as the ' +
          'Rhizomorph\'s node (`src/utils/yolkGeometry.ts`). Inline SVG, no canvas, no dependency beyond React. It replaces the ' +
          'previous logo (see "Previous logo"). Three optical sizes; a one-colour variant; arm stubs in tag colours; morph states ' +
          'driven by one progress value, each with a still frame for reduced motion.',
      },
    },
  },
  tags: ['autodocs'],
  args: { size: 128, state: 'rest', variant: 'full', title: 'eiDotter' },
  argTypes: {
    state: { control: 'select', options: MORPH_IDS },
    variant: { control: 'inline-radio', options: ['full', 'mono'] },
    optical: { control: 'inline-radio', options: ['auto', 'full', 'md', 'sm'] },
    size: { control: { type: 'range', min: 16, max: 512, step: 1 } },
    progress: { control: { type: 'range', min: 0, max: 1, step: 0.01 } },
    animated: { control: 'boolean' },
  },
} satisfies Meta<typeof Yolk>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: 'Default – the mark at rest',
  render: (args) => pad(<Yolk {...args} />),
  parameters: {
    docs: {
      description: {
        story:
          'The yolk at rest, 128px: the blob body, the firm yolk with its gradient, the shine. `title` gives it ' +
          'an accessible name (`role="img"`); without one it is decorative (`aria-hidden`).',
      },
    },
  },
};

export const SizeLadder: Story = {
  name: 'Sizes – 1× and 8×',
  render: () =>
    pad(
      <>
        <Note>
          Each size at 1× (as the page draws it) and the same pixels at 8× (drawn once at 1×, then each pixel as an 8 × 8
          block, so the pixel grid can be judged). From 128px up the 8× view shows a 64 × 64 window over the shine and the
          the dome’s upper left. The optical size switches at 28px (small → medium) and 56px (medium → full).
        </Note>
        <div style={{ ...row, alignItems: 'flex-end' }}>
          {SIZES.map((s) => (
            <div key={s} style={cell}>
              <Yolk size={s} />
              <Label>
                {s}px · {tierLabel(opticalTier(s))}
              </Label>
            </div>
          ))}
        </div>
        <H>At 8×, on the dark ground</H>
        <div style={{ ...row, alignItems: 'flex-start' }}>
          {SIZES.map((s) => (
            <div key={s} style={cell}>
              <PixelZoom size={s} ground={GROUNDS.dark.colour} crop={s > 64 ? { x: Math.round(s * 0.424) - 40, y: Math.round(s * 0.416) - 40, w: 64, h: 64 } : undefined} />
              <Label>{s}px at 8×</Label>
            </div>
          ))}
        </div>
      </>,
    ),
};

export const OpticalSizes: Story = {
  name: 'Optical sizes – why three drawings',
  render: () =>
    pad(
      <>
        <Note>
          Every drawing at every small size, at 8×. The full drawing below 32px turns its gradient and shine into a few
          muddy pixels; the medium drawing posterises the dome into the gradient’s own three stops (flat discs on its
          isolines) and is 10% larger in its box; the small drawing keeps the body, the dome in two flat tones (the deep
          crescent and mid) and the shine (at least 1.25px), with a calmer outline, 20% larger. The ★ marks the drawing `optical="auto"` picks.
        </Note>
        {(['full', 'md', 'sm'] as OpticalTier[]).map((t) => (
          <div key={t}>
            <H>{tierLabel(t)} drawing</H>
            <div style={{ ...row, alignItems: 'flex-start' }}>
              {[16, 20, 24, 32, 48, 64].map((s) => (
                <div key={s} style={cell}>
                  <PixelZoom size={s} optical={t} ground={GROUNDS.dark.colour} />
                  <Label>
                    {s}px{opticalTier(s) === t ? ' ★' : ''}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </>,
    ),
};

function ContrastTable() {
  const rows: Array<[string, string, string]> = [];
  for (const g of Object.values(GROUNDS)) {
    rows.push([g.label, 'Body amber #ffb000 (main shape)', contrast(YOLK_COLOURS.body, g.colour).toFixed(2)]);
  }
  rows.push([GROUNDS.light.label, `Keyline ${INK} (option)`, contrast(INK, GROUNDS.light.colour).toFixed(2)]);
  rows.push([GROUNDS.amber.label, `Mono ink ${INK}`, contrast(INK, GROUNDS.amber.colour).toFixed(2)]);
  rows.push([GROUNDS.light.label, `Mono ink ${INK}`, contrast(INK, GROUNDS.light.colour).toFixed(2)]);
  rows.push([GROUNDS.dark.label, 'Mono amber #ffb000', contrast('#ffb000', GROUNDS.dark.colour).toFixed(2)]);
  const th: React.CSSProperties = { textAlign: 'left', padding: '4px 12px 4px 0', borderBottom: '1px solid var(--color-semantic-border-brand-dim)' };
  return (
    <table style={{ fontFamily: 'var(--typography-font-family-primary), monospace', fontSize: 13, color: 'var(--color-semantic-text-primary)', borderCollapse: 'collapse', margin: '8px 0 16px' }}>
      <thead>
        <tr>
          <th style={th}>Ground</th>
          <th style={th}>Shape</th>
          <th style={{ ...th, textAlign: 'right' }}>Contrast</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([g, s, c]) => (
          <tr key={g + s}>
            <td style={th}>{g}</td>
            <td style={th}>{s}</td>
            <td style={{ ...th, textAlign: 'right' }}>
              {c}:1 {Number(c) >= 3 ? 'passes' : 'fails'} 3:1
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Ground({ colour, children }: { colour: string; children: React.ReactNode }) {
  // Labels on the light and amber grounds use the ink, on the dark ground the amber.
  const ink = colour === GROUNDS.dark.colour ? '#ffb000' : INK;
  return (
    <div className="story-ground" style={{ background: colour, color: ink, padding: 20, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-end' }}>
      {children}
    </div>
  );
}

export const Grounds: Story = {
  name: 'Grounds and contrast',
  render: () =>
    pad(
      <>
        <Note>
          The mark’s main shape (the amber body) needs 3:1 against its ground (a non-text graphic). It has it on dark
          grounds only. On the light ground and on amber the colouring cannot carry the edge, so two options are shown:
          a 1px ink keyline round the body (the yolk’s colours unchanged) or the
          one-colour mark in ink. Values computed from the colours (WCAG 2 relative luminance); the busy ground is
          measured pixel by pixel in a ring just outside the body.
        </Note>
        <ContrastTable />
        {(['dark', 'light', 'amber'] as const).map((k) => (
          <div key={k}>
            <H>{GROUNDS[k].label}</H>
            <Ground colour={GROUNDS[k].colour}>
              <div style={cell}>
                <Yolk size={96} />
                <Label>full</Label>
              </div>
              <div style={cell}>
                <Yolk size={32} />
              </div>
              <div style={cell}>
                <Yolk size={16} />
              </div>
              {k !== 'dark' && (
                <>
                  <div style={cell}>
                    <Yolk size={96} keyline={INK} />
                    <Label>keyline</Label>
                  </div>
                  <div style={cell}>
                    <Yolk size={32} keyline={INK} />
                  </div>
                  <div style={cell}>
                    <Yolk size={16} keyline={INK} />
                  </div>
                </>
              )}
              <div style={cell}>
                <Yolk size={96} variant="mono" monoColour={k === 'dark' ? '#ffb000' : INK} />
                <Label>mono</Label>
              </div>
              <div style={cell}>
                <Yolk size={32} variant="mono" monoColour={k === 'dark' ? '#ffb000' : INK} />
              </div>
            </Ground>
          </div>
        ))}
        <H>Busy, photo-like ground</H>
        <div style={row}>
          <div style={cell}>
            <BusyGround size={128} />
            <Label>full</Label>
          </div>
          <div style={cell}>
            <BusyGround size={128} keyline={INK} colour={INK} />
            <Label>full with keyline (keyline measured)</Label>
          </div>
          <div style={cell}>
            <BusyGround size={128} variant="mono" monoColour={INK} colour={INK} />
            <Label>mono ink</Label>
          </div>
          <div style={cell}>
            <BusyGround size={128} plate={GROUNDS.dark.colour} />
            <Label>full on a plate of clear space</Label>
          </div>
        </div>
      </>,
    ),
};

export const ClearSpaceAndMinimumSize: Story = {
  name: 'Clear space and minimum size',
  render: () =>
    pad(
      <>
        <Note>
          Clear space: the yolk’s own box (48 units at any size), so a dome’s radius (about 10 units) of space
          sits round the body on every side. Nothing else enters the dashed box. Minimum size: 16px on screen (the
          small drawing); 12px only as the mono silhouette. Below 16px the shine falls to one pixel and the dome to a blur.
        </Note>
        <div style={row}>
          {[128, 48].map((s) => (
            <div key={s} style={cell}>
              <div style={{ outline: '1px dashed var(--color-semantic-text-secondary)', lineHeight: 0 }}>
                <Yolk size={s} />
              </div>
              <Label>{s}px, clear space dashed</Label>
            </div>
          ))}
          <div style={cell}>
            <PixelZoom size={16} ground={GROUNDS.dark.colour} />
            <Label>16px minimum, 8×</Label>
          </div>
          <div style={cell}>
            <PixelZoom size={12} variant="mono" monoColour="#ffb000" ground={GROUNDS.dark.colour} />
            <Label>12px mono, 8×</Label>
          </div>
        </div>
      </>,
    ),
};

export const MonoAndForcedColours: Story = {
  name: 'Mono and forced colours',
  render: () =>
    pad(
      <>
        <Note>
          `variant="mono"`: one colour (default `currentColor`), the body’s silhouette with a thin ring knocked out round the dome and the shine
          knocked out of it; for
          stamps and single-colour print. In a forced-colours mode (Windows high contrast) the full mark turns into the same
          silhouette in the system’s text colour, the shine a hole in the system’s ground; checked by emulation.
        </Note>
        <div style={row}>
          {[128, 48, 24].map((s) => (
            <div key={s} style={{ ...cell, color: 'var(--color-semantic-text-primary)' }}>
              <Yolk size={s} variant="mono" />
              <Label>{s}px mono, currentColor</Label>
            </div>
          ))}
          <div style={{ ...cell, color: INK, background: '#faf8f4', padding: 12 }}>
            <Yolk size={64} variant="mono" />
            <span style={{ fontSize: 12, fontFamily: 'monospace' }}>ink on paper</span>
          </div>
          <div style={cell}>
            <Yolk size={64} variant="mono" arms={FOUR} />
            <Label>mono with arms</Label>
          </div>
          <div style={cell}>
            <Yolk size={128} arms={FOUR} title="eiDotter" />
            <Label>full (forced colours: silhouette)</Label>
          </div>
        </div>
      </>,
    ),
};

export const PreviousLogo: Story = {
  name: 'Previous logo – old and new',
  render: () =>
    pad(
      <>
        <Note>
          For the record. Since 0.48 the yolk is the eiDotter logo: Logo, Mark, BrandLockup, the Header's lockup
          and eidotter/favicon.svg draw it. The logo up to 0.47 (the pixel ring round a lit yolk) above, the yolk
          below, at the same box sizes. The previous logo is kept as one SVG in the repository
          (`brand/previous/eidotter-logo-0.47.svg`), not in the package.
        </Note>
        {[
          ['Previous logo (0.47)', (s: number) => <img src={svgUrl(previousRaw)} width={s} height={s} alt="" />],
          ['Yolk', (s: number) => <Yolk size={s} title="eiDotter" />],
        ].map(([label, draw]) => (
          <div key={label as string}>
            <H>{label as string}</H>
            <div style={row}>
              {[16, 24, 32, 48, 64, 128].map((s) => (
                <div key={s} style={cell}>
                  {(draw as (s: number) => React.ReactNode)(s)}
                  <Label>{s}px</Label>
                </div>
              ))}
            </div>
          </div>
        ))}
        <H>At 8×: 16 and 32px</H>
        <div style={row}>
          <div style={cell}>
            <OldZoom size={16} />
            <Label>previous, 16px</Label>
          </div>
          <div style={cell}>
            <PixelZoom size={16} ground={GROUNDS.dark.colour} />
            <Label>yolk, 16px</Label>
          </div>
          <div style={cell}>
            <OldZoom size={32} />
            <Label>previous, 32px</Label>
          </div>
          <div style={cell}>
            <PixelZoom size={32} ground={GROUNDS.dark.colour} />
            <Label>yolk, 32px</Label>
          </div>
        </div>
      </>,
    ),
};

/** The previous logo at 8×, the same way (its SVG file). */
function OldZoom({ size }: { size: number }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const img = new Image();
    img.onload = () => {
      const one = document.createElement('canvas');
      one.width = size;
      one.height = size;
      const c1 = one.getContext('2d')!;
      c1.fillStyle = GROUNDS.dark.colour;
      c1.fillRect(0, 0, size, size);
      c1.drawImage(img, 0, 0, size, size);
      cv.width = size * 8;
      cv.height = size * 8;
      const c = cv.getContext('2d')!;
      c.imageSmoothingEnabled = false;
      c.drawImage(one, 0, 0, size * 8, size * 8);
    };
    img.src = svgUrl(previousRaw);
  }, [size]);
  return <canvas ref={ref} role="img" aria-label={`previous logo ${size}px at 8×`} style={{ imageRendering: 'pixelated', display: 'block' }} />;
}

export const LockupAlternative: Story = {
  name: 'Lockup – alternative',
  render: () =>
    pad(
      <>
        <Note>
          Kept as one labelled alternative only: the mark alone replaces the lockup. The mark with the word
          in the DOS face (the existing Wordmark, unchanged); the gap is an eighth of the mark’s box beyond the space the box
          already holds round the body.
        </Note>
        <div role="img" aria-label="eiDotter" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 40 }}>
          <Yolk size={64} />
          <Wordmark aria-hidden="true" />
        </div>
      </>,
    ),
};

export const InTheSidebarHeader: Story = {
  name: 'In the Storybook sidebar header',
  render: () =>
    pad(
      <>
        <Note>
          The default is the mark alone in Storybook’s sidebar header, with
          “eiDotter DOS UI” as its alt text and in the browser tab. Here the mark alone is not enough to tell a first-time
          visitor what this Storybook is: nothing else on the screen names it. The alternative, the mark plus the word,
          is shown next to it.
        </Note>
        <div style={{ ...row, alignItems: 'flex-start' }}>
          <div style={cell}>
            <div style={{ width: 260, height: 56, background: '#000', border: '1px solid #ffbf00', display: 'flex', alignItems: 'center', padding: '0 20px' }}>
              <img src="./brand-assets/eidotter-mark-md.svg" width={48} height={48} alt="eiDotter DOS UI" />
            </div>
            <Label>mark only (default)</Label>
          </div>
          <div style={cell}>
            <div style={{ width: 260, height: 56, background: '#000', border: '1px solid #ffbf00', display: 'flex', alignItems: 'center', gap: 4, padding: '0 20px' }}>
              <img src="./brand-assets/eidotter-mark-md.svg" width={48} height={48} alt="" />
              <span style={{ fontFamily: '"Perfect DOS VGA 437", monospace', color: '#ffbf00', fontSize: 16 }}>eiDotter DOS UI</span>
            </div>
            <Label>mark + word (alternative)</Label>
          </div>
        </div>
      </>,
    ),
};

export const ArmsInTagColours: Story = {
  name: 'Arms in the tag colours',
  render: () =>
    pad(
      <>
        <Note>
          Arm stubs (`arms`): each arm holds amber for 35% of its length, then runs into its tag’s colour (OKLab), and
          thins from the yolk to a round tip; the body necks into each. The colour of the tag is seen in the arm. One arm, then four in four colours, then one row per tag colour of the system.
        </Note>
        <div style={row}>
          <Yolk size={96} arms={['#55ffff']} />
          <Yolk size={96} arms={['#55ffff', '#ff55ff']} />
          <Yolk size={96} arms={FOUR} />
        </div>
        <H>Each tag colour: one, two and four arms</H>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {TAG_COLOURS.map(([name, c]) => (
            <div key={name}>
              <div style={{ ...row, gap: 8 }}>
                <Yolk size={48} arms={[c]} />
                <Yolk size={48} arms={[c, c]} />
                <Yolk size={48} arms={[c, c, c, c]} />
              </div>
              <Label>
                {name} {c}
              </Label>
            </div>
          ))}
        </div>
      </>,
    ),
};

// ── morph states ───────────────────────────────────────────────────────

export const MorphResting: Story = { name: 'Morph – resting', render: () => pad(<MorphViewer id="rest" />) };
export const MorphLean: Story = { name: 'Morph – leaning toward a line', render: () => pad(<MorphViewer id="lean" />) };
export const MorphBulge: Story = { name: 'Morph – bulging when a level opens', render: () => pad(<MorphViewer id="bulge" />) };
export const MorphPulse: Story = {
  name: 'Morph – the pulse arriving',
  render: () =>
    pad(
      <>
        <MorphViewer id="pulse" frames={10} />
        <MorphViewer id="pulse" arms={['#ff55ff']} frames={8} />
      </>,
    ),
};
export const MorphSwell: Story = { name: 'Morph – swell and tint', render: () => pad(<MorphViewer id="swell" />) };
export const MorphGrowingArms: Story = {
  name: 'Morph – growing arms',
  args: { arms: ['#55ffff'] },
  argTypes: { arms: { control: 'object' } },
  render: (args) =>
    pad(
      <>
        <Note>Change `arms` in the controls to grow other colours. Below: one, two and four arms.</Note>
        <MorphViewer id="grow" arms={args.arms?.slice(0, 1) ?? ['#55ffff']} />
        <MorphViewer id="grow" arms={['#55ffff', '#ff55ff']} />
        <MorphViewer id="grow" arms={FOUR} />
        <H>Every tag colour, four arms, 8 frames</H>
        {TAG_COLOURS.map(([name, c]) => (
          <div key={name} style={{ marginBottom: 8 }}>
            <div style={{ ...row, gap: 4 }}>
              {[0, 0.03, 0.06, 0.09, 0.15, 0.3, 0.6, 1].map((q) => (
                <Yolk key={q} state="grow" progress={q} arms={[c, c, c, c]} size={40} />
              ))}
            </div>
            <Label>
              {name} {c}
            </Label>
          </div>
        ))}
      </>,
    ),
};
export const IdleBreathing: Story = { name: 'Idle – breathing', render: () => pad(<MorphViewer id="breathe" />) };
export const IdleOrbit: Story = { name: 'Idle – the pulse circling in', render: () => pad(<MorphViewer id="orbit" />) };
export const IdleReach: Story = { name: 'Idle – an arm reaching out', render: () => pad(<MorphViewer id="reach" />) };

// ── the static files (`public/brand/`, written by scripts/build-brand.mjs) ──

const svgUrl = (s: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;

export const StaticFiles: Story = {
  name: 'Static files – SVG, favicon, PNG',
  render: () =>
    pad(
      <>
        <Note>
          The files in `public/brand/` (exported as `eidotter/brand/*`) and the favicon (`eidotter/favicon.svg`),
          generated by `npm run build-brand` from the same drawing the component renders (a test checks the SVGs
          match). The favicon carries a keyline for light browser chrome (`prefers-color-scheme: light`); switch the
          system or emulated colour scheme to see it.
        </Note>
        <H>Favicon at 16px, 8×, on a dark and a light tab bar</H>
        <div style={row}>
          <div style={cell}>
            <ImageZoom src={svgUrl(faviconRaw)} px={16} ground="#202124" />
            <Label>dark tab bar</Label>
          </div>
          <div style={cell}>
            <ImageZoom src={svgUrl(faviconRaw)} px={16} ground="#dee1e6" />
            <Label>light tab bar</Label>
          </div>
          <div style={cell}>
            <ImageZoom src={svgUrl(faviconRaw)} px={32} ground="#dee1e6" zoom={4} />
            <Label>32px at 4×, light tab bar</Label>
          </div>
        </div>
        <H>SVG files</H>
        <div style={row}>
          {[
            ['eidotter-mark-sm.svg', smRaw, 24],
            ['eidotter-mark-md.svg', mdRaw, 48],
            ['eidotter-mark-full.svg', fullRaw, 128],
            ['eidotter-mark-mono.svg', monoRaw, 128],
          ].map(([name, raw, px]) => (
            <div key={name as string} style={cell}>
              <img src={svgUrl(raw as string)} width={px as number} height={px as number} alt="" />
              <Label>{name as string}</Label>
            </div>
          ))}
        </div>
        <H>PNG files: app icons and the link preview</H>
        <div style={row}>
          <div style={cell}>
            <img src={png180} width={180} height={180} alt="" />
            <Label>eidotter-mark-180.png</Label>
          </div>
          <div style={cell}>
            <img src={png512} width={256} height={256} alt="" />
            <Label>eidotter-mark-512.png (shown at 256)</Label>
          </div>
          <div style={cell}>
            <img src={png192} width={192} height={192} alt="" />
            <Label>eidotter-mark-192.png</Label>
          </div>
          <div style={cell}>
            <img src={pngOg} width={600} height={315} alt="" style={{ maxWidth: '100%', height: 'auto' }} />
            <Label>eidotter-og-1200x630.png (link preview, shown at half size)</Label>
          </div>
        </div>
      </>,
    ),
};
