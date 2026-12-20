export interface Box { left: number; top: number; width: number; height: number }
export type TooltipSide = 'bottom' | 'top';

/** The least space between a tooltip and the edge of the window. */
const EDGE = 4;

/** Where a tooltip goes: on `side` of the control, on the other side if there is no room; always in the window. */
export function placeTooltip(
  target: Box,
  size: { width: number; height: number },
  view: { width: number; height: number },
  gap = 6,
  side: TooltipSide = 'bottom',
): { left: number; top: number } {
  const below = target.top + target.height + gap;
  const above = target.top - gap - size.height;
  const fitsBelow = below + size.height <= view.height - EDGE;
  const fitsAbove = above >= EDGE;
  const useBelow = side === 'bottom' ? fitsBelow || !fitsAbove : fitsBelow && !fitsAbove;
  const inside = (at: number, length: number, room: number) =>
    Math.min(Math.max(EDGE, at), Math.max(EDGE, room - length - EDGE));
  return {
    left: inside(target.left + target.width / 2 - size.width / 2, size.width, view.width),
    top: inside(useBelow ? below : above, size.height, view.height),
  };
}

/** Is the pointer on the tooltip, or in the gap between it and its control? */
export function onTooltip(x: number, y: number, tip: Box, target: Box): boolean {
  const top = Math.min(tip.top, target.top + target.height);
  const bottom = Math.max(tip.top + tip.height, target.top);
  return x >= tip.left && x <= tip.left + tip.width && y >= top && y <= bottom;
}
