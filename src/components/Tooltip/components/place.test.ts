import { onTooltip, placeTooltip } from './place';

const view = { width: 1000, height: 800 };
const size = { width: 200, height: 30 };
const at = (left: number, top: number) => ({ left, top, width: 100, height: 28 });

describe('placeTooltip', () => {
  it('goes under the control, centred', () => {
    expect(placeTooltip(at(400, 100), size, view)).toEqual({ left: 350, top: 134 });
  });
  it('goes above when there is no room below', () => {
    expect(placeTooltip(at(400, 760), size, view).top).toBe(760 - 6 - 30);
  });
  it('goes above when asked, and below when there is no room above', () => {
    expect(placeTooltip(at(400, 100), size, view, 6, 'top').top).toBe(64);
    expect(placeTooltip(at(400, 10), size, view, 6, 'top').top).toBe(44);
  });
  it('stays inside the window at every edge', () => {
    expect(placeTooltip(at(-40, 100), size, view).left).toBe(4);
    expect(placeTooltip(at(950, 100), size, view).left).toBe(796);
    expect(placeTooltip(at(400, 10), size, { width: 1000, height: 60 }).top).toBe(26);
  });
});

describe('onTooltip', () => {
  const target = at(400, 100);
  const below = { left: 350, top: 134, width: 200, height: 30 };
  const above = { left: 350, top: 64, width: 200, height: 30 };
  it('counts the tooltip and the gap to its control, on either side', () => {
    expect(onTooltip(360, 150, below, target)).toBe(true);
    expect(onTooltip(450, 131, below, target)).toBe(true);
    expect(onTooltip(360, 70, above, target)).toBe(true);
    expect(onTooltip(450, 97, above, target)).toBe(true);
  });
  it('does not count what lies beside the control or past the tooltip', () => {
    expect(onTooltip(360, 110, below, target)).toBe(false);
    expect(onTooltip(450, 170, below, target)).toBe(false);
    expect(onTooltip(360, 110, above, target)).toBe(false);
  });
});
