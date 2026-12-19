import React, { forwardRef } from 'react';
import { cn } from '../../../utils/cn';
import { SPRITES, SPRITE_COLOURS, SPRITE_SIZE } from './sprites';
import type { SpriteDrawing } from './sprites';
import './Sprite.css';

export type SpriteName = keyof typeof SPRITES;

/** Every sprite's name, e.g. for a picker. */
export const SPRITE_NAMES = Object.keys(SPRITES) as SpriteName[];

export interface SpriteProps
  extends Omit<React.SVGAttributes<SVGSVGElement>, 'children' | 'height' | 'name' | 'viewBox' | 'width'> {
  /** Which drawing. */
  name: SpriteName;
  /** Width and height in px. Multiples of 16 keep every pixel the same size. Default 48. */
  size?: number;
  /**
   * Play the sprite's animation, over and over. Default `false`: the first
   * frame. It always holds still under `prefers-reduced-motion`.
   */
  animated?: boolean;
  /**
   * Accessible name (rendered as `<title>`, `role="img"`). Without it the
   * sprite is decorative: `aria-hidden`, no role.
   */
  title?: string;
}

type Colour = keyof typeof SPRITE_COLOURS;

/** One column of clear space between frames, so that no neighbour shows at the edge. */
const FRAME_STEP = SPRITE_SIZE + 1;

/** A path over the pixels that `match` accepts: one box per horizontal run. */
function pixels(match: (x: number, y: number) => boolean): string {
  let d = '';
  for (let y = 0; y < SPRITE_SIZE; y++) {
    for (let x = 0; x < SPRITE_SIZE; x++) {
      const start = x;
      while (x < SPRITE_SIZE && match(x, y)) x++;
      if (x > start) d += `M${start} ${y}h${x - start}v1H${start}z`;
    }
  }
  return d;
}

function Picture({ rows }: { rows: readonly string[] }) {
  const filled = (x: number, y: number) => (rows[y]?.[x] ?? '.') !== '.';
  const outline = pixels(
    (x, y) => !filled(x, y) && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)),
  );
  return (
    <>
      <path d={outline} style={{ fill: 'var(--color-sprite-outline)' }} />
      {(Object.keys(SPRITE_COLOURS) as Colour[]).map((colour) => {
        const d = pixels((x, y) => rows[y][x] === colour);
        return d && <path key={colour} d={d} style={{ fill: SPRITE_COLOURS[colour] }} />;
      })}
    </>
  );
}

/**
 * A small pixel drawing in the style of DOS games: a hammer, a key, a chest.
 *
 * The theme sets the colours: the true DOS colours in most themes, amber
 * shades only under `pure-amber` and `amber-paper`, the mode's four colours
 * under the CGA mode themes. On a light ground it gets a dark outline.
 *
 * For a control's glyph use `<Icon>`; a sprite is an illustration.
 */
export const Sprite = forwardRef<SVGSVGElement, SpriteProps>(
  ({ name, size = 48, animated = false, title, className, ...props }, ref) => {
    const { pictures, frames, frameMs }: SpriteDrawing = SPRITES[name];
    return (
      <svg
        {...(title ? { role: 'img' } : { 'aria-hidden': true })}
        focusable="false"
        {...props}
        ref={ref}
        width={size}
        height={size}
        viewBox={`0 0 ${SPRITE_SIZE} ${SPRITE_SIZE}`}
        shapeRendering="crispEdges"
        className={cn('eidotter-sprite', animated && 'eidotter-sprite--animated', className)}
      >
        {title && <title>{title}</title>}
        {animated ? (
          <g
            className="eidotter-sprite__strip"
            style={
              {
                '--eidotter-sprite-end': `${-frames.length * FRAME_STEP}px`,
                animationDuration: `${frames.length * frameMs}ms`,
                animationTimingFunction: `steps(${frames.length})`,
              } as React.CSSProperties
            }
          >
            {frames.map((picture, i) => (
              <g key={i} transform={`translate(${i * FRAME_STEP} 0)`}>
                <Picture rows={pictures[picture]} />
              </g>
            ))}
          </g>
        ) : (
          <Picture rows={pictures[0]} />
        )}
      </svg>
    );
  },
);

Sprite.displayName = 'Sprite';
