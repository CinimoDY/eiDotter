import { membranePoints } from '../../../utils/yolkGeometry';
import { createShapes } from './shapes';

const body = membranePoints();
const outlines = (d: string) => d.split('M').length - 1;

it('is the yolk itself at rest: its own outline, untouched', () => {
  const s = createShapes();
  expect(outlines(s.path(body))).toBe(1);
  expect(s.rests()).toBe(true);
});

it.each(['bars', 'back'] as const)('becomes %s in three pieces inside its box, and itself again', (shape) => {
  const s = createShapes();
  s.become(shape);
  let steps = 0;
  while (!s.rests() && steps++ < 1000) s.step(1 / 240, 1);
  expect(steps).toBeLessThan(400);
  const d = s.path(body);
  expect(outlines(d)).toBe(3);
  expect(s.self()).toBe(0);
  d.match(/-?\d+\.\d+/g)!.map(Number).forEach((v) => {
    expect(v).toBeGreaterThan(5);
    expect(v).toBeLessThan(43);
  });
  s.become('yolk');
  s.settle();
  expect(outlines(s.path(body))).toBe(1);
});
