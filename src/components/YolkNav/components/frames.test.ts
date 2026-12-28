import { createFrames } from './frames';

/** A window whose frames come when asked for, and whose clock only the frames move. */
const fake = () => {
  let clock = 0;
  let due: FrameRequestCallback[] = [];
  return {
    win: { requestAnimationFrame: (f: FrameRequestCallback) => due.push(f), performance: { now: () => clock } },
    spend: (ms: number) => { clock += ms; },
    frame: () => { const now = due; due = []; now.forEach((f) => f(clock)); },
    asked: () => due.length,
  };
};
/** Something that moves all the time, each frame taking `ms`. `run` says how many of `n` frames were drawn. */
const moving = (ms: number) => {
  const page = fake();
  const next = createFrames(page.win);
  const state = { ms, count: 0 };
  const draw = () => { state.count++; page.spend(state.ms); next(draw); };
  next(draw);
  const run = (n: number) => {
    state.count = 0;
    for (let i = 0; i < n; i++) page.frame();
    return state.count;
  };
  return { state, run };
};

it('draws every frame while they are cheap', () => {
  expect(moving(1).run(60)).toBe(60);
});

it('leaves every second frame out once they are dear, and draws all again when they are cheap', () => {
  const { state, run } = moving(6);
  run(20);
  expect(run(60)).toBe(30);
  state.ms = 1;
  run(40);
  expect(run(60)).toBe(60);
});

it('a few slow frames change nothing, however slow', () => {
  const { state, run } = moving(1);
  run(20);
  state.ms = 200;
  run(4);
  state.ms = 1;
  expect(run(60)).toBe(60);
});

it('asks for one frame for all, calls them in order, and asks for none when nothing moves', () => {
  const page = fake();
  const next = createFrames(page.win);
  const calls: string[] = [];
  next(() => calls.push('a'));
  next(() => calls.push('b'));
  expect(page.asked()).toBe(1);
  page.frame();
  expect(calls).toEqual(['a', 'b']);
  expect(page.asked()).toBe(0);
});
