import React from 'react';
import { domeGradient, membranePath, YOLK_COLOURS } from '../../../utils/yolkGeometry';

/** The yolk for small sizes, in its 48px box: the body and a dome in one tone. */
export const MiniYolkArt = React.forwardRef<SVGSVGElement, { className: string; part?: string; mini?: boolean }>(function MiniYolkArt({ className, part, mini }, ref) {
  const dome = domeGradient();
  return (
    <svg ref={ref} data-part={part} data-mini={mini ? '' : undefined} className={`eidotter-mini-yolk ${className}`} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path data-body="" fill={YOLK_COLOURS.body} d={membranePath()} />
      <circle cx={dome.cx} cy={dome.cy} r={dome.r} fill={YOLK_COLOURS.light} />
    </svg>
  );
});
