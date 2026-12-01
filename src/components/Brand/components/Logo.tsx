import React, { forwardRef } from 'react';
import type { SVGProps } from 'react';
import { cn } from '../../../utils/cn';
import { Yolk } from '../../Yolk/components/Yolk';
import './Brand.css';

export interface LogoProps extends Omit<SVGProps<SVGSVGElement>, 'viewBox' | 'children' | 'ref' | 'speed'> {
  /** Icon size in pixels. Defaults to 32. Pass a number or CSS-valid string. */
  size?: number | string;
  /** Add the amber phosphor drop-shadow glow (5px). Defaults to true. */
  glow?: boolean;
  /** Accessible label. Defaults to "eiDotter". Set to empty string for decorative use. */
  title?: string;
  /**
   * Ink contour round the body for light grounds. Default: automatic under the
   * light themes (`light`, `amber-paper`, `dos-86-light`); `false` never draws
   * it; a colour always draws it in that colour.
   */
  keyline?: string | false;
}

/**
 * Pixel size used to pick the mark's optical size (small, medium, full) when
 * `size` is a CSS length: `px` values are read as they are, anything else
 * (rem, %, em) draws the medium mark and lets CSS size it.
 */
export function opticalPx(size: number | string): number {
  if (typeof size === 'number') return size;
  const px = /^\s*(\d+(?:\.\d+)?)(px)?\s*$/.exec(size);
  return px ? Number(px[1]) : 48;
}

/**
 * eiDotter logo: the egg yolk, the brand mark at rest (`Yolk`), at
 * `size`. Static; the animated counterpart is `<Mark>`, and the favicon is the
 * same drawing at its small optical size.
 */
export const Logo = forwardRef<SVGSVGElement, LogoProps>(
  ({ size = 32, glow = true, title = 'eiDotter', keyline, className, ...props }, ref) => (
    <Yolk
      ref={ref}
      size={opticalPx(size)}
      width={size}
      height={size}
      title={title || undefined}
      keyline={keyline}
      animated={false}
      className={cn('eidotter-logo', glow && 'eidotter-logo--glow', className)}
      {...props}
    />
  ),
);

Logo.displayName = 'Logo';
