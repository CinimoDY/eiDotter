/**
 * What the yolk can turn into. Only where it says something: three bars while
 * the menu is folded into it, an arrow when a press leads back.
 *
 * Its body is three pieces that lie on top of each other. For a shape they
 * part, so every shape flows out of every other one.
 */
import { clamp, lerp, YOLK_CENTRE as C } from '../../../utils/yolkGeometry';
import { settled, springOf, sprung, stepSpring } from '../../../utils/yolkPhysics';

export type Shape = 'yolk' | 'bars' | 'back';

/** One piece, from the yolk's centre: where, half its width and height, turned by degrees, and how square (2 is an ellipse). */
type Piece = [x: number, y: number, w: number, h: number, turn: number, square: number];
const round: Piece = [0, 0, 15.7, 15.7, 0, 2];
const PIECES: Record<Shape, [Piece, Piece, Piece]> = {
  yolk: [round, round, round],
  bars: [[0, -10, 15, 2.6, 0, 5], [0, 0, 15, 2.6, 0, 5], [0, 10, 15, 2.6, 0, 5]],
  back: [[-7, -5.5, 9.5, 2.6, -45, 5], [2, 0, 14, 2.6, 0, 5], [-7, 5.5, 9.5, 2.6, 45, 5]],
};
/** The pieces, and last how much of the yolk itself is left: its runny outline, its dome and its face. */
const numbersOf = (shape: Shape) => [...PIECES[shape].flat(), shape === 'yolk' ? 1 : 0];

/** A piece's outline, `n` points round; the last one is the first. */
function outline([x, y, w, h, turn, square]: number[], n: number): [number, number][] {
  const a = (turn * Math.PI) / 180;
  const on = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / Math.max(1, square));
  return Array.from({ length: n }, (_, i) => {
    const th = (i / (n - 1)) * 2 * Math.PI;
    const [px, py] = [on(Math.cos(th)) * w, on(Math.sin(th)) * h];
    return [C + x + px * Math.cos(a) - py * Math.sin(a), C + y + px * Math.sin(a) + py * Math.cos(a)];
  });
}

/** 0.3 s to the eye. */
const SPEED = 3.4;

export function createShapes() {
  const at = numbersOf('yolk').map((v) => sprung(v));
  let shape: Shape = 'yolk';
  return {
    shape: () => shape,
    become(next: Shape) {
      shape = next;
      numbersOf(next).forEach((v, i) => { at[i].to = v; });
    },
    step(dt: number, damping: number) {
      const spring = springOf(SPEED, Math.max(0.72, damping));
      at.forEach((q) => stepSpring(q, spring, dt));
    },
    settle: () => at.forEach((q) => Object.assign(q, sprung(q.to))),
    /** Whether it has its shape. */
    rests: () => !at.map((q) => settled(q, 0.02, 0.2)).includes(false),
    /** How much of the yolk itself there is, 0 to 1. */
    self: () => clamp(at[18].v, 0, 1),
    /** The body as one path. `body`: the yolk's own outline just now. */
    path(body: [number, number][]): string {
      const self = this.self();
      const numbers = at.map((q) => q.v);
      const pieces = self === 1
        ? [body]
        : [0, 6, 12].map((i) => outline(numbers.slice(i, i + 6), body.length).map(([x, y], j): [number, number] => [lerp(x, body[j][0], self), lerp(y, body[j][1], self)]));
      return pieces.map((pts) => `M${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`).join('');
    },
  };
}
