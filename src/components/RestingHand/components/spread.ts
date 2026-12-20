/**
 * Where the fingers of the resting hand go. Pure: boxes in, places out.
 * They always start at the pointer; only their ends move.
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
  /** The middle of the label's side that faces the pointer. */
  x: number;
  y: number;
  w: number;
}
export interface Way {
  /** The pointer. */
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
  /** Width of the ring around the pointer. */
  ring: number;
  /** A column beside the pointer from the start, not only where a fan finds no place. */
  column?: boolean;
  /** What can be seen. */
  room: Box;
  /** The site title: covered only when there is no other place at all. */
  title?: Box[];
  /** The menu: covered only when there is no other place. */
  menu?: Box[];
}

/** Air around the title, the menu and the ring. */
const AIR = 8;
const PITCH = 44;
/** How far the labels move up or down, the best first. The far ones are for a hand on the menu itself. */
const LIFTS = [0, 24, 64, 104, 144, -24, -64, -104, -144];

export function spread({ x: mx, y: my, widths, height, ring, column: straight = false, room, title = [], menu = [] }: SpreadInput): Way {
  const n = widths.length;
  const h = height / 2;
  const hits = (list: Box[], q: Box) => list.some((p) => q.l < p.r + AIR && q.r > p.l - AIR && q.t < p.b + AIR && q.b > p.t - AIR);
  const boxesOf = ({ side, ends }: Way): Box[] => ends.map((e) => ({ l: Math.min(e.x, e.x + side * e.w), r: Math.max(e.x, e.x + side * e.w), t: e.y - h, b: e.y + h }));
  const around: Box[] = [{ l: mx - ring / 2, r: mx + ring / 2, t: my - ring / 2, b: my + ring / 2 }];
  let best: Way | null = null;
  let least = Infinity;
  let second: Way | null = null;
  let secondLeast = Infinity;

  const fans: { turned: number; fan: NonNullable<ReturnType<typeof goldenFan>> }[] = [];
  for (let turned = 0; turned <= 100 && !straight; turned += 4) {
    for (const down of [false, true]) {
      const fan = goldenFan(n, turned, down, { pitch: Math.max(40, height + 5) });
      if (fan) fans.push({ turned, fan });
    }
  }
  for (let slide = 0; slide <= 200; slide += 8) {
    for (const side of [1, -1] as const) {
      for (const lift of LIFTS) {
        for (const { turned, fan } of fans) {
          const cost = turned + slide * 0.8 + (side < 0 ? 40 : 0) + (lift ? 6 + Math.abs(lift) : 0);
          if (cost >= least) continue;
          const ends = [...fan].sort((a, b) => a.k - b.k).map((e) => ({ x: mx + side * (e.x - slide), y: my + lift + e.y, w: widths[e.k] }));
          const way: Way = { x: mx, y: my, side, ends };
          const boxes = boxesOf(way);
          if (!boxes.every((q) => q.l >= room.l && q.r <= room.r && q.t >= room.t && q.b <= room.b)) continue;
          if (boxes.some((q) => hits(around, q) || hits(title, q))) continue;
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

  // Asked for, too many options for a fan, or too little room: a column beside the pointer, upwards where it can.
  const wide = Math.max(...widths);
  const reach = ring / 2 + 40;
  const columns = ([1, -1] as const).flatMap((side) => [-1, 1].flatMap((up) => [0, 1, 2, 3, 4, 5, 6].map((shift): Way => {
    const x = side > 0 ? clamp(mx + reach, room.l, Math.max(room.l, room.r - wide)) : clamp(mx - reach, Math.min(room.r, room.l + wide), room.r);
    const first = clamp(
      my + up * (ring / 2 + AIR) + (up < 0 ? -(n - 1) * PITCH : 0) + up * shift * PITCH,
      room.t + h, Math.max(room.t + h, room.b - h - (n - 1) * PITCH),
    );
    return { x: mx, y: my, side, ends: widths.map((w, i) => ({ x, y: first + (up < 0 ? n - 1 - i : i) * PITCH, w })) };
  })));
  const bad = (way: Way) => {
    const boxes = boxesOf(way);
    return boxes.filter((q) => hits(title, q)).length * 100 + boxes.filter((q) => hits(around, q)).length * 10 + boxes.filter((q) => hits(menu, q)).length;
  };
  /** How far the window's edge pushes the column back over its own arms. */
  const pushed = (way: Way) => Math.abs(way.ends[0].x - (mx + way.side * reach));
  const column = columns.reduce((a, b) => (bad(b) - bad(a) || pushed(b) - pushed(a)) < 0 ? b : a);
  return second && bad(column) > 0 ? second : column;
}
