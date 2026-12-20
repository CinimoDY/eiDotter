/**
 * Where the fingers of the resting hand go. Pure: boxes in, places out.
 * Up and to the right of the pointer, where a hand moves by itself. Near an
 * edge, a menu or the site title the fan turns, slides in or opens to the left,
 * whichever takes it least far from that.
 */
import { clamp } from '../../../utils/yolkGeometry';
import { goldenFan } from '../../../utils/yolkPhysics';

export interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}
export interface End {
  /** The middle of the label's side that faces the yolk. */
  x: number;
  y: number;
  w: number;
}
export interface Way {
  /** Where the yolk or the dot stands. */
  x: number;
  y: number;
  /** 1: the labels lie to the right of their fingertips, -1: to the left. */
  side: 1 | -1;
  /** One for each option; the first option has the shortest finger. */
  ends: End[];
}
export interface SpreadInput {
  x: number;
  y: number;
  /** Width of each label, and their height. */
  widths: number[];
  height: number;
  /** Width of the yolk or the dot. */
  dot: number;
  /** What can be seen. */
  room: Box;
  /** The site title: covered only when there is no other place at all. */
  title?: Box[];
  /** The menu: covered only when there is no other place. */
  menu?: Box[];
}

/** The yolk stands beside the mouse, not under it: a click still reaches what is there. */
const ASIDE = 16;
/** Air around the title and the menu. */
const AIR = 8;
const PITCH = 44;
/** How far above or below the pointer the yolk stands, the best first. The far ones are for a hand on the menu itself. */
const LIFTS = [-ASIDE, ASIDE * 1.5, 64, 104, 144, -64, -104, -144];

export function spread({ x: mx, y: my, widths, height, dot, room, title = [], menu = [] }: SpreadInput): Way {
  const n = widths.length;
  const h = height / 2;
  const hits = (list: Box[], q: Box) => list.some((p) => q.l < p.r + AIR && q.r > p.l - AIR && q.t < p.b + AIR && q.b > p.t - AIR);
  const boxesOf = ({ x, y, side, ends }: Way): Box[] => [
    { l: x - dot / 2, r: x + dot / 2, t: y - dot / 2, b: y + dot / 2 },
    ...ends.map((e) => ({ l: Math.min(x, e.x + side * e.w), r: Math.max(x, e.x + side * e.w), t: e.y - h, b: e.y + h })),
  ];
  let best: Way | null = null;
  let least = Infinity;
  let second: Way | null = null;
  let secondLeast = Infinity;

  const fans: { turned: number; fan: NonNullable<ReturnType<typeof goldenFan>> }[] = [];
  for (let turned = 0; turned <= 100; turned += 4) {
    for (const down of [false, true]) {
      const fan = goldenFan(n, turned, down, { pitch: Math.max(40, height + 5) });
      if (fan) fans.push({ turned, fan });
    }
  }
  for (let slide = 0; slide <= 200; slide += 8) {
    for (const side of [1, -1] as const) {
      for (const lift of LIFTS) {
        for (const { turned, fan } of fans) {
          const cost = turned + slide * 0.8 + (side < 0 ? 40 : 0) + (lift === -ASIDE ? 0 : 6 + Math.abs(lift));
          if (cost >= least) continue;
          const x = mx + side * (ASIDE - slide);
          const y = my + lift;
          const ends = [...fan].sort((a, b) => a.k - b.k).map((e) => ({ x: x + side * e.x, y: y + e.y, w: widths[e.k] }));
          const way: Way = { x, y, side, ends };
          const boxes = boxesOf(way);
          if (!boxes.every((q) => q.l >= room.l && q.r <= room.r && q.t >= room.t && q.b <= room.b)) continue;
          if (boxes.some((q) => hits(title, q))) continue;
          if (!boxes.some((q) => hits(menu, q))) {
            best = way;
            least = cost;
          } else if (cost < secondLeast) {
            second = way;
            secondLeast = cost;
          }
        }
      }
    }
  }
  if (best) return best;

  // Too many options for a fan, or too little room: a column beside the pointer, upwards where it can.
  const tooth = 40;
  const x = clamp(mx + ASIDE, room.l + dot / 2, Math.max(room.l + dot / 2, room.r - tooth - Math.max(...widths)));
  const columns = [-1, 1].flatMap((up) => [0, 1, 2, 3, 4, 5, 6].map((shift): Way => {
    const first = clamp(
      my + up * ASIDE + (up < 0 ? -(n - 1) * PITCH : 0) + up * shift * PITCH,
      room.t + h, Math.max(room.t + h, room.b - h - (n - 1) * PITCH),
    );
    const y = clamp(my + up * ASIDE, room.t + dot / 2, room.b - dot / 2);
    return { x, y, side: 1, ends: widths.map((w, i) => ({ x: x + tooth, y: first + (up < 0 ? n - 1 - i : i) * PITCH, w })) };
  }));
  const bad = (way: Way) => {
    const boxes = boxesOf(way);
    return boxes.filter((q) => hits(title, q)).length * 100 + boxes.filter((q) => hits(menu, q)).length;
  };
  const column = columns.reduce((a, b) => (bad(b) < bad(a) ? b : a));
  return second && bad(column) > 0 ? second : column;
}
