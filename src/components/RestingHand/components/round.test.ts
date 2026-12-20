import { RIM_LABEL, rimPaths, ROUND, roundSpread, stemPath } from './round';

const room = { l: 8, t: 8, r: 1272, b: 892 };
const apart = (ends: { x: number; y: number }[]) => Math.min(...ends.flatMap((p, i) => ends.slice(i + 1).map((q) => Math.hypot(p.x - q.x, p.y - q.y))));

describe('round buttons', () => {
  it('in the open: up and to the right, the first option lowest', () => {
    const { ends } = roundSpread({ x: 600, y: 450, n: 3, room })!;
    expect(ends[0].x).toBeGreaterThan(600);
    expect(ends[0].y).toBeGreaterThan(ends[1].y);
    expect(ends[1].y).toBeGreaterThan(ends[2].y);
  });

  it('stay in the window, off the pointer and clear of each other, wherever the hand rests', () => {
    for (const n of [1, 2, 3, 4]) {
      for (let x = 4; x <= 1276; x += 106) {
        for (let y = 4; y <= 896; y += 99) {
          const way = roundSpread({ x, y, n, room })!;
          expect(way).not.toBeNull();
          expect(way.box.l >= room.l && way.box.r <= room.r && way.box.t >= room.t && way.box.b <= room.b).toBe(true);
          if (n > 1) expect(apart(way.ends)).toBeGreaterThan(ROUND * 2 + 20);
          way.ends.forEach((e) => expect(Math.hypot(e.x - x, e.y - y)).toBeGreaterThan(ROUND + 40));
        }
      }
    }
  });

  it('no label covers the letters or the button of a neighbour, with the longest labels everywhere', () => {
    /** Points along the ground of a label, around the middle of its button. */
    const ground = (e: { x: number; y: number }, x: number, y: number) => {
      const [, x1, y1, r, large, sweep, x2, y2] = rimPaths(Math.atan2(e.y - y, e.x - x), RIM_LABEL).ground.match(/^M(\S+) (\S+)A(\S+) \S+ 0 (\d) (\d) (\S+) (\S+)$/)!.map(Number);
      const from = Math.atan2(y1, x1);
      let turn = Math.atan2(y2, x2) - from;
      if (sweep && turn < 0) turn += 2 * Math.PI;
      if (!sweep && turn > 0) turn -= 2 * Math.PI;
      expect(Math.abs(turn) > Math.PI).toBe(!!large);
      return Array.from({ length: 25 }, (_, i) => ({ x: e.x + Math.cos(from + (turn * i) / 24) * r, y: e.y + Math.sin(from + (turn * i) / 24) * r }));
    };
    let letters = Infinity;
    let button = Infinity;
    for (let x = 4; x <= 1276; x += 106) {
      for (let y = 4; y <= 896; y += 99) {
        const { ends } = roundSpread({ x, y, n: 3, room })!;
        const grounds = ends.map((e) => ground(e, x, y));
        ends.forEach((e, i) => grounds.forEach((g, j) => {
          if (i === j) return;
          button = Math.min(button, ...g.map((p) => Math.hypot(p.x - e.x, p.y - e.y)));
          letters = Math.min(letters, ...g.flatMap((p) => grounds[i].map((q) => Math.hypot(p.x - q.x, p.y - q.y))));
        }));
      }
    }
    // Half the ground is 11px, half a letter 6, half the outline's line 1.
    expect(button).toBeGreaterThan(ROUND + 12);
    expect(letters).toBeGreaterThan(17);
  });

  it('keep clear of the menu and the title, and give up where there is no place', () => {
    const bar = { l: 0, r: 1280, t: 0, b: 300 };
    roundSpread({ x: 600, y: 400, n: 3, room, clear: [bar] })!.ends.forEach((e) => expect(e.y - ROUND).toBeGreaterThan(300));
    expect(roundSpread({ x: 600, y: 400, n: 3, room, clear: [room] })).toBeNull();
    expect(roundSpread({ x: 80, y: 80, n: 3, room: { l: 8, t: 8, r: 152, b: 152 } })).toBeNull();
  });

  it('a stem leaves the ring and closes around the button, also while it grows', () => {
    expect(stemPath({ x: 0, y: 0 }, 0, 16, 118, 32)).toMatch(/^M16\.0 5\.0C.*A32\.0 32\.0 0 1 0 .*16\.0 -5\.0Z$/);
    expect(stemPath({ x: 0, y: 0 }, 1, 16, 17, 5)).not.toContain('NaN');
  });

  it('the label stands on top, below where the stem comes from above, and never on the stem', () => {
    const middle = (a: number, width: number) => {
      const [, x1, y1, x2, y2] = rimPaths(a, width).ground.match(/^M(\S+) (\S+)A.* (\S+) (\S+)$/)!.map(Number);
      return Math.atan2((y1 + y2) / 2, (x1 + x2) / 2);
    };
    expect(middle(-Math.PI / 2, 60)).toBeCloseTo(-Math.PI / 2, 1);
    expect(middle(Math.PI / 2, 60)).toBeCloseTo(Math.PI / 2, 1);
    for (let a = -3.1; a < 3.1; a += 0.2) {
      const off = Math.abs(Math.atan2(Math.sin(middle(a, 100) - a), Math.cos(middle(a, 100) - a)));
      expect(off + 100 / 2 / (ROUND + 7)).toBeLessThan(Math.PI - 0.6);
    }
  });
});
