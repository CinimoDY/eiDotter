import { spread } from './spread';
import type { Box, SpreadInput, Way } from './spread';

const ROOM: Box = { l: 8, t: 8, r: 1272, b: 892 };
const H = 34;
const base = { widths: [100, 140, 120], height: H, ring: 32, room: ROOM };
const boxes = (way: Way): Box[] => way.ends.map((e) => ({ l: Math.min(e.x, e.x + way.side * e.w), r: Math.max(e.x, e.x + way.side * e.w), t: e.y - H / 2, b: e.y + H / 2 }));
const inside = (way: Way, room = ROOM) => boxes(way).every((q) => q.l >= room.l && q.r <= room.r && q.t >= room.t && q.b <= room.b);
const touches = (way: Way, p: Box) => boxes(way).some((q) => q.l < p.r && q.r > p.l && q.t < p.b && q.b > p.t);
const overlap = (way: Way) => {
  const b = boxes(way);
  return b.some((q, i) => b.some((p, j) => j > i && q.l < p.r && q.r > p.l && q.t < p.b && q.b > p.t));
};
const at = (x: number, y: number, more: Partial<SpreadInput> = {}) => spread({ ...base, x, y, ...more });

describe('where the fingers go', () => {
  it('in the open: up and to the right, the first option nearest', () => {
    const way = at(600, 450);
    expect(way.side).toBe(1);
    expect(way.ends.every((e) => e.x > way.x && e.y < way.y)).toBe(true);
    const far = way.ends.map((e) => Math.hypot(e.x - way.x, e.y - way.y));
    expect([...far].sort((a, b) => a - b)).toEqual(far);
  });

  it('opens to the left at the right edge', () => expect(at(1250, 450).side).toBe(-1));

  it('grows from the pointer, stays in the window, off the pointer and apart from each other, wherever the hand rests', () => {
    for (const widths of [[100], [100, 140], [100, 140, 120], [90, 90, 90, 90], Array(8).fill(150)]) {
      for (let x = 4; x <= 1276; x += 106) {
        for (let y = 4; y <= 896; y += 99) {
          const way = at(x, y, { widths });
          expect(inside(way)).toBe(true);
          expect(overlap(way)).toBe(false);
          expect([way.x, way.y]).toEqual([x, y]);
          expect(touches(way, { l: x - 12, r: x + 12, t: y - 12, b: y + 12 })).toBe(false);
          expect(way.ends.map((e) => e.w)).toEqual(widths);
        }
      }
    }
  });

  it('as a column: one edge, even steps, the first option nearest, at every place', () => {
    for (let x = 4; x <= 1276; x += 106) {
      for (let y = 4; y <= 896; y += 99) {
        const way = at(x, y, { column: true });
        expect(new Set(way.ends.map((e) => e.x)).size).toBe(1);
        const steps = way.ends.slice(1).map((e, i) => Math.abs(e.y - way.ends[i].y));
        expect(new Set(steps)).toEqual(new Set([44]));
        expect(inside(way)).toBe(true);
        expect([way.x, way.y]).toEqual([x, y]);
        expect(touches(way, { l: x - 12, r: x + 12, t: y - 12, b: y + 12 })).toBe(false);
      }
    }
    // At the right edge it opens to the left, and its arms stay beside the labels.
    expect(at(1250, 450, { column: true }).side).toBe(-1);
    const { ends } = at(600, 450, { column: true });
    expect(ends.every((e) => e.x > 600 && e.y < 450)).toBe(true);
    expect(ends[0].y).toBeGreaterThan(ends[2].y);
  });

  it('fits a phone', () => {
    const room = { l: 8, t: 8, r: 312, b: 560 };
    for (let x = 4; x <= 316; x += 39) for (let y = 4; y <= 564; y += 56) expect(inside(at(x, y, { room, widths: [100, 150, 130] }), room)).toBe(true);
  });

  it('covers neither the menu nor the site title', () => {
    const title = { l: 80, r: 300, t: 10, b: 40 };
    const menu = [0, 1, 2, 3].map((i) => ({ l: 80 + i * 150, r: 220 + i * 150, t: 60, b: 94 }));
    for (let x = 60; x <= 800; x += 37) {
      for (const y of [20, 50, 77, 110, 150, 200]) {
        const way = at(x, y, { title: [title], menu });
        expect(touches(way, title)).toBe(false);
        menu.forEach((m) => expect(touches(way, m)).toBe(false));
      }
    }
  });

  it('with the menu everywhere it keeps clear of the title at least', () => {
    const title = { l: 500, r: 700, t: 300, b: 340 };
    expect(touches(at(600, 420, { title: [title], menu: [ROOM] }), title)).toBe(false);
  });
});
