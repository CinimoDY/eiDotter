import React, { FC } from 'react';
import { Mic } from 'pixelarticons/react/Mic.js';

export type PixelIcon = FC<React.SVGProps<SVGSVGElement>>;

/* The icons pixelarticons does not have, drawn in its manner: a 24 x 24 grid,
 * whole pixels, one fill in `currentColor`, no strokes, no curves.
 * How to add one: the Guide page of Icon in Storybook (IconDocs.mdx). */

/**
 * An icon from its pixels. With a `Base` it is a variation: the pixels go on
 * the base drawing itself, so the two can never drift apart.
 */
const drawing = (d: string, Base?: PixelIcon): PixelIcon => {
  const Drawing: PixelIcon = (props) => (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" {...props}>
      {Base && <Base />}
      <path d={d} />
    </svg>
  );
  return Drawing;
};

/** The X mark: pixelarticons v2 has no standalone close glyph. */
export const PixelX = drawing(
  'M5 5h2v2H5zM7 7h2v2H7zM9 9h2v2H9zM11 11h2v2h-2zM13 13h2v2h-2zM15 15h2v2h-2zM17 17h2v2h-2zM17 5h2v2h-2zM15 7h2v2h-2zM13 9h2v2h-2zM9 13h2v2H9zM7 15h2v2H7zM5 17h2v2H5z',
);

/** Three dots. Those of pixelarticons are hollow and vanish at 20 px. */
export const MoreDots = drawing('M3 10h4v4H3zM10 10h4v4h-4zM17 10h4v4h-4z');

/** The microphone with a recording dot at its top right. */
export const MicRecording = drawing('M19 1h4v1h-4zM18 2h6v4h-6zM19 6h4v1h-4z', Mic);

/** An acoustic guitar, upright: pegs, neck, body with its sound hole. */
export const Guitar = drawing(
  'M10 0h4v1h-4zM8 1h8v1h-8zM10 2h4v1h-4zM8 3h8v1h-8zM11 4h2v1h-2zM11 5h2v1h-2zM11 6h2v1h-2zM11 7h2v1h-2zM11 8h2v1h-2zM9 9h6v1h-6zM8 10h8v1h-8zM7 11h10v1h-10zM7 12h10v1h-10zM8 13h8v1h-8zM9 14h6v1h-6zM8 15h8v1h-8zM6 16h4v1h-4zM14 16h4v1h-4zM5 17h5v1h-5zM14 17h5v1h-5zM5 18h5v1h-5zM14 18h5v1h-5zM5 19h5v1h-5zM14 19h5v1h-5zM5 20h14v1h-14zM5 21h14v1h-14zM6 22h12v1h-12zM8 23h8v1h-8z',
);

/** The bass clef. A bass guitar's body cannot be told from the guitar's at 16 px; the clef can. */
export const BassClef = drawing(
  'M5 3h8v1h-8zM5 4h10v1h-10zM12 5h3v1h-3zM19 5h3v1h-3zM3 6h5v1h-5zM14 6h3v1h-3zM19 6h3v1h-3zM3 7h5v1h-5zM14 7h3v1h-3zM19 7h3v1h-3zM3 8h5v1h-5zM14 8h3v1h-3zM3 9h5v1h-5zM14 9h3v1h-3zM3 10h5v1h-5zM14 10h3v1h-3zM14 11h3v1h-3zM19 11h3v1h-3zM13 12h4v1h-4zM19 12h3v1h-3zM12 13h4v1h-4zM19 13h3v1h-3zM11 14h4v1h-4zM10 15h4v1h-4zM9 16h4v1h-4zM8 17h4v1h-4zM7 18h4v1h-4zM6 19h4v1h-4zM6 20h3v1h-3z',
);

/** A violin with its bow beside it. Across the body, the bow reads as a strike-through at 16 px. */
export const Violin = drawing(
  'M7 0h4v1h-4zM7 1h4v1h-4zM8 2h2v1h-2zM8 3h2v1h-2zM8 4h2v1h-2zM8 5h2v1h-2zM8 6h2v1h-2zM8 7h2v1h-2zM6 8h6v1h-6zM5 9h8v1h-8zM5 10h8v1h-8zM6 11h6v1h-6zM7 12h4v1h-4zM6 13h6v1h-6zM4 14h10v1h-10zM3 15h3v1h-3zM7 15h4v1h-4zM12 15h3v1h-3zM3 16h3v1h-3zM7 16h4v1h-4zM12 16h3v1h-3zM3 17h3v1h-3zM7 17h4v1h-4zM12 17h3v1h-3zM3 18h12v1h-12zM4 19h10v1h-10zM5 20h8v1h-8zM7 21h4v1h-4zM20 2h2v1h-2zM20 3h2v1h-2zM20 4h2v1h-2zM20 5h2v1h-2zM20 6h2v1h-2zM19 7h2v1h-2zM19 8h2v1h-2zM19 9h2v1h-2zM19 10h2v1h-2zM19 11h2v1h-2zM18 12h2v1h-2zM18 13h2v1h-2zM18 14h2v1h-2zM18 15h2v1h-2zM18 16h2v1h-2zM17 17h2v1h-2zM17 18h2v1h-2zM17 19h3v1h-3zM17 20h3v1h-3zM17 21h3v1h-3z',
);

/** A trumpet from the side: mouthpiece, three valves, the bell. */
export const Trumpet = drawing(
  'M1 10h2v4h-2zM3 11h12v2h-12zM6 16h10v2h-10zM5 13h2v3h-2zM14 13h2v3h-2zM7 7h2v4h-2zM10 7h2v4h-2zM13 7h2v4h-2zM6 6h4v1h-4zM9 6h4v1h-4zM12 6h4v1h-4zM15 11h2v7h-2zM17 9h2v11h-2zM19 7h2v15h-2zM21 5h2v19h-2z',
);
