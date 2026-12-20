import React from 'react';
import { domeGradient, membranePath, shine, YOLK_CENTRE as C, YOLK_COLOURS } from '../../../utils/yolkGeometry';

/** The yolk and everything it can put on. Drawn at rest; the engine moves the parts (`data-part`). */
export const YolkArt = React.memo(function YolkArt({ id }: { id: string }) {
  const dome = domeGradient();
  const s = shine();
  return (
    <svg className="eidotter-yolk-nav__yolk" data-part="yolk" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={dome.cx} cy={dome.cy} r={dome.r} fx={dome.fx} fy={dome.fy}>
          <stop offset="0" stopColor={YOLK_COLOURS.light} />
          <stop offset="0.72" stopColor={YOLK_COLOURS.mid} />
          <stop offset="1" stopColor={YOLK_COLOURS.deep} />
        </radialGradient>
      </defs>
      {/* A whole target to press while the yolk is drawn away from its button. */}
      <circle cx={C} cy={C} r="24" fill="transparent" />
      <g data-part="rays" stroke={YOLK_COLOURS.body} strokeWidth="2.6" strokeLinecap="square" opacity="0">
        {Array.from({ length: 8 }, (_, i) => <line key={i} />)}
      </g>
      <g data-part="legs" className="eidotter-yolk-nav__legs" opacity="0">
        <path /><path />
      </g>
      <g data-part="figure">
        <path data-part="body" className="eidotter-yolk-nav__body" fill={YOLK_COLOURS.body} d={membranePath()} />
        <g data-part="face">
          <g data-part="dome">
            <circle cx={dome.cx} cy={dome.cy} r={dome.r} fill={`url(#${id})`} />
            <circle data-part="tint" cx={dome.cx} cy={dome.cy} r={dome.r} opacity="0" />
          </g>
          <circle data-part="shine" cx={s.cx} cy={s.cy} r={s.r} fill={YOLK_COLOURS.shine} />
          <g data-part="eyes" className="eidotter-yolk-nav__ink"><ellipse opacity="0" /><ellipse opacity="0" /></g>
        </g>
        <g data-part="glasses" className="eidotter-yolk-nav__ink" opacity="0">
          <path d="M13.5 20.5H34.5V22.2H33.8L33 26.2Q32.8 27.4 31.6 27.4H27.6Q26.4 27.4 26.1 26.2L25.3 22.6H22.7L21.9 26.2Q21.6 27.4 20.4 27.4H16.4Q15.2 27.4 15 26.2L14.2 22.2H13.5Z" />
          <path d="M17 23.2L19 23.2M28 23.2L30 23.2" stroke={YOLK_COLOURS.light} strokeWidth="1" strokeLinecap="square" />
        </g>
      </g>
      <text data-part="prompt" className="eidotter-yolk-nav__prompt eidotter-yolk-nav__ink" x={C} y={C + 7} textAnchor="middle" opacity="0">{'C:\\>'}</text>
    </svg>
  );
});
